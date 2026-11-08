// Publish only a stapled, Gatekeeper-accepted build. Old immutable archives remain available to Sparkle.
import { execFileSync } from 'node:child_process';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { get, put } from '@vercel/blob';

const [archiveArg, signatureArg] = process.argv.slice(2);
const direct = signatureArg === '--direct';
if (!archiveArg || (!direct && !/^[A-Za-z0-9+/]{86}==$/.test(signatureArg ?? ''))) {
  throw new Error('Pass the release ZIP and its Sparkle EdDSA signature, or --direct for a standalone download.');
}
const zip = resolve(archiveArg), scratch = await mkdtemp(join(tmpdir(),'sauce-release-'));
const run = (bin,args)=>execFileSync(bin,args,{encoding:'utf8'}).trim();
try {
  if (direct) {
    // A direct download must contain only the signed app. It never enters Sparkle's feed.
    const entries = run('zipinfo', ['-1', zip]).split('\n');
    if (entries.some(path => !path.startsWith('Sauce Connect.app/') || path.includes('\\') || path.split('/').includes('..')) ||
        /^l/m.test(run('zipinfo', ['-l', zip]))) throw new Error('Unexpected entry in the standalone Mac archive.');
  }
  run('ditto',['-x','-k',zip,scratch]);
  const app = join(scratch,'Sauce Connect.app');
  run('codesign',['--verify','--deep','--strict',app]);
  run('xcrun',['stapler','validate',app]); run('spctl',['-a','-t','exec',app]);
  const info = JSON.parse(run('plutil',['-convert','json','-o','-',join(app,'Contents','Info.plist')]));
  if (info.CFBundleIdentifier !== 'com.gimmethesauce.connect') throw new Error('Unexpected Mac app.');
  run('codesign',['--verify','-R','=anchor apple generic and certificate 1[field.1.2.840.113635.100.6.2.6] exists and certificate leaf[field.1.2.840.113635.100.6.1.13] exists and certificate leaf[subject.OU] = "M7D53C4R5R"',app]);
  const archive=await readFile(zip);
  if (direct) {
    if (info.SUFeedURL || info.SUPublicEDKey) throw new Error('A Sparkle build requires its archive signature.');
  } else {
    if (info.SUFeedURL !== 'https://gimmethesauce.com/api/connect/mac?file=updates') throw new Error('Unexpected update feed.');
    const pub=Buffer.from(info.SUPublicEDKey ?? '', 'base64');
    if(pub.length!==32)throw new Error('Invalid Sparkle public key.');
    const publicKey=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),pub]),type:'spki',format:'der'});
    if(!verify(null,archive,publicKey,Buffer.from(signatureArg,'base64')))throw new Error('Invalid Sparkle release signature.');
  }
  const version=info.CFBundleShortVersionString, build=info.CFBundleVersion;
  if(!/^\d+\.\d+\.\d+$/.test(version)||!/^[1-9]\d{0,9}$/.test(build)) throw new Error('Invalid release version.');
  const prefix='sauce-connect/mac/', path=prefix+'current.json', current=await get(path,{access:'private',useCache:false});
  const old=current?.statusCode===200 ? await new Response(current.stream).json():null;
  if (old && direct && old.updates !== false) throw new Error('An existing Sparkle channel requires signed updates.');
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
    if (!direct) await immutable(feedPath,feed,'application/xml',createHash('sha256').update(feed).digest('hex'));
    await put(path,JSON.stringify({version,build,sha256:hash,updates:!direct}),{...opts,contentType:'application/json',...(current?{allowOverwrite:true,ifMatch:current.blob.etag}:{})});
    console.log('Published Sauce Connect '+version+' ('+build+')');
  }
} finally {await rm(scratch,{recursive:true,force:true});}
