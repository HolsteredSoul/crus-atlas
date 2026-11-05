"""Verify evidence consistency and the frozen production bytes at handoff."""
import hashlib,json,re,struct,math
from pathlib import Path
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[4]
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
a=json.loads((OUT/'fhb-audit.json').read_text())
g=json.loads((ROOT/'output/pillars/anatomy/batch3/geometry.json').read_text())
assert a['preservationBefore']==a['preservationAfter']
current={p:sha(ROOT/p) for p in a['preservationBefore']}
assert current==a['preservationBefore']
assert a['registrationControl']['maxVertexDifferenceMm']==0
assert len(g['atlas'])==94
assert [(len(g['candidates'][k]['points']),len(g['candidates'][k]['faces'])) for k in ['medial','lateral']]==[(259,514),(481,966)]
meshes=g['atlas']|g['candidates'];pair_count=0
for head,r in a['candidates'].items():
    assert len(r['screen'])==95
    m=meshes[head]
    for target,v in r['interfaces'].items():
        t=meshes[target]
        for pair in v['pairs']:
            assert m['triangleToPolygon'][pair['sourceTriangle']]==pair['sourcePolygon']
            assert t['triangleToPolygon'][pair['targetTriangle']]==pair['targetPolygon']
            pair_count+=1
        for s in v['insideSamples']:
            actual=m['points'][s['index']] if s['kind']=='vertex' else [sum(m['points'][j][axis] for j in m['faces'][s['index']])/len(m['faces'][s['index']]) for axis in range(3)]
            assert math.dist(actual,s['point'])<2e-5
            assert sum(s['votes'])>=2
unresolved=json.loads((ROOT/'assets/unresolved.json').read_text())
assert 'plantar_interossei' in json.dumps(unresolved)
assert 'plantar_interossei' not in (ROOT/'assets/supplements.json').read_text()
report=ROOT/'docs/pillars/anatomy.md';links=[]
for link in re.findall(r'\]\(([^)]+)\)',report.read_text(encoding='utf-8')):
    if '://' in link or link.startswith('#'):continue
    path=(report.parent/link.split('#')[0]).resolve()
    if path != OUT/'final-check.json':assert path.exists(),link
    links.append(link)
pngs=sorted(OUT.glob('*.png'));assert len(pngs)==12
sizes={}
for p in pngs:
    data=p.read_bytes();assert data[:8]==b'\x89PNG\r\n\x1a\n'
    sizes[p.name]=list(struct.unpack('>II',data[16:24]))
result={'date':'2026-11-05','decision':'withhold unchanged FHB source pair from integration',
        'productionFiles':current,'all11ProtectedFilesUnchanged':len(current)==11,
        'plantarInterosseiStillUnresolvedAndNotSupplemented':True,
        'screenedAcceptedMeshesPerHead':94,'sourceTargetTrianglePairsChecked':pair_count,
        'reportLocalLinksChecked':len(links),'figures':sizes,
        'evidenceSha256':{p.name:sha(p) for p in sorted(OUT.iterdir()) if p.suffix in ['.py','.png','.json'] and p.name!='final-check.json'},
        'limits':'Evidence-only verification; no production export, app tests, browser interaction or clinical validation.'}
(OUT/'final-check.json').write_text(json.dumps(result,indent=2))
assert all((report.parent/link.split('#')[0]).resolve().exists() for link in links)
print(json.dumps({k:v for k,v in result.items() if k not in ['productionFiles','evidenceSha256','figures']}))
