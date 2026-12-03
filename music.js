// Original recorded instrument loops; scores and rendering source live in scripts/compose-music.py.
export const MUSIC_TRACKS={
 "title": {
  "file": "title.m4a",
  "title": "다섯 마을의 약속",
  "duration": 45.71428125
 },
 "sun": {
  "file": "sun.m4a",
  "title": "그늘을 찾아 걷는 길",
  "duration": 42.66665625
 },
 "sun-restored": {
  "file": "sun-restored.m4a",
  "title": "햇살이 머무는 광장",
  "duration": 40.0
 },
 "cold": {
  "file": "cold.m4a",
  "title": "얼어붙은 장터",
  "duration": 50.5263125
 },
 "cold-restored": {
  "file": "cold-restored.m4a",
  "title": "온기를 되찾은 장터",
  "duration": 46.82928125
 },
 "drought": {
  "file": "drought.m4a",
  "title": "메마른 우물 곁에서",
  "duration": 48.0
 },
 "drought-restored": {
  "file": "drought-restored.m4a",
  "title": "다시 흐르는 물길",
  "duration": 44.65115625
 },
 "flood": {
  "file": "flood.m4a",
  "title": "높은 둑길을 따라서",
  "duration": 40.8510625
 },
 "flood-restored": {
  "file": "flood-restored.m4a",
  "title": "제자리로 돌아온 강",
  "duration": 38.4
 },
 "snow": {
  "file": "snow.m4a",
  "title": "눈 속의 작은 등불",
  "duration": 51.89190625
 },
 "snow-restored": {
  "file": "snow-restored.m4a",
  "title": "다시 이어진 발자국",
  "duration": 48.0
 },
 "battle": {
  "file": "battle.m4a",
  "title": "포탈 너머의 모험",
  "duration": 34.28571875
 },
 "boss": {
  "file": "boss.m4a",
  "title": "수호석을 되찾는 용기",
  "duration": 32.0
 },
 "study": {
  "file": "study.m4a",
  "title": "기록을 읽는 작은 서재",
  "duration": 53.33334375
 },
 "curse": {
  "file": "curse.m4a",
  "title": "별빛을 가린 저주",
  "duration": 56.47059375
 },
 "runner": {
  "file": "runner.m4a",
  "title": "안전한 길을 찾아서",
  "duration": 32.0
 },
 "finale": {
  "file": "finale.m4a",
  "title": "이어지는 빛과 우리의 내일",
  "duration": 42.66665625
 }
};
const VILLAGE_MUSIC=['sun','cold','drought','flood','snow'];
const READING_MUSIC=new Set(['quiz','lesson','practice','test','review','research','reports','source','testReport','plans','weaveIntro','weave','weaveSource']);
export function musicFor(view){
 const {mode='loading',chapter=0,restored=false,encounter=false,boss=false,modalType=null,finaleStep=0,introDark=false,paused=false}=view;
 if(mode==='loading')return {id:null,duck:0};
 if(mode==='title'||mode==='create')return {id:'title',duck:.8};
 if(mode==='intro')return {id:introDark?'curse':'title',duck:.7};
 if(modalType==='finale')return {id:finaleStep>=1&&finaleStep<=5?VILLAGE_MUSIC[finaleStep-1]+'-restored':'finale',duck:paused?.18:.85};
 if(modalType==='restoration'||modalType==='blessing')return {id:'finale',duck:.85};
 if(READING_MUSIC.has(modalType))return {id:'study',duck:.52};
 if(modalType==='bossTrial')return {id:'boss',duck:paused?.22:.85};
 if(modalType==='climbTrial')return {id:'runner',duck:paused?.22:.8};
 if(modalType==='routeRun'||modalType==='routePrepare'||modalType==='endlessRoad')return {id:'runner',duck:paused?.22:.85};
 const village=VILLAGE_MUSIC[chapter]||'sun',id=encounter?(boss?'boss':'battle'):village+(restored?'-restored':'');
 return {id,duck:modalType==='dialog'||modalType==='travel'?.42:['menu','journal','collection','portal','restart'].includes(modalType)?.5:.8};
}
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
// Feather the decoded loop edges, including codec boundary/filtering artifacts.
export function softenLoop(buffer,duration){
 if(typeof buffer.getChannelData!=='function')return buffer;
 const end=Math.min(buffer.length-1,Math.round(Math.min(buffer.duration,duration)*buffer.sampleRate)-1),fade=Math.min(Math.round(buffer.sampleRate*.003),Math.floor(end/2));
 if(fade<2)return buffer;
 for(let ch=0;ch<buffer.numberOfChannels;ch++){const samples=buffer.getChannelData(ch);for(let i=0;i<fade;i++){const gain=i/(fade-1);samples[i]*=gain;samples[end-i]*=gain;}if(end+1<samples.length)samples[end+1]=0;}
 return buffer;
}
export class MusicPlayer{
 constructor({contextFactory,fetcher,tracks=MUSIC_TRACKS,clock=()=>Date.now()}={}){
  this.contextFactory=contextFactory||(()=>{const Ctor=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Ctor)return null;try{return new Ctor({sampleRate:32000,latencyHint:'playback'});}catch{return new Ctor();}});
  this.fetcher=fetcher||((url)=>fetch(url,{cache:'force-cache'}));this.tracks=tracks;this.clock=clock;this.context=null;this.master=null;this.unlocked=false;this.enabled=true;this.hidden=false;this.volume=.35;this.duck=.8;this.requested=null;this.active=null;this.pendingId=null;this.generation=0;this.cache=new Map();this.pending=new Map();this.failures=new Map();this.voices=new Set();this.positions=new Map();this.target=-1;
 }
 unlock(){
  if(!this.context){try{this.context=this.contextFactory();if(!this.context)return false;this.master=this.context.createGain();this.master.gain.value=0;this.master.connect(this.context.destination);}catch{return false;}}
  this.unlocked=true;if(!this.hidden)Promise.resolve(this.context.resume()).catch(()=>{});this.setLevel();return true;
 }
 setHidden(hidden){hidden=!!hidden;if(this.hidden===hidden)return;this.hidden=hidden;if(!this.context)return;if(hidden){this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setValueAtTime(0,this.context.currentTime);this.target=0;Promise.resolve(this.context.suspend()).catch(()=>{});}else if(this.unlocked){Promise.resolve(this.context.resume()).catch(()=>{});this.setLevel();}}
 setLevel(){if(!this.master)return;const target=this.enabled&&!this.hidden?this.volume*this.duck*.8:0;if(Math.abs(target-this.target)<.0001)return;this.target=target;const now=this.context.currentTime;this.master.gain.cancelScheduledValues(now);this.master.gain.setTargetAtTime(target,now,.12);}
 sync(cue,{enabled=true,volume=.35,hidden=false}={}){
  this.enabled=!!enabled;this.volume=bound(Number.isFinite(volume)?volume:.35,0,1);this.duck=bound(cue.duck??.8,0,1);this.setHidden(hidden);this.setLevel();
  if(this.requested!==cue.id){this.requested=cue.id;this.generation++;}
  if(!this.unlocked||!this.context||!this.enabled||this.hidden||!cue.id)return;
  if(this.active?.id!==cue.id&&this.pendingId!==cue.id&&(this.failures.get(cue.id)||0)<=this.clock())this.switchTo(cue.id,this.generation);
 }
 async bufferFor(id){
  if(this.cache.has(id)){const b=this.cache.get(id);this.cache.delete(id);this.cache.set(id,b);return b;}
  if(this.pending.has(id))return this.pending.get(id);
  const track=this.tracks[id];if(!track)throw new Error('Unknown music cue: '+id);
  const job=(async()=>{const url=typeof EMBEDDED_MUSIC!=='undefined'?EMBEDDED_MUSIC[track.file]:`assets/audio/${track.file}?v=compact-27`;const response=await this.fetcher(url);if(!response.ok)throw new Error('Music unavailable: '+id);const buffer=await this.context.decodeAudioData(await response.arrayBuffer());softenLoop(buffer,track.duration);this.cache.set(id,buffer);while(this.cache.size>2)this.cache.delete(this.cache.keys().next().value);return buffer;})();
  this.pending.set(id,job);try{return await job;}finally{this.pending.delete(id);}
 }
 async switchTo(id,generation){
  this.pendingId=id;
  try{
   const buffer=await this.bufferFor(id);
   if(generation!==this.generation||this.requested!==id||!this.enabled||this.hidden)return;
   const ctx=this.context,now=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain(),old=this.active;
   source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=Math.min(buffer.duration,this.tracks[id].duration);source.connect(gain);gain.connect(this.master);gain.gain.setValueAtTime(old?0:1,now);if(old)gain.gain.linearRampToValueAtTime(1,now+1.4);
   const offset=(this.positions.get(id)||0)%source.loopEnd;const voice={id,source,gain,offset,startedAt:now,loopEnd:source.loopEnd};this.voices.add(voice);this.active=voice;source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(now,offset);
   if(old){this.positions.set(old.id,(old.offset+now-old.startedAt+1.4)%old.loopEnd);old.gain.gain.cancelScheduledValues(now);old.gain.gain.setValueAtTime(old.gain.gain.value,now);old.gain.gain.linearRampToValueAtTime(0,now+1.4);old.source.stop(now+1.45);}
  }catch(error){this.failures.set(id,this.clock()+15000);console.warn('Background music could not load:',id,error.message);}
  finally{if(this.pendingId===id)this.pendingId=null;}
 }
}
