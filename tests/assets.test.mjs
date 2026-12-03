import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
import {IMAGE_FILES,SPRITE_DATA} from '../asset-data.js';
import {MUSIC_TRACKS} from '../music.js';
const root=new URL('../',import.meta.url);
test('배포에 쓰는 그림·음악·폰트와 코드 합계가 기존 용량의 10% 이하다',()=>{
 const files=[...new Set(Object.values(IMAGE_FILES).map(i=>'assets/'+i.file))],audio=[...new Set(Object.values(MUSIC_TRACKS).map(i=>'assets/audio/'+i.file))],other=['index.html','style.css','game.js','core.js','postgame.js','music.js','asset-data.js',...['nexon-lv1-bold','nexon-lv2-bold','nexon-lv2-regular'].map(n=>'assets/fonts/optimized/'+n+'.woff2')];const total=[...files,...audio,...other].reduce((n,p)=>n+statSync(new URL(p,root)).size,0);assert.equal(files.length,73);assert.equal(audio.length,17);assert.equal(IMAGE_FILES.linkActivities,undefined);assert.ok(!files.some(p=>p.includes('link-activities')));assert.ok(total<21584276,`${total} bytes exceeds 10% budget`);for(const p of files){const b=readFileSync(new URL(p,root));assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');}for(const p of other.filter(p=>p.endsWith('.woff2')))assert.equal(readFileSync(new URL(p,root)).subarray(0,4).toString(),'wOF2');
});
test('기존 스프라이트 좌표와 목·발 기준점은 원본의 논리 해상도 안에 보존한다',()=>{
 const definitions=new Map(Object.values(IMAGE_FILES).map(i=>[i.original,i]));let count=0;for(const [file,list]of Object.entries(SPRITE_DATA)){const d=definitions.get(file);assert.ok(d?.sprite,file);for(const [name,a]of Object.entries(list)){count++;assert.ok(a.x>=0&&a.y>=0&&a.w>0&&a.h>0,name);assert.ok(a.x+a.w<=d.width+.01&&a.y+a.h<=d.height+.01,name);if(name.startsWith('head-')||name.startsWith('body-walk')&&/^body-walk\d$/.test(name)||name.startsWith('backBody-'))assert.ok(Number.isFinite(a.pegX)&&Number.isFinite(a.pegY??a.topY),name);}}assert.ok(count>=240);
});
