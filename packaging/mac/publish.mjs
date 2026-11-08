// Publish only a stapled, Gatekeeper-accepted build. Old immutable archives remain available to Sparkle.
import { execFileSync } from 'node:child_process';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { get, put } from '@vercel/blob';

const [archiveArg, signatureArg] = process.argv.slice(2);
if (!archiveArg || !signatureArg) throw new Error('Pass the release ZIP and its Sparkle EdDSA archive signature.');
if (!/^[A-Za-z0-9+/]{86}==$/.test(signatureArg)) throw new Error('Invalid EdDSA archive signature.');
const zip = resolve(archiveArg), scratch = await mkdtemp(join(tmpdir(),'sauce-release-'));
const run = (bin,args)=>execFileSync(bin,args,{encoding:'utf8'}).trim();
try {
  run('ditto',['-x','-k',zip,scratch]);
  const app = join(scratch,'Sauce Connect.app');
  run('codesign',['--verify','--deep','--strict',app]);
  run('xcrun',['stapler','validate',app]); run('spctl',['-a','-t','exec',app]);
  const plist = join(app,'Contents','Info.plist'), prop = key=>run('plutil',['-extract',key,'raw',plist]);
  if(prop('CFBundleIdentifier')!=='com.gimmethesauce.connect' || prop('SUFeedURL')!=='https://gimmethesauce.com/api/connect/mac?file=updates') throw new Error('Unexpected app or feed.');
  // The signed bundle supplies the trusted update key. Verify both the publisher
  // and the archive signature before making it available to existing users.
  run('codesign',['--verify','-R','=anchor apple generic and certificate leaf[subject.OU] = "M7D53C4R5R"',app]);
  const pub=Buffer.from(prop('SUPublicEDKey'),'base64');
  if(pub.length!==32)throw new Error('Invalid Sparkle public key.');
  const publicKey=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),pub]),type:'spki',format:'der'});
  const archive=await readFile(zip);
  if(!verify(null,archive,publicKey,Buffer.from(signatureArg,'base64')))throw new Error('Invalid Sparkle release signature.');
  const version=prop('CFBundleShortVersionString'), build=prop('CFBundleVersion');
  if(!/^\d+\.\d+\.\d+$/.test(version)||!/^[1-9]\d{0,9}$/.test(build)) throw new Error('Invalid release version.');
  const prefix='sauce-connect/mac/', path=prefix+'current.json', current=await get(path,{access:'private',useCache:false});
  const old=current?.statusCode===200 ? await new Response(current.stream).json():null;
  const hash=createHash('sha256').update(archive).digest('hex');
  if(old && Number(old.build)>=Number(build)) {
    if(old.build===build && old.sha256===hash) { console.log('This build is already published.'); process.exitCode=0; }
    else throw new Error('Choose a new build number; cannot replace a published update.');
  } else {
    const size=(await stat(zip)).size;
    const feed=`<?xml version="1.0" encoding="utf-8"?><rss version="2.0" xmlns:sparkle="http://www.andymatuschak.org/xml-namespaces/sparkle"><channel><title>Sauce Connect</title><item><title>Sauce Connect ${version}</title><sparkle:version>${build}</sparkle:version><sparkle:shortVersionString>${version}</sparkle:shortVersionString><sparkle:minimumSystemVersion>14.0</sparkle:minimumSystemVersion><enclosure url="https://gimmethesauce.com/api/connect/mac?file=build&amp;version=${build}" sparkle:edSignature="${signatureArg}" length="${size}" type="application/zip"/></item></channel></rss>`;
    const opts={access:'private',addRandomSuffix:false,allowOverwrite:false};
    const archivePath=prefix+build+'/SauceConnect-macOS.zip',feedPath=prefix+build+'/updates.xml';
    // A retry can reuse an identical uploaded archive or feed, never overwrite it.
    async function immutable(name,content,type,expected) {
      const existing=await get(name,{access:'private',useCache:false});
      if(existing?.statusCode===200) {
        const check=createHash('sha256');for await(const part of existing.stream) check.update(part);
        if(check.digest('hex')!==expected)throw new Error('Conflicting immutable release artifact.');
        return;
      }
      await put(name,content,{...opts,contentType:type,multipart:type==='application/zip'});
    }
    await immutable(archivePath,createReadStream(zip),'application/zip',hash);
    await immutable(feedPath,feed,'application/xml',createHash('sha256').update(feed).digest('hex'));
    await put(path,JSON.stringify({version,build,sha256:hash}),{...opts,contentType:'application/json',...(current?{allowOverwrite:true,ifMatch:current.blob.etag}:{})});
    console.log('Published Sauce Connect '+version+' ('+build+')');
  }
} finally {await rm(scratch,{recursive:true,force:true});}
