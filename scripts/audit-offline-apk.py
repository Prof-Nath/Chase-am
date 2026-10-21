"""Structural offline audit; does not execute Android, WebGL or audio."""
import argparse, base64, hashlib, json, pathlib, re, struct, zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('apk', type=pathlib.Path)
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parents[1]
with zipfile.ZipFile(args.apk) as apk:
    assert apk.testzip() is None, 'APK CRC failed'
    html = apk.read('assets/index.html')
assert html == (root/'dist/CHASE-AM-3D-Prototype.html').read_bytes(), 'APK game differs from current standalone build'
text = html.decode('utf-8')
external = re.findall(r'<(?:script|link|img|audio|video|source|iframe)\b[^>]*\b(?:src|href)\s*=\s*[\"\x27]([^\"\x27]+)', text, re.I)
assert not external, f'External tag resources: {external}'
rig = (root/'assets/characters/quaternius/chase-runner.glb').read_bytes()
assert base64.b64encode(rig).decode() in text, 'Exact tracked rig is not embedded'
magic, version, length = struct.unpack_from('<III', rig)
assert magic == 0x46546c67 and version == 2 and length == len(rig)
offset, chunks = 12, {}
while offset < len(rig):
    size, kind = struct.unpack_from('<II', rig, offset)
    chunks[kind] = rig[offset+8:offset+8+size]
    offset += 8+size
model = json.loads(chunks[0x4e4f534a])
assert not model.get('extensionsUsed'), 'Review extension decoders before claiming offline completeness'
assert all(not resource.get('uri') for resource in model.get('buffers', [])), 'External GLB buffer'
assert all(not image.get('uri') and 'bufferView' in image for image in model.get('images', [])), 'External GLB image'
images = []
for image in model.get('images', []):
    view = model['bufferViews'][image['bufferView']]
    start, size = view.get('byteOffset', 0), view['byteLength']
    raw = chunks[0x004e4942][start:start+size]
    assert raw[:8] == b'\x89PNG\r\n\x1a\n', 'Unexpected texture format'
    images.append({'bytes': size, 'dimensions': list(struct.unpack_from('>II', raw, 16))})
print(json.dumps({'apk': args.apk.name, 'sha256': hashlib.sha256(args.apk.read_bytes()).hexdigest(),
    'htmlBytes': len(html), 'externalTagAssets': external, 'rigBytes': len(rig),
    'joints': [len(s['joints']) for s in model['skins']], 'animations': [a['name'] for a in model['animations']],
    'embeddedImages': images, 'physicalOfflineStartupVerified': False, 'gpuRenderingVerified': False}, indent=2))
