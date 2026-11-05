// Decode the local Draco payloads directly; no network or new dependency.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../..'),base=path.join(root,'output/pillars/batch2-baseline-20261105');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const output=process.argv[2]||'batch2-preservation-setup.json';
const wrapper=path.join(root,'public/draco/draco_wasm_wrapper.js');
const box={module:{exports:{}},exports:{},require,console,process,Buffer,setTimeout,clearTimeout,WebAssembly,TextDecoder,TextEncoder,__dirname:path.dirname(wrapper),performance};
vm.runInNewContext(fs.readFileSync(wrapper,'utf8'),box,{filename:wrapper});
function glb(file){const b=fs.readFileSync(file);assert.equal(b.toString('utf8',0,4),'glTF');const size=b.readUInt32LE(12);return {json:JSON.parse(b.subarray(20,20+size).toString()),bin:b.subarray(28+size),hash:hash(b)};}
async function main(){
 const draco=await box.module.exports({wasmBinary:fs.readFileSync(path.join(root,'public/draco/draco_decoder.wasm'))});
 const a=glb(path.join(base,'public/models/right-lower-leg.glb')),b=glb(path.join(root,'public/models/right-lower-leg.glb'));
 function decode(doc,node){
  const mesh=doc.json.meshes[node.mesh];return mesh.primitives.map(p=>{
   const ext=p.extensions.KHR_draco_mesh_compression,bv=doc.json.bufferViews[ext.bufferView],payload=doc.bin.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength);
   const d=new draco.Decoder(),g=new draco.Mesh();const status=d.DecodeArrayToMesh(new Int8Array(payload),payload.length,g);assert.ok(status.ok(),status.error_msg());
   const n=g.num_faces()*3,ptr=draco._malloc(n*4);d.GetTrianglesUInt32Array(g,n*4,ptr);const indices=Buffer.from(new Uint8Array(draco.HEAPF32.buffer,ptr,n*4));draco._free(ptr);
   const attributes={};for(const [name,id] of Object.entries(ext.attributes)){
    const att=d.GetAttributeByUniqueId(g,id),length=g.num_points()*att.num_components(),ptr=draco._malloc(length*4);
    d.GetAttributeDataArrayForAllPoints(g,att,draco.DT_FLOAT32,length*4,ptr);
    const data=Buffer.from(new Uint8Array(draco.HEAPF32.buffer,ptr,length*4));draco._free(ptr);
    attributes[name]={components:att.num_components(),values:length,sha256:hash(data)};
   }
   const result={payloadSha256:hash(payload),points:g.num_points(),triangles:g.num_faces(),indicesSha256:hash(indices),attributes};draco.destroy(g);draco.destroy(d);return result;
  });
 }
 function transforms(doc){
  const result={};function walk(index,chain){const n=doc.json.nodes[index],local={matrix:n.matrix??null,translation:n.translation??null,rotation:n.rotation??null,scale:n.scale??null};const next=[...chain,local];if(n.mesh!==undefined)result[n.extras.id]=next;for(const c of n.children??[])walk(c,next);}
  for(const r of doc.json.scenes[doc.json.scene??0].nodes)walk(r,[]);return result;
 }
 const ta=transforms(a),tb=transforms(b),rows={};
 for(const node of a.json.nodes.filter(n=>n.mesh!==undefined)){
  const id=node.extras.id,target=b.json.nodes.find(n=>n.mesh!==undefined&&n.extras?.id===id);assert.ok(target,id);
  const before=decode(a,node),after=decode(b,target);assert.deepEqual(after,before,id+' decoded/payload changed');assert.deepEqual(tb[id],ta[id],id+' transform changed');
  for(const key of ['id','type','compartment','laterality','group','parentGroup','provenance','source','sourceObjects','representation'])assert.deepEqual(target.extras[key],node.extras[key],id+' source identity '+key);
  rows[id]={decodedTopologyPositionsColoursNormalsIdentical:true,primitivePayloadsIdentical:true,transformsIdentical:true,primitives:before};
 }
 const protectedFiles={};for(const file of ['src/landmarks.json','src/conditions.ts','public/models/partition-audit.json']){const old=fs.readFileSync(path.join(base,file)),now=fs.readFileSync(path.join(root,file));assert.ok(now.equals(old),file);protectedFiles[file]=hash(now);}
 const result={date:'2026-11-05',baselineGlb:a.hash,currentGlb:b.hash,originalMeshes:Object.keys(rows).length,currentMeshes:b.json.nodes.filter(n=>n.mesh!==undefined).length,allOriginalDecodedArraysAndTransformsIdentical:true,sourceIdentifiersAndProvenanceUnchanged:true,protectedFiles,meshes:rows};
 fs.writeFileSync(path.join(__dirname,output),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({originalMeshes:result.originalMeshes,currentMeshes:result.currentMeshes,allOriginalDecodedArraysAndTransformsIdentical:true,output}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
