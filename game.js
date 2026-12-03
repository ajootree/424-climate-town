import {Adventure, QUESTS, QUESTIONS, HAIRSTYLES, HAIR_COLORS, LESSONS, FINAL_TEST, REVIEW_TEST, ENERGY, LINK_MISSION, finalTestCheckpoint, clamp} from './core.js?v=local-save-38';
import {MusicPlayer,musicFor} from './music.js?v=local-save-38';
import {BossTrial,EndlessRoad,SkyClimb,POSTGAME_RULES} from './postgame.js?v=local-save-38';
import {IMAGE_FILES,SPRITE_DATA} from './asset-data.js?v=local-save-38';
import {CloudSave} from './cloud-save.js?v=local-save-38';
import {CLOUD_CONFIG} from './cloud-config.js?v=local-save-38';
import {AccountUI} from './account-ui.js?v=local-save-38';

const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d',{alpha:false});
const ORIGINAL_SAVE_KEY='five-villages-sun-v1';
const TEST_CHECKPOINT=typeof location!=='undefined'?new URLSearchParams(location.search).get('test'):null;
const STONES_TEST_MODE=TEST_CHECKPOINT==='stones5';
const POST_TEST_MODE=TEST_CHECKPOINT==='postgame';
const FINAL_TEST_MODE=STONES_TEST_MODE||POST_TEST_MODE||TEST_CHECKPOINT==='final';
let SAVE_KEY=POST_TEST_MODE?ORIGINAL_SAVE_KEY+'-postgame-test':STONES_TEST_MODE?ORIGINAL_SAVE_KEY+'-stones5-test':FINAL_TEST_MODE?ORIGINAL_SAVE_KEY+'-final-test':ORIGINAL_SAVE_KEY;
const FONT_HEADING='"NEXON Lv1 Gothic","Malgun Gothic",sans-serif';
const FONT_BODY='"NEXON Lv2 Gothic","Malgun Gothic",sans-serif';
let saved=null;try{saved=JSON.parse(localStorage.getItem(SAVE_KEY));}catch{}
if(FINAL_TEST_MODE&&!saved){let original=null;try{const raw=localStorage.getItem(ORIGINAL_SAVE_KEY);if(raw){original=JSON.parse(raw);localStorage.setItem(ORIGINAL_SAVE_KEY+'-before-final-test',raw);}}catch{}saved=finalTestCheckpoint(original);if(STONES_TEST_MODE||POST_TEST_MODE)saved.x=saved.checkpoint=4270;if(POST_TEST_MODE)Object.assign(saved,{weaveLegacyCompleted:true,endingSeen:true,graduationSeen:true,finaleScene:8,x:4350,checkpoint:4350});try{localStorage.setItem(SAVE_KEY,JSON.stringify(saved));}catch{}}
let model=new Adventure(saved),s=model.s;
function returnToOriginalGame(){save();const url=new URL(location.href);url.searchParams.delete('test');location.assign(url.href);}
function postgame(){return model.postgameUnlocked();}
function trialActive(){return ['bossTrial','endlessRoad','climbTrial'].includes(modal?.type);}
function viewChapter(){return modal?.type==='bossTrial'?modal.run.chapter:postgame()&&s.visitChapter>=0?s.visitChapter:s.chapter;}
function content(){return model.content(viewChapter());}
function cold(){return viewChapter()===1;}
function drought(){return viewChapter()===2;}
function flood(){return viewChapter()===3;}
function snow(){return viewChapter()===4;}
function restorationProgress(){return s.restored.includes(viewChapter())?1:modal?.type==='restoration'?clamp((modal.elapsed-.7)/3.4,0,1):0;}
const chapterKeys=['sun','cold','drought','flood','snow'];
const roles=['chief','courier','caretaker','observer'];
function restoredPerson(key){return `restored-${chapterKeys[viewChapter()]}-${key}`;}
function skillUnlocked(){return s.chapter>0||s.quest>2||s.quest===2&&s.accepted;}
function chapterArt(key){if(roles.includes(key)&&s.restored.includes(viewChapter()))return restoredPerson(key);const maps=[{}, {chief:'coldChief',courier:'coldCourier',caretaker:'coldCaretaker',observer:'coldObserver',dust:'coldDust',thorn:'coldThorn',boss:'coldBoss',stone:'coldStone',magicSeed:'iceSeed',magicWarning:'iceWarning',magicImpact:'iceImpact',magicCast:'iceCast'}, {chief:'dryChief',courier:'dryCourier',caretaker:'dryCaretaker',observer:'dryObserver',dust:'dryDust',thorn:'dryThorn',boss:'dryBoss',stone:'dryStone',magicSeed:'drySeed',magicWarning:'dryWarning',magicImpact:'dryImpact',magicCast:'dryCast'}, {chief:'floodChief',courier:'floodCourier',caretaker:'floodCaretaker',observer:'floodObserver',dust:'floodDust',thorn:'floodThorn',boss:'floodBoss',stone:'floodStone',magicSeed:'floodSeed',magicWarning:'floodWarning',magicImpact:'floodImpact',magicCast:'floodCast'}, {chief:'snowChief',courier:'snowCourier',caretaker:'snowCaretaker',observer:'snowObserver',dust:'snowDust',thorn:'snowThorn',boss:'snowBoss',stone:'snowStone',magicSeed:'snowSeed',magicWarning:'snowWarning',magicImpact:'snowImpact',magicCast:'snowCast'}];return maps[viewChapter()][key]||key;}

let W=1280,H=720,ground=568,mode='loading',modal=null,cam=0,time=0,lastTime=0;
let hits=[],keys=new Set(),held=new Set(),pointerActions=new Map(),stick={id:null,x:0,y:0};
let toast=null,floaters=[],effects=[],pickups=[],scene=0,sceneTime=0,transitionTime=0,quizIndex=0,lastQuestion=-1;
let player={x:s.x,y:ground,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:0};
let audioContext=null,autoSaveTime=0,interactionHint=null,routeSwipe=null,audioAway=false;
const soundtrack=new MusicPlayer();
function syncMusic(){soundtrack.sync(musicFor({mode,chapter:viewChapter(),restored:s.restored.includes(viewChapter()),encounter:!!encounter,boss:encounter?.quest===4,modalType:modal?.type,finaleStep:modal?.step,introDark:mode==='intro'&&(intro[scene]?.dark||intro[scene]?.blackout||intro[scene]?.ruined),paused:!!modal?.paused}),{enabled:s.music,volume:s.musicVolume,hidden:document.hidden||audioAway||innerHeight>innerWidth});}
function effectContext(){if(!soundtrack.context)soundtrack.unlock();audioContext=soundtrack.context;if(audioContext&&!document.hidden&&!audioAway)Promise.resolve(audioContext.resume()).catch(()=>{});return audioContext;}
const images={},atlases={};
const MOVE_SPEED=190,TYPE_SPEED=22;
const ARENA_WIDTH=2200,WORLD_WIDTH=5300;
const panoramaInfo={};
// Each generated scene is used once, in world order; only their open edges overlap.
function composePanorama(keys,width,groundEdges=[],infoKey=null,viewZoom=1){
 const out=document.createElement('canvas');out.width=width;out.height=720;const c=out.getContext('2d');
 const overlap=keys.length>1?200:0,sectionWidth=(width+overlap*(keys.length-1))/keys.length;
 keys.forEach((key,i)=>{
  const img=images[key],layer=document.createElement('canvas');layer.width=sectionWidth;layer.height=720;const lc=layer.getContext('2d');
  const scale=Math.max(sectionWidth/img.width,720/img.height)*viewZoom,sourceH=720/scale,sourceW=sectionWidth/scale;
  const sy=clamp((groundEdges[i]??.84)*img.height-605/scale,0,img.height-sourceH);
  lc.drawImage(img,0,sy,sourceW,sourceH,0,0,sectionWidth,720);
  if(i){const fade=lc.createLinearGradient(0,0,overlap,0);fade.addColorStop(0,'rgba(255,255,255,0)');fade.addColorStop(1,'rgba(255,255,255,1)');lc.globalCompositeOperation='destination-in';lc.fillStyle=fade;lc.fillRect(0,0,sectionWidth,720);}
  c.drawImage(layer,i*(sectionWidth-overlap),0);
 });
 panoramaInfo[infoKey||(width===WORLD_WIDTH?(keys[0]==='bg'?'sunVillage':'coldVillage'):(keys[0]==='arena'?'sunArena':'coldArena'))]={width,height:720,sources:[...keys]};return out;
}
const WORLD_ASSETS=[
 {bg:'bg',parts:['bg','bgMiddle','bgEast'],arena:'arena',edges:[.82,.82,.82]},
 {bg:'winterBg',parts:['winterBg','winterMiddle','winterEast'],arena:'winterArena',edges:[.85,.815,.84]},
 {bg:'droughtBg',parts:['droughtBg','droughtMiddle','droughtEast'],arena:'droughtArena',edges:[.82,.82,.82]},
 {bg:'floodBg',parts:['floodBg','floodMiddle','floodEast'],arena:'floodArena',edges:[.82,.84,.80]},
 {bg:'snowBg',parts:['snowBg','snowMiddle','snowEast'],arena:'snowArena',edges:[.93,.90,.92],zoom:1.12}
];
const BOOT_KEYS=['map','ui','frames','ribbon'];
const WORLD_IMAGE_KEYS=new Set(WORLD_ASSETS.flatMap((w,i)=>[...w.parts,w.arena,...['West','Middle','East'].map(p=>`restored${chapterKeys[i]}${p}`)]));
const SHARED_KEYS=Object.keys(IMAGE_FILES).filter(k=>!WORLD_IMAGE_KEYS.has(k));
let sharedReady=false,sharedTask=null,retainAllAssets=false,assetBusy=null,assetEpoch=0;
const pendingImages=new Map(),villageTasks=new Map(),restoredTasks=new Map(),villageReady=new Set();
function loadImages(keys){const missing=keys.filter(k=>!images[k]),progress=assetBusy;if(progress)progress.total+=missing.length;return Promise.all(missing.map(key=>{
 if(pendingImages.has(key))return pendingImages.get(key).then(()=>{if(progress&&assetBusy===progress)progress.done++;});
 const definition=IMAGE_FILES[key],job=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{images[key]=definition.sprite?{bitmap:img,width:definition.width,height:definition.height,sourceX:img.width/definition.width,sourceY:img.height/definition.height,assetFile:definition.original}:img;images[key].assetFile=definition.original;resolve();};img.onerror=()=>reject(new Error(definition.file));img.src=typeof EMBEDDED_IMAGES!=='undefined'?EMBEDDED_IMAGES[definition.file]:`assets/${definition.file}`;});pendingImages.set(key,job);return job.then(()=>{if(progress&&assetBusy===progress)progress.done++;}).finally(()=>pendingImages.delete(key));
 }));}
async function ensureSharedAssets(){if(sharedReady)return;if(sharedTask)return sharedTask;sharedTask=(async()=>{await loadImages(SHARED_KEYS);buildSharedAtlases();sharedReady=true;})();try{await sharedTask;}finally{sharedTask=null;}}
async function ensureRestoredAssets(chapter){const name=chapterKeys[chapter],out=`restored${name}Bg`;if(images[out])return;if(restoredTasks.has(chapter))return restoredTasks.get(chapter);const job=(async()=>{const keys=['West','Middle','East'].map(p=>`restored${name}${p}`);await loadImages(keys);images[out]=composePanorama(keys,WORLD_WIDTH,WORLD_ASSETS[chapter].edges,`${name}Restored`,WORLD_ASSETS[chapter].zoom||1);for(const k of keys)delete images[k];})();restoredTasks.set(chapter,job);try{await job;}finally{restoredTasks.delete(chapter);}}
async function ensureVillageAssets(chapter){if(villageReady.has(chapter))return;if(villageTasks.has(chapter))return villageTasks.get(chapter);const job=(async()=>{const w=WORLD_ASSETS[chapter];await Promise.all([loadImages([...w.parts,w.arena]),ensureRestoredAssets(chapter)]);images[w.bg]=composePanorama(w.parts,WORLD_WIDTH,w.edges,`${chapterKeys[chapter]}Village`,w.zoom||1);images[w.arena]=composePanorama([w.arena],ARENA_WIDTH,[],`${chapterKeys[chapter]}Arena`);for(const key of w.parts.slice(1))delete images[key];villageReady.add(chapter);})();villageTasks.set(chapter,job);try{await job;}finally{villageTasks.delete(chapter);}}
function releaseOtherVillages(){if(retainAllAssets)return;WORLD_ASSETS.forEach((w,i)=>{if(i===viewChapter())return;for(const key of [...w.parts,w.arena,`restored${chapterKeys[i]}Bg`])delete images[key];villageReady.delete(i);});}
function requestAssets(factory,next,label){clearInput();const epoch=++assetEpoch,busy={factory,next,label,total:0,done:0,error:false};assetBusy=busy;factory().then(()=>{if(epoch!==assetEpoch)return;assetBusy=null;clearInput();next();}).catch(error=>{if(epoch!==assetEpoch)return;busy.error=true;console.warn('Scene assets could not load:',error.message);});}
function cancelAssetLoad(){assetEpoch++;assetBusy=null;clearInput();}
function drawAssetLoad(){drawMap();veil(.35);const w=Math.min(700,W-50),x=(W-w)/2;panel(x,200,w,320);heading(assetBusy.error?'연결을 다시 확인해 줘.':assetBusy.label,W/2,268,30,'#49321e','center');text(assetBusy.error?'진행 상황은 그대로 기다리고 있어.':`${assetBusy.done} / ${Math.max(1,assetBusy.total)}`,W/2,324,24,'#786147','center');if(assetBusy.error){button('취소',x+35,406,(w-90)/2,60,cancelAssetLoad,{size:24});button('다시 불러오기',W/2+10,406,(w-90)/2,60,()=>{const b=assetBusy;requestAssets(b.factory,b.next,b.label);},{size:24});}else button('취소',W/2-150,406,300,60,cancelAssetLoad,{size:24});}
async function preloadAllAssets(){retainAllAssets=true;await Promise.all([ensureSharedAssets(),...chapterKeys.map((_,i)=>ensureVillageAssets(i))]);}

let encounter=null,profileError='',emotion={face:0,t:0},bossMagic=[];
const BOSS={bodyRadius:90,contactRadius:38,slamRadius:POSTGAME_RULES.bossSlamRadius,warnTime:1.5,fallTime:.75,impactRadius:62};

function react(face,duration=1.2){emotion={face,t:duration};}
function expressionFor(pose='hero'){
 if(trialActive()){if(modal.run.status==='cleared')return 1;if(modal.run.status==='failed'||modal.run.player?.invincible>0)return 2;}
 if(mode==='create')return 0;
 if(mode==='ending'||['reward','blessing'].includes(modal?.type))return 1;if(modal?.cheerful)return 1;if(modal?.thinking)return 2;
 if(modal?.type==='testReport')return model.testGaps().length?2:1;
 if(['quiz','practice','test','review','research'].includes(modal?.type))return modal.answered&&(modal.type==='quiz'||modal.correct)?1:2;
 if(emotion.t>0&&emotion.face===2)return 2;
 if(pose==='attack'||player.attack>0)return 3;
 if(emotion.t>0)return emotion.face;
 if(mode==='intro'&&(intro[scene].blackout||intro[scene].ruined))return 2;
 return 0;
}
const nameInput=document.querySelector('#player-name');
const cloud=new CloudSave({...CLOUD_CONFIG,onStatus:()=>{}});
let accountOpen=false,accountImport=null,accountBound=false,pendingAccountPointer=null;
const accountUI=typeof document.querySelector('#account-shell')?.querySelector==='function'?new AccountUI({document,onSubmit:signIntoAdventure,onClose:closeAccount,onChange:open=>{accountOpen=open;clearInput();}}):null;
function cloudEnabled(){return !!accountUI&&cloud.enabled&&!FINAL_TEST_MODE&&typeof EMBEDDED_IMAGES==='undefined';}
function openAccount(){if(!cloudEnabled())return;clearInput();accountUI.open();}
function closeAccount(){if(accountUI?.busy)return;accountUI?.close();clearInput();}
function cloudStatus(){return ({saved:'서버 저장 완료',saving:'서버에 저장 중…',offline:'서버 저장 대기 · 다시 시도',conflict:'다른 기기에 새 기록 · 다시 로그인',expired:'저장하려면 다시 로그인',newer:'다른 기기의 새 기록을 불러왔어요'})[cloud.status]||'퀘스트를 마치면 서버에 저장해요.';}
async function signIntoAdventure(credentials){
 const result=await cloud.login(credentials);accountBound=false;accountUI.close();canvas.focus({preventScroll:true});SAVE_KEY=cloud.localKey;let state=result.state;
 // A cached partial quest may be resumed only when it belongs to this user and server revision.
 try{const cache=JSON.parse(localStorage.getItem(SAVE_KEY+'-cache')||'null');if(cache?.revision===cloud.revision&&cache.state?.version===1&&cache.state.profileReady)state=cache.state;}catch{}
 cloud.resumePending();if(cloud.pending)state=cloud.pending.state;
 if(state){installAccountState(state);return;}
 let legacy=null;try{legacy=JSON.parse(localStorage.getItem(ORIGINAL_SAVE_KEY));}catch{}
 if(legacy?.profileReady){accountImport=legacy;modal={type:'accountImport'};clearInput();return;}
 installAccountState(null);
}
function installAccountState(state){
 accountBound=true;modal=null;accountImport=null;bossMagic=[];encounter=null;model=new Adventure(state);s=model.s;if(state){s.playerName=cloud.profile.nickname;try{localStorage.setItem(SAVE_KEY,model.serialize());}catch{}saved={...s};start(false);}else{saved=null;try{localStorage.removeItem(SAVE_KEY);}catch{}start(true);}
}
async function logoutAdventure(){
 if(!cloud.profile)return;save();const oldKey=SAVE_KEY;accountUI?.close();clearInput();modal={type:'accountLeaving'};await cloud.flush();cloud.logout();
 // Local quest caches stay under that player's ID; nobody else is loaded automatically.
 try{localStorage.removeItem(oldKey);}catch{}restoreDeviceAdventure();
}
function restoreDeviceAdventure(){
 accountBound=false;SAVE_KEY=ORIGINAL_SAVE_KEY;let deviceState=null;try{deviceState=JSON.parse(localStorage.getItem(ORIGINAL_SAVE_KEY));}catch{}model=new Adventure(deviceState);s=model.s;saved=s.profileReady?JSON.parse(model.serialize()):null;modal=null;mode='title';encounter=null;bossMagic=[];pickups=[];floaters=[];effects=[];nameInput.hidden=true;nameInput.readOnly=false;player={x:postgame()&&s.visitChapter>=0?s.visitX:s.x,y:ground,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:0};resetEnemies();syncCamera();releaseOtherVillages();
}
function drawAccountBackground(){drawMap();veil(.4);const w=Math.min(920,W-55),x=(W-w)/2;panel(x,24,w,672);accountUI.layout({x:x+40,y:60,w:w-80,h:602,W,H,rect:canvas.getBoundingClientRect()});}
function drawAccountImport(){const w=Math.min(800,W-60),x=(W-w)/2;panel(x,152,w,407);heading(`${cloud.profile.nickname}의 모험`,W/2,219,32,'#526d45','center');paragraphs('이 기기에 있던 모험이 내 기록인가요?',W/2,282,w-65,27,35,'#49321e','center');text('가져온 기록의 이름은 지금 닉네임으로 바뀌어요.',W/2,336,21,'#786147','center');button('새 모험 만들기',x+28,412,(w-76)/2,65,()=>installAccountState(null),{size:25});button('이 기기 진행 가져오기',W/2+10,412,(w-76)/2,65,()=>{const state=accountImport;installAccountState(state);cloud.checkpoint(JSON.parse(model.serialize()));},{size:25});}

const MISSIONS={
 1:{npc:'courier',role:'배달원',title:'먼지 몬스터의 소굴',enemy:'dust',count:4,x:1265},
 2:{npc:'caretaker',role:'쉼터 선생님',title:'가시 몬스터의 숲',enemy:'thorn',count:3,x:2565},
 4:{npc:'chief',role:'촌장님',title:'그늘을 삼킨 큰 나무',enemy:'boss',count:1,x:4425}
};
function activeEnemies(){return encounter?enemies.filter(e=>e.type===MISSIONS[encounter.quest].enemy):[];}
function enemiesLeft(q=s.quest){return enemies.filter(e=>e.type===MISSIONS[q]?.enemy&&e.hp>0).length;}
const ROUTE={travel:3.8,duration:19.2,passTail:.1,safe:[1,0,2,1,0,2,1,2]};
function openRoute(){if(!model.routeReady()||s.routeCleared||modal)return;clearInput();save();modal={type:'routePrepare',elapsed:0};}
function startRoute(){if(!model.routeReady()||s.routeCleared)return;clearInput();modal={type:'routeRun',runTime:0,lane:1,visualLane:1,passed:0,status:'running',paused:false,elapsed:0,events:ROUTE.safe.map((safe,i)=>({safe,start:1+i*1.8,checked:false,art:i%2?'routeBranch':'routeBarrier'}))};save();}
function stepRoute(direction){if(modal?.type!=='routeRun'||modal.status!=='running'||modal.paused)return;modal.lane=clamp(modal.lane+direction,0,2);tone(430,.025);}
function leaveRoute(){if(!['routeRun','routePrepare'].includes(modal?.type))return;const cleared=s.routeCleared;modal=null;clearInput();save();if(cleared)notify('안전한 우회길을 찾았어. 이제 배달 상자 두 개를 챙기자!');}
function updateRoute(dt){const r=modal;if(r?.type!=='routeRun'||r.status!=='running'||r.paused)return;if(document.hidden||innerHeight>innerWidth){r.paused=true;return;}r.runTime+=dt;r.visualLane+=(r.lane-r.visualLane)*Math.min(1,dt*13);for(const e of r.events){if(e.checked||r.runTime<e.start+ROUTE.travel)continue;e.checked=true;if(r.lane!==e.safe){r.status='blocked';tone(220,.12);announce('통제된 길이에요. 열린 길을 찾아 다시 출발해요.');return;}r.passed++;tone(650,.025);}if(r.runTime>=ROUTE.duration&&r.passed===r.events.length){r.status='cleared';r.rewarded=model.finishRoute();react(1,2);save();tone(880,.2);}}
// Accelerate the projection near the player while keeping the full decision time.
function routeDepth(p){return Math.max(0,p)**2;}
function routePoint(lane,p){const depth=routeDepth(p),spread=W*(.025+.225*Math.pow(clamp(depth,0,1),1.15));return{x:W/2+(lane-1)*spread,y:170+depth*450};}
function attachBackAnchors(){/* Original back-view anchors are included in SPRITE_DATA. */}

function drawRunnerHero(r,x,y,height=115){const frame=Math.floor(r.runTime*9)%6,a=atlases[`backBody-${frame}`],head=atlases[`backHead-${s.color*4+s.hair}`];if(!a||!head)return;const scale=height/115,u=a.backUnit;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);source(a.img,a.x,a.y,a.w,a.h,(a.x-a.pegX)*u,(a.y-a.footY)*u,a.w*u,a.h*u);const hh=60,hw=hh*head.w/head.h,bottom=(a.topY-a.footY)*u+23;source(head.img,head.x,head.y,head.w,head.h,-hw/2,bottom-hh,hw,hh);ctx.restore();}
function drawRoutePrepare(){ctx.drawImage(images.routeBg,0,0,W,H);veil(.27);const w=Math.min(760,W-50),x=(W-w)/2;panel(x,100,w,520);ribbon('안전한 우회길 찾기',W/2-210,72,420);sprite('routeBarrier',W/2-130,340,130);sprite('routeBranch',W/2+125,340,95);paragraphs('막힌 길은 피하고 열린 길로 달려요.',W/2,387,w-60,28,36,'#49321e','center');text('← → · 화면 버튼 · 좌우 스와이프',W/2,440,25,'#526d45','center');button('마을에서 더 준비하기',x+30,517,(w-80)/2,65,leaveRoute,{size:24});button('우회길로 출발',W/2+10,517,(w-80)/2,65,startRoute,{size:27});}
function drawRouteRun(){const r=modal;ctx.drawImage(images.routeBg,0,0,W,H);const visible=r.events.map(e=>({...e,p:(r.runTime-e.start)/ROUTE.travel})).filter(e=>e.p>=0&&e.p<1+ROUTE.passTail).sort((a,b)=>a.p-b.p);for(const e of visible)for(let lane=0;lane<3;lane++){if(lane===e.safe)continue;const at=routePoint(lane,e.p),h=20+(e.art==='routeBarrier'?130:85)*clamp(routeDepth(e.p),0,1.25);sprite(e.art,at.x,at.y,h,false,clamp((1+ROUTE.passTail-e.p)/ROUTE.passTail,0,1));}const pos=routePoint(r.visualLane,1);drawRunnerHero(r,pos.x,620+Math.sin(r.runTime*18)*1.2);panel(W/2-220,15,440,100);heading('열린 길로 우회하기',W/2,50,29,'#49321e','center');text(`안전하게 지난 길 ${r.passed} / ${r.events.length}`,W/2,88,23,'#526d45','center');button('일시정지',W-185,22,160,49,()=>{r.paused=true;clearInput();},{size:22,disabled:r.status!=='running'});for(const [dir,key,x]of [[-1,'routeLeft',95],[1,'routeRight',W-95]]){spriteRect(key,x-51,H-112,102,102);hits.push({x:x-61,y:H-123,w:122,h:123,label:dir<0?'왼쪽 길':'오른쪽 길',fn:()=>stepRoute(dir)});}if(r.paused||r.status!=='running'){veil(.38);const w=Math.min(700,W-50),x=(W-w)/2;panel(x,200,w,310);const title=r.paused?'잠깐 쉬어가기':r.status==='cleared'?'안전한 우회길을 찾았어!':'이 길은 통제 중이야';heading(title,W/2,263,30,'#49321e','center');text(r.paused?'준비되면 이어 달려요.':r.status==='cleared'?(r.rewarded?'경험치 +20 · 배달 길 확인 완료':'배달 길 확인 완료'):'막힌 길을 피해 열린 길로 가 보자.',W/2,320,25,'#526d45','center');button('마을로 돌아가기',x+27,398,(w-74)/2,64,leaveRoute,{size:24});if(r.status==='cleared')button('상자 찾으러 가기',W/2+10,398,(w-74)/2,64,leaveRoute,{size:24});else button(r.paused?'이어서 달리기':'우회길 다시 찾기',W/2+10,398,(w-74)/2,64,()=>{if(r.paused){r.paused=false;clearInput();}else startRoute();},{size:25});}}

function portalForQuest(){const base=MISSIONS[s.quest],titles=flood()?{1:'진흙 몬스터의 소굴',2:'떠내려온 가시나무',4:content().bossName}:cold()?{1:'서리 먼지의 소굴',2:'얼음 가시의 숲',4:'온기를 가둔 서리 덩굴'}:drought()?{1:'마른 흙 몬스터의 길',2:'씨앗 가시의 밭',4:'샘을 가둔 메마른 뿌리'}:null,m=base&&titles?{...base,title:titles[s.quest]}:base;return m&&s.accepted&&!s.finished&&enemiesLeft()?{...m,id:'portal',kind:'portal',art:'portal',name:'전투 포탈',y:ground}:null;}

