// Independent preservation checks against the pre-batch snapshot, not prose snapshots.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../../..');
const baseline = path.join(root, 'output/pillars/batch2-baseline-20261105');
const read = (base, name) => fs.readFileSync(path.join(base, name));
const json = (base, name) => JSON.parse(read(base, name).toString('utf8').replace(/^\uFEFF/, ''));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function glb(base) {
  const bytes = read(base, 'public/models/right-lower-leg.glb');
  assert.equal(bytes.readUInt32LE(0), 0x46546c67);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  let document, binary;
  for (let offset = 12; offset < bytes.length;) {
    const length = bytes.readUInt32LE(offset), type = bytes.readUInt32LE(offset + 4);
    const chunk = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 0x4e4f534a) document = JSON.parse(chunk.toString('utf8'));
    if (type === 0x004e4942) binary = chunk;
    offset += 8 + length;
  }
  const parents = new Map();
  document.nodes.forEach((node, index) => (node.children || []).forEach(child => parents.set(child, index)));
  const chain = index => {
    const n = document.nodes[index];
    const own = { matrix: n.matrix, translation: n.translation, rotation: n.rotation, scale: n.scale };
    return parents.has(index) ? [...chain(parents.get(index)), own] : [own];
  };
  const parts = new Map();
  document.nodes.forEach((node, index) => {
    if (node.mesh === undefined) return;
    const primitives = document.meshes[node.mesh].primitives.map(primitive => {
      const draco = primitive.extensions.KHR_draco_mesh_compression;
      const view = document.bufferViews[draco.bufferView];
      const bytes = binary.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength);
      return { payloadSha256: hash(bytes), dracoAttributes: draco.attributes, mode: primitive.mode,
        attributes: Object.fromEntries(Object.entries(primitive.attributes).map(([key, value]) => [key, document.accessors[value]])),
        indices: document.accessors[primitive.indices] };
    });
    parts.set(node.extras.id, { extras: node.extras, transforms: chain(index), primitives });
  });
  return { bytes, binary, parts };
}
const old = glb(baseline), current = glb(root);
const added = [...current.parts.keys()].filter(id => !old.parts.has(id));
assert.deepEqual(added, [], 'Batch 2 releases teaching metadata only; the candidate failed its geometry gate');
assert.equal(current.parts.size, old.parts.size, 'Part membership changed');
assert.equal(hash(current.binary), hash(old.binary), 'Binary model payload changed during metadata-only synchronization');
const manifestBefore = json(baseline, 'public/models/manifest.json');
const manifestAfter = json(root, 'public/models/manifest.json');
assert.deepEqual(manifestAfter.sourcePin, manifestBefore.sourcePin);
assert.equal(manifestAfter.license, manifestBefore.license);
for (const [id, before] of old.parts) {
  const after = current.parts.get(id);
  assert.ok(after, `Original part removed: ${id}`);
  assert.deepEqual(after.transforms, before.transforms, `Transform drift: ${id}`);
  assert.deepEqual(after.primitives, before.primitives, `Compressed geometry/accessor drift: ${id}`);
  for (const field of ['id', 'type', 'compartment', 'laterality', 'group', 'parentGroup', 'defaultHidden', 'colourTissue'])
    assert.deepEqual(after.extras[field], before.extras[field], `Identity/default drift: ${id}.${field}`);
  for (const field of ['sources', 'vertices', 'polygons', 'min', 'max'])
    assert.deepEqual(manifestAfter.parts[id][field], manifestBefore.parts[id][field], `Manifest geometry drift: ${id}.${field}`);
}
for (const name of ['src/landmarks.json', 'src/conditions.ts']) assert.equal(hash(read(root, name)), hash(read(baseline, name)), `Unexpected marker/clinical change: ${name}`);
assert.deepEqual(json(root, 'public/models/partition-audit.json'), json(baseline, 'public/models/partition-audit.json'));
const { glbSha256: oldHash, ...registrationBefore } = json(baseline, 'assets/review/foot-clinical-registration.json');
const { glbSha256: newHash, ...registrationAfter } = json(root, 'assets/review/foot-clinical-registration.json');
assert.deepEqual(registrationAfter, registrationBefore, 'Registration changed beyond GLB fingerprint');
assert.equal(oldHash, hash(old.bytes));
assert.equal(newHash, hash(current.bytes));
const result = { date: new Date().toISOString(), originalPartsPreserved: old.parts.size, currentParts: current.parts.size, added, unchangedBinaryPayload: true, unchangedCompressedPrimitivesAndTransforms: true, unchangedMarkersAndClinicalData: true, modelSha256: newHash };
fs.writeFileSync(path.join(__dirname, 'batch2-contract.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
