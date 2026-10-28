import { mkdir, readdir, copyFile } from 'node:fs/promises';
const source = new URL('../node_modules/@huggingface/transformers/dist/',import.meta.url);
const dest = new URL('../public/speech/',import.meta.url);
await mkdir(dest,{recursive:true});
for(const name of await readdir(source)) {
  if(name === 'transformers.min.js' || /^ort-.*\.(wasm|mjs)$/.test(name)) await copyFile(new URL(name,source),new URL(name,dest));
}
console.log('Prepared local speech runtime');

const ort = new URL('../node_modules/onnxruntime-web/dist/',import.meta.url);
for(const name of await readdir(ort)) {
  if(/^ort-.*\.(wasm|mjs)$/.test(name)) await copyFile(new URL(name,ort),new URL(name,dest));
}
