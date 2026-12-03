import {mkdir,copyFile,readFile,writeFile,stat,rm,readdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {IMAGE_FILES} from '../asset-data.js';
const root=fileURLToPath(new URL('..',import.meta.url)),output=resolve(root,'dist');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
const score=JSON.parse(await readFile(join(root,'assets/audio/score.json'),'utf8'));
const files=['index.html','style.css','cloud-save.js','cloud-config.js','account-ui.js','game.js','core.js','postgame.js','music.js','asset-data.js','assets/fonts/LICENSE.txt','assets/music/LICENSE.txt','assets/music/README.md','assets/music/source/SOUNDFONT-COPYRIGHT.txt','assets/audio/score.json',...Object.values(IMAGE_FILES).map(i=>'assets/'+i.file),...score.map(t=>'assets/audio/'+t.file),...(await readdir(join(root,'assets/fonts/optimized'))).filter(n=>n.endsWith('.woff2')).map(n=>'assets/fonts/optimized/'+n)];
let bytes=0;for(const file of [...new Set(files)]){const from=join(root,file),to=join(output,file);await mkdir(dirname(to),{recursive:true});await copyFile(from,to);bytes+=(await stat(from)).size;}
const notes='Original artwork, full-length audio and editable instrument/score sources are preserved in the source repository: https://github.com/ajootree/424-climate-town . TimGM6mb source: https://github.com/ajootree/424-climate-town/blob/26bc5bfbc95bcd45c2c78840474c485488b15402/assets/music/source/TimGM6mb.sf2 .\n';await writeFile(join(output,'SOURCE-NOTICE.txt'),notes);bytes+=Buffer.byteLength(notes);
const report={files:new Set(files).size+1,bytes,MB:Math.round(bytes/10000)/100,beforeRuntimeBytes:215842763,reductionPercent:Math.round((1-bytes/215842763)*10000)/100};await mkdir(join(root,'qa'),{recursive:true});await writeFile(join(root,'qa/compact-build-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));

