import {readFile,writeFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join} from 'node:path';
import {IMAGE_FILES} from '../asset-data.js';
const root=fileURLToPath(new URL('..',import.meta.url));
let html=await readFile(join(root,'index.html'),'utf8');
let css=await readFile(join(root,'style.css'),'utf8');
for(const file of await readdir(join(root,'assets/fonts/optimized')))if(file.endsWith('.woff2')){
 const data='data:font/woff2;base64,'+(await readFile(join(root,'assets/fonts/optimized',file))).toString('base64');css=css.replaceAll('assets/fonts/optimized/'+file,data);
}
const assetData=(await readFile(join(root,'asset-data.js'),'utf8')).replaceAll('export ','');
const music=(await readFile(join(root,'music.js'),'utf8')).replaceAll('export ','');
const audioManifest=JSON.parse(await readFile(join(root,'assets/audio/score.json'),'utf8'));const musicAssets={};for(const t of audioManifest)musicAssets[t.file]='data:audio/mp4;base64,'+(await readFile(join(root,'assets/audio',t.file))).toString('base64');
const postgame=(await readFile(join(root,'postgame.js'),'utf8')).replaceAll('export ','');
const cloud=(await readFile(join(root,'cloud-save.js'),'utf8')).replaceAll('export ','');
const config=(await readFile(join(root,'cloud-config.js'),'utf8')).replaceAll('export ','');
const account=(await readFile(join(root,'account-ui.js'),'utf8')).replace(/^import .*?;\n/gm,'').replaceAll('export ','');
const core=(await readFile(join(root,'core.js'),'utf8')).replaceAll('export ','');
let js=(await readFile(join(root,'game.js'),'utf8')).replace(/^import .*?;\n/gm,'');
const activeImages=[...new Set(Object.values(IMAGE_FILES).map(i=>i.file))];
const assets={};for(const n of activeImages)assets[n]='data:image/webp;base64,'+(await readFile(join(root,'assets',n))).toString('base64');
html=html.replace(/\s*<link rel="preload"[^>]*>/g,'').replace(/<link rel="stylesheet" href="style\.css(?:\?[^"]*)?">/,'<style>'+css+'</style>').replace(/<script type="module" src="game\.js(?:\?[^"]*)?"><\/script>/,'<script>const EMBEDDED_IMAGES='+JSON.stringify(assets)+';const EMBEDDED_MUSIC='+JSON.stringify(musicAssets)+';\n'+core+'\n'+postgame+'\n'+music+'\n'+assetData+'\n'+cloud+'\n'+config+'\n'+account+'\n'+js+'</script>');
const musicNotice=await readFile(join(root,'assets/music/README.md'),'utf8');const musicLicense=await readFile(join(root,'assets/music/LICENSE.txt'),'utf8');
html=html.replace('</body>','<script type="text/plain" id="music-license">'+musicNotice+'\n'+musicLicense+'</script>\n</body>');
const notice=await readFile(join(root,'assets/fonts/LICENSE.txt'),'utf8');
html=html.replace('</body>','<script type="text/plain" id="font-license">'+notice+'</script>\n</body>');
const output=resolve(process.argv[2]||join(root,'standalone.html'));await writeFile(output,html);console.log('Saved offline game:',output);
