import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Box3, Group, Mesh, Vector3 } from 'three';
import core from '../assets/forearm.json';
import soft from '../assets/forearm-soft.json';
import neurovascular from '../assets/forearm-neurovascular.json';
import palm from '../assets/authored/forearm-palmar-interossei.json';
import repairs from '../assets/review/forearm-repairs.json';
import source from '../assets/source.json';
import { byId as legById, type Part } from '../src/catalogue.ts';
import { forearmCatalogue } from '../src/forearm.ts';
import { explodeOffsets } from '../src/layout.ts';
import { validateModel } from '../src/model.ts';
import { conditions, forearmConditions } from '../src/conditions.ts';
import audit from '../assets/review/forearm-accuracy.json';
import registration from '../assets/review/forearm-clinical-registration.json';
import landmarks from '../src/forearm-landmarks.json';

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

const registry=[...core,...soft,...neurovascular];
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
 assert.deepEqual(manifest.additionalSource,palm.source);
 assert.equal(manifest.license,source.license);
 assert.ok(gltf.extensionsRequired.includes('KHR_draco_mesh_compression'));
 for(const {id,sources} of registry){
  const part=forearmCatalogue.find(p=>p.id===id)!;
  const record=manifest.parts[id];
  const node=nodes.find(n=>n.extras.id===id)!;
  assert.ok(!legById.has(id),id);
  assert.equal(part.laterality,'right',id);
  if(id==='hand_palmar_interossei')assert.deepEqual(sources,['Palmar interossei muscles.r','BodyParts3D 4.3/FJ1511']);
  else assert.ok(sources.length&&sources.every(name=>name.endsWith('.r')),id);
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
  assert.ok(positions.max[1]<=535.01 && positions.min[1]>=0,id);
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
 for(const p of items.filter(p=>p.type==='muscle'&&p.compartment==='hand'))assert.ok(offsets.get(p.id)!.length()>0,p.id);
 for(const p of items.filter(p=>p.type==='bone')) assert.equal(offsets.get(p.id)!.length(),0,p.id);
});

test('both clinical explorers have separate, sourced cards and selectable related structures',()=>{
 const ids=new Set(forearmConditions.map(c=>c.id));
 assert.equal(ids.size,forearmConditions.length);
 assert.deepEqual(ids,new Set(Object.keys(landmarks)));
 assert.ok(conditions.every(c=>!ids.has(c.id)));
 assert.deepEqual(Object.fromEntries(['elbow','forearm','wrist_hand'].map(area=>
  [area,forearmConditions.filter(c=>c.area===area).length])),{elbow:6,forearm:4,wrist_hand:10});
 const parts=new Set(forearmCatalogue.map(p=>p.id));
 for(const c of forearmConditions){
  assert.ok(['Anterior','Posterior','Medial','Lateral'].includes(c.view),c.id);
  assert.ok([c.shortName,c.title,c.region,c.mechanism,c.landmarkLabel,c.landmark,c.illustration,c.ultrasound,c.mri,c.lookAlikes].every(s=>s?.trim()),c.id);
  assert.ok(c.sources.length && c.sources.every(s=>s.title.trim()&&new URL(s.url).protocol==='https:'),c.id);
  assert.ok(c.parts.every(id=>parts.has(id)),c.id);
  assert.ok(c.transparentParts?.every(id=>c.parts.includes(id))??true,c.id);
  assert.equal(c.parts[0],c.markers[0].partId,c.id);
  assert.ok(c.markers.every(m=>m.kind===c.kind&&c.parts.includes(m.partId)),c.id);
 }
 for(const [id,nerve] of Object.entries({carpal_tunnel:'median_nerve',pronator_syndrome:'median_nerve',cubital_tunnel:'ulnar_nerve',radial_tunnel:'deep_radial_nerve'})){
  const card=forearmConditions.find(c=>c.id===id)!;
  assert.equal(card.markers[0].partId,nerve);
  assert.equal(registration.regions[id as keyof typeof registration.regions][0].tissue,'nerve');
 }
 assert.equal(forearmConditions.find(c=>c.id==='de_quervain')!.markers.length,2);
});

