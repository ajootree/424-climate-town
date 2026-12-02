import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MusicPlayer,musicFor,MUSIC_TRACKS,softenLoop} from '../music.js';
import {Adventure} from '../core.js';
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function fakeAudio(){
 const params=[];const parameter=()=>{const p={value:0,events:[],cancelScheduledValues(t){this.events.push(['cancel',t]);},setValueAtTime(v,t){this.value=v;this.events.push(['set',v,t]);},setTargetAtTime(v,t,d){this.value=v;this.events.push(['target',v,t,d]);},linearRampToValueAtTime(v,t){this.value=v;this.events.push(['ramp',v,t]);}};params.push(p);return p;};
 const ctx={currentTime:3,state:'suspended',destination:{},sources:[],resumes:0,suspends:0,createGain(){return {gain:parameter(),connect(){},disconnect(){}};},createBufferSource(){const s={connect(){},disconnect(){},start(t){this.started=t;},stop(t){this.stopped=t;this.onended?.();}};this.sources.push(s);return s;},resume(){this.state='running';this.resumes++;return Promise.resolve();},suspend(){this.state='suspended';this.suspends++;return Promise.resolve();},async decodeAudioData(){return {duration:120};}};return ctx;
}
const response=()=>({ok:true,async arrayBuffer(){return new ArrayBuffer(2);}});
test('음악은 첫 조작 전에는 로드하지 않으며 끄기·음량·동일 곡에서는 재시작하지 않는다',async()=>{
 const ctx=fakeAudio();let loads=0;const m=new MusicPlayer({contextFactory:()=>ctx,fetcher:async()=>{loads++;return response();}});const cue={id:'sun',duck:.8};m.sync(cue);await settle();assert.equal(loads,0);assert.equal(ctx.sources.length,0);m.unlock();m.sync(cue,{enabled:false});await settle();assert.equal(loads,0);m.sync(cue);await settle();assert.equal(loads,1);assert.equal(ctx.sources.length,1);assert.equal(ctx.sources[0].loop,true);assert.equal(ctx.sources[0].loopEnd,MUSIC_TRACKS.sun.duration);m.sync(cue,{volume:.8});m.sync(cue,{volume:.4});await settle();assert.equal(ctx.sources.length,1);assert.equal(m.master.gain.value,.4*.8*.8);m.sync(cue,{enabled:false});assert.equal(m.master.gain.value,0);m.sync(cue);assert.equal(loads,1);
});
test('장면 전환은 교차 페이드하고 늦게 도착한 이전 곡은 새 장면을 덮지 않는다',async()=>{
 const ctx=fakeAudio(),waiting=new Map();const m=new MusicPlayer({contextFactory:()=>ctx,fetcher:url=>new Promise(resolve=>waiting.set(url.split('?')[0],resolve))});m.unlock();m.sync({id:'sun'});m.sync({id:'battle'});waiting.get('assets/audio/battle.m4a')(response());await settle();assert.equal(m.active.id,'battle');waiting.get('assets/audio/sun.m4a')(response());await settle();assert.equal(m.active.id,'battle');assert.equal(ctx.sources.length,1);m.sync({id:'sun'});await settle();assert.equal(m.active.id,'sun');assert.equal(ctx.sources.length,2);assert.equal(ctx.sources[0].stopped,4.45);assert.ok(ctx.sources[1].buffer);assert.ok(m.active.gain.gain.events.some(e=>e[0]==='ramp'&&e[1]===1));
});
test('숨김·복귀·불러오는 중 끄기와 디코딩 캐시 두 곡 제한을 지킨다',async()=>{
 const ctx=fakeAudio();let complete;const m=new MusicPlayer({contextFactory:()=>ctx,fetcher:()=>new Promise(resolve=>complete=resolve)});m.unlock();m.sync({id:'study'});m.sync({id:'study'},{enabled:false});complete(response());await settle();assert.equal(m.active,null);m.sync({id:'study'});await settle();assert.equal(m.active.id,'study');m.setHidden(true);assert.equal(ctx.state,'suspended');assert.equal(m.master.gain.value,0);m.setHidden(false);assert.equal(ctx.state,'running');assert.ok(m.master.gain.value>0);m.fetcher=async()=>response();for(const id of ['sun','cold','snow']){m.sync({id});await settle();}assert.equal(m.cache.size,2);assert.equal(m.active.id,'snow');
});
test('음악을 못 읽어도 게임을 막지 않고 매 프레임 재요청하지 않는다',async()=>{
 let now=0,loads=0;const m=new MusicPlayer({contextFactory:fakeAudio,fetcher:async()=>{loads++;return {ok:false};},clock:()=>now});m.unlock();const original=console.warn;console.warn=()=>{};try{m.sync({id:'sun'});await settle();for(let i=0;i<100;i++)m.sync({id:'sun'});assert.equal(loads,1);now=15001;m.sync({id:'sun'});await settle();assert.equal(loads,2);}finally{console.warn=original;}
});
test('다섯 마을·복원·전투·자료·오프닝·우회길·후일담에 맞는 곡을 고른다',()=>{
 const base={mode:'play'};for(const [chapter,id]of ['sun','cold','drought','flood','snow'].entries()){assert.equal(musicFor({...base,chapter}).id,id);assert.equal(musicFor({...base,chapter,restored:true}).id,id+'-restored');assert.equal(musicFor({...base,modalType:'finale',finaleStep:chapter+1}).id,id+'-restored');}assert.equal(musicFor({mode:'intro',introDark:true}).id,'curse');assert.equal(musicFor({...base,encounter:true}).id,'battle');assert.equal(musicFor({...base,encounter:true,boss:true}).id,'boss');for(const modalType of ['quiz','research','weave','plans'])assert.equal(musicFor({...base,modalType,encounter:true,boss:true}).id,'study');assert.equal(musicFor({...base,modalType:'routeRun'}).id,'runner');for(const finaleStep of [0,6,7,8])assert.equal(musicFor({...base,modalType:'finale',finaleStep}).id,'finale');assert.ok(musicFor({...base,modalType:'dialog'}).duck<musicFor(base).duck);assert.ok(musicFor({...base,modalType:'finale',paused:true}).duck<.2);
});
test('음악 설정은 기존 저장을 이전하고 다음 마을·이어하기에서도 유지한다',()=>{
 const old=new Adventure({version:1,energy:37,sound:false});assert.equal(old.s.music,true);assert.equal(old.s.sound,false);assert.equal(old.s.musicVolume,.35);old.s.music=false;old.s.musicVolume=.15;old.s.effectsVolume=.45;old.s.finished=true;old.s.reflected=[0];old.s.blessings=[0];old.s.stones=[0];assert.ok(old.advanceVillage());const r=new Adventure(JSON.parse(old.serialize()));assert.equal(r.s.music,false);assert.equal(r.s.musicVolume,.15);assert.equal(r.s.effectsVolume,.45);assert.equal(r.s.energy,37);const bad=new Adventure({version:1,musicVolume:NaN,effectsVolume:5});assert.equal(bad.s.musicVolume,.35);assert.equal(bad.s.effectsVolume,1);
});
test('원곡 17개의 악보·길이·AAC 자산과 재생 목록이 일치한다',()=>{
 const score=JSON.parse(readFileSync(new URL('../assets/audio/score.json',import.meta.url)));assert.equal(score.length,17);for(const t of score){assert.equal(MUSIC_TRACKS[t.id].duration,t.duration);assert.equal(MUSIC_TRACKS[t.id].file,t.file);assert.ok(t.duration>=30&&t.duration<=60);assert.ok(t.peak<.8);assert.ok(t.rms>.07&&t.rms<.1);const bytes=readFileSync(new URL('../assets/audio/'+t.file,import.meta.url));assert.equal(bytes.length,t.bytes);assert.equal(bytes.subarray(4,8).toString(),'ftyp');}
});

test('오디오 디코딩 뒤 루프 경계의 클릭을 줄이고 가운데 연주는 그대로 보존한다',()=>{
 const channels=[new Float32Array(32000).fill(.4),new Float32Array(32000).fill(-.3)],b={length:32000,sampleRate:32000,duration:1,numberOfChannels:2,getChannelData:i=>channels[i]};assert.equal(softenLoop(b,.75),b);for(const a of channels){assert.equal(Math.abs(a[0]),0);assert.equal(Math.abs(a[23999]),0);assert.equal(a[24000],0);assert.ok(Math.abs(a[1000])>.29);assert.ok(Math.abs(a[24001])>.29);}assert.equal(softenLoop({duration:1},1).duration,1);
});
