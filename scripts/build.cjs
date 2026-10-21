const fs = require('node:fs');
fs.mkdirSync('dist', {recursive:true});
for (const file of ['index.html','styles.css','game.js']) fs.copyFileSync(file, 'dist/'+file);
// A standalone copy helps testers who cannot keep adjacent files together.
const html=fs.readFileSync('index.html','utf8')
 .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>\n'+fs.readFileSync('styles.css','utf8')+'\n</style>')
 .replace('<script src="game.js" defer></script>',()=>'<script>\n'+fs.readFileSync('game.js','utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');
fs.writeFileSync('dist/CHASE-AM-Play.html',html);
console.log('Built static game and self-contained CHASE-AM-Play.html in dist/');
