const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../../..'),base=path.join(root,'output/pillars/batch2-baseline-20261105');
const read=p=>fs.readFileSync(path.join(root,p));
const report=path.resolve(__dirname,'../../anatomy.md');
const links=[...fs.readFileSync(report,'utf8').matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]).filter(s=>!s.startsWith('http'));
for(const link of links)assert.ok(fs.existsSync(path.resolve(path.dirname(report),link)),link);
const old=JSON.parse(fs.readFileSync(path.join(base,'assets/unresolved.json'))),current=JSON.parse(read('assets/unresolved.json'));
for(const record of old)assert.deepEqual(current.find(r=>r.candidate===record.candidate),record);
assert.ok(current.some(r=>r.candidate==='foot_lumbricals'));
assert.ok(current.some(r=>r.candidate==='plantar_interossei'&&r.status.startsWith('withheld')));
assert.ok(!JSON.parse(read('assets/supplements.json')).some(r=>r.id==='plantar_interossei'));
const hashes={};for(const p of ['src/conditions.ts','src/landmarks.json','assets/supplements.json']){assert.ok(read(p).equals(fs.readFileSync(path.join(base,p))),p);hashes[p]=crypto.createHash('sha256').update(read(p)).digest('hex');}
const a=JSON.parse(read('docs/pillars/evidence/anatomy/batch2-interface-audit.json'));
assert.equal(Object.keys(a.screen).length,94);
const figures=fs.readdirSync(__dirname).filter(n=>n.startsWith('batch2-interface-')&&n.endsWith('.png'));assert.equal(figures.length,6);
const result={date:'2026-11-05',gate:'withheld',localLinksChecked:links.length,interfaces:6,screenedMeshes:94,originalGapRecordsUnchanged:true,protectedHashes:hashes};
fs.writeFileSync(path.join(__dirname,'batch2-evidence-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