test('forearm repairs have surface evidence and the expanded anatomy retains its verified sources',()=>{
 const ids=new Map(forearmCatalogue.map(p=>[p.id,p]));
 for(const key of ['hand_lumbricals','hand_dorsal_interossei','hand_palmar_interossei','biceps_brachii','triceps_brachii',
  'antebrachial_fascia','palmar_aponeurosis','elbow_capsule','elbow_ulnar_collateral','distal_radioulnar_disc',
  'radial_artery','ulnar_artery','basilic_vein','cephalic_vein','median_nerve','ulnar_nerve','radial_nerve',
  'apl_epb_sheath','radial_extensor_sheath','epl_sheath','ed_ei_sheath','edm_sheath','ecu_sheath','common_flexor_sheath'])
  assert.ok(ids.has(key),key);
 const fitted=new Set([...Object.keys(repairs.contacts),...Object.keys(repairs.bones),...Object.keys(repairs.supports),
  ...Object.keys(repairs.interfaces.changes),...Object.keys(repairs.exportMargins),...Object.keys(repairs.neighbours),
  ...Object.keys(repairs.ulnarBranches),'flexor_retinaculum','extensor_retinaculum']);
 assert.deepEqual(new Set(forearmCatalogue.filter(p=>p.provenance?.kind==='authored_reconstruction').map(p=>p.id)),fitted);
 assert.deepEqual(new Set(Object.keys(audit.editedFaces)),fitted);
 const bones=forearmCatalogue.filter(p=>p.type==='bone').length;
 assert.equal(audit.decodedGLB.pairsCheckedAgainstBones,bones*(ids.size-bones)+bones*(bones-1)/2);
 assert.deepEqual(audit.deepestSamples,[]);
 assert.ok(Object.keys(audit.intersectingPartPairs).every(k=>!k.split('/').includes('bone')));
 assert.equal(audit.decodedGLB.selections,ids.size);
 assert.equal(audit.decodedGLB.boneIntersections,0);
 assert.equal(audit.decodedGLB.markers,forearmConditions.flatMap(c=>c.markers).length);
 assert.ok(audit.decodedGLB.maxMarkerErrorMM<.025);
 for(const [key,change] of Object.entries(repairs.contacts)){
  assert.ok(change.movedVertices>0 && change.maxShiftMM>0,key);
  assert.ok(Object.values(change.boneTrianglePairsBefore).some(n=>n>0),key);
  assert.equal(change.boneTrianglePairsAfter,0,key);
 }
 assert.equal(repairs.duplicateUlnarDigitalFacesRemoved,audit.repeatedSourceFaces.ulnar_palmar_digital_nerves);
 assert.ok(!('extensor_carpi_radialis_longus' in audit.openEdgeVerticesMM));
 for(const band of [audit.targets.flexor_retinaculum, audit.targets.extensor_retinaculum]){
  for(const [key,[distance,pairs]] of Object.entries(band)){
   if(key!=='extensor_retinaculum')assert.ok(distance<.15,key);
   assert.equal(pairs,0,key);
  }
 }
 for(const [distance,pairs] of [audit.targets.extensor_indicis.finger_2_distal,
  audit.targets.extensor_digitorum.finger_3_distal,audit.targets.extensor_digitorum.finger_4_distal,
  audit.targets.extensor_digitorum.finger_5_distal]){
  assert.ok(distance<.6);
  assert.equal(pairs,0);
 }
 assert.ok(audit.targets.extensor_digiti_minimi.extensor_digitorum[1]>0);
});

