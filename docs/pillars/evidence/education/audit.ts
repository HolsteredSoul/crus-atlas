import fs from 'node:fs';
import { catalogue } from '../../../../src/catalogue.ts';
import { conditions } from '../../../../src/conditions.ts';
import { layerKey, layerNames } from '../../../../src/layers.ts';

const grouped = new Map<string, string[]>();
for (const p of catalogue) grouped.set(p.description, [...(grouped.get(p.description) ?? []), p.id]);
const queries = ['abductor', 'hallux', 'big toe', 'peroneal', 'plantar fascia', 'plantar aponeurosis', 'ATFL', 'EDB', 'FDB'];
const matches = (query: string) => catalogue.filter(p => `${p.displayName} ${p.latinName ?? ''} ${p.id} ${p.compartment} ${layerNames[layerKey(p)]} ${p.id === 'atfl' ? 'ATFL' : p.id === 'cfl' ? 'CFL' : p.id === 'tp_tendon' ? 'PTTD' : ''}`.toLowerCase().includes(query.toLowerCase())).map(p => p.id);
const binary = fs.readFileSync(new URL('../../../../public/models/right-lower-leg.glb', import.meta.url));
const gltf = JSON.parse(binary.subarray(20, 20 + binary.readUInt32LE(12)).toString('utf8'));
const output = {
  date: '2026-11-05',
  catalogueCount: catalogue.length,
  clinicalCount: conditions.length,
  duplicateDescriptions: [...grouped].filter(([,ids]) => ids.length > 1).map(([description,ids]) => ({description,ids})),
  genericIntrinsicEntries: catalogue.filter(p => p.attachments?.origin === 'Intrinsic foot origin; see source anatomy').map(p => p.id),
  descriptionEqualsAction: catalogue.filter(p => p.description === p.action).map(p => p.id),
  searchResults: Object.fromEntries(queries.map(q => [q,matches(q)])),
  sampleEntries: catalogue.filter(p => ['abductor_hallucis','extensor_digitorum_brevis','cuboid'].includes(p.id)),
  sampleGlbNodes: gltf.nodes.filter((n: any) => ['abductor_hallucis','extensor_digitorum_brevis','cuboid'].includes(n.extras?.id)).map((n: any) => ({name:n.name,mesh:n.mesh,extras:n.extras})),
};
fs.writeFileSync(new URL('./catalogue-audit.json', import.meta.url), JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({count:output.catalogueCount,conditions:output.clinicalCount,duplicates:output.duplicateDescriptions.map(x=>({count:x.ids.length,ids:x.ids})),searchResults:output.searchResults},null,2));
