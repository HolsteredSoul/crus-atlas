// Lossless GLB metadata synchronization for the explicitly frozen 94-entry catalogue.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
import {catalogue} from '../../../../src/catalogue.ts';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../../..'),base=path.join(root,'output/pillars/batch2-baseline-20261105'),stage=path.join(root,'output/pillars/anatomy/staged');
const hash=(b:Buffer)=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync(path.join(root,'src/catalogue.ts'))),'60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557','Frozen catalogue changed');
assert.equal(catalogue.length,94);assert.ok(!catalogue.some(p=>p.id==='plantar_interossei'));
fs.mkdirSync(stage,{recursive:true});
const baseline=fs.readFileSync(path.join(base,'public/models/right-lower-leg.glb'));
const input=fs.readFileSync(path.join(root,'public/models/right-lower-leg.glb'));assert.ok(input.equals(baseline),'Production GLB changed before synchronization');
const jsonSize=input.readUInt32LE(12),doc=JSON.parse(input.subarray(20,20+jsonSize).toString()),before=structuredClone(doc),tail=input.subarray(20+jsonSize),changes:string[]=[];
for(const part of catalogue){const n=doc.nodes.find((n:any)=>n.mesh!==undefined&&n.extras.id===part.id);assert.ok(n,part.id);const previous=JSON.stringify(n.extras);n.extras={...n.extras,...part};if(JSON.stringify(n.extras)!==previous)changes.push(part.id);}
assert.deepEqual(changes.sort(),['abductor_hallucis','extensor_digitorum_brevis','foot_lumbricals']);
const withoutExtras=(d:any)=>({...d,nodes:d.nodes.map(({extras,...n}:any)=>n)});assert.deepEqual(withoutExtras(doc),withoutExtras(before));
const encoded=Buffer.from(JSON.stringify(doc)),padding=(4-encoded.length%4)%4,json=Buffer.concat([encoded,Buffer.alloc(padding,0x20)]),header=Buffer.alloc(20);
input.copy(header,0,0,12);header.writeUInt32LE(20+json.length+tail.length,8);header.writeUInt32LE(json.length,12);header.writeUInt32LE(0x4e4f534a,16);
const result=Buffer.concat([header,json,tail]);assert.ok(result.subarray(20+json.length).equals(tail));
fs.writeFileSync(path.join(stage,'right-lower-leg.glb'),result);fs.writeFileSync(path.join(stage,'catalogue.json'),JSON.stringify(catalogue,null,2)+'\n');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'public/models/manifest.json'),'utf8'));
for(const p of catalogue)assert.deepEqual(manifest.parts[p.id].provenance,p.provenance,'Manifest provenance changed: '+p.id);
const record={date:'2026-11-05',mode:'metadata only; all non-JSON GLB bytes retained',changedEntries:changes,baselineSha256:hash(input),stagedSha256:hash(result),nonJsonChunksSha256:hash(tail),nonJsonChunksIdentical:true,nonExtrasJsonIdentical:true,manifestNeedsChange:false,bytesBefore:input.length,bytesAfter:result.length,catalogueSha256:hash(fs.readFileSync(path.join(root,'src/catalogue.ts')))};
fs.writeFileSync(path.join(out,'batch2-metadata-stage.json'),JSON.stringify(record,null,2)+'\n');console.log(JSON.stringify(record));