test('registered palm retains index, ring and little finger courses in the editable and decoded arm',()=>{
 const file=readFileSync(new URL('../assets/authored/forearm-palmar-interossei.json',import.meta.url),'utf8');
 assert.equal(createHash('sha256').update(file.replace(/\r\n/g,'\n')).digest('hex'),audit.handSHA256);
 assert.equal(palm.source.id,'FJ1511');
 assert.deepEqual(palm.parts.map(p=>p.digit),[2,4]);
 assert.ok(!('hand_palmar_interossei' in audit.openEdgeVerticesMM));
 for(const courses of [audit.palmarInterossei,audit.palmarInterosseiGLB]){
  assert.deepEqual(Object.keys(courses),['2','4','5']);
  for(const course of Object.values(courses)){
   assert.ok(course.vertices>0 && course.metacarpalMM<.6 && course.proximalPhalanxMM<.6);
  }
 }
});

test('reviewed muscle contacts improve on export and cleared interfaces stay clear',()=>{
 assert.deepEqual(Object.keys(audit.muscleInterfacesGLB).sort(),Object.keys(repairs.interfaces.pairs).sort());
 for(const [key,{before,after}] of Object.entries(repairs.interfaces.pairs)){
  const n=audit.muscleInterfacesGLB[key as keyof typeof audit.muscleInterfacesGLB];
  assert.ok(after.trianglePairs<before.trianglePairs && n<before.trianglePairs,key);
  if(!after.trianglePairs)assert.equal(n,0,key);
 }
 assert.equal(audit.muscleInterfacesGLB['extensor_carpi_ulnaris/flexor_carpi_ulnaris'],0);
 assert.equal(audit.muscleInterfacesGLB['extensor_carpi_radialis_longus/extensor_pollicis_brevis'],0);
 assert.ok(audit.clearedNeighbours.includes('superficial_ulnar_nerve/radiocarpal_capsule'));
 for(const gaps of [audit.wristBranchGapsMM.editable,audit.wristBranchGapsMM.decoded]){
  assert.ok(Math.max(gaps.ulnar_nerve,gaps.deep_ulnar_nerve,gaps.ulnar_palmar_digital_nerves)<.05);
 }
 for(const change of [...Object.values(repairs.bones),...Object.values(repairs.supports),
  ...Object.values(repairs.neighbours),...Object.values(repairs.ulnarBranches),
  ...Object.values(repairs.interfaces.changes),...Object.values(repairs.exportMargins)]){
  assert.ok(change.movedVertices>0 && change.minProjectedAreaRatio>.34);
 }
});

test('forearm clinical markers match reviewed source faces and the audited GLB',()=>{
 const glb=readFileSync(new URL('../public/models/right-forearm.glb',import.meta.url));
 const digest=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
 assert.equal(digest(glb),registration.glbSha256);
 assert.equal(digest(glb.subarray(28+glb.readUInt32LE(12))),audit.glbBinSHA256);
 assert.equal(audit.sourceSHA256,source.sha256);
 assert.deepEqual(new Set(Object.keys(registration.regions)),new Set(forearmConditions.map(c=>c.id)));
 for(const card of forearmConditions){
  const faces=registration.regions[card.id as keyof typeof registration.regions];
  assert.equal(card.markers.length,faces.length,card.id);
  card.markers.forEach((m,i)=>{
   const face=faces[i],part=manifest.parts[m.partId];
   assert.equal(m.partId,face.partId,card.id);
   assert.deepEqual(m.position,face.position,card.id);
   assert.ok(m.scale.every(n=>n>0&&Number.isFinite(n)),card.id);
   assert.ok(m.position.every((n,k)=>n>=part.min[k]-.001&&n<=part.max[k]+.001),card.id);
   assert.ok(Number.isInteger(face.sourceFace)&&face.sourceFace>=0&&face.sourceFace<part.polygons,card.id);
   const distance=new Vector3(...m.position).distanceTo(new Vector3(...face.target));
   assert.ok(Math.abs(distance-face.targetDistanceMm)<.001&&distance<=5,card.id);
   if(m.kind==='tendinopathy'||m.kind==='rupture'||card.id==='de_quervain')assert.equal(face.tissue,'tendon',card.id);
  });
 }
});
