import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Box3, Group, Mesh, Vector3 } from 'three';
import registry from '../assets/forearm.json';
import source from '../assets/source.json';
import { byId as legById, type Part } from '../src/catalogue.ts';
import { forearmCatalogue } from '../src/forearm.ts';
import { explodeOffsets } from '../src/layout.ts';
import { validateModel } from '../src/model.ts';

function readModel(file:string) {
 const bytes=readFileSync(new URL(`../public/models/${file}`,import.meta.url));
 assert.equal(bytes.readUInt32LE(0),0x46546c67);
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString('utf8'));
 const nodes:{mesh:number;extras:Part}[]=gltf.nodes.filter((n:{mesh?:number})=>n.mesh!==undefined);
 const root=new Group();
 for(const node of nodes) root.add(Object.assign(new Mesh(),{userData:node.extras}));
 return {gltf,nodes,root};
}

const manifest=JSON.parse(readFileSync(new URL('../public/models/forearm-manifest.json',import.meta.url),'utf8'));
const items=forearmCatalogue.map(({id,type,compartment})=>{
 const {min,max}=manifest.parts[id];
 const box=new Box3(new Vector3(...min),new Vector3(...max));
 return {id,type,compartment,center:box.getCenter(new Vector3()),size:box.getSize(new Vector3())};
});

test('forearm and leg validators reject swapped models and an incomplete forearm',()=>{
 const {root}=readModel('right-forearm.glb');
 const meshes=validateModel(root,forearmCatalogue);
 assert.equal(meshes.size,forearmCatalogue.length);
 assert.throws(()=>validateModel(root),/Unknown/);
 assert.throws(()=>validateModel(readModel('right-lower-leg.glb').root,forearmCatalogue),/Unknown/);
 const radius=meshes.get('radius');
 assert.ok(radius);
 root.remove(radius);
 assert.throws(()=>validateModel(root,forearmCatalogue),/Missing parts: radius/);
});

test('forearm Draco meshes, teaching metadata and provenance match the right-side registry',()=>{
 const {gltf,nodes}=readModel('right-forearm.glb');
 const ids=new Set(registry.map(p=>p.id));
 assert.equal(ids.size,registry.length);
 const objects=registry.flatMap(p=>p.sources);
 assert.equal(new Set(objects).size,objects.length,'Repeated forearm source object');
 assert.deepEqual(new Set(Object.keys(manifest.parts)),ids);
 assert.deepEqual(new Set(forearmCatalogue.map(p=>p.id)),ids);
 assert.deepEqual(manifest.sourcePin,source);
 assert.equal(manifest.license,source.license);
 assert.ok(gltf.extensionsRequired.includes('KHR_draco_mesh_compression'));
 for(const {id,sources} of registry){
  const part=forearmCatalogue.find(p=>p.id===id)!;
  const record=manifest.parts[id];
  const node=nodes.find(n=>n.extras.id===id)!;
  assert.ok(!legById.has(id),id);
  assert.equal(part.laterality,'right',id);
  assert.ok(sources.length&&sources.every(name=>name.endsWith('.r')),id);
  assert.deepEqual(record.sources,sources,id);
  assert.ok(part.provenance&&record.polygons>0&&record.vertices>0,id);
  assert.equal(part.provenance.source,sources.join(' + '),id);
  assert.ok(part.teachingReferences?.length&&part.coverage?.trim(),id);
  for(const ref of part.teachingReferences){
   assert.ok(ref.title.trim(),id);
   assert.equal(new URL(ref.url).protocol,'https:',id);
  }
  assert.deepEqual(record.provenance,part.provenance,id);
  for(const key of ['description','action','attachments','teachingReferences','coverage','provenance'] as const)
   assert.deepEqual(node.extras[key],part[key],`${id}: stale ${key}`);
  const {primitives}=gltf.meshes[node.mesh];
  assert.equal(primitives.length,1,id);
  const [primitive]=primitives;
  assert.ok(primitive.extensions.KHR_draco_mesh_compression,id);
  assert.ok(primitive.attributes.COLOR_0!==undefined,id);
  const positions=gltf.accessors[primitive.attributes.POSITION];
  assert.ok(positions.count>0&&[...positions.min,...positions.max].every(Number.isFinite),id);
  // Allow sub-millimetre rounding between the Blender manifest and GLB accessors.
  for(const bound of ['min','max']) for(let axis=0;axis<3;axis++)
   assert.ok(Math.abs(positions[bound][axis]-record[bound][axis])<.05,`${id}: ${bound} axis ${axis}`);
 }
});

test('right forearm keeps its lateral radius and separates flexors from extensors',()=>{
 const centers=new Map(items.map(p=>[p.id,p.center]));
 assert.ok(centers.get('radius')!.x<centers.get('ulna')!.x);
 assert.ok(centers.get('finger_1_distal')!.x<centers.get('finger_5_distal')!.x);
 const proximalOrder=['humerus_distal','radius','scaphoid','metacarpal_3','finger_3_distal'];
 const heights=proximalOrder.map(id=>centers.get(id)!.y);
 assert.ok(heights.every((height,i)=>i===0||height<heights[i-1]));
 const offsets=explodeOffsets(items,'compartment');
 assert.ok(offsets.get('flexor_carpi_radialis')!.z>0);
 assert.ok(offsets.get('extensor_digitorum')!.z<0);
 for(const p of items.filter(p=>p.type==='bone')) assert.equal(offsets.get(p.id)!.length(),0,p.id);
});
