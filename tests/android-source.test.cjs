const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
execFileSync(process.execPath,['scripts/prepare-android-3d.cjs']);
const root='android/app/src/main/assets/';
assert.deepEqual(fs.readFileSync(root+'index.html'),fs.readFileSync('prototype-3d/index.html'));
const crypto=require('node:crypto');
for(const [name,entry] of Object.entries(JSON.parse(fs.readFileSync(root+'asset-manifest.json','utf8')))){
 const bytes=fs.readFileSync(root+name);
 assert.equal(bytes.length,entry.bytes,name+' size');
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.sha256,name+' hash');
}
assert.ok(fs.statSync(root+'index.html').size<20000,'HTML entry stays small; models/audio are separate files');
const manifest=fs.readFileSync('android/app/src/main/AndroidManifest.xml','utf8');
assert.ok(!manifest.includes('uses-permission'),'offline test wrapper needs no Android permissions');
console.log('PASS: streamed Android entry and all asset hashes match; no permissions. Physical WebView/device acceptance remains separate.');