function introText(){return (intro[scene].text||'').replaceAll('{name}',s.playerName);}
function introDelay(){return intro[scene].ruined?.7:0;}
function advanceScene(){transitionTime=sceneTime;if(++scene>=intro.length)finishIntro();else sceneTime=0;}
let walkDistance=0;
function syncCamera(){cam=clamp(player.x-W*.42,0,Math.max(0,(encounter?ARENA_WIDTH:WORLD_WIDTH)-W));}
function typedCount(t,elapsed){return Math.min(Array.from(t).length,Math.floor(Math.max(0,elapsed)*TYPE_SPEED));}
function typed(t,elapsed){return Array.from(t).slice(0,typedCount(t,elapsed)).join('');}
function typingDone(t,elapsed){return typedCount(t,elapsed)>=Array.from(t).length;}
const names=['hero','walkA','walkB','attack','chief','courier','caretaker','observer','dust','thorn','boss','platform','crate','water','record','stone'];
const controlNames=['joyBase','joyKnob','attackButton','jumpButton','chargeButton','interactButton'];
const intro=[
 {text:'나는 {name}, 다섯 마을의 견습 수호대원!',at:[.5,.5],zoom:1.1,hero:true},
 {text:'날씨 때문에 힘든 이웃을 돕는 게 내 임무야.',at:[.5,.5],zoom:1.1,hero:true},
 {text:'다섯 마을은 평화로웠어요.',at:[.5,.5],zoom:1},
 {text:'햇살마을에는 웃음이 가득했어요.',at:[.23,.7],zoom:1.8},
 {text:'온샘마을 장터는 늘 북적였어요.',at:[.28,.28],zoom:1.8},
 {text:'푸른들마을에서는 곡식이 자랐어요.',at:[.5,.72],zoom:1.8},
 {text:'물빛마을의 강은 이웃을 이어줬어요.',at:[.72,.6],zoom:1.8},
 {text:'별고개마을은 여행자를 맞아줬어요.',at:[.83,.2],zoom:1.8},
 {text:'어느 밤, 괴물의 저주가 퍼졌어요.',at:[.55,.2],zoom:1.25,dark:true,boss:true},
 {blackout:true,duration:1.2},
 {text:'다음 날, 마을의 모습이 달라졌어요.',at:[.5,.5],zoom:1,ruined:true},
 {text:'텅 빈 광장… 이웃들은 어디로 갔을까요?',at:[.23,.7],zoom:1.8,ruined:true},
 {text:'다섯 수호석에 무슨 일이 생긴 걸까요?',at:[.5,.5],zoom:1,stone:true,ruined:true},
 {text:'“우리 마을을 한번 살펴봐 주겠니?”',at:[.25,.7],zoom:1.5,chief:true,ruined:true},
 {text:'첫 번째 목적지, 햇살마을!',at:[.23,.7],zoom:1.8,ruined:true}
];

