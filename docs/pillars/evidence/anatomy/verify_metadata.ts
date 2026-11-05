import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {catalogue} from '../../../../src/catalogue.ts';
import {conditions} from '../../../../src/conditions.ts';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../../..');
const read=(p:string)=>fs.readFileSync(path.join(root,p));
const glb=read('public/models/right-lower-leg.glb');
const data=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString('utf8'));
const nodes=data.nodes.filter((n:any)=>n.mesh!==undefined);
assert.equal(nodes.length,catalogue.length);
for(const part of catalogue){
 const node=nodes.find((n:any)=>n.extras?.id===part.id);assert.ok(node,part.id);
 for(const key of ['displayName','type','compartment','laterality','group','parentGroup'] as const)assert.equal(node.extras[key],part[key],part.id+':'+key);
 assert.equal(node.extras.provenance.kind,part.provenance?.kind,part.id);
 assert.equal(node.extras.provenance.source,part.provenance?.source,part.id);
 for(const p of data.meshes[node.mesh].primitives){assert.ok(p.extensions?.KHR_draco_mesh_compression);assert.ok(p.attributes.COLOR_0!==undefined);}
}
assert.equal(new Set(nodes.map((n:any)=>n.extras.id)).size,catalogue.length);
for(const c of conditions)for(const m of c.markers)assert.ok(catalogue.some(p=>p.id===m.partId),c.id);
const audit=JSON.parse(read('docs/pillars/evidence/anatomy/geometry-audit.json').toString());
const manifest=JSON.parse(read('public/models/manifest.json').toString());
for(const p of catalogue){
 const a=audit.atlas[p.id],b=manifest.parts[p.id];assert.equal(a.polygons,b.polygons,p.id);assert.equal(a.vertices,b.vertices,p.id);
 for(const key of ['min','max'])for(let i=0;i<3;i++)assert.ok(Math.abs(a[key][i]-b[key][i])<.001,p.id+' bounds');
}
const partition=JSON.parse(read('assets/review/dattl-source-partition.json').toString());
const component=audit.candidates['Tibionavicular ligament.r'].components.find((c:any)=>c.polygons===28);
assert.deepEqual(component.faceIndices,partition.faceIndices);
const hashes=Object.fromEntries(['public/models/right-lower-leg.glb','assets/generated/crus-atlas.blend','src/landmarks.json'].map(p=>[p,crypto.createHash('sha256').update(read(p)).digest('hex')]));
const summary={date:'2026-11-05',catalogue:catalogue.length,clinicalCards:conditions.length,markerCount:conditions.reduce((n,c)=>n+c.markers.length,0),checks:['Exact GLB metadata membership and provenance','Draco and COLOR_0 on every primitive','Accepted collection counts/bounds match manifest','Marker target IDs exist','Interpreted dATTL 28-face membership matches pin'],hashes};
fs.writeFileSync(path.join(out,'metadata-recheck.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));
