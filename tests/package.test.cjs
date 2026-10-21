const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),harness=require('./harness.cjs');
execFileSync(process.execPath,['scripts/build.cjs']);
const html=fs.readFileSync('dist/CHASE-AM-Play.html','utf8');
assert.ok(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/i.test(html),'standalone must not depend on adjacent assets');
const script=html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
const h=harness(42,script);h.nodes['start-btn'].fire('click');h.frames(240);assert.equal(h.api.state.status,'running');assert.equal(h.api.renderStats().cached,true);
h.nodes['pause-btn'].fire('click');assert.equal(h.api.state.status,'paused');
for(const [w,height] of [[360,800],[412,915],[800,360],[1366,768]]){h.window.innerWidth=w;h.window.innerHeight=height;h.events.resize();h.frames(1);assert.equal(h.nodes.game.width,w);assert.equal(h.api.state.height,height)}
for(const file of ['index.html','game.js','styles.css'])assert.equal(fs.readFileSync('dist/'+file,'utf8'),fs.readFileSync(file,'utf8'));
console.log('PASS: standalone has embedded assets, its actual script initializes/starts/pauses, four viewport sizes update Canvas dimensions, hosted assets match source. DOM/Canvas mocked; no visual/mobile-device claim.');
