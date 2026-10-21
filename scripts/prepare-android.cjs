const fs=require('node:fs');
require('./build.cjs');
const target='android/app/src/main/assets/index.html';
fs.mkdirSync('android/app/src/main/assets',{recursive:true});
fs.copyFileSync('dist/CHASE-AM-Play.html',target);
console.log('Prepared offline Android asset. This does not compile or install an APK.');
