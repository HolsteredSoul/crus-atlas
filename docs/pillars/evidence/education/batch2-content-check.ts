import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { catalogue } from '../../../../src/catalogue.ts';

const root = new URL('../../../../', import.meta.url);
const baseline = new URL('output/pillars/batch2-baseline-20261105/', root);
const temporary = new URL('output/pillars/education/batch2-before.ts', root);
const source = fs.readFileSync(new URL('src/catalogue.ts', baseline), 'utf8')
  .replace('../assets/supplements.json',new URL('assets/supplements.json',baseline).href)
  .replace('./tissue-palette.json',new URL('src/tissue-palette.json',root).href);
fs.mkdirSync(new URL('output/pillars/education/', root),{recursive:true});
fs.writeFileSync(temporary,source);
const { catalogue: before } = await import(temporary.href);
const targets = new Set(['abductor_hallucis','extensor_digitorum_brevis','foot_lumbricals']);
const current = new Map(catalogue.map(p=>[p.id,p]));
const identityKeys = ['id','type','compartment','laterality','group','parentGroup','provenance'] as const;
const normalize = (value:unknown) => JSON.parse(JSON.stringify(value));
for(const old of before){
  const part=current.get(old.id);assert.ok(part,old.id);
  if(!targets.has(old.id))assert.deepEqual(normalize(part),normalize(old),`Unexpected change to ${old.id}`);
  else for(const key of identityKeys)assert.deepEqual(part[key],old[key],`${old.id}.${key}`);
}
const entries=catalogue.filter(p=>targets.has(p.id));
assert.equal(entries.length,3);assert.equal(current.size,catalogue.length);
for(const part of entries){
  assert.ok(part.coverage && part.teachingReferences?.length);
  for(const reference of part.teachingReferences){assert.ok(reference.title.trim());assert.equal(new URL(reference.url).protocol,'https:');}
}
const binary=fs.readFileSync(new URL('public/models/right-lower-leg.glb',root));
const gltf=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)).toString('utf8'));
const mismatches=gltf.nodes.filter((n:any)=>n.mesh!==undefined&&current.get(n.extras.id)?.displayName!==n.extras.displayName).map((n:any)=>({id:n.extras.id,exported:n.extras.displayName,catalogue:current.get(n.extras.id)?.displayName}));
const content=JSON.stringify(entries,null,2)+'\n';
const result={
  status:'content-ready; coordinated export and integrated browser verification pending',
  checkedAtUtc:new Date().toISOString(),
  catalogueSha256:createHash('sha256').update(fs.readFileSync(new URL('src/catalogue.ts',root))).digest('hex'),
  teachingEntriesSha256:createHash('sha256').update(content).digest('hex'),
  baselineCount:before.length,currentCount:catalogue.length,
  unchangedBaselineEntries:before.filter((p:any)=>!targets.has(p.id)).length,
  addedByOtherPillars:catalogue.filter(p=>!before.some((old:any)=>old.id===p.id)).map(p=>p.id),
  expectedPendingExportDisplayNameMismatches:mismatches,
  checks:['Original IDs preserved','91 non-target baseline entries compared without changing their content','Target classification and provenance unchanged','Teaching references have titles and HTTPS URLs','Coverage present for all three edited entries'],
  entries
};
fs.writeFileSync(new URL('./batch2-content-ready.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,entries:entries.map(p=>({id:p.id,displayName:p.displayName,references:p.teachingReferences?.length}))},null,2));