function resize(){const r=canvas.getBoundingClientRect();H=720;W=clamp(720*r.width/r.height,320,2000);const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ground=568;clearInput();syncCamera();}
addEventListener('resize',resize);addEventListener('orientationchange',resize);
function save(){if(cloud.profile&&!accountBound||!cloud.profile&&mode==='title'&&!s.profileReady)return;if(postgame()&&s.visitChapter>=0)s.visitX=player.x;else s.x=encounter?encounter.returnX:player.x;const serialized=model.serialize();try{localStorage.setItem(SAVE_KEY,serialized);if(cloud.profile)localStorage.setItem(SAVE_KEY+'-cache',JSON.stringify({revision:cloud.revision,state:JSON.parse(serialized)}));}catch{}if(cloud.profile)cloud.checkpoint(JSON.parse(serialized));}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{soundtrack.setHidden(document.hidden||audioAway||innerHeight>innerWidth);if(document.hidden){save();clearInput();if(modal?.type==='routeRun'&&modal.status==='running'||modal?.type==='finale'||trialActive())modal.paused=true;}});
function announce(t){document.querySelector('#live').textContent=t;}
function tone(freq=600,duration=.08){if(!s.sound||!s.effectsVolume||document.hidden||audioAway)return;try{if(!effectContext())return;const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.035*s.effectsVolume,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+duration);}catch{}}
function restorationChime(){
 if(!s.sound||!s.effectsVolume||document.hidden||audioAway)return;try{if(!effectContext())return;const now=audioContext.currentTime;for(const [i,f]of [784,988,1175,1568,1976].entries()){const o=audioContext.createOscillator(),g=audioContext.createGain(),at=now+i*.13;o.type='sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.075*s.effectsVolume,at+.025);g.gain.exponentialRampToValueAtTime(.0001,at+.8);o.connect(g);g.connect(audioContext.destination);o.start(at);o.stop(at+.85);}}catch{}
}
function beginRestoration(){if(!s.finished||s.restored.includes(s.chapter))return;clearInput();toast=null;pickups=[];floaters=[];player.y=ground;player.vy=0;player.onGround=true;syncCamera();modal={type:'restoration',elapsed:0};react(1,7);restorationChime();save();announce('수호석의 빛이 마을에 퍼져요.');}
function finishRestoration(){if(modal?.type!=='restoration'||modal.elapsed<5.4)return;if(model.restoreVillage()){modal=null;react(1,2);save();notify('마을에 생기가 돌아왔어! 머리 위 생각을 눌러 보자.',4);}}
function drawRestoration(){
 const t=modal.elapsed,p=restorationProgress(),cx=player.x-cam,cy=ground-110;
 if(t<4.8){const alpha=Math.sin(clamp(t/4.8,0,1)*Math.PI),size=150+Math.min(t,3.8)*230;sprite('restoreHalo',cx,cy+size/2,size,false,alpha*.6);for(let i=0;i<13;i++){const life=(t*.32+i*.073)%1,x=((i*193+83)%Math.floor(W)),y=570-life*390,h=25+life*28;sprite(i%3?'restoreStar':'restoreMotes',x,y,h,false,Math.sin(life*Math.PI)*alpha*.8);}sprite('restoreBurst',cx,cy+100-t*15,180,false,alpha*.8);}
 const w=Math.min(760,W-60),x=(W-w)/2;panel(x,35,w,126);heading(p<1?'수호석의 빛이 마을에 퍼져요':`${content().name}에 생기가 돌아왔어요`,W/2,78,31,'#4d7047','center');text(p<1?'':'저주는 풀렸어. 생활 속 실천은 계속하자!',W/2,122,24,'#6a5137','center');
 if(t>=5.4)button('마을 둘러보기',W/2-180,628,360,63,finishRestoration,{size:27});
}

function notify(t,seconds=2.5){toast={text:t,t:Math.max(seconds,Array.from(t).length/TYPE_SPEED+1.5),elapsed:0};announce(t);}
function floating(t,x,y,color='#fff5d0'){floaters.push({text:t,x,y,t:1.2,color});}
function pickup(o){react(1);pickups.push({art:o.art,x:o.x,y:o.y-12,elapsed:0,duration:1.15});floating(`${o.name} +1`,o.x,o.y-100);tone(760,.09);}
function drawGlints(x,y,elapsed,alpha=1){for(let i=0;i<5;i++){const phase=clamp((elapsed-i*.045)/.7,0,1),angle=i*Math.PI*2/5-.7,r=20+phase*48,size=8+Math.sin(phase*Math.PI)*10;ctx.save();ctx.globalAlpha=alpha*Math.sin(phase*Math.PI);ui(300,199,55,58,x+Math.cos(angle)*r-size/2,y+Math.sin(angle)*r-size/2,size,size);ctx.restore();}}
function clearInput(){weaveDrag=null;routeSwipe=null;player.moving=false;player.vx=0;keys.clear();held.clear();pointerActions.clear();stick={id:null,x:0,y:0};}
function text(t,x,y,size=26,color='#49321e',align='left',weight=500,family=FONT_BODY){ctx.font=`${weight} ${size}px ${family}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function heading(t,x,y,size=26,color='#49321e',align='left'){text(t,x,y,size,color,align,700,FONT_HEADING);}
function outlined(t,x,y,size=24,color='#fff2ce',align='center'){ctx.font=`700 ${size}px ${FONT_HEADING}`;ctx.lineWidth=Math.max(2,size*.11);ctx.strokeStyle='#433524';ctx.textAlign=align;ctx.textBaseline='middle';ctx.strokeText(t,x,y);ctx.fillStyle=color;ctx.fillText(t,x,y);}
function wrap(t,maxWidth,size=28,weight=500){ctx.font=`${weight} ${size}px ${FONT_BODY}`;const lines=[];let line='';for(const c of t){if(c==='\n'){lines.push(line);line='';continue;}if(ctx.measureText(line+c).width>maxWidth&&line){lines.push(line);line=c;}else line+=c;}if(line)lines.push(line);return lines;}
function paragraphs(t,x,y,width,size=28,lineHeight=40,color='#49321e',align='left',weight=500){const lines=wrap(t,width,size,weight);for(let i=0;i<lines.length;i++)text(lines[i],x,y+i*lineHeight,size,color,align,weight);return lines.length*lineHeight;}
// Wrap using the complete message, then reveal characters without shifting its lines.
function typedParagraphs(t,elapsed,x,y,width,size=28,lineHeight=40,color='#49321e',align='left',weight=500){let left=typedCount(t,elapsed);for(const [i,line] of wrap(t,width,size,weight).entries()){const chars=Array.from(line);text(chars.slice(0,Math.max(0,left)).join(''),x,y+i*lineHeight,size,color,align,weight);left-=chars.length;}}
function source(img,sx,sy,sw,sh,x,y,w,h){const ax=img.sourceX||1,ay=img.sourceY||1;ctx.drawImage(img.bitmap||img,sx*ax,sy*ay,sw*ax,sh*ay,x,y,w,h);}
function ui(sx,sy,sw,sh,x,y,w,h){source(images.ui,sx,sy,sw,sh,x,y,w,h);}
function nine(sx,sy,sw,sh,x,y,w,h,b=22){const d=Math.min(b,w/3,h/3),a=15;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const xs=[sx,sx+a,sx+sw-a],ys=[sy,sy+a,sy+sh-a],ws=[a,sw-2*a,a],hs=[a,sh-2*a,a],dx=[x,x+d,x+w-d],dy=[y,y+d,y+h-d],dw=[d,w-2*d,d],dh=[d,h-2*d,d];ui(xs[c],ys[r],ws[c],hs[r],dx[c],dy[r],dw[c],dh[r]);}}
function artFrame(rect,x,y,w,h,srcBorder=60,dstBorder=22){const [sx,sy,sw,sh]=rect,d=Math.min(dstBorder,w/3,h/3),a=srcBorder;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const xs=[sx,sx+a,sx+sw-a],ys=[sy,sy+a,sy+sh-a],ws=[a,sw-2*a,a],hs=[a,sh-2*a,a],dx=[x,x+d,x+w-d],dy=[y,y+d,y+h-d],dw=[d,w-2*d,d],dh=[d,h-2*d,d];source(images.frames,xs[c],ys[r],ws[c],hs[r],dx[c],dy[r],dw[c],dh[r]);}}
function panel(x,y,w,h){artFrame([47,148,791,585],x,y,w,h,65,22);}
function ribbon(label,x,y,w=270){spriteRect('ribbon',x,y,w,72);let size=25;ctx.font=`700 ${size}px ${FONT_HEADING}`;while(size>16&&ctx.measureText(label).width>w*.74){size--;ctx.font=`700 ${size}px ${FONT_HEADING}`;}heading(label,x+w/2,y+28,size,'#49321e','center');}
function button(label,x,y,w,h,fn,opt={}){if(opt.disabled)ctx.globalAlpha=.5;artFrame([921,330,818,225],x,y,w,h,60,18);let size=opt.size||25;ctx.font=`700 ${size}px ${FONT_HEADING}`;while(size>14&&ctx.measureText(label).width>w-Math.min(32,w*.24)){size--;ctx.font=`700 ${size}px ${FONT_HEADING}`;}heading(label,x+w/2,y+h/2,size,opt.color||'#4b351e','center');ctx.globalAlpha=1;if(!opt.disabled)hits.push({x,y,w,h,fn,label});}
function sprite(key,x,y,h,flip=false,alpha=1){key=chapterArt(key);if(['hero','walkA','walkB','attack'].includes(key)||/^walk[0-5]$/.test(key))return drawCharacter(key,x,y,h,flip,alpha);const a=atlases[key];if(!a)return;const w=h*a.w/a.h;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(flip)ctx.scale(-1,1);source(a.img,a.x,a.y,a.w,a.h,-w/2,-h,w,h);ctx.restore();return w;}
function spriteRect(key,x,y,w,h){key=chapterArt(key);const a=atlases[key];if(a)source(a.img,a.x,a.y,a.w,a.h,x,y,w,h);}
function control(key,x,y,size,fn,label,active=false){if(active)ctx.globalAlpha=.78;spriteRect(key,x-size/2,y-size/2,size,size);ctx.globalAlpha=1;if(label)outlined(label,x,y+size/2-4,21);hits.push({x:x-size/2-5,y:y-size/2-5,w:size+10,h:size+12,fn,label:label||key});}
function veil(alpha=.57){ctx.fillStyle=`rgba(30,29,26,${alpha})`;ctx.fillRect(0,0,W,H);}

function buildAtlas(img,cols,rows,list,regions={}){for(const key of list){const data=SPRITE_DATA[img.assetFile]?.[key];if(!data)throw new Error(`Missing original sprite coordinates: ${img.assetFile}/${key}`);atlases[key]={img,...data};}}

function attachCharacterAnchors(){/* Original skin/neck anchors are included in SPRITE_DATA. */}

function drawHead(hair,color,x,y,height=86,face=0){const a=atlases[`head-${color}-${hair*4+face}`];if(!a)return;const w=height*a.w/a.h;source(a.img,a.x,a.y,a.w,a.h,x-w/2,y-height,w,height);}
function attachWalkAnchors(){atlases['body-walkA']=atlases['body-walk0'];atlases['body-walkB']=atlases['body-walk3'];}

function playerPose(){if(player.attack>0)return 'attack';if(!player.onGround)return player.vy<0?'walk2':'walk5';return player.moving?`walk${Math.floor(walkDistance/(128/6))%6}`:'hero';}
function drawCharacter(pose,x,y,height,flip=false,alpha=1,hair=s.hair,color=s.color,face=expressionFor(pose)){
 const body=atlases[`body-${pose}`],head=atlases[`head-${color}-${hair*4+face}`];if(!body||!head)return;
 const scale=height/400,b=body.unitScale||200/body.h,f=250/(head.img.height/4),groundY=body.groundY??body.y+body.h,neckY=(body.pegY-groundY)*b;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale((flip?-1:1)*scale,scale);
 source(head.img,head.x,head.y,head.w,head.h,(head.x-head.pegX)*f,neckY+(head.y-head.pegY)*f,head.w*f,head.h*f);
 source(body.img,body.x,body.y,body.w,body.h,(body.x-body.pegX)*b,(body.y-groundY)*b,body.w*b,body.h*b);
 ctx.restore();return Math.max(body.w*b,head.w*f)*scale;
}

const platforms=[{x:3650,y:ground-90,w:240},{x:3950,y:ground-160,w:230}];
let enemies=[];
function resetEnemies(){bossMagic=[];enemies=[...[700,960,1220,1480].map((x,i)=>({id:`dust-${i}`,type:'dust',x,home:x,y:ground,hp:20,max:20,dir:i%2?1:-1,t:i,hit:0})),...[800,1120,1440].map((x,i)=>({id:`thorn-${i}`,type:'thorn',x,home:x,y:ground,hp:30,max:30,dir:1,t:i+2,hit:0})),{id:'boss',type:'boss',x:1380,home:1380,y:ground,hp:240,max:240,dir:-1,t:0,hit:0,phase:'rest',phaseT:0,turn:0}];for(const e of enemies)if(s.killed.includes(e.id)||e.id==='boss'&&s.bossDead)e.hp=0;}
resetEnemies();
function needsStoneThought(){return s.finished&&!s.reflected.includes(s.chapter);}
function thoughtTarget(){return !encounter&&(needsStoneThought()||s.finished&&s.blessings.includes(s.chapter))?{id:'thought',kind:'thought',x:player.x,y:player.y,art:needsStoneThought()?'thoughtQuestion':'thoughtSmile',name:'다음 할 일 생각하기'}:null;}
function drawThought(){const target=thoughtTarget();if(!target||modal)return;const x=player.x-cam,y=player.y-132+Math.sin(time*2)*2;sprite(target.art,x,y,65);hits.push({x:x-46,y:y-78,w:92,h:88,fn:openThought,label:needsStoneThought()?'수호석 생각하기':s.finished?'마친 모험 돌아보기':'다음 할 일 생각하기'});}
function requestTitle(q=s.quest){if(q===3&&model.researchReady()&&model.nextResearch())return model.nextResearch().title;const r=model.request(q);if(!r)return content().quests[q].title;return model.taskPhase(q)<1||!model.battleReady(q)?(snow()?({1:'배달 길의 눈더미 몬스터',2:'산장 앞 눈솔 가시',4:content().bossName})[q]:flood()?({1:'배달 길의 진흙 몬스터',2:'대피소 앞 가시나무',4:content().bossName})[q]:drought()?({1:'물 보급 길의 흙 몬스터',2:'밭 앞의 씨앗 가시',4:content().bossName})[q]:cold()?r.coldBattleTitle:r.battleTitle):r.followTitle;}
function requestNumber(){let n=1;for(let q=0;q<s.quest;q++)n+=model.request(q)?2:1;if(s.quest>=4)n+=content().research.length;else if(s.quest===3&&model.researchReady())n+=Math.min(content().research.length,1+s.researchDone.length);return n+(model.request()&&model.taskPhase()>0&&model.battleReady()?1:0);}
function requestTotal(){return content().quests.reduce((n,_,q)=>n+(model.request(q)?2:1),content().research.length);}
function nextTask(){
 if(postgame()&&!encounter)return {x:postChiefX()+155,text:'워프에서 마을·도전 선택',lines:['촌장님 옆 워프 포털에서 가고 싶은 곳을 고르자.','마을 여행에는 발걸음이 가벼워지는 가호가 함께해!']};
 if(encounter){const left=enemiesLeft();return left?{x:activeEnemies().find(e=>e.hp>0)?.x||player.x,text:`남은 몬스터 ${left}마리`,lines:[`몬스터 ${left}마리가 남았어.`,`기력이 부족하면 책 버튼으로 채우자.`]}:{x:encounter.exitX,text:'황금 포탈로 마을 복귀',lines:['몬스터 처치는 끝났어.','황금 포탈로 마을에 돌아가자.']};}
 const q=s.quest,owner=['촌장님','배달원','쉼터 선생님','관측소 선생님','촌장님'][q],ownerX=[320,1110,2410,3440,4270][q],r=model.request();
 if(s.finished){if(needsStoneThought())return {x:player.x,text:'머리 위 생각 확인하기',lines:['되찾은 수호석을 어떻게 할지 생각해 보자.']};if(!s.blessings.includes(s.chapter))return {x:4270,text:'촌장님께 수호석 보여 드리기',lines:['마을의 부탁은 모두 마쳤어!','수호석을 보여 드리러 촌장님께 가자.']};return {x:4870,text:snow()?(s.graduationSeen?'다섯 마을 이야기 다시 보기':s.weaveCompleted?'다섯 수호석의 빛 모으기':'수호석의 기억 잇기'):`${content().nextName}로 출발`,lines:[snow()?(s.weaveCompleted?'오른쪽 빛나는 길에서 마을들의 이야기를 만나 보자.':'오른쪽 빛나는 길에서 관측 기록과 마을 생활을 이어 보자.'):`${content().nextName}의 소식을 오른쪽 길에서 확인하자.`]};}
 if(!s.accepted)return {x:ownerX,text:`${owner}의 부탁 듣기`,lines:[`${owner}께 가서 이번 부탁을 들어 보자.`]};
 if(r&&!model.battleReady()){const left=enemiesLeft();return {x:MISSIONS[q].x,text:`${r.enemy==='boss'?(flood()?'물결 괴수':drought()?'메마른 뿌리':'덩굴'):r.enemy==='dust'?(flood()?'진흙 몬스터':drought()?'흙 몬스터':'먼지 몬스터'):'가시 몬스터'} ${left}마리 처치`,lines:[`${owner} 옆 포탈로 들어가자.`,`남은 몬스터는 ${left}마리야.`]};}
 if(r&&model.taskPhase()<2){const report=model.taskPhase()===0;return {x:ownerX,text:report?`${owner}께 처치 보고`:`${owner}의 새 부탁 듣기`,lines:[report?'몬스터 처치는 끝났어!':'다음 부탁을 받아 보자.',`${owner}께 돌아가 이야기하자.`]};}
 if(q===1&&!s.practiceDone.includes(content().deliveryId))return {x:1110,text:'배달 계획 정하기',lines:['상자를 찾기 전에 배달원과 배달 계획을 정하자.']};
 if(q===0&&s.clues.length<3)return {x:objects().find(o=>o.kind==='clue')?.x||320,text:`단서 찾기 ${s.clues.length}/3`,lines:[cold()?'장터의 단서 세 곳을 살펴보자.':'광장의 단서 세 곳을 살펴보자.',`지금 ${s.clues.length}/3곳이야.`]};
 if(flood()&&q===1&&!s.routeCleared)return {x:1265,text:'포탈에서 안전한 우회길 찾기',lines:['배달원 옆 포탈에서 열린 길을 골라 달려 보자.','통제된 길은 넘지 않고 피해 가야 해.']};
 if(q===1&&s.crates.length<2)return {x:objects().find(o=>o.kind==='crate')?.x||2070,text:`배달 상자 찾기 ${s.crates.length}/2`,lines:[`상자는 ${s.crates.length}/2개야.`,`오른쪽 길에서 ${2-s.crates.length}개 더 찾아보자.`]};
 if(q===2&&s.supplies.length<3)return {x:objects().find(o=>o.kind==='supply')?.x||2580,text:`쉼터 물품 찾기 ${s.supplies.length}/3`,lines:[snow()?'미끄럼 방지 신발·제설 도구·비상 물품을 모으자.':flood()?'깨끗한 물·마른 담요·비상 가방을 모으자.':drought()?'물통·밭 가림천·호스를 모으자.':cold()?'외투·장갑·보온재를 모으자.':'물·컵·쉼터 천을 모으자.',`아직 ${3-s.supplies.length}개가 남았어.`]};
 if(q===3&&s.records.length<3)return {x:objects().find(o=>o.kind==='record')?.x||3570,text:`기록 찾기 ${s.records.length}/3`,lines:[`기록은 ${s.records.length}/3장이야.`,`높은 기록은 발판을 타고 올라가서 찾자.`]};
 if(model.researchReady()&&model.nextResearch()){const r=model.nextResearch(),accepted=s.researchAccepted.includes(r.id),solved=model.researchSolved(r.id);return {x:!accepted||solved?3440:r.x,text:!accepted?'관측소에서 자료 부탁받기':solved?'관측소에 자료 해석 보고':'기상청 자료판 읽기',lines:!accepted?['관측소 선생님께 자료 해석 부탁을 받자.']:solved?['자료를 모두 읽었어.','관측소 선생님께 결과를 보고하자.']:[`오른쪽의 자료판에서 ${r.title} 부탁을 해결하자.`]};}
 if(q===4&&s.plans.length<3)return {x:4425,text:'수호석 앞 대응 고르기',lines:['빛나는 수호석을 살펴보자.','마을을 도울 방법 세 가지를 골라야 해.']};
 if(!model.lessonComplete())return {x:q===4?4425:ownerX,text:'찾은 내용 확인하기',lines:[`${q===4?'수호석 앞에서':owner+'와'} 찾은 내용의 뜻을 확인하자.`]};
 if(q===4&&!model.hasPassedTest())return {x:4425,text:'수호석 확인 문제 풀기',lines:['수호석 앞의 확인 문제를 마저 풀자.']};
 return {x:ownerX,text:`${owner}께 완료 보고`,lines:['이번 부탁을 모두 마쳤어!',`${owner}께 결과를 말씀드리자.`]};
}
function questThoughtLines(){return nextTask().lines;}
function openQuestHelp(){if(mode!=='play'||modal)return;say(`${s.playerName}의 생각`,'hero',questThoughtLines(),null,'모험 계속');modal.thinking=!s.finished;modal.cheerful=s.finished;}
function npcQuestReady(n){if(postgame())return false;if(encounter)return false;if(s.finished)return n.id==='chief'&&s.reflected.includes(s.chapter)&&!s.blessings.includes(s.chapter);const owner=['chief','courier','caretaker','observer','chief'][s.quest];if(n.id!==owner)return false;if(model.researchReady()&&model.nextResearch()){const r=model.nextResearch();return !s.researchAccepted.includes(r.id)||model.researchSolved(r.id);}if(!s.accepted)return true;if(model.request()&&model.battleReady()&&model.taskPhase()<2)return true;if(s.quest===1&&model.taskPhase()===2&&!s.practiceDone.includes(content().deliveryId))return true;return model.evidenceReady();}
function drawNpcQuest(n){if(!npcQuestReady(n))return;const x=n.x-cam,y=ground-132+Math.sin(time*2)*2;sprite('questOffer',x,y,65);hits.push({x:x-46,y:y-78,w:92,h:88,fn:()=>{if(Math.abs(player.x-n.x)<140)talk(n);else notify(`${n.role}께 가까이 가자.`);},label:`${n.role}의 부탁`});}
function offerFollowUp(n){
 const q=s.quest;if(!model.battleReady())return;const fresh=model.reportBattle();if(fresh)save();
 const lines=q===1?['몬스터를 물리쳐 줬구나. 고마워!','휴, 이제 배달을 할 수 있겠어.','상자 두 개를 찾는 것도 도와줄래?']:q===2?['몬스터가 사라졌구나. 이제 안심이야.',snow()?'이제 신발·제설 도구·비상 물품을 산장에 준비하자.':flood()?'안전한 대피소에 깨끗한 물·담요·비상 가방이 필요하단다.':drought()?'이제 밭과 생활에 쓸 물통·가림천·호스가 필요하단다.':cold()?'따뜻한 쉼터에 외투·장갑·보온재가 필요하단다.':'이제 쉼터에 물·컵·천을 준비하자.','물품 세 개를 찾아줄래?']:[snow()?'눈산 괴수를 물리쳤구나. 정말 고맙다.':flood()?'물결 괴수를 물리쳤구나. 정말 고맙다.':drought()?'메마른 뿌리를 물리쳤구나. 정말 고맙다.':'덩굴을 물리쳤구나. 정말 고맙다.','이제 되찾은 수호석을 살펴보렴.','마을을 도울 방법도 골라 수호석을 챙겨 주겠니?'];
 say(n.role,n.art,fresh?lines:lines.slice(1),()=>{if(!model.acceptFollowUp())return;save();if(q===1)startPractice(1,[0],()=>notify(nextTask().text),'상자 찾기');else notify(nextTask().text);},model.request().acceptLabel);
}

function talkResearch(n){
 const r=model.nextResearch();if(!r||!model.researchReady())return;
 if(!s.researchAccepted.includes(r.id)){say(n.role,n.art,r.offer,()=>{if(model.acceptResearch(r.id)){save();notify('오른쪽 자료판을 읽어 보자.');}},'자료 해석 부탁받기');return;}
 if(!model.researchSolved(r.id)){say(n.role,n.art,['오른쪽 자료판에 기상청 기록을 펼쳐 두었어.','수치와 평년을 비교해서 보고해 줘.'],null,'자료판으로 가기');return;}
 say(n.role,n.art,r.report,()=>{if(!model.finishResearch(r.id))return;save();notify('자료 해석 완료! 경험치 +25');if(!model.nextResearch())completeQuest();},'해석 결과 보고하기');
}
function openResearch(id){const r=model.nextResearch();if(!model.researchReady()||r?.id!==id||!s.researchAccepted.includes(id)||modal)return;const question=r.questions.find(q=>!s.researchAnswers.includes(q.id));if(!question){notify('관측소 선생님께 결과를 보고하자.');return;}clearInput();modal={type:'research',researchId:id,question:{...question,diagram:content().charts[r.chart]},index:r.questions.indexOf(question),order:shuffleAnswers(),answered:false,wrong:[],feedback:null,elapsed:0,feedbackElapsed:0};}

function openThought(){
 if(postgame()&&!modal){say(`${s.playerName}의 생각`,'hero',['이제 다섯 마을 어디든 돌아갈 수 있어!','촌장님 옆 워프에서 다음 나들이를 골라 보자.']);modal.cheerful=true;return;}
 if(!thoughtTarget()||modal)return;
 if(needsStoneThought()){
  say(`${s.playerName}의 생각`,'hero',snow()?['드디어 다섯 수호석을 모두 모았어! 그런데 빛이 흩어져 있네?','마을에서 배운 기억을 이어 주면 어떨까?','촌장님께 연결하는 방법을 여쭤보자.']:s.chapter===0?['되찾은 수호석을… 어떻게 하지?','다섯 마을의 수호석이 서로 이어진 것 같아.','일단 잘 모아 두고, 다음 마을로 가자!']:[ `수호석이 ${s.stones.length}개… 서로 반짝이고 있어.`,'아직 힘들어하는 마을이 남아 있겠지?','잘 모아 두자. 다음 마을도 도와야겠어!'],()=>{model.reflect();save();notify('촌장님께 수호석을 보여 드리자!',3);},'수호석 챙기고 촌장님 만나기');modal.thinking=true;return;
 }
 say(`${s.playerName}의 생각`,'hero',['이 마을의 부탁은 모두 마쳤어!'],null,'모험 계속');modal.cheerful=true;
}

function chiefAfterStone(n){
 if(!s.restored.includes(s.chapter)){beginRestoration();return;}
 if(!s.reflected.includes(s.chapter)){say(n.role,n.art,['수호석이 네게 말을 거는 모양이구나.','머리 위 말풍선을 눌러 네 생각을 들어 보렴.']);return;}
 if(!s.blessings.includes(s.chapter)){const first=[['허허, 광장에 다시 웃음이 가득하구나!'],['장터의 얼음이 녹고 봄빛이 돌아왔구나!'],['허허, 물길도 살아나고 버드나무도 푸르구나!'],['강물이 제자리로 돌아오고 마을에 웃음이 가득하구나!'],['산길에 다시 발자국이 이어지는구나. 다섯 마을 모두 고맙단다!']][s.chapter];say(n.role,n.art,[...first,`수호석 ${s.stones.length}개는 네가 안전하게 모아 두렴.`,model.blessing().kind==='energy'?`이 마을의 가호를 주마. 최대 기력이 ${model.maxEnergy()+20}으로 늘어날 게다.`:`이 마을의 가호를 주마. 최대 하트가 ${model.maxHp()+1}개로 늘어날 게다.`],()=>{if(model.bless()){react(1,2);tone(880,.2);save();}modal={type:'blessing',elapsed:0};},'마을의 가호 받기');return;}
 say(n.role,n.art,snow()?s.weaveCompleted?['다섯 기억이 이어졌구나!','오른쪽 길에서 수호석의 빛을 모아 보렴.']:['수호석의 빛을 오래 잇는 마지막 일이 남았구나.','관측 기록과 인간의 활동, 생활의 변화를 이어 보렴.','오른쪽 빛나는 길에 연결판을 준비해 두었단다.']:[`우리 마을의 마음이 네 여정을 지켜 줄 게다.`,`오른쪽 길에서 ${content().nextName}의 소식을 확인하렴.`]);
}

function openRoad(){if(postgame()){openPostHub();return;}if(!s.finished||!s.blessings.includes(s.chapter))return;if(!snow()&&!villageReady.has(s.chapter+1)){requestAssets(()=>ensureVillageAssets(s.chapter+1),openRoad,`${content().nextName} 준비 중`);return;}clearInput();if(snow()){openFinale();return;}modal={type:'travel',elapsed:0};}

function enterNextVillage(){
 if(!model.advanceVillage())return;releaseOtherVillages();encounter=null;bossMagic=[];pickups=[];floaters=[];effects=[];toast=null;modal=null;mode='play';player={x:230,y:ground,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:1.2};resetEnemies();clearInput();syncCamera();save();
 say(`${s.playerName}의 생각`,'hero',snow()?['산장 지붕까지 눈이 쌓였어… 길도 보이지 않네.','안전하게 정리된 길에서 마을을 살펴보자.','촌장님께 무슨 일이 생겼는지 여쭤보자!']:flood()?['아래쪽 길이 물에 잠겼어… 여긴 높은 둑길이구나.','안내를 따라 안전한 곳에서 살펴보자.','촌장님을 먼저 찾아가자!']:drought()?['우물 바닥이 보이네… 밭의 잎도 축 처졌어.','여긴 또 무슨 일이 생긴 걸까?','촌장님께 물어보자!']:['으으… 아까 마을과는 공기가 완전히 달라.','북적이던 장터가 왜 이렇게 조용하지?','우선 촌장님을 찾아가 보자!'],null,`${content().name} 살펴보기`);modal.thinking=true;
}

function drawBlessing(){const w=Math.min(740,W-60),x=(W-w)/2,y=73;panel(x,y,w,575);ribbon(`${content().name}의 가호`,W/2-210,y-27,420);sprite('stone',W/2,y+240+Math.sin(time*2)*4,145);drawGlints(W/2,y+170,(modal.elapsed||0)%1.2,.8);heading(model.blessing().kind==='energy'?`최대 기력 ${model.maxEnergy()-20} → ${model.maxEnergy()}`:`최대 하트 ${model.maxHp()-1} → ${model.maxHp()}`,W/2,y+292,35,'#4d7047','center');text(`모은 수호석 ${s.stones.length} / 5`,W/2,y+346,27,'#6a5137','center');text(model.blessing().kind==='energy'?`체력 회복 · 기력 +${ENERGY.blessing}`:'늘어난 하트까지 체력 회복',W/2,y+391,25,'#6a5137','center');button(snow()?'수호석 연결판 열기':`${content().nextName}로 가는 길 찾기`,W/2-225,y+457,450,62,()=>{modal=null;if(snow())openFinale();else notify('촌장님 오른쪽 빛나는 길로 가 보자!',3);save();},{size:26});}
function drawTravel(){const next=s.chapter+1,bg=[null,images.winterBg,images.droughtBg,images.floodBg,images.snowBg][next];drawMap(.5,.5,1.03+Math.sin(time*.4)*.003,bg);veil(.18);const w=Math.min(840,W-60),x=(W-w)/2;panel(x,380,w,290);ribbon(`${content().nextName}로 가는 길`,W/2-220,350,440);const letters=['','따뜻했던 장터에서 온 편지…\n“마을이 얼어붙었어요. 도와주세요.”','곡식이 자라던 들판에서 온 편지…\n“우물의 물이 줄었어요. 도와주세요.”','강을 따라 도착한 편지…\n“강물이 넘쳐 길이 잠겼어요. 도와주세요.”','높은 고개에서 온 편지…\n“눈이 쌓여 길이 보이지 않아요. 기다릴게요.”'];typedParagraphs(letters[next],modal.elapsed,W/2,444,w-80,29,41,'#49321e','center');button('아직 마을에 머물기',x+35,568,(w-90)/2,63,()=>modal=null,{size:25});button(`${content().nextName}에 들어가기`,W/2+10,568,(w-90)/2,63,enterNextVillage,{size:25});}


function talkSnow(n){
 const q=s.quest,owner=['chief','courier','caretaker','observer','chief'][q];
 if(s.accepted&&n.id===owner&&model.evidenceReady()){if(q===1||q===2)maybeComplete();else completeQuest();return;}
 if(s.accepted&&q===1&&model.taskPhase()===2&&n.id==='courier'&&!s.practiceDone.includes(content().deliveryId)){startPractice(1,[0],()=>notify(nextTask().text),'열린 길의 상자 찾기');return;}
 if(s.finished){say(n.role,n.art,({courier:'발자국이 하나, 둘… 배달 다시 출발! 오늘도 예보부터 확인할래.',caretaker:'산장이 다시 북적이네. 네 몫의 따뜻한 자리도 있단다.',observer:'다섯 마을 기록 완료! 숫자와 단위를 끝까지 잘 살폈어.'})[n.id]||'다섯 마을의 친구들이 너를 기억할 거란다.');return;}
 if(!s.accepted&&n.id===owner){const lines=[
 [`어서 오너라, ${s.playerName}. 산장 길은 안전하게 정리해 두었단다.`,'산길과 비닐하우스에 무슨 일이 생겼는지 걱정이구나.','눈 눈금과 안내판, 주민의 이야기를 살펴봐 주겠니?'],
 ['배달 시간이 한참 지났네… 이번엔 서두르지 말아야지.','눈더미 몬스터 네 마리를 옆 포탈에서 물리쳐 줄래?'],
 ['눈솔 가시가 준비 물품 길을 막았구나.','옆 포탈에서 세 마리를 물리치고 돌아오렴.'],
 ['앗, 날의 수와 눈 높이가 뒤섞였네!','교통·농사 피해와 눈의 관측 기록을 모아 줄래?'],
 ['마지막 수호석을 눈산 괴수가 감추었구나.','포탈에서 괴수를 물리치고 돌아오렴.']][q];say(n.role,n.art,lines,()=>{model.accept();s.checkpoint=player.x;save();if(MISSIONS[q])notify(`${n.role} 옆에 포탈이 열렸어!`,3);},['안전한 산장 길 단서 찾기','눈더미 몬스터 처치 부탁받기','눈솔 가시 처치 부탁받기','눈과 생활 피해 기록 찾기','눈산 괴수 처치 부탁받기'][q]);return;}
 if(s.accepted&&model.request()?.npc===n.id){say(n.role,n.art,nextTask().lines);return;}
 if(n.id==='caretaker'){s.hp=model.maxHp();s.checkpoint=player.x;save();say(n.role,n.art,['산장에서는 편하게 쉬렴. 체력이 돌아왔구나.','쌓인 눈 아래의 지붕이나 통제된 길은 피하는 거야.']);return;}
 say(n.role,n.art,({chief:'서두르지 않아도 괜찮다. 안전이 먼저지.',courier:'넘어져서 상자를 놓치면 안 되니까, 작은 보폭으로!',observer:'일? cm? 단위를 먼저 보면 기록의 뜻이 보인단다.'})[n.id]||'안전한 곳에서 어른과 함께 마을을 도와보자.');
}

function talkFlood(n){
 const q=s.quest,owner=['chief','courier','caretaker','observer','chief'][q];
 if(s.accepted&&n.id===owner&&model.evidenceReady()){if(q===1||q===2)maybeComplete();else completeQuest();return;}
 if(s.accepted&&q===1&&model.taskPhase()===2&&n.id==='courier'&&!s.practiceDone.includes(content().deliveryId)){startPractice(1,[0],()=>notify(nextTask().text),'안전한 우회길 찾기');return;}
 if(s.finished){say(n.role,n.art,({courier:'상자도 무사히 도착! 우리 마을 길이 다시 열렸어!',caretaker:'강물이 잔잔해졌네. 그래도 대피 물품은 늘 준비해 두자.',observer:'기록 완료! 물의 양과 날의 수를 잘 나누어 읽었어.'})[n.id]||'안전하게 마을을 도와줘서 고맙구나.');return;}
 if(!s.accepted&&n.id===owner){const lines=[
 [`어서 오렴, ${s.playerName}! 여기는 높은 둑길이란다.`,'강물이 넘쳐 아래쪽 집과 밭이 잠겼어.','여기서 물 눈금과 안내판,대피한 주민을 살펴봐 주겠니?'],
 ['진흙 몬스터가 높은 배달 길까지 막았어!','옆 포탈에서 네 마리를 물리쳐 줄래?'],
 ['떠내려온 가시나무 때문에 대피소 준비가 늦는구나.','옆 포탈에서 세 마리만 물리쳐 주겠니?'],
 ['잠깐,비의 양과 비 온 날은 다른 기록이야.','집과 밭,교통,관측 기록 세 장을 모아 와 줄래?'],
 ['물결 괴수가 수문을 흔들고 있구나.','포탈에서 괴수를 물리치고 돌아오렴.']][q];say(n.role,n.art,lines,()=>{model.accept();s.checkpoint=player.x;save();if(MISSIONS[q])notify(`${n.role} 옆에 포탈이 열렸어!`,3);},['안전한 둑길 단서 찾기','진흙 몬스터 처치 부탁받기','가시나무 처치 부탁받기','피해와 관측 기록 찾기','물결 괴수 처치 부탁받기'][q]);return;}
 if(s.accepted&&model.request()?.npc===n.id){say(n.role,n.art,nextTask().lines);return;}
 if(n.id==='caretaker'){s.hp=model.maxHp();s.checkpoint=player.x;save();say(n.role,n.art,['안전한 곳에서 잠깐 쉬렴. 체력이 돌아왔구나.','강변이나 통제된 길에는 가까이 가지 않는 거야.']);return;}
 say(n.role,n.art,({chief:'길이 멀어도 안전한 길로 가렴. 어른의 안내를 따르고.',courier:'빨리 가는 것보다 무사히 도착하는 게 먼저지!',observer:'숫자 옆의 단위부터! mm와일은 서로 다르거든.'})[n.id]||'높은 곳에서 안전하게 마을을 살펴보자.');
}

function talkDrought(n){
 const q=s.quest,name=s.playerName||'수호대',owner=['chief','courier','caretaker','observer','chief'][q];
 if(s.accepted&&n.id===owner&&model.evidenceReady()){if(q===1||q===2)maybeComplete();else completeQuest();return;}
 if(s.accepted&&q===1&&model.taskPhase()===2&&n.id==='courier'&&!s.practiceDone.includes(content().deliveryId)){startPractice(1,[0],()=>notify(nextTask().text),'물 보급 상자 찾기');return;}
 if(s.finished){say(n.role,n.art,({courier:'들판도 집집마다도 물 보급 완료! 나, 꽤 든든하지?',caretaker:'버드나무 잎이 돌아왔구나. 물은 계속 알뜰하게 쓰자.',observer:'세 수호석의 기록 완료! 자, 이제 강 마을 소식도 살펴보세.'})[n.id]||'우리 들판을 되찾아 줘서 고맙구나.');return;}
 if(!s.accepted&&n.id===owner){const lines=[
 [`허허, ${name}! 우물 두레박이 자꾸 헛도는구나.`,'밭도, 집집마다도 물을 기다리고 있단다.','메마른 밭과 안내판, 주민을 살펴봐 주겠니?'],
 ['물 보급 상자가 도착했는데 길이 막혔어!','흙 몬스터 네 마리, 내 옆 포탈에서 부탁해!'],
 ['물도 모자란데 씨앗 가시까지 밭길을 막았구나.','내 옆 포탈에서 세 마리만 물리쳐 주겠니?'],
 ['음, 우물의 물과 밭의 잎을 함께 살펴야겠군.','물 공급과 농작물, 강수량 기록 세 장을 찾아 주게.','느긋하게, 대신 숫자는 꼼꼼하게!'],
 ['메마른 뿌리가 샘물의 수호석을 붙잡았구나.','포탈에서 뿌리를 물리치고 돌아오렴.']][q];say(n.role,n.art,lines,()=>{model.accept();s.checkpoint=player.x;save();if(MISSIONS[q])notify(`${n.role} 옆에 포탈이 열렸어!`,3);},['물 부족 단서 찾기','흙 몬스터 처치 부탁받기','씨앗 가시 처치 부탁받기','물과 강수 기록 찾기','메마른 뿌리 처치 부탁받기'][q]);return;}
 if(s.accepted&&model.request()?.npc===n.id){say(n.role,n.art,nextTask().lines);return;}
 if(n.id==='caretaker'){s.hp=model.maxHp();s.checkpoint=player.x;save();say(n.role,n.art,['잠깐 쉬렴. 자, 체력이 돌아왔구나.','물 절약은 마실 물까지 참으라는 뜻이 아니란다.']);return;}
 say(n.role,n.art,({chief:'작은 물방울도 모이면 든든하지. 이웃과 나누어 쓰자꾸나.',courier:'상자는 가볍게 보여도 물은 묵직해! 흘리지 않고 간다!',observer:'전국 평균과 우리 우물은 다르다네. 둘 다 확인해야지!'})[n.id]||'함께 물길을 되찾아 보자.');
}

function talkCold(n){
 const q=s.quest,name=s.playerName||'수호대',owner=['chief','courier','caretaker','observer','chief'][q];
 if(s.accepted&&n.id===owner&&model.evidenceReady()){if(q===1||q===2)maybeComplete();else completeQuest();return;}
 if(s.accepted&&q===1&&model.taskPhase()===2&&n.id==='courier'&&!s.practiceDone.includes(content().deliveryId)){startPractice(1,[0],()=>notify(nextTask().text),'상자 찾기');return;}
 if(s.finished){say(n.role,n.art,({courier:'으쌰! 장터에 손님이 돌아왔네. 다음 추위도 미리 준비하자.',caretaker:'장터가 다시 북적이니 좋구나. 힘들면 언제든 쉬러 오렴.',observer:'두 수호석의 기록 완료! 다른 지역의 소식도 궁금한걸.'})[n.id]||'마을을 도와줘서 고맙구나.');return;}
 if(!s.accepted&&n.id===owner){
  const lines=[
   [`오, ${name}! 목도리부터 여미렴.`,'장터가 조용하지? 평소와 많이 달라졌단다.','분수와 안내판, 주민을 살펴봐 주겠니?'],
   ['서리 몬스터가 길까지 막아 버렸어.','내 옆 포탈에서 네 마리만 물리쳐 줄래?'],
   ['얼음 가시 때문에 이웃들이 쉼터로 못 오는구나.','내 옆 포탈에서 세 마리를 물리쳐 주겠니?'],
   ['관찰 시작! 수도관도, 밭도 얼어 버렸네.','어떤 피해가 생겼는지 기록을 찾아보자.','언덕 기록 세 장을 가져오면 같이 비교해 줄게!'],
   ['서리 덩굴이 마을의 온기를 붙잡았구나.','포탈에서 덩굴을 물리치고 돌아오렴.']
  ][q];say(n.role,n.art,lines,()=>{model.accept();s.checkpoint=player.x;save();if(MISSIONS[q])notify(`${n.role} 옆에 포탈이 열렸어!`,3);},['장터 단서 찾기','몬스터 처치 부탁받기','몬스터 처치 부탁받기','피해 기록 찾기','덩굴 처치 부탁받기'][q]);return;
 }
 if(s.accepted&&n.id===owner&&[1,2].includes(q)&&model.taskPhase()<2){say(n.role,n.art,q===1?['옆 포탈에서 남은 몬스터를 물리쳐 줘!']:['옆 포탈에서 남은 몬스터를 물리쳐 주렴.']);return;}
 if(s.accepted&&model.request()?.npc===n.id&&model.taskPhase()===2){say(n.role,n.art,nextTask().lines);return;}if(n.id==='caretaker'){s.hp=model.maxHp();s.checkpoint=player.x;save();say(n.role,n.art,['손끝까지 잘 녹이렴. 여기선 쉬어도 괜찮아.','체력이 돌아왔네! 외투와 장갑도 꼭 챙겨.']);return;}
 say(n.role,n.art,({chief:'추울 때는 서두르지 말고 따뜻하게 준비하렴.',courier:'배달도 좋지만 내 손이 먼저지! 잠깐 쉬어 가자.',observer:'하루와 오랜 기간… 기록의 길이를 잘 봐야 해!'})[n.id]||'함께 마을을 도와보자!');
}

function npcs(){if(encounter)return [];return [{id:'chief',role:'촌장님',art:'chief',x:postgame()?postChiefX():s.quest===4?4270:320},{id:'courier',role:'배달원',art:'courier',x:1110},{id:'caretaker',role:'쉼터 선생님',art:'caretaker',x:2410},{id:'observer',role:'관측소 선생님',art:'observer',x:3440}];}
function objects(){if(postgame()&&!encounter)return [{id:'warp',kind:'warp',art:'portal',name:'마을·도전 워프',x:postChiefX()+155,y:ground}];if(encounter)return [{id:'exit',kind:'exit',art:'returnPortal',name:'마을로 돌아가기',x:encounter.cleared?encounter.exitX:180,y:ground}];const out=[];if(s.finished&&s.blessings.includes(s.chapter))out.push({id:'road',kind:'road',art:'portal',name:`${content().nextName}로 가는 길`,x:4870,y:ground});if(s.quest===0&&s.accepted){[{id:'empty',x:570,art:snow()?'snowGauge':flood()?'floodGauge':drought()?'dryCrop':cold()?'coldPipe':'platform',name:snow()?'쌓인 눈 눈금':flood()?'높아진 물 눈금':drought()?'메마른 밭':cold()?'얼어붙은 수도관':'빈 벤치'},{id:'notice',x:810,art:'record',name:snow()?'눈과 통제 안내판':flood()?'많은 비와 통제 안내판':drought()?'물 보급 안내판':cold()?'추위 안내판':'더위 안내판'},{id:'resident',x:1000,art:'caretaker',name:'주민'}].forEach(o=>{if(!s.clues.includes(o.id))out.push({...o,kind:'clue',y:ground});});}
 if(s.quest===1&&s.accepted&&model.taskPhase()===2&&model.battleReady()&&s.practiceDone.includes(content().deliveryId)&&(!flood()||s.routeCleared))[2070,2280].forEach((x,i)=>{if(!s.crates.includes(`crate-${i}`))out.push({id:`crate-${i}`,x,y:ground,art:'crate',name:i?'집 보급 상자':'일터 보급 상자',kind:'crate'});});
 if(s.quest===2&&s.accepted&&model.taskPhase()===2&&model.battleReady())[{x:2580,id:'water',art:'water',name:'마실 물'},{x:2850,id:'cups',art:'crate',name:'컵 상자'},{x:3230,id:'cloth',art:'record',name:'쉼터 천'}].forEach(o=>{if(!s.supplies.includes(o.id)){if(snow())Object.assign(o,({water:{art:'snowBoots',name:'미끄럼 방지 신발'},cups:{art:'snowShovel',name:'제설 도구'},cloth:{art:'snowBag',name:'비상 물품 가방'}})[o.id]);else if(flood())Object.assign(o,({water:{art:'floodWater',name:'깨끗한 마실 물'},cups:{art:'floodBlanket',name:'마른 담요'},cloth:{art:'floodBag',name:'비상 물품 가방'}})[o.id]);else if(drought())Object.assign(o,({water:{art:'dryWater',name:'깨끗한 물통'},cups:{art:'dryCloth',name:'밭 가림천'},cloth:{art:'dryHose',name:'관개 호스'}})[o.id]);else if(cold())Object.assign(o,({water:{art:'coldCoat',name:'방한 외투'},cups:{art:'coldGloves',name:'따뜻한 장갑'},cloth:{art:'coldWrap',name:'수도관 보온재'}})[o.id]);out.push({...o,y:ground,kind:'supply'});}});
 if(s.quest===3&&s.accepted)[{x:3570,y:ground,id:'record-0'},{x:3780,y:ground-90,id:'record-1'},{x:4070,y:ground-160,id:'record-2'}].forEach(o=>{if(!s.records.includes(o.id))out.push({...o,art:'record',name:snow()?['눈과 교통 피해 기록','눈과 농사 시설 피해 기록','눈의 관측 기록'][Number(o.id.slice(-1))]:flood()?['집과 밭의 피해 기록','교통과 배달 기록','비의 관측 기록'][Number(o.id.slice(-1))]:drought()?['물 공급 기록','농작물 피해 기록','강수량 기록'][Number(o.id.slice(-1))]:cold()?['수도관 피해 기록','농작물 피해 기록','한파 관측 기록'][Number(o.id.slice(-1))]:'관측 기록',kind:'record'});});
 if(model.routeReady()&&!s.routeCleared)out.push({id:'route',kind:'route',art:'portal',name:'안전한 우회길',x:1265,y:ground});
 const research=model.nextResearch();if(model.researchReady()&&research&&s.researchAccepted.includes(research.id)&&!model.researchSolved(research.id))out.push({id:research.id,x:research.x,y:ground,art:'record',name:'기상청 자료판',kind:'research'});
 if(s.quest===4&&s.accepted&&s.bossDead&&model.taskPhase()===2)out.push({id:'stone',x:4425,y:ground,art:'stone',name:content().stone,kind:'stone'});const portal=portalForQuest();if(portal)out.push(portal);return out;}
function nearby(){const thought=thoughtTarget();if(thought&&needsStoneThought())return thought;const all=[...npcs().map(n=>({...n,kind:'npc',y:ground})),...objects()];return all.filter(o=>Math.abs(o.x-player.x)<140&&Math.abs((o.y||ground)-player.y)<130).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];}
function progress(){if(encounter)return encounter.cleared?'처치 완료 · 마을로 돌아가기':`남은 몬스터 ${enemiesLeft()}마리`;return nextTask().text;}
function nextX(){if(encounter)return encounter.cleared?encounter.exitX:activeEnemies().find(e=>e.hp>0)?.x||180;return nextTask().x;}
function openPortal(o=portalForQuest()){if(encounter||!o)return;s.hp=model.maxHp();save();clearInput();player.vx=0;modal={type:'portal',portal:o,elapsed:0};}
function enterPortal(){const o=modal?.type==='portal'?modal.portal:portalForQuest();if(!o||encounter||s.energy<ENERGY.attack)return;bossMagic=[];for(const e of enemies)if(e.type==='boss'){e.phase='rest';e.phaseT=0;e.turn=0;}encounter={quest:s.quest,returnX:o.x,cleared:false,exitX:180};player.x=330;player.y=ground;player.vx=0;player.vy=0;player.invincible=1.2;player.onGround=true;modal=null;clearInput();syncCamera();save();}
function leaveArena(){if(!encounter)return;const back=encounter.returnX;bossMagic=[];encounter=null;modal=null;player.x=back;player.y=ground;player.vx=0;player.vy=0;player.onGround=true;player.invincible=1.2;pickups=[];floaters=[];effects=[];clearInput();syncCamera();save();notify(enemiesLeft()?'마을에서 다시 준비하자.':nextTask().text,3);}
function checkArenaClear(){if(encounter&&!encounter.cleared&&!enemiesLeft()){bossMagic=[];encounter.cleared=true;encounter.exitX=clamp(player.x+160,260,ARENA_WIDTH-150);notify('처치 완료! 마을로 돌아가자.',3);tone(880,.18);save();}}
function syncNameInput(){nameInput.hidden=mode!=='create'||accountOpen;if(nameInput.hidden)return;const r=canvas.getBoundingClientRect();Object.assign(nameInput.style,{left:`${(W/2-180)/W*100}%`,top:`${542/H*100}%`,width:`${360/W*100}%`,height:`${41/H*100}%`,fontSize:`${29*r.height/H}px`});}
function chooseStyle(kind,value){if(!['hair','color'].includes(kind)||!Number.isInteger(value)||value<0||value>3)return;s[kind]=value;profileError='';tone(540,.05);}
function confirmCharacter(){if(cloud.profile)nameInput.value=cloud.profile.nickname;if(!model.setProfile(s.hair,s.color,nameInput.value)){profileError='닉네임을 적어줘! 이름은 쓰지 않아요.';return;}nameInput.blur();nameInput.hidden=true;clearInput();mode=s.introSeen?'play':'intro';scene=0;sceneTime=0;syncCamera();save();}
function say(role,art,lines,done,doneLabel='대화 마치기'){clearInput();modal={type:'dialog',role,art,lines:Array.isArray(lines)?lines:[lines],index:0,elapsed:0,done,doneLabel};announce(modal.lines[0]);}
function nextDialog(){const m=modal;if(!m||m.type!=='dialog')return;if(!typingDone(m.lines[m.index],m.elapsed)){m.elapsed=(Array.from(m.lines[m.index]).length+1)/TYPE_SPEED;return;}if(++m.index<m.lines.length){m.elapsed=0;announce(m.lines[m.index]);}else{modal=null;m.done?.();save();}}
function startPractice(q,indices=null,done=null,actionLabel='선택 결과 확인하기'){
 if(q>s.learned)return;const remaining=(indices||content().lessons[q].practice.map((_,i)=>i)).filter(i=>!s.practiceDone.includes(content().lessons[q].practice[i].id));
 if(!remaining.length){done?.();return;}clearInput();player.vx=0;
 if(!s.lessonSeen.includes(q)){modal={type:'lesson',q,elapsed:0,done:()=>startPractice(q,remaining,done,actionLabel)};return;}
 const question=content().lessons[q].practice[remaining[0]];modal={type:'practice',q,queue:remaining,index:0,question,order:shuffleAnswers(),answered:false,wrong:[],feedback:null,elapsed:0,feedbackElapsed:0,done,actionLabel};
}
function shuffleAnswers(){const a=[0,1,2];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function continueLesson(){const m=modal;if(m?.type!=='lesson')return;if(!s.lessonSeen.includes(m.q))s.lessonSeen.push(m.q);save();modal=null;m.done?.();}
function openFinal(done=null){
 if(!model.finalReady()){notify('보스를 물리치고 수호석 앞의 대응 방법을 고르자.');return;}clearInput();player.vx=0;
 if(s.testAnswers.length===content().final.length){showTestReport(done);return;}
 const index=s.testAnswers.length;modal={type:'test',question:content().final[index],index,order:shuffleAnswers(),answered:false,wrong:[],feedback:null,elapsed:0,feedbackElapsed:0,done};
}
function showTestReport(done=null){modal={type:'testReport',done,elapsed:0};clearInput();save();}
function openReview(done=null){const queue=model.testGaps().filter(q=>!s.testReviewed.includes(q));if(!queue.length){showTestReport(done);return;}modal={type:'review',queue,index:0,question:content().review[queue[0]],order:shuffleAnswers(),answered:false,wrong:[],feedback:null,elapsed:0,feedbackElapsed:0,done};clearInput();}
function answerLearning(index){
 const m=modal;if(!m||!['practice','test','review','research'].includes(m.type)||m.answered||index<0||index>2)return;
 const selected=m.order[index],correct=selected===m.question.correct;
 if(m.type==='test'){if(!model.recordTestAnswer(m.index,selected))return;m.answered=true;}
 else{if(m.wrong.includes(selected))return;if(m.type==='research')model.recordResearch(m.question.id,selected);else if(m.type==='practice')model.recordPractice(m.question.id,correct);else model.recordReview(m.question.topic,correct);if(correct)m.answered=true;else m.wrong.push(selected);}
 m.selected=selected;m.correct=correct;m.feedback=m.question.why;m.feedbackElapsed=0;tone(correct?820:260,.09);announce(m.feedback);save();
}
function nextLearning(){
 const m=modal;if(!m||!m.answered)return;
 if(m.type==='test'){if(s.testAnswers.length===content().final.length)showTestReport(m.done);else openFinal(m.done);return;}
 if(m.type==='review'){const done=m.done;openReview(done);return;}
 if(m.type==='research'){const id=m.researchId;modal=null;if(model.researchSolved(id))notify('관측소에 결과를 보고하자.');else openResearch(id);save();return;}
 if(m.type!=='practice')return;
 const next=m.index+1;if(next>=m.queue.length){modal=null;save();m.done?.();return;}
 modal={...m,index:next,question:content().lessons[m.q].practice[m.queue[next]],order:shuffleAnswers(),answered:false,wrong:[],feedback:null,elapsed:0,feedbackElapsed:0};
}
function pauseLearning(){save();modal=null;clearInput();}
function completeQuest(){const q=s.quest;if(encounter||!model.evidenceReady())return;if(!model.lessonComplete(q)){startPractice(q,null,completeQuest,['광장 조사 마치기','배달 부탁 마치기','쉼터 준비 마치기','기록 조사 마치기','마지막 5문제 풀기'][q]);return;}if(q===4&&!model.hasPassedTest()){openFinal(completeQuest);return;}if(q===3&&model.nextResearch()){notify('관측소 선생님의 새 자료 부탁을 들어 보자.');return;}const energyBefore=s.energy;if(!model.complete())return;save();tone(790,.15);notify(`부탁 완료! 경험치 +${content().quests[q].reward}`,3);modal={type:'reward',q,energyGain:s.energy-energyBefore,elapsed:0,done:()=>{if(q===4){mode='play';player.x=4425;player.y=ground;syncCamera();beginRestoration();}else if(q===3){say('관측소 선생님','observer','큰 나무 앞에서 촌장님이 기다려요.');}}};clearInput();}
function maybeComplete(){if(encounter||!model.evidenceReady())return;if(snow()&&[1,2].includes(s.quest)){say(s.quest===1?'배달원':'쉼터 선생님',s.quest===1?'courier':'caretaker',s.quest===1?['상자 둘 다 무사히 도착! 고마워.','서두르지 않고 열린 길로 와 주었구나.']:['신발과 도구,비상 물품까지 잘 챙겼구나.','눈 치우기는 어른과 안전한 곳에서 함께 하자.'],completeQuest,'부탁 결과 확인');return;}if(flood()&&[1,2].includes(s.quest)){say(s.quest===1?'배달원':'쉼터 선생님',s.quest===1?'courier':'caretaker',s.quest===1?['열린 길로 우회해서 상자도 무사히 도착!','통제된 길을 넘지 않고 돌아오길 잘했어.']:['깨끗한 물,마른 담요,비상 가방까지 챙겼구나.','위험한 곳에 돌아가지 않고도 이웃을 도울 수 있단다.'],completeQuest,'부탁 결과 확인');return;}if(drought()&&[1,2].includes(s.quest)){say(s.quest===1?'배달원':'쉼터 선생님',s.quest===1?'courier':'caretaker',s.quest===1?['농부네도, 집집마다도 보급 도착!','물은 필요한 만큼, 남는 건 꼭 챙겨 두자.']:['물통, 가림천, 호스까지 빠짐없구나!','작물도 돌보고 새는 물도 살피며 아껴 쓰자.'],completeQuest,'부탁 결과 확인');return;}if(cold()&&[1,2].includes(s.quest)){say(s.quest===1?'배달원':'쉼터 선생님',s.quest===1?'courier':'caretaker',s.quest===1?['으쌰, 상자도 도착! 손끝이 다시 따뜻해지는걸.','한 번에 오래 나르지 않고 쉬어 가길 잘했어!']:['외투와 장갑은 몸을, 보온재는 수도관을 지켜 주겠네.','추위로 힘든 이웃은 꼭 따뜻한 곳으로 안내하자.'],completeQuest,'부탁 결과 확인');return;}if(s.quest===2)say('쉼터 선생님','caretaker',[`${s.playerName}, 잠깐! 다친 데는 없니?`,'물도 컵도 천도 딱 맞네. 꼼꼼하구나!','이제 더위에 지친 이웃들이 쉴 수 있겠어.'],completeQuest,model.lessonComplete(2)?'쉼터 보상 확인':'쉼터 내용 복습');else if(s.quest===1)say('배달원','courier',['으쌰! 길도 뚫고 상자도 챙겼네!','고마워. 그래도 한낮 배달은 쉬엄쉬엄 해야지.'],completeQuest,model.lessonComplete(1)?'배달 보상 확인':'배달 내용 복습');}
function interact(target=null){if(assetBusy)return;if(mode!=='play'||modal)return;const o=target?.kind?target:nearby();if(o&&(Math.abs(o.x-player.x)>=140||Math.abs((o.y||ground)-player.y)>=130))return;if(!o){notify('가까이 다가가서 눌러주세요.',1.5);return;}tone(420);if(o.kind==='warp'){openPostHub();return;}if(o.kind==='thought'){openThought();return;}if(o.kind==='road'){openRoad();return;}if(o.kind==='npc'){talk(o);return;}if(o.kind==='portal'){openPortal(o);return;}if(o.kind==='exit'){leaveArena();return;}if(o.kind==='research'){openResearch(o.id);return;}if(o.kind==='route'){openRoute();return;}
 if(o.kind==='clue'){const lines=snow()?{empty:['산장 앞 눈금 위로 눈이 높이 쌓였어.','멀리 보이는 비닐하우스도 눈에 눌렸네.'],notice:['많은 눈 때문에 아래 산길을 통제한대.','어른이 안전을 확인한 열린 길로만 다니자.'],resident:['눈 때문에 버스가 오지 못하는구나.','농사 시설도 걱정이지만,우선 안전한 곳에서 도움을 청해야지.']}:flood()?{empty:['높은 둑길에서 보니 물 눈금이 많이 올라갔어.','아래쪽 집과 밭까지 물이 넘쳤네.'],notice:['많은 비가 내려 아래쪽 길을 통제한대.','안내를 따라 열린 높은 길로만 이동하자.'],resident:['강물이 넘쳐 낮은 집에서 대피했단다.','어른들의 안내에 따라 높은 곳으로 가고 있어.']}:drought()?{empty:['흙이 갈라지고 잎이 축 처졌어.','물을 줄 수 없어서 농부가 걱정하고 있어.'],notice:['비나 눈이 적게 내린 날이 오래 이어졌대.','필요한 물을 보급하고 아껴 쓰라는 안내야.'],resident:['우물에서 쓸 물이 자꾸 줄어드는구나.','음식 만들 물도, 밭에 줄 물도 부족하네.']}:cold()?{empty:['장터가 텅 비었네… 수도관까지 얼었어.','눈이 많이 온 것보다, 지나친 추위가 문제 같아.'],notice:['평소보다 추운 날이 계속된대.','밖에서 오래 일하지 말라는 안내가 있어.'],resident:['후들후들… 두꺼운 옷을 입어도 춥구나.','장터 일은 잠시 멈추고 실내로 가야겠어.']}:{empty:['어? 늘 시끌벅적하던 벤치인데…','너무 더워서 다들 그늘로 갔나 봐.'],notice:['안내판도 뜨끈뜨끈하네.','지나친 더위가 이어지는 폭염이래!'],resident:['후아, 부채질을 해도 덥네!','얇은 옷을 입어도 밖에서 놀기 힘들어.']};if(model.collect('clues',o.id)){say(o.id==='resident'?'주민':'발견!',o.art,lines[o.id],()=>{if(model.evidenceReady())completeQuest();},model.evidenceReady()?'세 단서 비교하기':'이 단서 확인 마치기');}}
 if(o.kind==='crate'){const index=o.id==='crate-0'?1:2;startPractice(1,[index],()=>{if(model.collect('crates',o.id)){pickup(o);notify(nextTask().text);save();}},'배달 상자 챙기기');}
 if(o.kind==='supply'){const index=['water','cups','cloth'].indexOf(o.id);startPractice(2,[index],()=>{if(model.collect('supplies',o.id)){pickup(o);notify(nextTask().text);save();}},'쉼터로 가져가기');}
 if(o.kind==='record'){if(model.collect('records',o.id)){pickup(o);notify(`기록 ${s.records.length}/3`);save();if(s.records.length===3)completeQuest();}}
 if(o.kind==='stone'){if(s.plans.length===3){completeQuest();return;}pickup(o);modal={type:'plans',picked:[...s.plans],wrong:null,order:[0,1,2,3,4,5].sort(()=>Math.random()-.5)};clearInput();}}
function talk(n){if(encounter)return;if(postgame()){talkPostgame(n);return;}if(n.id==='observer'&&model.researchReady()&&model.nextResearch()){talkResearch(n);return;}if(!s.finished&&s.accepted&&model.request()?.npc===n.id&&model.battleReady()&&model.taskPhase()<2){offerFollowUp(n);return;}if(s.finished&&n.id==='chief'){chiefAfterStone(n);return;}if(snow()){talkSnow(n);return;}if(flood()){talkFlood(n);return;}if(drought()){talkDrought(n);return;}if(cold()){talkCold(n);return;}const q=s.quest,name=s.playerName||'수호대';if(s.accepted&&n.id===['chief','courier','caretaker','observer','chief'][q]&&model.evidenceReady()){if(q===1||q===2)maybeComplete();else completeQuest();return;}if(s.accepted&&q===1&&model.taskPhase()===2&&n.id==='courier'&&!s.practiceDone.includes(content().deliveryId)){startPractice(1,[0],()=>notify(nextTask().text),'상자 찾기');return;}if(s.finished){const thanks={chief:`허허, ${name}! 광장에 웃음이 돌아왔구나.`,courier:'으쌰! 이번 배달은 그늘길로 간다!',caretaker:'모험도 좋지만 물 한 모금 잊지 마!',observer:'수호석 되찾은 날, 기록 완료! 네 덕분이야.'};say(n.role,n.art,thanks[n.id]);return;}
 if(!s.accepted&&n.id===['chief','courier','caretaker','observer','chief'][q]){const lines=[
 [`허허, ${name}! 먼 길 오느라 고생했구나.`,'이 더위엔 매미도 노래를 쉬는 모양이야.','광장 세 곳을 살펴봐 주겠니? 영 조용하구나.'],
 ['먼지 몬스터가 배달 길을 막았어.','내 옆 포탈에서 네 마리만 물리쳐 줄래?'],
 ['가시 몬스터 때문에 쉼터로 가기 어렵구나.','내 옆 포탈에서 세 마리를 물리쳐 주겠니?'],
 ['오, 수호대! 궁금한 게 생겼어.','예전에도 이렇게 더웠을까? 기록이 알려주지!','언덕에 흩어진 기록 세 장을 찾아줄래?'],
 ['포탈 너머 덩굴이 수호석을 지키고 있구나.','덩굴을 물리치고 내게 돌아오렴.']
 ][q];say(n.role,n.art,lines,()=>{model.accept();s.checkpoint=player.x;save();if(MISSIONS[q])notify(`${n.role} 옆에 포탈이 열렸어!`,4);if(q===2)notify('새 스킬! X 또는 바람 버튼',3);},['광장 조사 시작','몬스터 처치 부탁받기','몬스터 처치 부탁받기','기록 조사 시작','덩굴 처치 부탁받기'][q]);return;}
 if(s.accepted&&model.taskPhase()<2&&((q===1&&n.id==='courier')||(q===2&&n.id==='caretaker'))){if(model.evidenceReady())maybeComplete();else say(n.role,n.art,q===1?['내 옆 포탈에서 남은 몬스터를 물리쳐 줘!']:['내 옆 포탈에서 남은 몬스터를 물리쳐 주렴.']);return;}
 if(s.accepted&&model.request()?.npc===n.id&&model.taskPhase()===2){say(n.role,n.art,nextTask().lines);return;}if(n.id==='caretaker'){s.hp=model.maxHp();if(!encounter)s.checkpoint=player.x;save();say(n.role,n.art,['잠깐! 모험보다 네 몸이 먼저야.','여기 앉아서 쉬렴. 자, 체력이 돌아왔네!']);return;}
 const replies={chief:['허허, 급할수록 그늘을 찾으렴.','오른쪽 수첩이 길잡이가 되어 줄 게다.'],courier:['배송은 정확하게! 휴식은 넉넉하게!','오늘 내 새 구호야. 꽤 멋지지?'],observer:['앗, 찾았다! …아니, 이건 내 메모구나.','하루만 보지 말고 여러 해를 비교하자!']};say(n.role,n.art,replies[n.id]||'함께 마을을 도와보자!');}
function quizQuestion(returnTo=null){const pool=model.quizPool();let choices=pool.filter(q=>content().questions.indexOf(q)!==lastQuestion);if(!choices.length)choices=pool;const q=choices[quizIndex++%choices.length];lastQuestion=content().questions.indexOf(q);return {type:'quiz',question:q,order:[0,1,2].sort(()=>Math.random()-.5),feedback:null,answered:false,elapsed:0,feedbackElapsed:0,returnTo};}
function openQuiz(returnTo=null){if(assetBusy)return;if(mode!=='play'||modal||s.finished)return;if(s.energy>=model.maxEnergy()){notify('기력이 가득해요!',1.5);return;}modal=quizQuestion(returnTo);clearInput();s.firstCharge=true;}
function nextQuiz(){if(modal?.type!=='quiz'||!modal.answered||s.energy>=model.maxEnergy())return;modal=quizQuestion(modal.returnTo);clearInput();}
function answerQuiz(i){const m=modal;if(!m||m.type!=='quiz'||m.answered)return;const correct=m.order[i]===m.question.correct;if(correct){const before=s.energy;model.charge(true);m.answered=true;m.feedback=`기력 +${s.energy-before}!`;tone(850,.16);save();}else{m.feedback=m.question.hint;tone(240,.1);}m.feedbackElapsed=0;announce(m.feedback);}
function closeQuiz(){if(modal?.type!=='quiz')return;save();modal=modal.returnTo||null;player.invincible=Math.max(player.invincible,.9);clearInput();}

function choosePlan(i){i=modal.order?.[i]??i;const opts=['shade','water','help','run','noWater','endure'];const id=opts[i];if(i<3){if(!s.plans.includes(id))model.collect('plans',id);modal.picked=[...s.plans];modal.wrong=null;tone(700);save();if(s.plans.length===3){modal=null;completeQuest();}}else{modal.wrong=(snow()?['','','','통제된 길에는 들어가지 않아요.','높은 곳의 제설은 혼자 하지 않아요.','건강을 지키며 에너지 낭비를 줄여요.']:flood()?['','','','통제된 길과 강변에는 들어가지 않아요.','위험한 집에 물건을 가지러 돌아가지 않아요.','물이 빠진 뒤에도 어른의 안전 확인을 기다려요.']:drought()?['','','','쓰지 않는 물은 잠가 낭비를 줄여요.','새는 호스는 어른에게 알려 점검해요.','모은 빗물을 바로 마시면 안 돼요.']:cold()?['','','','방한 옷으로 몸을 보호해요.','수도관은 보온재로 보호해요.','추위로 힘들면 실내에서 어른에게 도움받아요.']:['','','','더운 한낮에는 쉬어요.','물을 마실 곳이 필요해요.','힘들 때는 도움받아요.'])[i];modal.feedbackElapsed=0;}}
function attack(skill=false){if(modal?.type==='bossTrial'&&!modal.paused){return modal.run.attack(skill);}if(postgame()&&!encounter){if(mode==='play'&&!modal&&player.cooldown<=0){player.cooldown=.32;player.attack=.22;return true;}return false;}if(assetBusy)return;if(mode!=='play'||modal||player.cooldown>0)return;if(skill&&!skillUnlocked()){notify('쉼터 부탁에서 스킬이 열려요.');return;}if(!model.spend(skill?ENERGY.skill:ENERGY.attack)){notify('기력 충전 버튼을 눌러요!',1.5);return;}player.cooldown=skill?.8:.32;player.attack=skill?.4:.22;tone(skill?480:350,.035);const range=skill?180:125;let hit=false;for(const e of activeEnemies()){if(e.hp<=0||e.type==='boss'&&s.quest<4)continue;if(Math.abs(e.x-player.x)<range+(e.type==='boss'?BOSS.bodyRadius:0)&&Math.abs(e.y-player.y)<(e.type==='boss'?210:145)&&(e.x-player.x)*player.dir>-(e.type==='boss'?BOSS.bodyRadius:35)){e.hp=Math.max(0,e.hp-(skill?30:10));e.hit=.22;floating(skill?'30':'10',e.x,e.y-(e.type==='boss'?195:70),'#fff2bc');hit=true;if(e.hp<=0){model.kill(e.id);tone(650,.07);if(e.type==='boss'){s.bossDead=true;notify(nextTask().text,3);save();}else{floating('경험치 +5',e.x,e.y-100);s.xp+=5;save();}}}}checkArenaClear();if(skill)effects.push({x:player.x+player.dir*65,y:player.y-65,t:.35});if(s.energy<=60&&!s.firstCharge){s.firstCharge=true;notify('기력이 줄었어요. 책 버튼으로 충전!',4);}save();return hit;}
function jump(){if(trialActive()){if(!modal.paused&&modal.run.jump)modal.run.jump();return;}if(assetBusy)return;if(mode==='play'&&!modal&&player.onGround){player.vy=-690;player.onGround=false;tone(520,.04);}}
function hurt(){if(player.invincible>0)return;react(2,.9);model.hurt();player.invincible=1.7;player.vx=-player.dir*130;tone(190,.12);floating('아야!',player.x,player.y-130,'#fff1d1');if(s.hp<=0){model.respawn();if(encounter)leaveArena();player.x=s.x;player.y=ground;syncCamera();player.vy=0;resetEnemies();say('쉼터 선생님','caretaker',['어머, 많이 놀랐지? 여기선 괜찮아.','한숨 돌렸으니 다시 준비해 보자!']);save();}}

function start(newGame=false){
 let targetChapter=newGame?0:viewChapter();if(!newGame)try{const savedStart=JSON.parse(localStorage.getItem(SAVE_KEY));if(savedStart?.version===1&&Number.isInteger(savedStart.chapter))targetChapter=savedStart.graduationSeen&&Number.isInteger(savedStart.visitChapter)&&savedStart.visitChapter>=0&&savedStart.visitChapter<5?savedStart.visitChapter:clamp(savedStart.chapter,0,4);}catch{}
 if(!sharedReady||!villageReady.has(targetChapter)){requestAssets(()=>Promise.all([ensureSharedAssets(),ensureVillageAssets(targetChapter)]),()=>start(newGame),'모험을 준비하고 있어.');return;}
 bossMagic=[];encounter=null;modal=null;toast=null;pickups=[];floaters=[];effects=[];emotion={face:0,t:0};
 if(newGame){model=new Adventure();s=model.s;s.sound=true;mode='create';profileError='';nameInput.value=cloud.profile?.nickname||'';nameInput.readOnly=!!cloud.profile;nameInput.hidden=false;}
 else{
  try{const checkpoint=JSON.parse(localStorage.getItem(SAVE_KEY));if(checkpoint?.version===1){model=new Adventure(checkpoint);s=model.s;}}catch{}
  if(!s.playerName)s.playerName='수호대원';s.profileReady=true;s.appearanceReady=true;
  const started=s.introSeen||s.chapter>0||s.quest>0||s.accepted||s.finished;if(started)s.introSeen=true;mode=started?'play':'intro';scene=0;sceneTime=0;nameInput.blur();nameInput.hidden=true;
 }
 releaseOtherVillages();player={x:postgame()&&s.visitChapter>=0?s.visitX:s.x,y:ground,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:0};resetEnemies();tone();clearInput();syncCamera();if(!newGame){save();if(s.finished&&!s.restored.includes(s.chapter))beginRestoration();if(FINAL_TEST_MODE&&!modal){if(POST_TEST_MODE&&postgame()){modal=null;}else if(STONES_TEST_MODE&&!s.weaveStarted)modal={type:'blessing',elapsed:0,cheerful:true};else if(s.graduationSeen)openCertificate();else openFinale();}}
}
function finishIntro(){if(!s.profileReady){mode='create';return;}mode='play';s.introSeen=true;player.x=230;player.y=ground;s.x=230;syncCamera();save();}
function nextScene(){if(intro[scene].blackout)return;const elapsed=Math.max(0,sceneTime-introDelay());if(!typingDone(introText(),elapsed)){sceneTime=(Array.from(introText()).length+1)/TYPE_SPEED+introDelay();return;}advanceScene();}
function goalForZone(x){const zone=x<1200?0:x<2400?1:x<3400?2:x<4250?3:4;if(snow())return (s.restored.includes(4)?['별고개 산장 광장','열린 산길','따뜻한 산장 쉼터','눈 기록 관측소','다섯 빛의 고개']:['눈 덮인 산장 길','눈더미 배달 길','산장 준비 길','눈 기록 관측소','닫힌 고갯길'])[zone];if(flood())return (s.restored.includes(3)?['물빛 나루터','열린 배달 길','높은 대피소','물길 관측소','평온한 수문']:['높은 둑길 광장','우회 배달 길','대피소 준비길','물길 관측소','뒤틀린 수문'])[zone];if(s.restored.includes(viewChapter())&&viewChapter()>0)return (cold()?['온샘 장터','보급 오솔길','따뜻한 쉼터','기록 언덕','온기 나무 숲']:['푸른들 우물 광장','물 보급길','푸른 밭 쉼터','강수 기록 언덕','푸른 버드나무'])[zone];if(drought())return ['메마른 우물 광장','물 보급길','마른 밭 쉼터','강수 기록 언덕','메마른 버드나무'][zone];if(cold())return ['얼어붙은 장터','보급 오솔길','온기 쉼터','기록 언덕','서리 덩굴 숲'][zone];return ['햇살 광장','그늘 오솔길','쉼터 창고길','관측 언덕','큰 나무 숲'][zone];}

function update(dt){syncMusic();if(assetBusy||accountOpen||modal?.type==='accountLeaving')return;emotion.t=Math.max(0,emotion.t-dt);time+=dt;autoSaveTime+=dt;if(toast){toast.t-=dt;toast.elapsed+=dt;if(toast.t<=0)toast=null;}floaters.forEach(f=>{f.t-=dt;f.y-=dt*35;});floaters=floaters.filter(f=>f.t>0);effects.forEach(e=>e.t-=dt);effects=effects.filter(e=>e.t>0);pickups.forEach(p=>p.elapsed+=dt);pickups=pickups.filter(p=>p.elapsed<p.duration);
 if(trialActive()){updatePostTrial(dt);return;}
 if(modal?.type==='finale'){updateFinale(dt);return;}
 if(modal){modal.elapsed=(modal.elapsed||0)+dt;modal.feedbackElapsed=(modal.feedbackElapsed||0)+dt;}
 if(modal?.type==='weave'){updateWeave(dt);return;}
 if(modal?.type==='routeRun'){updateRoute(dt);return;}
 if(mode==='intro'){sceneTime+=dt;if(intro[scene].blackout){if(sceneTime>=intro[scene].duration)advanceScene();}else if(sceneTime>Math.max(5.5,Array.from(introText()).length/TYPE_SPEED+introDelay()+2.5))nextScene();return;}
 if(mode!=='play'||modal||document.hidden||innerHeight>innerWidth)return;
 if(autoSaveTime>5){save();autoSaveTime=0;}
 player.attack=Math.max(0,player.attack-dt);player.cooldown=Math.max(0,player.cooldown-dt);player.invincible=Math.max(0,player.invincible-dt);
 const axis=clamp((keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0)+stick.x,-1,1);player.vx=axis*MOVE_SPEED*(!encounter?model.worldSpeedMultiplier():1);if(Math.abs(axis)>.1)player.dir=axis>0?1:-1;if((held.has('attack')||keys.has('KeyZ'))&&!nearby())attack();
 const previousX=player.x;player.x+=player.vx*dt;let maxX=5150;if(encounter)maxX=ARENA_WIDTH-120;else if(postgame())maxX=5150;else if(s.quest===0)maxX=1190;else if(s.quest===1)maxX=2460;else if(s.quest===2)maxX=3390;else if(s.quest===3)maxX=4210;player.x=clamp(player.x,120,maxX);const moved=Math.abs(player.x-previousX);player.moving=moved>.001;walkDistance=player.moving?walkDistance+moved:0;
 const prevY=player.y;player.vy+=1600*dt;player.y+=player.vy*dt;player.onGround=false;if(player.y>=ground){player.y=ground;player.vy=0;player.onGround=true;}for(const p of encounter?[]:platforms){if(player.vy>=0&&prevY<=p.y+3&&player.y>=p.y&&player.x>p.x-15&&player.x<p.x+p.w+15){player.y=p.y;player.vy=0;player.onGround=true;}}
 syncCamera();
 for(const e of activeEnemies()){if(e.hp<=0||Math.abs(e.x-player.x)>900||e.type==='boss'&&(!s.accepted||s.quest<4))continue;e.t+=dt;e.hit=Math.max(0,e.hit-dt);if(e.type==='boss'){updateBoss(e,dt);if(Math.abs(player.x-e.x)<BOSS.contactRadius&&Math.abs(player.y-e.y)<85)hurt();}else{const speed=e.type==='dust'?30:18;e.x=e.home+Math.sin(e.t*.8)*55;e.y=ground-(e.type==='dust'?Math.abs(Math.sin(e.t*2))*12:0);if(Math.abs(e.x-player.x)<45&&Math.abs(e.y-player.y)<80)hurt();}}
 updateBossMagic(dt);checkArenaClear();
}

function updateBoss(e,dt){
 e.phaseT+=dt;
 if(e.phase==='rest'&&e.phaseT>=2.1){
  e.phaseT=0;if(e.turn++%2===0){
   e.phase='cast';const x=clamp(player.x,180,ARENA_WIDTH-180),targets=[x];
   if(e.hp<=e.max/2)targets.push(clamp(x+(x<e.x?210:-210),180,ARENA_WIDTH-180));
   bossMagic=targets.map(x=>({x,y:ground-440,phase:'warn',t:0,hit:false}));
   notify(cold()?'발밑을 피해! 얼음이 떨어져!':'발밑 마법진을 피해 옆으로!',2.2);tone(310,.12);
  }else e.phase='warn';
 }else if(e.phase==='cast'&&e.phaseT>=BOSS.warnTime+BOSS.fallTime+.4){e.phase='rest';e.phaseT=0;}
 else if(e.phase==='warn'&&e.phaseT>=1.1){e.phase='strike';e.phaseT=0;tone(160,.1);}
 else if(e.phase==='strike'){if(Math.abs(player.x-e.x)<BOSS.slamRadius&&player.y>ground-70)hurt();if(e.phaseT>=.3){e.phase='rest';e.phaseT=0;}}
}
function updateBossMagic(dt){
 if(!encounter||encounter.quest!==4||!enemies.some(e=>e.type==='boss'&&e.hp>0)){bossMagic=[];return;}
 for(const m of bossMagic){
  m.t+=dt;
  if(m.phase==='warn'){if(m.t>=BOSS.warnTime){m.phase='fall';m.t=0;}continue;}
  if(m.phase==='fall'){
   const prev=m.y;m.y=ground-440+440*Math.min(1,m.t/BOSS.fallTime)**2;
   if(!m.hit&&Math.abs(player.x-m.x)<44&&m.y>=player.y-92&&prev-42<=player.y){hurt();m.hit=true;}
   if(m.t>=BOSS.fallTime){m.phase='impact';m.t=0;tone(170,.09);if(!m.hit&&Math.abs(player.x-m.x)<BOSS.impactRadius&&player.y>ground-70){hurt();m.hit=true;}}
  }
 }
 bossMagic=bossMagic.filter(m=>m.phase!=='impact'||m.t<.4);
}
// The sun boss casts with its roots; no emblem is placed over its face.
function drawBossActor(boss,x,flip=false,alpha=1,castTargetX=null){
 if(viewChapter()!==0){sprite('boss',x,boss.y,220,flip,alpha);return;}
 let sx=1,sy=1,angle=0;
 if(boss.phase==='cast'){
  const t=boss.phaseT||0,charge=t<.34?Math.sin(clamp(t/.34,0,1)*Math.PI/2):Math.max(0,1-(t-.34)/.35),flick=t>=.34&&t<.75?Math.sin((t-.34)/.41*Math.PI):0;
  const direction=(castTargetX??boss.x-1)<boss.x?-1:1;sx=1+.022*charge;sy=1-.035*charge+.012*flick;angle=direction*(-.018*charge+.028*flick);
 }else if(boss.phase==='warn'){const charge=clamp((boss.phaseT||0)/1.1,0,1);sx=1+.022*charge;sy=1-.04*charge;}
 else if(boss.phase==='strike'){const release=1-clamp((boss.phaseT||0)/.3,0,1);sx=1-.012*release;sy=1+.025*release;}
 ctx.save();ctx.translate(x,boss.y);ctx.rotate(angle);ctx.scale(sx,sy);sprite('boss',0,0,220,flip,alpha);ctx.restore();
}
function drawBossCasting(boss,spells,cameraX,warnTime,pulseSeal=true){
 if(boss.phase!=='cast')return;
 if(viewChapter()!==0){sprite('magicCast',boss.x-cameraX,boss.y-115,100+(pulseSeal?Math.sin((boss.phaseT||0)*5)*6:0),false,.85);return;}
 const warnings=spells.filter(m=>m.phase==='warn');if(!warnings.length)return;
 const direction=warnings[0].x<boss.x?-1:1,startX=boss.x+direction*132,startY=boss.y-82,aboveY=boss.y-330,chargeTime=.34,forkTime=.9;
 for(const [i,m]of warnings.entries()){
  const t=clamp(m.t,0,warnTime);if(i>0&&t<forkTime)continue;let x=startX,y=startY,size;
  if(t<chargeTime){const p=t/chargeTime;size=26+38*p;y-=6*Math.sin(p*Math.PI/2);}
  else if(t<forkTime){const p=(t-chargeTime)/(forkTime-chargeTime),ease=p*p*(3-2*p);size=64+62*p;y=startY-6+(aboveY-startY+6)*ease;}
  else{const p=clamp((t-forkTime)/(warnTime-forkTime),0,1),ease=p*p*(3-2*p);size=126;x=startX+(m.x-startX)*ease;y=aboveY+(boss.y-440-aboveY)*ease;}
  sprite('magicSeed',x-cameraX,y,size,false,i?clamp((t-forkTime)/.12,0,1):1);
 }
}

function drawBossMagic(groundLayer){
 for(const m of bossMagic){const x=m.x-cam;if(groundLayer){if(m.phase!=='impact'){const pulse=.78+.18*Math.sin(m.t*9);ctx.save();ctx.globalAlpha=pulse;spriteRect('magicWarning',x-78,ground-17,156,49);ctx.restore();}}
  else if(m.phase==='fall')sprite('magicSeed',x,m.y,126);
  else if(m.phase==='impact')sprite('magicImpact',x,ground+12,100,false,1-m.t/.4);
 }
}

function drawBackground(){const base=[images.bg,images.winterBg,images.droughtBg,images.floodBg,images.snowBg][viewChapter()],img=encounter?[images.arena,images.winterArena,images.droughtArena,images.floodArena,images.snowArena][viewChapter()]:base;const sx=clamp(cam,0,Math.max(0,img.width-W));ctx.drawImage(img,sx,0,W,H,0,0,W,H);const progress=encounter?0:restorationProgress();if(progress>0){ctx.save();ctx.globalAlpha=progress;ctx.drawImage(images[`restored${chapterKeys[viewChapter()]}Bg`],sx,0,W,H,0,0,W,H);ctx.restore();}if(!s.finished){ctx.fillStyle=cold()?'rgba(110,154,187,.035)':'rgba(214,147,69,.075)';ctx.fillRect(0,0,W,H);}}

function drawWorld(){drawBackground();drawBossMagic(true);for(const p of encounter?[]:platforms){spriteRect('platform',p.x-cam,p.y-14,p.w,52);}
 for(const n of npcs()){const x=n.x-cam;if(x<-150||x>W+150)continue;const ph=n.id==='chief'?115:108,blend=restorationProgress();if(blend>0&&!s.restored.includes(viewChapter())){sprite(n.art,x,ground,ph,false,1-blend);sprite(restoredPerson(n.art),x,ground,ph,false,blend);}else sprite(n.art,x,ground,ph);outlined(n.role,x,ground+23,20);hits.push({x:x-55,y:ground-120,w:110,h:150,fn:()=>{if(Math.abs(player.x-n.x)<140)talk(n);else notify('가까이 다가가서 이야기해요.',1.8);},label:n.role});const index=['chief','courier','caretaker','observer','chief'][s.quest];drawNpcQuest(n);}
 if(!encounter&&s.completed.includes(1)){sprite('crate',2290-cam,ground,52);sprite('crate',2333-cam,ground,44);}if(!encounter&&restorationProgress()<1&&(s.completed.includes(2)||s.quest===2)){if(snow()){for(const [id,art,x]of [['water','snowBoots',2455],['cups','snowShovel',2530],['cloth','snowBag',2620]])if(s.supplies.includes(id))sprite(art,x-cam,ground,65);}else if(flood()){for(const [id,art,x]of [['water','floodWater',2455],['cups','floodBlanket',2530],['cloth','floodBag',2620]])if(s.supplies.includes(id))sprite(art,x-cam,ground,65);}else if(drought()){for(const [id,art,x]of [['water','dryWater',2455],['cups','dryCloth',2530],['cloth','dryHose',2620]])if(s.supplies.includes(id))sprite(art,x-cam,ground,65);}else if(cold()){if(s.supplies.includes('water'))sprite('coldCoat',2455-cam,ground,65);if(s.supplies.includes('cups'))sprite('coldGloves',2530-cam,ground,50);if(s.supplies.includes('cloth'))sprite('coldPipe',2500-cam,ground,80);}else{if(s.supplies.includes('cloth'))sprite('clothShade',2500-cam,ground,150);if(s.supplies.includes('water'))sprite('water',2455-cam,ground,65);if(s.supplies.includes('cups'))sprite('crate',2530-cam,ground,50);}}
 for(const o of objects()){const x=o.x-cam;if(x<-120||x>W+120)continue;const isPortal=['portal','exit','road','route','warp'].includes(o.kind);const h=isPortal?155:o.kind==='stone'?112:o.kind==='clue'&&o.id==='resident'?105:o.art==='platform'?34:72;const bob=o.kind==='clue'?0:Math.sin(time*2+o.x)*3;sprite(o.art,x,o.y+bob,h);outlined(isPortal?(o.kind==='exit'?'마을로':o.kind==='warp'?'워프':'포탈'):o.kind==='clue'?'조사':o.kind==='research'?'자료 읽기':'발견!',x,o.y-h-19,21,'#ffe3a1');hits.push({x:x-58,y:o.y-h-18,w:116,h:h+38,fn:()=>{if(Math.abs(player.x-o.x)<140&&Math.abs(player.y-o.y)<130)interact(o);else notify('가까이 가서 살펴봐요.',1.8);},label:o.name});}
 for(const e of activeEnemies()){if(e.hp<=0||e.x-cam<-250||e.x-cam>W+250)continue;if(e.type==='boss'&&s.quest<4)continue;const h=e.type==='boss'?220:e.type==='dust'?67:74;const bob=e.type==='boss'&&e.phase==='warn'&&viewChapter()!==0?Math.sin(time*20)*3:0;if(e.type==='boss')drawBossActor(e,e.x-cam+bob,e.dir===1,e.hit>0?.6:1,bossMagic[0]?.x??player.x);else sprite(e.type,e.x-cam,e.y,h,e.dir===1,e.hit>0?.6:1);if(e.type==='boss'){outlined(content().bossName,e.x-cam,e.y-h-54,26);drawResourceMeter(e.x-cam-155,e.y-h-36,310,32,e.hp/e.max,`보스 체력 ${e.hp} / ${e.max}`,'boss');if(e.phase==='cast'){drawBossCasting(e,bossMagic,cam,BOSS.warnTime);outlined('옆으로 피하기!',e.x-cam,e.y-h-90,27,'#ffe1a0');}if(e.phase==='warn'){spriteRect('magicWarning',e.x-cam-BOSS.slamRadius,ground-17,BOSS.slamRadius*2,49);}if(e.phase==='strike')spriteRect('magicImpact',e.x-cam-BOSS.slamRadius,ground-95,BOSS.slamRadius*2,105);if(e.phase==='warn')outlined('점프!',e.x-cam,e.y-h-90,29,'#ffe1a0');if(e.phase==='rest')outlined('공격 기회!',e.x-cam,e.y-h-90,25,'#e7f2c5');}}
 drawThought();
 const art=playerPose();sprite(art,player.x-cam,player.y,110,player.dir<0,player.invincible>0&&Math.floor(time*9)%2?.45:1);
 drawBossMagic(false);
 for(const e of effects){ctx.globalAlpha=e.t/.35;ui(338,1075,165,165,e.x-cam-55,e.y-55,110,110);ctx.globalAlpha=1;}
 for(const p of pickups){const a=p.elapsed/p.duration,ease=1-(1-a)**3;ctx.save();ctx.filter=`blur(${Math.max(0,a-.45)*3}px)`;sprite(p.art,p.x-cam,p.y-ease*72,72*(1+.12*Math.sin(a*Math.PI)),false,Math.min(1,(1-a)*2));ctx.restore();drawGlints(p.x-cam,p.y-40-ease*25,p.elapsed,1-a);}
 for(const f of floaters){ctx.save();ctx.globalAlpha=clamp(f.t/.5,0,1);outlined(f.text,f.x-cam,f.y,23,f.color);ctx.restore();}
 const n=nearby();if(n&&!modal&&n.kind!=='thought'){outlined(n.kind==='npc'?'대화하기':['portal','exit','road','route','warp'].includes(n.kind)?'들어가기':'살펴보기',n.x-cam,(n.y||ground)-225,25,'#fff5c9');}
}
function drawResourceMeter(x,y,w,h,value,label,kind){artFrame([921,330,818,225],x,y,w,h,60,9);const fill=clamp(value,0,1)*(w-22);if(fill>0){if(kind==='boss')ui(326,79,20,20,x+11,y+10,fill,h-20);else if(kind==='energy')ui(363,147,320,20,x+11,y+10,fill,h-20);else ui(364,217,160,15,x+11,y+9,fill,h-18);}outlined(label,x+w/2,y+h/2,kind==='energy'?19:16);}
function drawHUD(){if(cloud.profile){text(cloudStatus(),22,218,16,cloud.status==='saved'?'#fff1d2':'#ffddb0');}panel(15,12,156,169);sprite('hero',93,118,88);artFrame([921,330,818,225],23,125,140,32,60,9);let nameSize=17;ctx.font=`700 ${nameSize}px ${FONT_HEADING}`;while(nameSize>11&&ctx.measureText(s.playerName).width>121){nameSize--;ctx.font=`700 ${nameSize}px ${FONT_HEADING}`;}heading(s.playerName,93,141,nameSize,'#49321e','center');
 const heartSlot=Math.min(34,240/model.maxHp()),heartWidth=heartSlot-1,heartHeight=heartWidth*31/33;for(let i=0;i<model.maxHp();i++){ctx.globalAlpha=i<s.hp?1:.24;ui(305,59,65,60,182+i*heartSlot,20+(31-heartHeight)/2,heartWidth,heartHeight);}ctx.globalAlpha=1;
 drawResourceMeter(180,63,240,36,s.energy/model.maxEnergy(),`기력 ${s.energy} / ${model.maxEnergy()}`,'energy');drawResourceMeter(180,104,240,32,(s.xp%100)/100,`Lv. ${1+Math.floor(s.xp/100)} · 경험치 ${s.xp}`,'xp');
 const qw=clamp(W*.31,300,360),qx=W-qw-18,qy=18,padding=30,contentWidth=qw-padding*2;
 const progressLines=wrap(progress(),contentWidth,22),qh=progressLines.length>1?184:154;
 panel(qx,qy,qw,qh);text(s.finished?`수호석 ${s.stones.length} / 5`:`${content().name} · 부탁 ${requestNumber()} / ${requestTotal()}`,qx+padding,qy+35,17,'#82643f');
 const title=postgame()?`${content().name} 나들이`:s.finished?`${content().name} 회복!`:requestTitle();let titleSize=23;ctx.font=`700 ${titleSize}px ${FONT_HEADING}`;while(titleSize>18&&ctx.measureText(title).width>contentWidth){titleSize--;ctx.font=`700 ${titleSize}px ${FONT_HEADING}`;}
 heading(title,qx+padding,qy+70,titleSize);paragraphs(progress(),qx+padding,qy+110,contentWidth,22,30);
 hits.push({x:qx,y:qy,w:qw,h:qh,fn:()=>{modal={type:'journal'};clearInput();},label:'퀘스트 수첩'});sprite('thoughtQuestion',qx+qw-43,qy+58,40);hits.push({x:qx+qw-73,y:qy+10,w:60,h:58,fn:openQuestHelp,label:'부탁 도움말'});
 const mid=(420+qx)/2;if(W>900){ui(870,0,384,325,mid-55,8,110,94);outlined(encounter?'포탈 안':goalForZone(player.x),mid,123,20);}
 if(postgame()&&!encounter){artFrame([921,330,818,225],180,141,240,30,60,8);text('여행 가호 · 이동 속도 1.3배',300,156,17,'#526d45','center');}
 if(encounter)button('마을로 돌아가기',20,196,205,45,leaveArena,{size:21});
 const target=nextX(),distance=Math.abs(target-player.x);if(distance>145&&(!s.finished||s.reflected.includes(s.chapter))&&!(encounter?.quest===4&&!encounter.cleared)){const right=target>player.x;outlined(`${right?'목표 →':'← 목표'} ${Math.round(distance/10)}m`,right?W-150:150,qy+qh+87,25,'#fff3cc');}
 button('메뉴',W-118,qy+qh+9,100,42,()=>{modal={type:'menu'};clearInput();},{size:20});
}
function primaryTarget(){return mode==='play'&&!modal?nearby():null;}
function triggerPrimary(){const target=primaryTarget();if(target)interact(target);else attack();}
function drawControls(){const bx=108,by=H-104,size=156;spriteRect('joyBase',bx-size/2,by-size/2,size,size);spriteRect('joyKnob',bx-38+stick.x*40,by-38+stick.y*40,76,76);outlined('이동',bx,H-19,20);
 const target=primaryTarget(),label=target?(target.kind==='thought'?'생각':target.kind==='warp'?'워프':target.kind==='road'?'다음 마을':target.kind==='npc'?'대화':target.kind==='route'?'우회길':target.kind==='portal'?'포탈':target.kind==='exit'?'마을로':target.kind==='research'?'자료 읽기':['crate','supply','record'].includes(target.kind)?'챙기기':'조사'):'공격';
 if(target)control('interactButton',W-100,H-104,112,()=>interact(target),label);else{control('attackButton',W-100,H-104,112,()=>{},'공격',held.has('attack'));hits[hits.length-1].hold='attack';}
 document.querySelector('#a-attack').textContent=label;
 control('jumpButton',W-235,H-92,96,jump,'점프');if(!postgame())control('chargeButton',W-365,H-91,94,openQuiz,'기력 충전');
 if(skillUnlocked()&&!postgame()){spriteRect('skillButton',W-277,H-260,90,90);outlined('스킬',W-232,H-168,19);hits.push({x:W-285,y:H-265,w:104,h:110,fn:()=>attack(true),label:'스킬'});}

}
function drawCreate(){
 drawMap(.5,.5,1.05);veil(.22);const w=Math.min(1120,W-40),x=(W-w)/2,leftW=clamp(w*.25,220,280),rightX=x+leftW+48,rightW=w-leftW-76,gap=12,cw=(rightW-gap*3)/4;
 panel(x,30,w,670);ribbon('나만의 수호대원 만들기',W/2-220,5,440);
 panel(x+24,143,leftW-12,345);heading('나의 수호대원',x+18+leftW/2,180,23,'#49321e','center');drawCharacter('hero',x+18+leftW/2,411,220+Math.sin(time*1.5)*1.2);text(HAIRSTYLES[s.hair],x+18+leftW/2,430,19,'#61754c','center');text(HAIR_COLORS[s.color],x+18+leftW/2,452,19,'#61754c','center');
 for(const [kind,title,labels,by] of [['hair','헤어스타일',HAIRSTYLES,154],['color','머리색',HAIR_COLORS,344]]){
  heading(title,rightX,by-24,25);for(let i=0;i<4;i++){const bx=rightX+i*(cw+gap),selected=s[kind]===i;panel(bx,by,cw,150);drawHead(kind==='hair'?i:s.hair,kind==='color'?i:s.color,bx+cw/2,by+100,76);heading(labels[i],bx+cw/2,by+116,19,selected?'#4e723d':'#69513a','center');if(selected)ui(300,199,55,58,bx+cw-29,by+5,22,23);hits.push({x:bx,y:by,w:cw,h:150,fn:()=>chooseStyle(kind,i),label:`${title}: ${labels[i]}`});}
 }
 text('닉네임 · 이름은 쓰지 않아요',W/2,515,24,'#5b4530','center');panel(W/2-210,533,420,56);if(profileError)text(profileError,W/2,607,19,'#a34d31','center');button('모험 시작',W/2-205,627,410,52,confirmCharacter,{size:28});button('시작 화면',x+23,56,120,40,()=>{nameInput.blur();mode='title';modal=null;},{size:20});
}
function drawPortal(m){const w=Math.min(780,W-60),x=(W-w)/2,y=68;panel(x,y,w,584);ribbon('포탈 입장 준비',W/2-200,y-30,400);sprite('portal',x+135,y+275,188+Math.sin(time*1.6)*2);heading(m.portal.title,x+265,y+92,28);text(`남은 몬스터 ${enemiesLeft()}마리`,x+265,y+143,26);text(`체력 ${s.hp}/${model.maxHp()} · 기력 ${s.energy}/${model.maxEnergy()}`,x+265,y+193,24);
 text('체력 회복 완료',W/2,y+340,26,'#567249','center');text('기력이 부족하면 책 버튼으로 충전',W/2,y+393,24,'#7d6549','center');
 button('마을에서 더 준비하기',x+45,y+469,(w-110)/2,62,()=>{modal=null;clearInput();},{size:23});button('전투 지역 들어가기',W/2+10,y+469,(w-110)/2,62,enterPortal,{size:25,disabled:s.energy<ENERGY.attack});
}
function drawTitle(){drawMap(.5,.5,1.05);veil(.2);const w=Math.min(680,W-80),x=(W-w)/2;panel(x,108,w,490);ribbon('그림으로 떠나는 기후 모험',W/2-215,82,430);heading('다섯 마을',W/2,223,54,'#42321e','center');heading('수호대',W/2,292,70,'#547049','center');text('다섯 마을을 잇는 기후 모험',W/2,363,27,'#665037','center');button(cloud.profile?'다른 수호대원으로':saved?'처음부터 모험':'수호대원 만들기',W/2-190,423,380,64,()=>{if(cloud.profile){logoutAdventure();return;}if(saved)modal={type:'restart'};else start(true);},{size:30});if(saved)button('이어하기',W/2-190,503,380,60,()=>start(false),{size:29});else if(!cloud.profile)text('이 기기에 자동 저장해요.',W/2,533,22,'#786147','center');if(cloudEnabled()&&!cloud.profile)button('여럿이 쓰는 기기 · 계정 사용',W/2-240,620,480,52,openAccount,{size:24});}
function drawMap(cx=.5,cy=.5,z=1,img=images.map){const factor=Math.max(W/img.width,H/img.height)*z;const w=img.width*factor,h=img.height*factor;const x=clamp(W/2-w*cx,W-w,0),y=clamp(H/2-h*cy,H-h,0);ctx.drawImage(img,x,y,w,h);}
function drawIntro(){
 const a=intro[scene];if(a.blackout){const before=intro[scene-1];drawMap(before.at[0]+Math.sin(transitionTime*.32)*.003,before.at[1],before.zoom*(1+Math.min(transitionTime,6)*.004));veil(.45);sprite('boss',W/2,H-100,340);const fade=clamp(sceneTime/.65,0,1),ease=fade*fade*(3-2*fade);ctx.fillStyle=`rgba(0,0,0,${ease})`;ctx.fillRect(0,0,W,H);return;}
 const caption=introText(),drift=Math.sin(sceneTime*.32)*.003;drawMap(a.at[0]+drift,a.at[1],a.zoom*(1+Math.min(sceneTime,6)*.004),a.ruined?images.ruined:images.map);
 if(a.hero){veil(.15);sprite('hero',W/2,H-205+Math.sin(time*1.4)*5,230);}if(a.dark){veil(.45);if(a.boss)sprite('boss',W/2,H-100,340);}if(a.stone){veil(.25);sprite('stone',W/2,H-210+Math.sin(time*1.4)*5,240);}if(a.chief){veil(.2);sprite('chief',W/2,H-210+Math.sin(time*1.4)*3,250);}
 const w=Math.min(W-80,970),elapsed=Math.max(0,sceneTime-introDelay());panel((W-w)/2,H-168,w,120);typedParagraphs(caption,elapsed,W/2,H-118,w-80,33,42,'#49321e','center');button('마을로 가기',W-180,22,155,48,finishIntro,{size:23});button(typingDone(caption,elapsed)?'다음 장면':'자막 펼치기',W-180,H-65,155,44,nextScene,{size:19});text(`${scene+1} / ${intro.length}`,W/2,H-27,20,'#fff3d3','center');
 if(a.ruined&&sceneTime<.7){ctx.fillStyle=`rgba(0,0,0,${1-clamp(sceneTime/.7,0,1)})`;ctx.fillRect(0,0,W,H);}
}
function drawToast(){if(!toast||!typed(toast.text,toast.elapsed))return;const width=Math.min(W-100,Math.max(300,toast.text.length*22));panel((W-width)/2,222,width,64);text(typed(toast.text,toast.elapsed),W/2,254,24,'#49321e','center');}
function drawDialog(m){const w=Math.min(W-36,1440),x=(W-w)/2,y=H-207;panel(x,y,w,185);const portrait=atlases[chapterArt(m.art)];const portraitHeight=portrait?Math.min(165,160*portrait.h/portrait.w):165;sprite(m.art,x+95,y+165,portraitHeight);ribbon(m.role,x+180,y-37,240);typedParagraphs(m.lines[m.index],m.elapsed,x+207,y+58,w-280,32,42);hits.push({x:x+190,y:y+18,w:w-215,h:96,fn:nextDialog,label:'대사 바로 보기 / 다음'});const ready=typingDone(m.lines[m.index],m.elapsed);button(!ready?'대사 펼치기':m.index<m.lines.length-1?'다음 대사':m.doneLabel,x+w-220,y+124,197,47,nextDialog,{size:22});}
function drawQuiz(m){const w=Math.min(790,W-70),h=590,x=(W-w)/2,y=62;panel(x,y,w,h);ribbon('문제로 기력 충전',W/2-175,y-32,350);sprite(m.question.art,x+92,y+177,105);typedParagraphs(m.question.q,m.elapsed,x+169,y+76,w-210,32,40,'#49321e','left',700);for(let i=0;i<3;i++){button(m.question.a[m.order[i]],x+55,y+210+i*80,w-110,65,()=>answerQuiz(i),{size:28,disabled:m.answered});}
 text(`기력 ${s.energy} / ${model.maxEnergy()}`,W/2,y+455,21,'#655039','center');if(m.feedback){typedParagraphs(m.feedback,m.feedbackElapsed,W/2,y+483,w-80,m.answered?28:22,26,m.answered?'#446842':'#9a4c2b','center');}
 button('나가기',x+35,y+520,180,52,closeQuiz,{size:25});if(m.answered){if(s.energy<model.maxEnergy())button('다음 문제',x+w-255,y+520,220,52,nextQuiz,{size:26});else text('기력이 가득 찼어!',x+w-145,y+546,24,'#446842','center');}
}

function drawPlans(m){const w=Math.min(880,W-50),x=(W-w)/2,y=44;panel(x,y,w,640);ribbon('도움 되는 행동 3개 고르기',W/2-235,y-28,470);const labels=snow()?['예보와 통제 확인','비상 물품 미리 준비','필요한 난방 낭비 줄이기','통제된 길 바로 가기','지붕에 혼자 오르기','필요한 난방 모두 끄기']:flood()?['안내 따라 대피하기','비상 물품 미리 준비','예보와 통제 확인','강변에서 물 살피기','물건 찾으러 돌아가기','침수 길 바로 걷기']:drought()?['필요한 만큼 물 쓰기','새는 곳 점검하기','빗물로 화단 돌보기','양치하며 계속 틀기','새는 호스 두기','빗물 바로 마시기']:cold()?['방한 옷 입기','수도관 보온하기','농작물 덮어 보호','얇은 옷으로 버티기','보온재 치우기','혼자 추위 참기']:['그늘에서 쉬기','물 마시기','도움받기','한낮에 달리기','물 안 마시기','계속 참기'],arts=snow()?['record','snowBag','caretaker','snowGauge','snowShovel','caretaker']:flood()?['caretaker','floodBag','record','floodGauge','floodBag','floodGauge']:drought()?['dryWater','dryHose','dryCrop','dryWater','dryHose','dryWater']:cold()?['coldCoat','coldPipe','coldCrop','coldThin','coldWrap','coldThin']:['shadeAction','drinkAction','helpAction','runAction','refuseAction','endureAction'],ids=['shade','water','help','run','noWater','endure'];for(let i=0;i<6;i++){const actual=m.order?.[i]??i,col=i%3,row=Math.floor(i/3),cw=(w-90)/3,bx=x+25+col*(cw+20),by=y+108+row*205;panel(bx,by,cw,177);sprite(arts[actual],bx+cw/2,by+127,112);text(labels[actual],bx+cw/2,by+149,23,'#49321e','center');if(m.picked.includes(ids[actual])){outlined('완료',bx+cw/2,by+25,26,'#d8ebbd');}else hits.push({x:bx,y:by,w:cw,h:177,fn:()=>choosePlan(i),label:labels[actual]});}text(m.wrong?typed(m.wrong,m.feedbackElapsed):`${m.picked.length}/3  마을을 도울 방법을 골라요.`,W/2,y+570,26,'#6b4d30','center');}
function drawReward(m){const w=Math.min(720,W-60),x=(W-w)/2,y=105;panel(x,y,w,480);ribbon('부탁 완료!',W/2-160,y-33,320);const arrival=clamp(m.elapsed/.55,0,1),pop=1-(1-arrival)**3;sprite(m.q===4?'stone':'record',W/2,y+185+(1-pop)*24,120*(.7+.3*pop),false,pop);drawGlints(W/2,y+130,m.elapsed);heading(content().quests[m.q].title,W/2,y+231,30,'#49321e','center');typedParagraphs(content().quests[m.q].fact,Math.max(0,m.elapsed-.35),W/2,y+287,w-70,30,39,'#4c663e','center');text(`경험치 +${content().quests[m.q].reward}${m.energyGain?` · 기력 +${m.energyGain}`:''}`,W/2,y+350,24,'#745c36','center');button(m.q===4?'수호석 들고 돌아가기':'보상 확인하고 창 닫기',W/2-180,y+395,360,60,()=>{modal=null;m.done?.();save();},{size:28});}
function drawLesson(m){
 const l=content().lessons[m.q],w=Math.min(900,W-60),x=(W-w)/2,y=54;panel(x,y,w,610);ribbon(l.title,W/2-220,y-30,440);
 const gap=20,cw=(w-100-gap*(l.cards.length-1))/l.cards.length;for(const [i,[art,label]] of l.cards.entries()){const bx=x+50+i*(cw+gap);panel(bx,y+112,cw,211);sprite(art,bx+cw/2,y+261,112);paragraphs(label,bx+cw/2,y+287,cw-32,23,28,'#526e43','center');}
 for(let i=0;i<l.summary.length;i++)paragraphs(l.summary[i],W/2,y+(l.summary.length>2?351:368)+i*(l.summary.length>2?43:47),w-90,l.summary.length>2?26:29,34,'#49321e','center');
 button(m.closeOnly?'개념 정리 창 닫기':['단서 비교 시작하기',drought()?'물 배달 계획 정하기':'배달 시간 정하기','물품 쓰임 고르기','관측 기록 비교하기','대비와 실천 구분하기'][m.q],W/2-190,y+507,380,62,continueLesson,{size:28});button('학습 창 닫기',x+w-176,y+23,150,40,pauseLearning,{size:19});
}
// Coordinates are calculated from the numerical dataset; graph marks are not cropped UI gauges.
function chartGeometry(chart,x,y,w,h){
 const plot={x:x+44,y:y+90,w:w-60,h:h-153},base=plot.y+plot.h,n=chart.labels.length,groups=chart.series.length,step=plot.w/n,bw=Math.min(44,step*.72/groups),bars=[];
 for(let i=0;i<n;i++)for(let j=0;j<groups;j++){const value=chart.series[j].values[i],height=plot.h*value/chart.yMax;bars.push({x:plot.x+step*(i+.5)+(j-(groups-1)/2)*(bw+3)-bw/2,y:base-height,w:bw,h:height,value,label:chart.labels[i],series:j});}
 const ticks=[];for(let value=0;value<=chart.yMax;value+=chart.tick)ticks.push({value,y:base-plot.h*value/chart.yMax});return {plot,base,bars,ticks,baseline:chart.baseline?base-plot.h*chart.baseline.value/chart.yMax:null};
}
function drawRecordChart(chart,x,y,w,h=345){
 const g=chartGeometry(chart,x,y,w,h),{plot,base}=g;heading(chart.title,x+w/2,y+8,21,'#49321e','center');text(chart.scope,x+w/2,y+34,14,'#756048','center');
 const legends=[...chart.series.map(z=>({name:z.name,color:z.color})),...(chart.baseline?[{name:chart.baseline.label,dashed:true}]:[])];let lx=x+40;
 for(const l of legends){ctx.save();if(l.dashed){ctx.strokeStyle='#9c633d';ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(lx,y+58);ctx.lineTo(lx+24,y+58);ctx.stroke();}else{ctx.fillStyle=l.color;ctx.fillRect(lx,y+51,18,12);}ctx.restore();text(l.name,lx+27,y+58,14);lx+=l.name.length*14+62;}
 for(const t of g.ticks){ctx.strokeStyle=t.value===0?'#735c43':'#d4c1a1';ctx.lineWidth=t.value===0?1.5:1;ctx.beginPath();ctx.moveTo(plot.x,t.y);ctx.lineTo(plot.x+plot.w,t.y);ctx.stroke();text(String(t.value),plot.x-10,t.y,14,'#6b543b','right');}
 ctx.strokeStyle='#735c43';ctx.beginPath();ctx.moveTo(plot.x,plot.y);ctx.lineTo(plot.x,base);ctx.stroke();text(`단위: ${chart.unit}`,plot.x-36,plot.y-12,14);
 for(const b of g.bars){if(b.value>0){ctx.fillStyle=chart.series[b.series].color;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle='#68543c';ctx.lineWidth=1;ctx.strokeRect(b.x,b.y,b.w,b.h);}text(b.value.toFixed(chart.decimals??1),b.x+b.w/2,b.y-11,chart.labels.length>7?12:14,'#4d3926','center');}
 if(g.baseline!==null){ctx.save();ctx.strokeStyle='#9c633d';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(plot.x,g.baseline);ctx.lineTo(plot.x+plot.w,g.baseline);ctx.stroke();ctx.restore();}
 chart.labels.forEach((label,i)=>text(label,plot.x+plot.w*(i+.5)/chart.labels.length,base+20,chart.labels.length>7?12:15,'#4e3c29','center'));
 if(chart.normalPeriod)text(`평년 기준: ${chart.normalPeriod}`,x+w/2,base+44,14,'#756048','center');text(chart.axisLabel||(chart.labels[0].includes('월')?'월':chart.labels[0].includes('/')?'겨울':chart.labels[0].includes('일수')?'기상 요소':'연도'),plot.x+plot.w,base+44,14,'#756048','right');text(chart.source.kind==='observed'?'기상청 실제 관측 자료':'단원평가지 연습 자료',x+w/2,y+h+8,15,'#756048','center');
}
function drawYearTable(table,x,y,w,h=320){
 heading(table.title,x+w/2,y+8,21,'#49321e','center');text(table.scope,x+w/2,y+34,14,'#756048','center');text(`단위: ${table.unit}`,x+w-12,y+61,16,'#6b543b','right');const left=x+12,tw=w-24,first=tw*.14,cw=(tw-first)/5,rh=42;
 for(let block=0;block<2;block++){const top=y+82+block*102,items=table.rows.slice(block*5,block*5+5);for(let row=0;row<2;row++){let xx=left;for(let col=0;col<6;col++){const ww=col===0?first:cw;ctx.fillStyle=row===0?'rgba(190,148,84,.2)':'rgba(255,249,222,.2)';ctx.fillRect(xx,top+row*rh,ww,rh);ctx.strokeStyle='#a78b64';ctx.lineWidth=1;ctx.strokeRect(xx,top+row*rh,ww,rh);const value=col===0?(row===0?'연도':'일수'):items[col-1][row];text(String(value),xx+ww/2,top+row*rh+rh/2,col===0?17:19,'#49321e','center',row===0?700:500);xx+=ww;}}}
 heading(`평년 ${table.baseline.value}일 (1991~2020년)`,x+w/2,y+291,18,'#526d45','center');text('교과서 제공 표 · 원출처: 기상청',x+w/2,y+h+8,15,'#756048','center');
}

function drawRecordTable(table,x,y,w,h=320){
 if(table.layout==='yearBlocks'){drawYearTable(table,x,y,w,h);return;}
 heading(table.title,x+w/2,y+8,21,'#49321e','center');text(table.scope,x+w/2,y+34,14,'#756048','center');text(`단위: ${table.unit}`,x+w-12,y+61,17,'#6b543b','right');
 const left=x+12,tw=w-24,rh=Math.min(42,(h-155)/(table.rows.length+1)),widths=[tw*.38,...Array(table.columns.length-1).fill(tw*.62/(table.columns.length-1))],rows=[table.columns,...table.rows];
 rows.forEach((row,r)=>{let cx=left;row.forEach((value,c)=>{const top=y+82+r*rh,normal=c===table.normalColumn;ctx.fillStyle=r===0?(normal?'rgba(121,153,134,.30)':'rgba(190,148,84,.20)'):normal?'rgba(121,153,134,.12)':'rgba(255,249,222,.20)';ctx.fillRect(cx,top,widths[c],rh);ctx.strokeStyle='#a78b64';ctx.lineWidth=1;ctx.strokeRect(cx,top,widths[c],rh);const label=typeof value==='number'?value.toFixed(table.decimals??1):value;let size=r===0?20:21;ctx.font=`${r===0?700:500} ${size}px ${FONT_BODY}`;while(size>15&&ctx.measureText(label).width>widths[c]-18){size--;ctx.font=`${r===0?700:500} ${size}px ${FONT_BODY}`;}text(label,cx+widths[c]/2,top+rh/2,size,normal?'#446842':'#49321e','center',r===0?700:500);cx+=widths[c];});});
 if(table.normalPeriod)text(`평년 기준: ${table.normalPeriod}`,x+w/2,y+82+rows.length*rh+23,15,'#756048','center');text(table.source.kind==='observed'?'기상청 실제 관측 자료':'교과서 자료',x+w/2,y+h+8,15,'#756048','center');
}
function drawDataDisplay(data,x,y,w,h){if(data.presentation==='table')drawRecordTable(data,x,y,w,h);else drawRecordChart(data,x,y,w,h);}

function showChartSource(chart){modal={type:'source',chart,returnTo:modal};clearInput();}
function learningNextLabel(m){if(m.type==='research'){const r=content().research.find(r=>r.id===m.researchId);return m.index===r.questions.length-1?'관측소에 결과 보고':'다음 자료 문제';}if(m.type==='test')return m.index===4?'첫 도전 결과 보기':`${m.index+2}번 문제 풀기`;if(m.type==='review')return m.queue.length>1?'다음 오답 영역 확인':'재확인 결과 보기';return m.index===m.queue.length-1?m.actionLabel:content().lessons[m.q].practice[m.queue[m.index+1]].task;}
function normalGuideLines(chart){
 if(chart.readGuide)return chart.readGuide;
 const marker=chart.presentation==='table'?'표에서는 ‘평년’ 열을 보면 돼요.':chart.baseline?'그래프에서는 갈색 점선을 보면 돼요.':'그래프에서는 초록색 막대를 보면 돼요.';
 return [`평년은 ${chart.normalPeriod} 30년 동안의 평균이에요.`,marker];
}
function drawNormalGuide(chart,x,y,w){let top=y;for(const line of normalGuideLines(chart))top+=paragraphs(line,x,top,w,20,26,'#526d45');}
function drawDataQuestion(m){
 const q=m.question,chart=q.diagram,w=Math.min(1100,W-44),x=(W-w)/2,y=35,rw=w*.36,rx=x+w*.60;panel(x,y,w,650);ribbon(m.type==='research'?`자료 해석 ${m.index+1} / 3`:m.type==='test'?`수호대 확인 ${m.index+1} / 5`:'관측 자료 읽기',W/2-220,y-24,440);
 text(m.type==='research'?content().research.find(r=>r.id===m.researchId).title:chart.source.label,W/2,y+72,20,'#7a6045','center');drawDataDisplay(chart,x+20,y+102,w*.55,320);drawNormalGuide(chart,x+28,y+455,w*.55-16);
 typedParagraphs(q.q,m.elapsed,rx,y+120,rw,26,35,'#49321e','left',700);
 for(let i=0;i<3;i++){const actual=m.order[i],bad=m.wrong.includes(actual)||(m.answered&&!m.correct&&actual===m.selected),right=m.answered&&actual===q.correct,disabled=m.answered||m.wrong.includes(actual),by=y+246+i*78;button('',rx-8,by,rw+16,72,()=>answerLearning(i),{disabled});const lines=wrap(q.a[actual],rw-26,21,700);paragraphs(q.a[actual],rx+rw/2,by+36-(lines.length-1)*12,rw-26,21,24,right?'#466f3c':bad?'#9d6347':'#49321e','center',700);if(!disabled)hits[hits.length-1].label=q.a[actual];}
 if(m.feedback)typedParagraphs(m.feedback,m.feedbackElapsed,W/2,y+520,w-90,21,26,'#655039','center');
 button('출처·읽는 법',x+32,y+578,175,48,()=>showChartSource(chart),{size:21});if(m.answered)button(learningNextLabel(m),W/2-185,y+578,370,48,nextLearning,{size:24});button('학습 창 닫기',x+w-174,y+18,150,38,pauseLearning,{size:18});
}
function drawChartSource(m){const c=m.chart,w=Math.min(880,W-60),x=(W-w)/2,y=70;panel(x,y,w,570);ribbon('자료 출처와 읽는 법',W/2-220,y-28,440);heading(c.title,W/2,y+84,27,'#49321e','center');paragraphs(c.source.label+(c.source.credit?'\n'+c.source.credit:''),x+40,y+139,w-80,23,32);paragraphs(c.source.detail,x+40,y+210,w-80,22,30);paragraphs(`${c.note}${c.normalPeriod?`\n평년 기준: ${c.normalPeriod}`:''}`,x+40,y+330,w-80,22,32);button('자료로 돌아가기',W/2-180,y+475,360,54,()=>modal=m.returnTo,{size:25});if(c.source.url)button('기상청 원문 열기',x+w-230,y+408,190,43,()=>window.open?.(c.source.url,'_blank','noopener,noreferrer'),{size:20});}
function drawReports(m){const r=content().research[m.index],chart=content().charts[r.chart],w=Math.min(1000,W-44),x=(W-w)/2,y=40;panel(x,y,w,640);ribbon('기상청 자료 수첩',W/2-200,y-25,400);drawDataDisplay(chart,x+45,y+95,w-90,365);button('출처·읽는 법',x+35,y+535,175,48,()=>showChartSource(chart),{size:21});button('앞 자료',W/2-160,y+535,150,48,()=>{modal={type:'reports',index:m.index-1};},{size:22,disabled:m.index===0});button('다음 자료',W/2+10,y+535,150,48,()=>{modal={type:'reports',index:m.index+1};},{size:22,disabled:m.index===content().research.length-1});button('수첩으로 돌아가기',x+w-250,y+535,215,48,()=>modal={type:'journal'},{size:22});text(`${m.index+1} / ${content().research.length} · ${s.researchDone.includes(r.id)?'해석·보고 완료':'자료 다시 읽기'}`,W/2,y+490,20,'#756048','center');}
function drawLearning(m){
 if(m.question.diagram){drawDataQuestion(m);return;}
 const q=m.question,w=Math.min(920,W-60),x=(W-w)/2,y=35;panel(x,y,w,650);
 const label=m.type==='practice'?`개념 선택 ${m.queue[m.index]+1} / ${content().lessons[m.q].practice.length}`:m.type==='test'?`수호대 확인 ${m.index+1} / 5`:'다른 상황으로 다시 확인';ribbon(label,W/2-220,y-24,440);
 const topic=m.type==='practice'?m.q:q.topic;const context=m.type==='test'?'새 상황에 적용해 보자':m.type==='review'?content().lessons[topic].title:content().lessons[topic].source;
 text(context,W/2,y+73,22,'#8a7051','center');
 sprite(q.art,x+99,y+220,105);typedParagraphs(q.q,m.elapsed,x+180,y+122,w-230,30,38,'#49321e','left',700);
 for(let i=0;i<3;i++){
  const actual=m.order[i],right=m.answered&&actual===q.correct,bad=m.wrong.includes(actual)||(m.answered&&!m.correct&&actual===m.selected),disabled=m.answered||m.wrong.includes(actual),color=right?'#466f3c':bad?'#9d6347':'#49321e';
  if(q.choiceArts){const gap=15,cw=(w-100-2*gap)/3,bx=x+50+i*(cw+gap),by=y+248;panel(bx,by,cw,215);sprite(q.choiceArts[actual],bx+cw/2,by+130,100,false,disabled&&!right?.55:1);paragraphs(q.a[actual],bx+cw/2,by+153,cw-32,20,26,color,'center');if(!disabled)hits.push({x:bx,y:by,w:cw,h:215,fn:()=>answerLearning(i),label:q.a[actual]});if(right)ui(300,199,55,58,bx+cw-32,by+8,23,24);}
  else{const by=y+(q.diagram?305:238)+i*(q.diagram?60:73),bh=q.diagram?54:63;button('',x+50,by,w-100,bh,()=>answerLearning(i),{disabled});const lines=wrap(q.a[actual],w-146,24,700);paragraphs(q.a[actual],W/2,by+bh/2-(lines.length-1)*14,w-146,24,28,color,'center',700);if(!disabled)hits[hits.length-1].label=q.a[actual];if(right)ui(300,199,55,58,x+65,by+19,22,23);}
 }
 if(m.feedback){const title=m.correct?'확인!':(m.type==='test'?'다시 살펴보기':'다시 생각해 보자');heading(title,W/2,y+495,22,m.correct?'#4e7044':'#a1643e','center');typedParagraphs(m.feedback,m.feedbackElapsed,W/2,y+524,w-100,23,28,'#655039','center');}
 if(m.answered){const last=m.type==='practice'&&m.index===m.queue.length-1;button(m.type==='test'?(m.index===4?'첫 도전 결과 보기':`${m.index+2}번 문제 풀기`):last?m.actionLabel:m.type==='review'?(m.queue.length>1?'다음 오답 영역 확인':'재확인 결과 보기'):content().lessons[m.q].practice[m.queue[m.index+1]].task,W/2-185,y+577,370,49,nextLearning,{size:25});}
 button('학습 창 닫기',x+w-175,y+18,150,38,pauseLearning,{size:18});
}
function drawTestReport(m){
 const w=Math.min(900,W-60),x=(W-w)/2,y=42;panel(x,y,w,636);ribbon('수호대 확인 결과',W/2-210,y-27,420);heading(`${s.assessmentEdition===1?'이전 문항 포함 · ':''}첫 도전 ${model.testScore()} / 5`,W/2,y+86,36,'#4d6e41','center');
 for(let i=0;i<5;i++){const correct=s.testAnswers[i]===content().final[i].correct,recovered=s.testReviewed.includes(i),status=correct?'첫 도전에서 확인':recovered?'다시 확인 완료':'다시 확인할 개념';heading(content().lessons[i].title,x+43,y+201+i*52,23);text(status,x+w-43,y+201+i*52,21,correct||recovered?'#517348':'#aa7042','right');}
 const passed=model.hasPassedTest();text(passed?'다섯 개념을 모두 확인했어!':'틀린 영역은 다른 상황으로 한 번 더 확인해 보자.',W/2,y+481,24,passed?'#4d6e41':'#8d623e','center');
 button(passed?(m.done?'수호석 받기':'마을로 돌아가기'):'다른 상황으로 다시 확인',W/2-230,y+531,460,62,()=>{if(!passed){openReview(m.done);return;}modal=null;m.done?.();save();},{size:27});
 button('결과 창 닫기',x+w-174,y+22,150,38,pauseLearning,{size:18});
}
function drawCollection(){
 const w=Math.min(1120,W-40),x=(W-w)/2,y=60;panel(x,y,w,600);ribbon('수호석 가방과 모험 기록',W/2-240,y-26,480);const gap=10,cw=(w-76)/5;
 for(let chapter=0;chapter<5;chapter++){const bx=x+18+chapter*(cw+gap),has=s.stones.includes(chapter),c=new Adventure({version:1,chapter}).content(),archive=s.chapter===chapter?s:s.journeys.find(j=>j.chapter===chapter),answers=archive?.testAnswers||[],score=answers.filter((a,i)=>a===c.final[i]?.correct).length;panel(bx,y+98,cw,350);heading(c.name,bx+cw/2,y+137,23,'#49321e','center');sprite(['sunStone','coldStone','dryStone','floodStone','snowStone'][chapter],bx+cw/2,y+305,115,false,has?1:.2);text(has?'수호석 수집 완료':'아직 찾지 않았어',bx+cw/2,y+337,20,'#567047','center');text(answers.length===5?`첫 확인 ${score}/5`:'첫 확인 기록 없음',bx+cw/2,y+379,19,'#786147','center');text(s.blessings.includes(chapter)?(model.blessing(chapter).kind==='energy'?'기력 +20 가호':'하트 +1 가호'):'가호를 기다리는 중',bx+cw/2,y+412,18,'#786147','center');}
 text(`최대 기력 ${model.maxEnergy()} · 최대 하트 ${model.maxHp()} · 수호석 ${s.stones.length}/5`,W/2,y+487,25,'#526d45','center');if(s.weaveStarted)text(`기억 연결 ${s.weaveSolved.length}/5${s.graduationSeen?' · 수호대 수료 완료':''}`,W/2,y+514,19,'#786147','center');button('수첩으로 돌아가기',W/2-210,y+526,420,56,()=>modal={type:'journal'},{size:26});
}

function drawJournal(){if(postgame()){drawPostJournal();return;}const w=Math.min(900,W-60),x=(W-w)/2,y=55;panel(x,y,w,610);ribbon('모험과 배움 수첩',W/2-200,y-28,400);text(`수호석 ${s.stones.length}/5 · 최대 기력 ${model.maxEnergy()} · 최대 하트 ${model.maxHp()}`,W/2,y+67,19,'#65734c','center');button('수호석 가방',x+25,y+25,140,36,()=>{modal={type:'collection',elapsed:0};},{size:18});if(model.weaveReady())button('수호석 연결판',x+185,y+565,160,36,()=>openWeave(s.weaveCompleted),{size:18});if(s.graduationSeen)button('수료 카드',x+365,y+565,140,36,openCertificate,{size:18});button('기상청 자료',x+25,y+565,140,36,()=>modal={type:'reports',index:0},{size:18,disabled:s.learned<3});for(let i=0;i<5;i++){const done=s.completed.includes(i),unlocked=i<=s.learned,by=y+108+i*78,count=content().lessons[i].practice.filter(q=>s.practiceDone.includes(q.id)).length;text(`${i+1}. ${content().quests[i].title}`,x+40,by,25,done?'#527045':'#6a4b30');text(i===4?'대응 방법 고르기 · 최종 확인':`${content().lessons[i].title} · 개념 ${count}/${content().lessons[i].practice.length}`,x+40,by+31,20,'#806a4c');button('개념 보기',x+w-158,by-5,119,43,()=>{modal={type:'lesson',q:i,elapsed:0,closeOnly:true,done:()=>{modal=null;}};},{size:20,disabled:!unlocked});}button(s.testAnswers.length===5?'수호대 확인 결과':'수호대 확인 도전',W/2-210,y+499,420,53,()=>openFinal(),{size:25,disabled:!model.finalReady()});button('닫기',x+w-126,y+26,99,39,()=>modal=null,{size:20});}

function closeMenu(){if(modal?.type!=='menu')return;save();modal=null;clearInput();}
function changeAudioVolume(key,amount){s[key]=Math.round(clamp(s[key]+amount,0,1)*100)/100;syncMusic();save();}
function drawMenu(){
 const w=Math.min(660,W-70),x=(W-w)/2;panel(x,55,w,610);ribbon('모험 메뉴',W/2-150,31,300);button('×',x+w-77,75,49,44,closeMenu,{size:32});hits[hits.length-1].label='메뉴 닫기';
 text('이동  ← → / A D',W/2,153,25,'#49321e','center');text('점프 Space · 스킬 X',W/2,192,24,'#49321e','center');text('공격·대화 Z · 조사 E · 기력 Q',W/2,230,23,'#49321e','center');
 for(const [label,toggle,key,y]of [['배경음악','music','musicVolume',285],['효과음','sound','effectsVolume',390]]){
  heading(label,x+43,y,25);button(s[toggle]?'켜짐':'꺼짐',x+w-207,y-22,165,44,()=>{s[toggle]=!s[toggle];syncMusic();save();},{size:23});hits[hits.length-1].label=label+' '+(s[toggle]?'끄기':'켜기');
  text(`음량 ${Math.round(s[key]*100)}%`,x+43,y+49,23,'#786147');button('−',x+w-207,y+27,77,45,()=>changeAudioVolume(key,-.1),{size:29});hits[hits.length-1].label=label+' 줄이기';button('+',x+w-119,y+27,77,45,()=>changeAudioVolume(key,.1),{size:27});hits[hits.length-1].label=label+' 키우기';
 }
 button('메뉴 닫고 모험 계속',W/2-210,503,420,54,closeMenu,{size:26});button(cloud.profile?'로그아웃 · 다른 수호대원':FINAL_TEST_MODE?'원래 진행으로 돌아가기':'게임 시작 화면으로',W/2-215,570,430,48,()=>{if(cloud.profile){logoutAdventure();return;}if(FINAL_TEST_MODE){returnToOriginalGame();return;}save();modal=null;mode='title';saved={...s};},{size:23});if(cloud.profile){text(cloudStatus(),W/2,643,18,'#786147','center');if(cloud.status==='offline')button('저장 다시 시도',W/2-100,77,200,40,()=>cloud.flush(),{size:20});}
}

function drawRestart(){const w=Math.min(670,W-60),x=(W-w)/2;panel(x,200,w,310);paragraphs('이 기기의 저장을 지우고\n새로 시작할까요?',W/2,270,w-70,32,45,'#49321e','center');button('새 모험 취소',W/2-250,400,225,62,()=>modal=null,{size:27});button('새로 시작',W/2+25,400,225,62,()=>{modal=null;start(true);},{size:27});}

const STONE_KEYS=['sunStone','coldStone','dryStone','floodStone','snowStone'];
let weaveDrag=null;
function weaveGeometry(){const w=Math.min(1140,W-40);return {x:(W-w)/2,w,left:(W-w)/2+30,inner:w-60};}
function weaveCase(){return LINK_MISSION.cases[modal?.caseIndex??s.weaveCursor];}
function weaveStage(c){const status=model.weaveStatus(c.id);return status==='solved'?'summary':status;}
function weaveModal(readOnly=false){const index=readOnly?0:s.weaveCursor,c=LINK_MISSION.cases[index];return {type:'weave',caseIndex:index,phase:readOnly?'summary':weaveStage(c),wordIndex:(s.weaveWords[c.id]||[]).length,elapsed:0,feedback:'',readOnly};}
function openWeave(readOnly=false){if(!model.weaveReady())return;if(readOnly&&s.weaveLegacyCompleted&&!s.weaveSolved.length){openCertificate();return;}clearInput();if(!s.weaveStarted&&!readOnly){modal={type:'weaveIntro',elapsed:0};return;}model.beginWeave();modal=weaveModal(readOnly);save();}
function startWeave(){if(!model.beginWeave())return;clearInput();modal=weaveModal();save();}
function leaveWeave(){modal=null;clearInput();save();}
function weaveCell(x,y,w,h){artFrame([47,148,791,585],x,y,w,h,65,12);}
function weaveActivity(id){const a=LINK_MISSION.activities.find(a=>a.id===id),label=({outdoor:'밖에서 일하거나\n운동하기',clothes:'날씨에 맞춰\n옷 입기','water-use':'씻거나 요리할\n물 쓰기',delivery:'사람과 물건\n나르기',greenhouse:'비닐하우스에서\n농사짓기',communication:'전화·인터넷으로\n연락하기'})[id]||a.text;return {...a,label};}
function chooseWeaveActivity(id){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.readOnly||m.phase!=='activities')return false;if(!model.toggleWeaveActivity(c.id,id))return false;m.feedback='';save();tone(540,.03);return true;}
function submitWeaveActivities(){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.readOnly||m.phase!=='activities')return false;const correct=model.checkWeaveActivities(c.id);m.feedback=correct?'방금 찾은 행동은 피해요. 이제 알맞은 행동을 골라요.':c.riskHint;if(correct){m.phase='responses';m.elapsed=0;tone(620,.06);}else tone(240,.06);save();return correct;}
function chooseWeaveResponse(id){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.readOnly||m.phase!=='responses')return false;if(!model.toggleWeaveResponse(c.id,id))return false;m.feedback='';save();tone(540,.03);return true;}
function submitWeaveResponses(){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.readOnly||m.phase!=='responses')return false;const correct=model.checkWeaveResponses(c.id);m.feedback=correct?'':c.responseHint;if(correct){m.phase='words';m.wordIndex=0;m.elapsed=0;m.wordAnswered=false;tone(790,.08);}else tone(240,.06);save();return correct;}
function chooseWeaveWord(word){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.readOnly||m.phase!=='words'||m.wordAnswered)return false;const correct=model.answerWeaveWord(c.id,m.wordIndex,word);m.wordChoice=word;m.feedback=correct?c.tasks[m.wordIndex].why:'이 활동 때문에 생활이 어떻게 달라질지 다시 생각해 보자.';m.wordAnswered=correct;m.feedbackElapsed=0;if(correct){tone(790,.08);m.spark=0;if(s.weaveSolved.includes(c.id))restorationChime();}else tone(240,.06);save();return correct;}
function nextWeaveWord(){const m=modal,c=weaveCase();if(m?.type!=='weave'||m.phase!=='words'||!m.wordAnswered)return false;m.wordIndex++;m.wordAnswered=false;m.wordChoice=null;m.feedback='';m.elapsed=0;if(m.wordIndex>=c.tasks.length)m.phase='summary';save();return true;}
function nextWeaveClimate(){const m=modal;if(m?.type!=='weave'||m.phase!=='summary')return false;if(m.readOnly){m.caseIndex=Math.min(4,m.caseIndex+1);m.elapsed=0;return true;}if(s.weaveCompleted){beginFinaleStory();return true;}if(!model.nextWeaveCase())return false;modal=weaveModal();save();return true;}
function wire(x1,y1,x2,y2,color,alpha=1){ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);const bend=Math.min(35,Math.abs(x2-x1)*.4);ctx.bezierCurveTo(x1+bend,y1,x2-bend,y2,x2,y2);ctx.stroke();ctx.restore();}
function drawWeaveIntro(){drawMap(.5,.5,1.02);veil(.23);const w=Math.min(900,W-50),x=(W-w)/2;panel(x,80,w,570);ribbon('수호석의 빛을 오래 잇는 법',W/2-245,50,490);for(let i=0;i<5;i++)sprite(STONE_KEYS[i],W/2+(i-2)*100,270+Math.sin(time*1.5+i)*3,80);typedParagraphs('마을마다 어떤 활동이 달라졌는지 떠올려 보렴.\n기억을 하나씩 이어 주면 수호석의 빛이 오래 이어질 거야.',modal.elapsed,W/2,335,w-80,26,38,'#49321e','center');heading('피할 행동 → 알맞은 행동 → 생활 변화',W/2,447,25,'#526d45','center');button('나중에 이어 하기',x+35,552,(w-90)/2,62,leaveWeave,{size:24});button('첫 번째 기억 살펴보기',W/2+10,552,(w-90)/2,62,startWeave,{size:25});}
function drawWeave(){
 const m=modal,c=weaveCase(),g=weaveGeometry();drawMap(.5,.5,1.02);veil(.38);panel(g.x,30,g.w,665);ribbon('다섯 수호석의 기억 잇기',W/2-225,5,450);
 text(`기억 ${m.caseIndex+1} / 5${m.readOnly?' · 다시 보기':''}`,g.left,85,21,'#526d45');button('관측 자료',g.x+g.w-232,62,124,42,()=>{modal={type:'weaveSource',index:m.caseIndex,returnTo:m,elapsed:0};clearInput();},{size:20});button('나가기',g.x+g.w-99,62,77,42,leaveWeave,{size:20});
 sprite(STONE_KEYS[c.stone],g.left+32,177,63);heading(c.climate,g.left+82,133,31,'#526d45');text(`${c.year} · ${c.record}`,g.left+82,173,24,'#6a5137');
 if(['activities','responses'].includes(m.phase))drawWeaveActivities(c,g);
 else if(m.phase==='words')drawWeaveWords(c,g);
 else drawWeaveSummary(c,g);
}
function drawWeaveActivities(c,g){
 const m=modal,avoid=m.phase==='activities',picks=(avoid?s.weavePicks:s.weaveResponses)[c.id]||[],gap=15,cw=(g.inner-gap*2)/3,color=avoid?'#9b543c':'#526d45',order=avoid?c.options:[c.options[3],c.options[0],c.options[4],c.options[1],c.options[5],c.options[2]];
 text('비슷한 상황을 가정한 마을 소식',W/2,194,17,'#786147','center');weaveCell(g.left,211,g.inner,102);paragraphs(c.scene,W/2,234,g.inner-44,22,30,'#49321e','center');heading(avoid?`1. ${c.climate} 때 피해야 할 행동을 모두 골라요.`:`2. ${c.climate}에 알맞은 행동을 모두 골라요.`,W/2,337,25,color,'center');
 for(const [i,id]of order.entries()){const a=c.actions.find(a=>a.id===id),x=g.left+i%3*(cw+gap),y=365+Math.floor(i/3)*97,chosen=picks.includes(id);weaveCell(x,y,cw,86);const lines=wrap(a.text,cw-38,23,700);paragraphs(a.text,x+cw/2,y+43-(lines.length-1)*14,cw-38,23,28,chosen?'#344e60':'#624a31','center',700);if(chosen){ctx.save();ctx.strokeStyle='#5c8492';ctx.lineWidth=3;ctx.strokeRect(x+7,y+7,cw-14,72);ctx.restore();}hits.push({x,y,w:cw,h:86,label:`${avoid?'피할 행동':'알맞은 행동'} 선택: ${id}`,fn:()=>avoid?chooseWeaveActivity(id):chooseWeaveResponse(id)});}
 if(m.feedback)paragraphs(m.feedback,W/2,579,g.inner-20,21,26,'#946144','center');else text(`${picks.length} / 3개 선택했어요.`,W/2,579,21,'#786147','center');
 button(avoid?'피해야 할 행동 확인':'알맞은 행동 확인',W/2-205,624,410,52,avoid?submitWeaveActivities:submitWeaveResponses,{size:25,disabled:!picks.length});
}
function drawWeaveWords(c,g){
 const m=modal,t=c.tasks[m.wordIndex],a=weaveActivity(t.activity),done=!!m.wordAnswered;
 heading(`3. 생활의 변화 ${m.wordIndex+1} / ${c.tasks.length}`,W/2,219,25,'#526d45','center');paragraphs('살펴볼 생활: '+a.text,W/2,285,g.inner-70,25,32,'#6a5137','center',700);
 weaveCell(g.left+22,351,g.inner-44,95);const sentence=t.before+(done?t.answer:'[          ]')+t.after;const lines=wrap(sentence,g.inner-88,28,700);paragraphs(sentence,W/2,398-(lines.length-1)*17,g.inner-88,28,34,'#49321e','center',700);
 const shift=(c.stone+m.wordIndex)%t.words.length,words=[...t.words.slice(shift),...t.words.slice(0,shift)],gap=16,bw=(g.inner-32)/3;
 for(const [i,word]of words.entries())button(word,g.left+i*(bw+gap),474,bw,64,()=>chooseWeaveWord(word),{size:24,disabled:done,color:m.wordChoice===word?(done?'#416d38':'#9a6045'):'#49321e'});
 if(m.feedback)paragraphs(m.feedback,W/2,573,g.inner-48,22,29,done?'#526d45':'#946144','center');else text('들어갈 낱말을 눌러 문장을 완성해요.',W/2,574,22,'#786147','center');
 if(done){drawGlints(W/2,394,(m.spark||0),.7);button(m.wordIndex===c.tasks.length-1?'이 기후의 연결 결과 보기':'다음 생활 변화 완성하기',W/2-220,624,440,52,nextWeaveWord,{size:25});}
}
function drawWeaveSummary(c,g){
 const m=modal,lw=g.inner*.29,rx=g.left+g.inner*.36,rw=g.inner*.64;
 heading(`${c.climate}의 기억이 이어졌어요.`,W/2,218,28,'#526d45','center');
 for(const [i,t]of c.tasks.entries()){const y=250+i*99,a=weaveActivity(t.activity);weaveCell(g.left,y,lw,88);paragraphs(a.label,g.left+lw/2,y+35,lw-28,22,26,'#49321e','center',700);wire(g.left+lw,y+44,rx,y+44,'#799550');weaveCell(rx,y,rw,88);const sentence=t.before+t.answer+t.after,lines=wrap(sentence,rw-42,23,700);paragraphs(sentence,rx+rw/2,y+44-(lines.length-1)*14,rw-42,23,28,'#4e703b','center',700);}
 paragraphs('기억할 실천 · '+c.safeSummary,W/2,574,g.inner-30,21,27,'#526d45','center');
 if(m.readOnly){button('앞 기후',g.left,624,160,52,()=>{m.caseIndex--;},{size:23,disabled:m.caseIndex===0});button(m.caseIndex===4?'마을로 돌아가기':'다음 기후',g.x+g.w-230,624,200,52,()=>m.caseIndex===4?leaveWeave():nextWeaveClimate(),{size:23});}
 else button(s.weaveCompleted?'다섯 수호석의 빛 잇기':`${LINK_MISSION.cases[m.caseIndex+1]?.climate}의 기억 살펴보기`,W/2-225,624,450,52,nextWeaveClimate,{size:25});
}
function drawWeaveSource(){
 const m=modal,c=LINK_MISSION.cases[m.index],chart=CHARTS_FOR_LINK(c),g=weaveGeometry(),cw=g.inner*.58,rx=g.left+g.inner*.63,rw=g.inner*.37;drawMap(.5,.5,1.02);veil(.38);panel(g.x,30,g.w,665);ribbon(`${c.climate} · 관측 기록`,W/2-220,5,440);heading(`${c.year} · ${c.record}`,W/2,111,26,'#49321e','center');drawDataDisplay(chart,g.left,144,cw,320);
 heading('기록을 읽을 때',rx,168,24,'#526d45');let top=211;for(const line of chart.baseline?normalGuideLines(chart):[c.period])top+=paragraphs(line.replace(' 30년 동안의','\n30년 동안의'),rx,top,rw,21,29,'#526d45')+9;paragraphs(c.limit,rx,top+5,rw,21,29,'#6a5137');paragraphs(LINK_MISSION.climateNote,g.left,516,g.inner,21,28,'#6a5137');text('생활 영향: 실험관찰 48쪽 · 교과서 90~91쪽 연계',g.left,593,18,'#786147');
 button('기억 잇기로 돌아가기',W/2-185,624,370,52,()=>{modal=m.returnTo;clearInput();},{size:24});if(chart.source.url)button('기상청 원문',g.x+g.w-180,576,150,36,()=>window.open?.(chart.source.url,'_blank','noopener,noreferrer'),{size:18});
}
function CHARTS_FOR_LINK(c){return content().charts[c.chart];}
function updateWeave(dt){if(modal?.type!=='weave')return;if(modal.spark!==undefined)modal.spark+=dt;}
function weavePointerDown(e,p){const h=[...hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);h?.fn();}
function weavePointerMove(){}
function weavePointerEnd(){}

// The warp is an optional destination menu. No postgame activity unlocks another one.
function postChiefX(){return viewChapter()===4?4270:320;}
function openPostHub(){if(!postgame())return false;modal={type:'postHub',elapsed:0};clearInput();save();return true;}
function openPostTravel(){if(!postgame())return;modal={type:'postTravel',elapsed:0};clearInput();}
function openPostChallenges(){if(!postgame())return;modal={type:'postChallenges',elapsed:0};clearInput();}
function visitPostVillage(chapter){if(!postgame()||!Number.isInteger(chapter)||chapter<0||chapter>4)return false;save();const arrive=()=>{if(!model.visitVillage(chapter))return;encounter=null;modal=null;bossMagic=[];pickups=[];floaters=[];effects=[];player={x:chapter===4?4350:400,y:ground,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:0};s.visitX=player.x;clearInput();syncCamera();releaseOtherVillages();save();talkPostgame(npcs().find(n=>n.id==='chief'));};if(!villageReady.has(chapter)){requestAssets(()=>ensureVillageAssets(chapter),arrive,`${model.content(chapter).name}로 가는 중`);return true;}arrive();return true;}
const POST_TALK=[
 {chief:['허허, 돌아왔구나! 광장에 다시 웃음이 가득하단다.','오늘은 서두르지 말고 마을 구경도 하고 가렴.'],courier:['으쌰! 한낮엔 쉬어 가며 배달해. 너도 물 한 모금!'],caretaker:['어머, 반가워! 그늘 자리는 늘 비워 뒀지.','모험 이야기도 좋지만 물 한 모금부터 하렴.'],observer:['수호대원 재방문! 오늘 기록에 별표 하나!','기록은 쌓일수록 이야기가 또렷해진단다.']},
 {chief:['장터의 얼음이 녹고, 웃음소리까지 돌아왔구나!','추운 날에는 따뜻하게 준비하는 약속도 잊지 말거라.'],courier:['손끝이 꽁꽁 얼던 때가 생각나네.','이제 장갑부터 챙기고 배달을 나가지!'],caretaker:['수도관도 따뜻하게 감쌌지. 이제 안심하고 물을 쓸 수 있겠네.'],observer:['한파가 적었던 해에도 대비는 필요하지.','네가 그걸 기억해 주니 든든해!']},
 {chief:['허허, 버드나무 잎이 얼마나 푸른지 보렴.','밭에도 집에도 필요한 물을 나누며 지내고 있단다.'],courier:['밭에도 집에도 물 도착! 필요한 만큼 나눠 쓸게.'],caretaker:['어서 와! 깨끗한 마실 물부터 한 잔 하렴.','아껴 쓰는 것과 목마름을 참는 건 다른 일이니까.'],observer:['이번 달 비 기록도 꼼꼼히 모았어.','하루가 아니라 여러 날을 함께 보려는 거지!']},
 {chief:['강물이 제자리로 돌아오고 나루터도 활기를 찾았구나.','물이 불어나면 안내를 먼저 살피기로 모두 약속했단다.'],courier:['빙 돌아와도 괜찮아. 오늘 배달도 무사히 도착!'],caretaker:['비상 가방은 바로 꺼낼 수 있게 뒀단다.','준비해 두니 마음도 한결 편하구나.'],observer:['비가 내린 날과 비의 양은 다르지!','네가 읽어 준 기록 덕분에 주민들도 관심이 많아졌어.']},
 {chief:['발자국이 다시 이어지는구나. 눈길은 앞으로도 조심하렴.','옆의 워프로 어느 마을이든 다녀오거라. 도전 광장도 열어 뒀단다!'],courier:['산길 배달 재개! 그래도 미끄러운 길은 천천히야.','안전하게 도착하는 게 제일 빠른 배달이지!'],caretaker:['돌아올 줄 알고 따뜻한 자리 하나 남겨 뒀단다.','젖은 장갑은 말리고, 몸도 녹이고 가렴.'],observer:['눈이 온 날 수와 눈 높이를 나눠 기록하고 있어.','관측 수첩이 제법 두꺼워졌지? 네 덕분이야!']}
];
function talkPostgame(n){if(!postgame()||!n)return;const lines=POST_TALK[viewChapter()][n.id];say(n.role,n.art,lines,null,'마을 둘러보기');modal.cheerful=true;}
function postPanel(title){const w=Math.min(1000,W-50),x=(W-w)/2;panel(x,60,w,600);ribbon(title,W/2-230,28,460);button('×',x+w-71,78,45,43,()=>{modal=null;clearInput();},{size:31});return{x,w};}
function drawPostJournal(){const {x,w}=postPanel('모험과 나들이 수첩');heading('다섯 마을을 지킨 수호대원!',W/2,172,30,'#526d45','center');text('여행 가호 · 마을 이동 속도 1.3배',W/2,218,24,'#786147','center');button('마을·도전 워프',x+45,266,w-90,74,openPostHub,{size:29});button('수호석 가방',x+45,366,w-90,74,()=>modal={type:'collection',elapsed:0},{size:29});button('수료증 다시 보기',x+45,466,w-90,74,openCertificate,{size:29});button('마을로 돌아가기',W/2-180,586,360,49,()=>{modal=null;clearInput();},{size:24});}
function drawPostHub(){const {x,w}=postPanel('수호대 워프');heading('오늘은 어디로 갈까?',W/2,169,31,'#526d45','center');text('순서 없이 원하는 곳을 골라요.',W/2,215,24,'#786147','center');button('다섯 마을 여행',x+45,273,w-90,97,openPostTravel,{size:33});button('도전 광장',x+45,398,w-90,97,openPostChallenges,{size:33});text('여행 가호 · 마을에서 이동 속도 1.3배',W/2,548,24,'#526d45','center');button('촌장님 곁으로',W/2-180,585,360,49,()=>{modal=null;clearInput();},{size:24});}
function drawPostMenu(){const m=modal;if(m.type==='postHub'){drawPostHub();return;}if(m.type==='postTravel'){const {x,w}=postPanel('다섯 마을 여행'),bw=(w-110)/2;for(let i=0;i<5;i++){const bx=x+40+i%2*(bw+30),y=172+Math.floor(i/2)*115;button('',bx,y,bw,90,()=>visitPostVillage(i));hits[hits.length-1].label=model.content(i).name;heading(model.content(i).name,bx+bw/2,y+30,27,'#49321e','center');text(['폭염을','한파를','가뭄을','홍수를','폭설을'][i]+' 극복한 마을',bx+bw/2,y+62,18,'#786147','center');if(i===viewChapter())text('지금 있는 마을',bx+bw/2,y+104,18,'#526d45','center');}button('워프로 돌아가기',W/2-180,586,360,49,openPostHub,{size:24});return;}
 if(m.type==='postChallenges'){const {x,w}=postPanel('도전 광장'),rows=[['강화 보스 토벌','체력 3배 · 보스 다섯 중 선택','boss'],['끝없는 우회길','열린 길로 달리며 최고 거리 도전','road'],['하늘 발판 오르기','120개 발판 · 5구간 정상 도전','climb']];for(const [i,[label,info,kind]]of rows.entries()){const y=157+i*130;button(label,x+40,y,w-80,72,()=>preparePostTrial(kind),{size:30});text(info,W/2,y+94,22,'#786147','center');}button('워프로 돌아가기',W/2-180,586,360,49,openPostHub,{size:24});return;}
 if(m.type==='postBossSelect'){const {x,w}=postPanel('강화 보스 선택'),bw=(w-110)/2;for(let i=0;i<5;i++){const bx=x+40+i%2*(bw+30),y=166+Math.floor(i/2)*123,best=s.postRecords.boss[i];button(model.content(i).name+' 보스',bx,y,bw,77,()=>preparePostTrial('boss',i),{size:26});text(best?`최고 ${best.time.toFixed(1)}초 · 하트 ${best.hearts}`:'첫 기록에 도전해 보자!',bx+bw/2,y+97,20,'#786147','center');}button('광장으로 돌아가기',W/2-180,596,360,47,openPostChallenges,{size:23});return;}
 if(m.type==='postPrepare'){const {x,w}=postPanel(m.kind==='boss'?'강화 보스 토벌':m.kind==='road'?'끝없는 우회길':'하늘 발판 오르기');const lines=m.kind==='boss'?[model.content(m.chapter).bossName,'보스 체력 720 · 공격력은 이전과 같아요.','← → 이동 · Space 점프 · Z 공격 · X 스킬','기력은 조금씩 자동으로 차올라요.']:m.kind==='road'?['막힌 두 길을 피하고 열린 길로!','← → · 화면 버튼 · 좌우 스와이프','달릴수록 조금씩 빨라져요.',`최고 거리 ${s.postRecords.road.distance}m`]:['120개 발판, 다섯 구간을 넘어 정상으로!','높아질수록 발판이 좁아지고 간격도 달라져요.','12개 발판마다 쉼터 · ← → 이동 · Space 점프',`최고 높이 ${s.postRecords.climb.height}m · 빛 조각 ${s.postRecords.climb.gems}/120`];for(let i=0;i<lines.length;i++)paragraphs(lines[i],W/2,189+i*80,w-75,i===0?29:24,32,i===0?'#526d45':'#6a5137','center');text('미니게임은 기본 이동 속도로 진행해요.',W/2,527,22,'#786147','center');button('다른 도전 고르기',x+30,582,(w-80)/2,52,openPostChallenges,{size:24});button('도전 시작',W/2+10,582,(w-80)/2,52,()=>startPostTrial(m.kind,m.chapter),{size:27});}}
function preparePostTrial(kind,chapter=null){if(!postgame())return;if(kind==='boss'&&chapter===null){modal={type:'postBossSelect'};clearInput();return;}modal={type:'postPrepare',kind,chapter};clearInput();}
function startPostTrial(kind,chapter){if(!postgame())return false;const begin=()=>{clearInput();const run=kind==='boss'?new BossTrial(chapter):kind==='road'?new EndlessRoad():new SkyClimb();modal={type:kind==='boss'?'bossTrial':kind==='road'?'endlessRoad':'climbTrial',kind,chapter,run,paused:false,recorded:false,elapsed:0};};const assetChapter=kind==='boss'?chapter:kind==='climb'?0:null;if(assetChapter!==null&&!villageReady.has(assetChapter)){requestAssets(()=>ensureVillageAssets(assetChapter),begin,kind==='boss'?'보스 도전장을 준비하는 중':'숲 발판을 준비하는 중');return true;}begin();return true;}
function recordPostTrial(){const m=modal;if(!trialActive()||m.recorded)return;m.recorded=true;model.recordChallenge(m.run.result());save();}
function leavePostTrial(){if(!trialActive())return;recordPostTrial();modal=null;clearInput();releaseOtherVillages();openPostChallenges();}
function trialAxis(){return clamp((keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0)+stick.x,-1,1);}
function updatePostTrial(dt){const m=modal;if(!trialActive())return;if(document.hidden||innerHeight>innerWidth){m.paused=true;clearInput();}if(m.run.status!=='running'){if(!m.recorded){recordPostTrial();clearInput();if(m.run.status==='cleared')restorationChime();}return;}if(m.paused)return;m.elapsed+=dt;m.run.update(dt,trialAxis());if(m.type==='bossTrial'){if(held.has('attack')||keys.has('KeyZ'))m.run.attack(false);}if(m.run.status!=='running'){recordPostTrial();clearInput();if(m.run.status==='cleared')restorationChime();}}
function handlePostKey(e){if(['postHub','postTravel','postChallenges','postBossSelect','postPrepare'].includes(modal?.type)){if(e.code==='Escape'){if(modal.type==='postHub')modal=null;else openPostHub();clearInput();}if(e.code==='Enter'&&modal?.type==='postPrepare')startPostTrial(modal.kind,modal.chapter);return true;}if(!trialActive())return false;const m=modal;if(e.code==='Escape'){m.paused=!m.paused;clearInput();return true;}if(e.code==='Enter'&&m.paused){m.paused=false;return true;}if(m.paused||m.run.status!=='running')return true;if(m.type==='endlessRoad'){if(e.code==='ArrowLeft'||e.code==='KeyA')m.run.step(-1);if(e.code==='ArrowRight'||e.code==='KeyD')m.run.step(1);return true;}if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))keys.add(e.code);if(['Space','ArrowUp','KeyW'].includes(e.code))m.run.jump();if(m.type==='bossTrial'&&e.code==='KeyZ'){keys.add(e.code);m.run.attack(false);}if(m.type==='bossTrial'&&e.code==='KeyX')m.run.attack(true);return true;}
function trialHero(run,x,y){const p=run.player,pose=p.attack>0?'attack':!p.onGround?(p.vy<0?'walk2':'walk5'):Math.abs(p.vx)>.1?`walk${Math.floor(p.distance/(128/6))%6}`:'hero';sprite(pose,x,y,110,p.dir<0,p.invincible>0&&Math.floor(time*9)%2?.45:1);}
function drawTrialControls(boss=false){const by=H-104;spriteRect('joyBase',30,by-78,156,156);spriteRect('joyKnob',70+stick.x*40,by-38+stick.y*40,76,76);outlined('이동',108,H-19,20);control('jumpButton',W-(boss?235:112),H-92,104,()=>modal.run.jump(),'점프');if(boss){control('attackButton',W-100,H-104,112,()=>{},'공격');hits[hits.length-1].hold='attack';spriteRect('skillButton',W-277,H-260,90,90);outlined('스킬',W-232,H-168,19);hits.push({x:W-285,y:H-265,w:104,h:110,fn:()=>modal.run.attack(true),label:'스킬'});}}
function drawPostTrial(){const m=modal,r=m.run;if(m.type==='bossTrial')drawBossTrial(r);else if(m.type==='endlessRoad')drawEndlessRoad(r);else drawClimbTrial(r);button('일시정지',W-185,20,160,48,()=>{m.paused=true;clearInput();},{size:22,disabled:r.status!=='running'});if(m.paused||r.status!=='running')drawTrialOverlay();}
function drawBossTrial(r){const p=r.player,b=r.boss,bg=[images.arena,images.winterArena,images.droughtArena,images.floodArena,images.snowArena][r.chapter],cx=clamp(p.x-W*.42,0,Math.max(0,2200-W));ctx.drawImage(bg,cx,0,W,H,0,0,W,H);
 for(const spell of r.magic){const x=spell.x-cx;if(spell.phase!=='impact')spriteRect('magicWarning',x-78,551,156,49);if(spell.phase==='fall')sprite('magicSeed',x,spell.y,126);if(spell.phase==='impact')sprite('magicImpact',x,580,100,false,1-spell.t/.4);}
 if(b.phase==='warn')spriteRect('magicWarning',b.x-cx-POSTGAME_RULES.bossSlamRadius,551,POSTGAME_RULES.bossSlamRadius*2,49);if(b.phase==='strike')spriteRect('magicImpact',b.x-cx-POSTGAME_RULES.bossSlamRadius,473,POSTGAME_RULES.bossSlamRadius*2,105);drawBossActor(b,b.x-cx,false,b.hit>0?.6:1,r.magic[0]?.x??p.x);drawBossCasting(b,r.magic,cx,1.6,false);trialHero(r,p.x-cx,p.y);for(const f of r.floaters)outlined(f.text,f.x-cx,f.y,26,'#fff2bc');
 panel(15,12,264,140);for(let i=0;i<8;i++){ctx.globalAlpha=i<r.hp?1:.25;ui(305,59,65,60,27+i*29,24,28,26);}ctx.globalAlpha=1;drawResourceMeter(25,65,243,35,r.energy/160,`기력 ${Math.floor(r.energy)} / 160`,'energy');text('도전 전용 · 기력 자동 회복',147,118,17,'#526d45','center');heading(model.content(r.chapter).bossName,W/2,32,25,'#fff2ce','center');drawResourceMeter(W/2-190,58,380,36,b.hp/b.max,`보스 체력 ${b.hp} / ${b.max}`,'boss');outlined(`${r.runTime.toFixed(1)}초`,W-105,111,23);outlined(b.phase==='warn'?'충격파는 점프!':b.phase==='cast'?'낙하 표시를 피해요!':'공격 기회!',W/2,142,24,'#ffe1a0');drawTrialControls(true);}
function drawEndlessRoad(r){ctx.drawImage(images.routeBg,0,0,W,H);for(const e of r.events.map(e=>({...e,p:(r.runTime-e.start)/e.travel})).filter(e=>e.p>=0&&e.p<1.1).sort((a,b)=>a.p-b.p))for(let lane=0;lane<3;lane++){if(lane===e.safe)continue;const at=routePoint(lane,e.p),h=20+(e.art==='routeBarrier'?130:85)*clamp(routeDepth(e.p),0,1.25);sprite(e.art,at.x,at.y,h,false,clamp((1.1-e.p)/.1,0,1));}const pos=routePoint(r.visualLane,1);drawRunnerHero(r,pos.x,620+Math.sin(r.runTime*18)*1.2);panel(W/2-230,15,460,111);heading('끝없는 우회길',W/2,48,29,'#49321e','center');text(`${r.distance}m · 안전 통과 ${r.passed}곳`,W/2,91,25,'#526d45','center');for(const [dir,key,x]of [[-1,'routeLeft',95],[1,'routeRight',W-95]]){spriteRect(key,x-51,H-112,102,102);hits.push({x:x-61,y:H-123,w:122,h:123,label:dir<0?'왼쪽 길':'오른쪽 길',fn:()=>r.step(dir)});}}
function drawClimbTrial(r){const bg=images.arena;ctx.drawImage(bg,(bg.width-W)/2,0,W,H,0,0,W,H);veil(.14);const ox=(W-920)/2,cy=r.cameraY;for(const p of r.platforms){const y=p.y-cy;if(y<-60||y>800)continue;spriteRect('platform',ox+p.x,y-14,p.w,48);if(p.checkpoint&&p.index){sprite(p.index===r.total?'guardianMedal':'returnPortal',ox+p.x+(p.index===r.total?p.w/2:p.w-30),y,57);outlined(p.index===r.total?'정상':'쉼터',ox+p.x+p.w/2,y+26,20,'#fff5d2');}}
 for(const item of r.items){const y=item.y-cy;if(!item.collected&&y>-40&&y<780)sprite('restoreStar',ox+item.x,y+Math.sin(time*2+item.index)*3,31);}
 for(const pick of r.pickups)sprite('restoreStar',ox+pick.x,pick.y-cy,35,false,Math.max(0,pick.t/.8));trialHero(r,ox+r.player.x,r.player.y-cy);panel(W/2-258,15,516,143);heading('하늘 발판 오르기',W/2,48,28,'#49321e','center');text(`구간 ${r.stage+1}/5 · 발판 ${r.highestPlatform}/${r.total} · ${r.runTime.toFixed(1)}초`,W/2,88,21,'#526d45','center');text(`높이 ${r.maxHeight}m · 빛 조각 ${r.gems}/${r.total}`,W/2,123,21,'#6a5137','center');text(`쉼터 ${Math.floor(r.checkpoint.index/r.checkpointEvery)} / ${r.total/r.checkpointEvery}`,25,184,22,'#fff2ce');drawTrialControls(false);}
function drawTrialOverlay(){const m=modal,r=m.run;veil(.48);hits=[];const w=Math.min(760,W-60),x=(W-w)/2;panel(x,185,w,345);const finished=r.status!=='running',clear=r.status==='cleared';heading(m.paused&&!finished?'잠깐 쉬어가기':clear?'도전 성공!':m.type==='endlessRoad'?'여기까지 달렸어요!':'다시 준비해 볼까?',W/2,247,32,'#526d45','center');const score=m.type==='bossTrial'?`${r.runTime.toFixed(1)}초 · 남은 하트 ${r.hp}`:m.type==='endlessRoad'?`${r.distance}m · 안전 통과 ${r.passed}곳`:`높이 ${r.maxHeight}m · 빛 조각 ${r.gems}/${r.total}\n${r.falls?'쉼터에서 '+r.falls+'번 다시 출발했어요.':clear?'떨어지지 않고 정상 도착!':'차근차근 올라가요.'}`;paragraphs(score,W/2,309,w-60,26,33,'#49321e','center');text(finished?'최고 기록은 이 기기에 저장해요.':'준비되면 이어서 도전해요.',W/2,368,22,'#786147','center');button('도전 광장으로',x+28,437,(w-76)/2,61,leavePostTrial,{size:24});button(finished?'다시 도전':'이어서 하기',W/2+10,437,(w-76)/2,61,()=>{if(finished)startPostTrial(m.kind,m.chapter);else{m.paused=false;clearInput();}},{size:25});}

const EPILOGUES=[
 {chapter:0,npc:'courier',role:'햇살마을 · 배달원',line:'으쌰! 한낮엔 쉬어 가며 배달해. 너도 물 한 모금!'},
 {chapter:1,npc:'caretaker',role:'온샘마을 · 쉼터 선생님',line:'수도관도 따뜻하게 감쌌지. 이제 안심하고 물을 쓸 수 있겠네.'},
 {chapter:2,npc:'courier',role:'푸른들마을 · 배달원',line:'밭에도 집에도 물 도착! 필요한 만큼 나눠 쓸게.'},
 {chapter:3,npc:'courier',role:'물빛마을 · 배달원',line:'빙 돌아와도 괜찮아. 오늘 배달도 무사히 도착!'},
 {chapter:4,npc:'chief',role:'별고개마을 · 촌장님',line:'발자국이 다시 이어지는구나. 눈길은 앞으로도 조심하렴.'}
];
function finaleCaption(step){return step===0?'기억이 이어지자, 다섯 수호석의 빛이 마을 곳곳에 닿았어요.':step<=5?EPILOGUES[step-1].line:step===6?`${s.playerName}, 고맙구나! 끝까지 마을을 도와주었어.\n우리의 마음을 담은 훈장을 받아 주렴.`:`나는 ${s.playerName}, 다섯 마을의 수호대원!\n앞으로도 날씨를 살피고, 서로 도우며 지킬 거야.`;}
function openFinale(){if(!model.weaveReady())return;if(!s.weaveCompleted){openWeave();return;}beginFinaleStory();}
function beginFinaleStory(){if(!model.finaleReady())return;if(chapterKeys.some(name=>!images[`restored${name}Bg`])){requestAssets(()=>Promise.all(chapterKeys.map((_,i)=>ensureRestoredAssets(i))),beginFinaleStory,'다섯 마을의 소식 모으는 중');return;}clearInput();modal={type:'finale',step:s.graduationSeen?0:s.finaleScene,elapsed:0,cheerful:true,paused:false};save();restorationChime();}
function setFinaleScene(step){if(modal?.type!=='finale'||!model.finaleReady())return;modal.step=step;modal.elapsed=0;if(!s.graduationSeen)s.finaleScene=step;if(step===8){model.finishAdventure();restorationChime();}save();}
function openCertificate(){if(!model.finaleReady()||!s.graduationSeen)return;clearInput();modal={type:'finale',step:8,elapsed:0,cheerful:true,paused:false};}
function finishFinale(){if(modal?.type!=='finale')return;releaseOtherVillages();if(modal.step===8){model.finishAdventure();if(s.visitChapter<0)player.x=4350;}modal=null;clearInput();save();}
function nextFinale(){if(modal?.type!=='finale')return;if(modal.paused){modal.paused=false;return;}if(modal.step===8)return;const line=finaleCaption(modal.step);if(!typingDone(line,modal.elapsed)){modal.elapsed=(Array.from(line).length+1)/TYPE_SPEED;return;}setFinaleScene(modal.step+1);}
function updateFinale(dt){const m=modal;if(m?.type!=='finale'||m.paused||document.hidden||innerHeight>innerWidth||m.step===8)return;m.elapsed+=dt;const delay=m.step===0?6:m.step<=5?8.5:10;if(m.elapsed>=Math.max(delay,Array.from(finaleCaption(m.step)).length/TYPE_SPEED+3.5))setFinaleScene(m.step+1);}
function drawFinaleVillage(chapter){const bg=images[`restored${chapterKeys[chapter]}Bg`],sx=clamp(2050-W/2,0,bg.width-W);ctx.drawImage(bg,sx,68,W,515,0,0,W,515);}
function drawCeremony(){const img=images.graduationBg,scale=Math.max(W/img.width,515/img.height),sw=W/scale,sh=515/scale,sy=clamp(img.height*.82-500/scale,0,img.height-sh);ctx.drawImage(img,(img.width-sw)/2,sy,sw,sh,0,0,W,515);for(const [i,f]of [[0,.12],[1,.26],[2,.77],[3,.90]])sprite(`restored-${chapterKeys[i]}-chief`,W*f,480,135);sprite('hero',W*.44,500,200);sprite('restored-snow-chief',W*.62,500,160);sprite('guardianMedal',W*.535,419+Math.sin(time*1.5)*2,80);drawGlints(W*.535,380,(modal.elapsed||0)%1.2,.7);}
function certificateGeometry(){const w=Math.min(1000,W-60);return {x:(W-w)/2,w,y:55,h:485};}
function drawCertificate(){drawMap(.5,.5,1.02,images.graduationBg);veil(.24);const g=certificateGeometry(),{x,w,y,h}=g;panel(x,y,w,h);ribbon('다섯 마을 수호대 수료증',W/2-260,24,520);heading(`${s.playerName} 수호대원`,W/2,166,35,'#4f6f41','center');text('마을의 어려움을 살피고, 서로를 지키는 지혜를 모았어요.',W/2,217,23,'#6a5137','center');sprite('hero',x+155,418,185);sprite('guardianMedal',x+w-155,414,151);for(let i=0;i<5;i++)sprite(STONE_KEYS[i],W/2+(i-2)*61,383,64);text('다섯 마을 모험 완료 · 수호석 연결 5 / 5',W/2,461,24,'#526d45','center');text('우리의 작은 실천으로, 내일의 마을도 함께 지켜요.',W/2,503,22,'#786147','center');const bw=(w-40)/3;button('수료 카드 저장',x,569,bw,61,downloadCertificate,{size:24});button('모험 기록 보기',x+bw+20,569,bw,61,()=>{modal={type:'collection',elapsed:0};clearInput();},{size:24});button('마을로 돌아가기',x+2*(bw+20),569,bw,61,finishFinale,{size:24});button('촌장님 옆 워프로 가기',W/2-190,643,380,48,()=>{finishFinale();openPostHub();},{size:23});}
function downloadCertificate(){if(!s.graduationSeen||modal?.type!=='finale'||modal.step!==8)return;const oldWidth=canvas.width,oldHeight=canvas.height,g=certificateGeometry();canvas.width=Math.round(W*2);canvas.height=1440;render();const out=document.createElement('canvas');out.width=Math.round(g.w*2);out.height=1040;out.getContext('2d').drawImage(canvas,g.x*2,40,g.w*2,1040,0,0,out.width,out.height);canvas.width=oldWidth;canvas.height=oldHeight;render();out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`다섯마을_수호대_${s.playerName.replace(/[^가-힣a-zA-Z0-9_-]/g,'')||'수호대원'}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');}
function drawFinale(){const m=modal;if(m.step===8){drawCertificate();return;}if(m.step===0){drawMap(.5,.5,1.02);veil(.16);const span=Math.min(750,W-130);for(let i=0;i<5;i++){const x=W/2+(i-2)*span/5,y=330+Math.sin(time*1.4+i)*5;wire(x,y-40,W/2,230,'#c6ad66',clamp(m.elapsed/2,0,1));sprite(STONE_KEYS[i],x,y,96);drawGlints(x,y-55,(m.elapsed+i*.18)%1.2,.7);}ribbon('다섯 수호석의 빛',W/2-220,30,440);}else if(m.step<=5){const e=EPILOGUES[m.step-1];drawFinaleVillage(e.chapter);sprite(`restored-${chapterKeys[e.chapter]}-${e.npc}`,W*.26,500,180);sprite('hero',W*.53,500,190);ribbon(e.role.split(' · ')[0],W/2-190,25,380);}else{drawCeremony();ribbon('다섯 마을의 약속',W/2-215,25,430);}
 const w=Math.min(1100,W-50),x=(W-w)/2;artFrame([47,148,791,585],x,523,w,125,65,12);heading(m.step===0?'이어지는 빛':m.step<=5?EPILOGUES[m.step-1].role:m.step===6?'촌장님':s.playerName,W/2,552,23,'#526d45','center');typedParagraphs(finaleCaption(m.step),m.elapsed,W/2,589,w-72,27,32,'#49321e','center');button(m.step===7?'수료 카드 받기':m.step===6?'수호대 훈장 받기':m.step===5?'수료식에 가기':m.step===0?'마을 소식 만나기':'다음 마을 소식',W/2-170,654,340,50,nextFinale,{size:24});button('잠깐 멈추기',W-187,23,166,43,()=>{m.paused=true;clearInput();},{size:21});
 if(m.elapsed<.5){ctx.fillStyle=`rgba(27,24,20,${1-m.elapsed/.5})`;ctx.fillRect(0,0,W,H);}
 if(m.paused){veil(.48);hits=[];const pw=Math.min(660,W-60),px=(W-pw)/2;panel(px,210,pw,286);heading('잠깐 쉬어가기',W/2,271,31,'#49321e','center');text('이야기는 여기서 기다릴게.',W/2,326,25,'#786147','center');button('마을로 돌아가기',px+25,398,(pw-70)/2,60,finishFinale,{size:24});button('이어서 보기',W/2+10,398,(pw-70)/2,60,()=>{m.paused=false;clearInput();},{size:25});}}

function drawEnding(){mode='play';drawWorld();drawHUD();drawControls();}

function render(){syncNameInput();ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);hits=[];if(mode==='loading')return;if(accountOpen){drawAccountBackground();return;}if(assetBusy){drawAssetLoad();return;}if(modal?.type==='accountImport'){drawMap();veil(.4);drawAccountImport();return;}if(modal?.type==='accountLeaving'){drawMap();veil(.4);panel(W/2-270,245,540,170);text('내 기록을 정리하고 있어요…',W/2,330,28,'#49321e','center');return;}if(trialActive()){drawPostTrial();return;}if(modal?.type==='weaveIntro'){drawWeaveIntro();return;}if(modal?.type==='weave'){drawWeave();return;}if(modal?.type==='weaveSource'){drawMap();veil(.4);drawWeaveSource();return;}if(modal?.type==='finale'){drawFinale();return;}if(modal?.type==='routeRun'){drawRouteRun();return;}if(modal?.type==='routePrepare'){drawRoutePrepare();return;}if(mode==='title')drawTitle();else if(mode==='create')drawCreate();else if(mode==='intro')drawIntro();else if(mode==='ending')drawEnding();else{drawWorld();if(modal?.type!=='restoration'){drawHUD();if(!modal)drawControls();drawToast();}}if(modal){hits=[];if(!['dialog','restoration'].includes(modal.type))veil(.55);if(['postHub','postTravel','postChallenges','postBossSelect','postPrepare'].includes(modal.type))drawPostMenu();if(modal.type==='portal')drawPortal(modal);if(modal.type==='dialog')drawDialog(modal);if(modal.type==='quiz')drawQuiz(modal);if(modal.type==='lesson')drawLesson(modal);if(['practice','test','review','research'].includes(modal.type))drawLearning(modal);if(modal.type==='reports')drawReports(modal);if(modal.type==='source')drawChartSource(modal);if(modal.type==='testReport')drawTestReport(modal);if(modal.type==='plans')drawPlans(modal);if(modal.type==='reward')drawReward(modal);if(modal.type==='journal')drawJournal();if(modal.type==='menu')drawMenu();if(modal.type==='restart')drawRestart();if(modal.type==='blessing')drawBlessing();if(modal.type==='travel')drawTravel();if(modal.type==='restoration')drawRestoration();if(modal.type==='collection')drawCollection();}}
function frame(now){const dt=Math.min((now-lastTime)/1000||0,.04);lastTime=now;update(dt);render();requestAnimationFrame(frame);}

function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
canvas.addEventListener('pointerdown',e=>{if(accountOpen||modal?.type==='accountLeaving')return;soundtrack.unlock();e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);const p=point(e);if(modal?.type==='weave'){weavePointerDown(e,p);return;}if(modal?.type==='routeRun'||modal?.type==='endlessRoad'){const h=[...hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);if(h)h.fn();else if((modal.run?.status||modal.status)==='running'&&!modal.paused)routeSwipe={id:e.pointerId,x:p.x,y:p.y};return;}if(mode==='play'&&(!modal||['bossTrial','climbTrial'].includes(modal.type)&&!modal.paused&&modal.run.status==='running')&&Math.hypot(p.x-108,p.y-(H-104))<90&&stick.id===null){stick.id=e.pointerId;stick.x=clamp((p.x-108)/55,-1,1);stick.y=clamp((p.y-(H-104))/55,-1,1);return;}const h=[...hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);if(h){if(h.fn===openAccount&&mode==='title'&&cloudEnabled()&&!cloud.profile){pendingAccountPointer=e.pointerId;return;}if(h.hold){held.add(h.hold);pointerActions.set(e.pointerId,h.hold);attack();}else h.fn();}});
canvas.addEventListener('pointermove',e=>{if(modal?.type==='weave'){weavePointerMove(e,point(e));return;}if(e.pointerId===stick.id){const p=point(e);stick.x=clamp((p.x-108)/55,-1,1);if(Math.abs(stick.x)<.15)stick.x=0;stick.y=clamp((p.y-(H-104))/55,-1,1);}});
function pointerEnd(e){if(e.pointerId===pendingAccountPointer){pendingAccountPointer=null;if(e.type==='pointerup'||!e.type)setTimeout(openAccount,0);}weavePointerEnd(e);if(routeSwipe?.id===e.pointerId){const start=routeSwipe;routeSwipe=null;if(!e.type||e.type==='pointerup'){const p=point(e),dx=p.x-start.x,dy=p.y-start.y;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))(modal?.type==='endlessRoad'?modal.run.step(dx>0?1:-1):stepRoute(dx>0?1:-1));}}if(e.pointerId===stick.id)stick={id:null,x:0,y:0};const a=pointerActions.get(e.pointerId);if(a)held.delete(a);pointerActions.delete(e.pointerId);}
canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);canvas.addEventListener('lostpointercapture',pointerEnd);canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(accountOpen||modal?.type==='accountLeaving')return;soundtrack.unlock();if(assetBusy){e.preventDefault();if(e.code==='Escape')cancelAssetLoad();return;}if(e.target===nameInput){if(e.code==='Enter'){e.preventDefault();confirmCharacter();}return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyZ','KeyX','KeyE','KeyQ','Escape','Enter'].includes(e.code))e.preventDefault();if(e.repeat){if(mode==='play'&&(!modal||trialActive()&&!modal.paused))keys.add(e.code);return;}if(modal){if(handlePostKey(e))return;if(['weaveIntro','weave','weaveSource'].includes(modal.type)){if(e.code==='Escape'){if(modal.type==='weaveSource')modal=modal.returnTo;else leaveWeave();}else if(e.code==='Enter'){if(modal.type==='weaveIntro')startWeave();else if(modal.type==='weave'){if(modal.phase==='activities')submitWeaveActivities();else if(modal.phase==='responses')submitWeaveResponses();else if(modal.phase==='words')nextWeaveWord();else nextWeaveClimate();}}return;}if(modal.type==='finale'){if(['Enter','Space','KeyE'].includes(e.code))nextFinale();else if(e.code==='Escape'){if(modal.step===8)finishFinale();else modal.paused=!modal.paused;clearInput();}return;}if(modal.type==='routeRun'){if(e.code==='ArrowLeft'||e.code==='KeyA')stepRoute(-1);else if(e.code==='ArrowRight'||e.code==='KeyD')stepRoute(1);else if(e.code==='Escape'){if(modal.status==='running')modal.paused=!modal.paused;else leaveRoute();}return;}if(modal.type==='routePrepare'){if(e.code==='Enter')startRoute();else if(e.code==='Escape')leaveRoute();return;}if(modal.type==='restoration'){if(['Enter','Space','KeyE'].includes(e.code))finishRestoration();return;}if(modal.type==='lesson'&&['Enter','Space'].includes(e.code)){continueLesson();return;}if(['practice','test','review','research'].includes(modal.type)){if(/^Digit[123]$/.test(e.code))answerLearning(Number(e.code.slice(-1))-1);else if(e.code==='Enter'&&modal.answered)nextLearning();else if(e.code==='Escape')pauseLearning();return;}if(modal.type==='dialog'&&['Space','Enter','KeyE'].includes(e.code))nextDialog();else if(modal.type==='quiz'&&/^Digit[123]$/.test(e.code))answerQuiz(Number(e.code.slice(-1))-1);else if(modal.type==='quiz'&&modal.answered&&e.code==='Enter')nextQuiz();else if(modal.type==='reward'&&['Space','Enter','KeyE'].includes(e.code)){const m=modal;modal=null;m.done?.();}else if(modal.type==='portal'&&e.code==='Enter')enterPortal();else if(e.code==='Escape'&&['menu','journal','quiz','portal','lesson','testReport','collection','travel','blessing','reports','source'].includes(modal.type)){if(modal.type==='quiz')closeQuiz();else if(modal.type==='source')modal=modal.returnTo;else modal=null;}return;}if(mode==='title'&&e.code==='Enter'){start(!saved);return;}if(mode==='create'&&e.code==='Enter'){confirmCharacter();return;}if(mode==='intro'&&['Space','Enter','ArrowRight'].includes(e.code)){nextScene();return;}if(mode!=='play')return;keys.add(e.code);if(['Space','ArrowUp','KeyW'].includes(e.code))jump();if(e.code==='KeyZ')triggerPrimary();if(e.code==='KeyX')attack(true);if(e.code==='KeyE'||e.code==='Enter')interact();if(e.code==='KeyQ')openQuiz();if(e.code==='Escape'){modal={type:'menu'};clearInput();}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('focus',()=>{audioAway=false;syncMusic();});addEventListener('blur',()=>{audioAway=true;soundtrack.setHidden(true);clearInput();if(modal?.type==='routeRun'&&modal.status==='running'||modal?.type==='finale'||trialActive())modal.paused=true;});
document.querySelector('#a-left').onpointerdown=()=>keys.add('ArrowLeft');document.querySelector('#a-left').onpointerup=()=>keys.delete('ArrowLeft');document.querySelector('#a-right').onpointerdown=()=>keys.add('ArrowRight');document.querySelector('#a-right').onpointerup=()=>keys.delete('ArrowRight');document.querySelector('#a-jump').onclick=jump;document.querySelector('#a-attack').onclick=triggerPrimary;document.querySelector('#a-interact').onclick=interact;document.querySelector('#a-charge').onclick=()=>openQuiz();

function buildSharedAtlases(){buildAtlas(images.ribbon,1,1,['ribbon']);buildAtlas(images.sprites,4,4,names);buildAtlas(images.adventurers,2,3,['unused-0','unused-1','unused-2','unused-3','portal','returnPortal'],{portal:[0,790,627,464],returnPortal:[627,790,627,464]});
 for(const [color,key] of ['heads','headsBlack','headsGold','headsBlue'].entries())buildAtlas(images[key],4,4,Array.from({length:16},(_,i)=>`head-${color}-${i}`));buildAtlas(images.bodies,4,1,['body-hero','body-walkA','body-walkB','body-attack'],{'body-walkB':[1086,0,500,724],'body-attack':[1586,0,586,724]});attachCharacterAnchors();buildAtlas(images.walkCycle,3,2,Array.from({length:6},(_,i)=>`body-walk${i}`));attachWalkAnchors();atlases.sunStone=atlases.stone;atlases.recycleBadge={img:images.ui,x:932,y:565,w:55,h:49};buildAtlas(images.winterSprites,4,4,['coldChief','coldCourier','coldCaretaker','coldObserver','coldDust','coldThorn','coldBoss','coldStone','coldCoat','coldGloves','coldWrap','coldPipe','coldCrop','coldIndoor','coldThin','thought'],{"coldChief":[0,0,313,333],"coldCourier":[313,0,313,333],"coldCaretaker":[626,0,313,333],"coldObserver":[939,0,315,333],"coldDust":[0,333,313,301],"coldThorn":[313,333,313,301],"coldBoss":[610,333,345,301],"coldStone":[980,333,274,301],"coldCoat":[0,634,313,289],"coldGloves":[313,634,313,289],"coldWrap":[626,634,313,289],"coldPipe":[939,634,315,289],"coldCrop":[0,923,313,331],"coldIndoor":[313,923,313,331],"coldThin":[626,923,313,331],"thought":[939,923,315,331]});buildAtlas(images.winterPeople,4,1,['coldChief','coldCourier','coldCaretaker','coldObserver']);buildAtlas(images.skillButton,1,1,['skillButton']);buildAtlas(images.thoughts,2,1,['thoughtQuestion','thoughtSmile']);buildAtlas(images.npcQuest,1,1,['questOffer']);buildAtlas(images.winterMagic,2,2,['iceSeed','iceWarning','iceImpact','iceCast']);buildAtlas(images.magic,2,2,['magicSeed','magicWarning','magicImpact','magicCast']);buildAtlas(images.cloth,3,1,['clothShade','clothClosed','clothLayers']);buildAtlas(images.controls,3,2,controlNames);buildAtlas(images.actions,3,2,['shadeAction','drinkAction','helpAction','runAction','refuseAction','endureAction']);for(const chapter of chapterKeys)buildAtlas(images[`restored${chapter}People`],4,1,roles.map(role=>`restored-${chapter}-${role}`));
 buildAtlas(images.guardianMedal,1,1,['guardianMedal']);
 buildAtlas(images.restorationMagic,2,2,['restoreHalo','restoreStar','restoreBurst','restoreMotes']);
 const dryNames=['dryChief','dryCourier','dryCaretaker','dryObserver','dryDust','dryThorn','dryBoss','dryStone','dryWater','dryCloth','dryHose','dryCrop','drySeed','dryWarning','dryImpact','dryCast'];const dryRegions={};dryNames.forEach((n,i)=>{const row=Math.floor(i/4),ys=[0,350,660,950,1254];dryRegions[n]=[(i%4)*313,ys[row],i%4===3?315:313,ys[row+1]-ys[row]];});dryRegions.dryBoss=[610,345,345,315];dryRegions.dryStone=[980,380,235,270];buildAtlas(images.droughtSprites,4,4,dryNames,dryRegions);
 const floodNames=['floodChief','floodCourier','floodCaretaker','floodObserver','floodDust','floodThorn','floodBoss','floodStone','floodWater','floodBlanket','floodBag','floodGauge','floodSeed','floodWarning','floodImpact','floodCast'],floodRegions={};floodNames.forEach((n,i)=>{const row=Math.floor(i/4),ys=[0,380,680,980,1254];floodRegions[n]=[(i%4)*313,ys[row],i%4===3?315:313,ys[row+1]-ys[row]];});floodRegions.floodThorn=[322,395,265,280];floodRegions.floodBoss=[590,378,360,302];floodRegions.floodStone=[960,400,282,275];buildAtlas(images.floodSprites,4,4,floodNames,floodRegions);
 const snowNames=['snowChief','snowCourier','snowCaretaker','snowObserver','snowDust','snowThorn','snowBoss','snowStone','snowBoots','snowShovel','snowBag','snowGauge','snowSeed','snowWarning','snowImpact','snowCast'],snowRegions={};snowNames.forEach((n,i)=>{const ys=[0,328,637,957,1254],row=Math.floor(i/4);snowRegions[n]=[i%4*313,ys[row],i%4===3?315:313,ys[row+1]-ys[row]];});buildAtlas(images.snowSprites,4,4,snowNames,snowRegions);
 buildAtlas(images.routeObjects,4,1,['routeBarrier','routeBranch','routeLeft','routeRight'],{routeBarrier:[10,180,528,400],routeBranch:[540,178,590,392],routeLeft:[1130,96,483,503],routeRight:[1648,96,490,510]});buildAtlas(images.backHeads,4,4,Array.from({length:16},(_,i)=>`backHead-${i}`));buildAtlas(images.backBodies,3,2,Array.from({length:6},(_,i)=>`backBody-${i}`));attachBackAnchors();
}
async function load(){const fontReady=document.fonts?Promise.all([
 document.fonts.load('700 28px "NEXON Lv1 Gothic"','가나다 ABC 123'),document.fonts.load('400 28px "NEXON Lv2 Gothic"','가나다 ABC 123'),document.fonts.load('700 28px "NEXON Lv2 Gothic"','가나다 ABC 123')
]).catch(error=>console.warn('Using fallback fonts:',error)):Promise.resolve();await Promise.all([loadImages(BOOT_KEYS),fontReady]);buildAtlas(images.ribbon,1,1,['ribbon']);resize();document.querySelector('#loading').remove();mode='title';requestAnimationFrame(frame);if(FINAL_TEST_MODE){document.title=POST_TEST_MODE?'모험 이후 · 다섯 마을 수호대':STONES_TEST_MODE?'수호석 5개 획득 직후 · 다섯 마을 수호대':'마지막 단계 테스트 · 다섯 마을 수호대';start(false);}}
load().catch(e=>{document.querySelector('#loading span').textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';console.error('Asset load failed:',e);});
