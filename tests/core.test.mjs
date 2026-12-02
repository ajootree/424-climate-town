import test from 'node:test';
import assert from 'node:assert/strict';
import {Adventure,QUESTS,QUESTIONS,LESSONS,FINAL_TEST,REVIEW_TEST,ENERGY,COLD,DROUGHT,FLOOD,SNOW,CHARTS,RESEARCH,LINK_MISSION,finalTestCheckpoint} from '../core.js';

test('기력은 정답10 회복, 기본10·스킬25 소모로 조정한다',()=>{
 const g=new Adventure();assert.equal(ENERGY.attack,10);assert.equal(ENERGY.skill,25);assert.equal(ENERGY.charge,10);assert.ok(g.spend(100));assert.equal(g.spend(10),false);assert.equal(g.charge(false),0);assert.equal(g.charge(true),10);assert.ok(g.spend(10));assert.equal(g.s.energy,0);assert.equal(g.spend(25),false);for(let i=0;i<10;i++)g.charge(true);assert.equal(g.s.energy,100);
});
test('퀘스트를 받기 전이나 다른 퀘스트의 물품으로 진행할 수 없다',()=>{
 const g=new Adventure();assert.equal(g.collect('clues','a'),false);assert.equal(g.complete(),false);g.accept();assert.equal(g.collect('records','a'),false);assert.equal(g.collect('clues','a'),true);assert.equal(g.collect('clues','a'),false);assert.equal(g.canComplete(),false);
});
function research(g){while(g.nextResearch()){const r=g.nextResearch();assert.ok(g.acceptResearch(r.id));for(const q of r.questions)assert.ok(g.recordResearch(q.id,q.correct));assert.ok(g.finishResearch(r.id));}}
function learn(g){g.content().lessons[g.s.quest].practice.forEach(q=>g.recordPractice(q.id,true));if(g.s.quest===3)research(g);}

test('도입부 뒤 다섯 부탁과 수호석까지 전체 진행 조건을 지킨다',()=>{
 const g=new Adventure();g.accept();['bench','notice','resident'].forEach(id=>g.collect('clues',id));learn(g);if(g.s.quest===4)FINAL_TEST.forEach((q,i)=>g.recordTestAnswer(i,q.correct));assert.ok(g.complete());assert.equal(g.s.quest,1);
 g.accept();assert.equal(g.collect('crates','a'),false);for(let i=0;i<4;i++)g.kill(`dust-${i}`);assert.ok(g.reportBattle());assert.ok(g.acceptFollowUp());g.collect('crates','a');g.collect('crates','b');learn(g);if(g.s.quest===4)FINAL_TEST.forEach((q,i)=>g.recordTestAnswer(i,q.correct));assert.ok(g.complete());
 g.accept();assert.equal(g.collect('supplies','water'),false);for(let i=0;i<3;i++)g.kill(`thorn-${i}`);assert.ok(g.reportBattle());assert.ok(g.acceptFollowUp());['water','cups','cloth'].forEach(id=>g.collect('supplies',id));learn(g);if(g.s.quest===4)FINAL_TEST.forEach((q,i)=>g.recordTestAnswer(i,q.correct));assert.ok(g.complete());
 g.accept();for(let i=0;i<3;i++)g.collect('records',`record-${i}`);learn(g);if(g.s.quest===4)FINAL_TEST.forEach((q,i)=>g.recordTestAnswer(i,q.correct));assert.ok(g.complete());assert.equal(g.s.quest,4);
 g.accept();assert.equal(g.collect('plans','shade'),false);g.s.bossDead=true;assert.ok(g.reportBattle());assert.ok(g.acceptFollowUp());['shade','water','help'].forEach(id=>g.collect('plans',id));learn(g);if(g.s.quest===4)FINAL_TEST.forEach((q,i)=>g.recordTestAnswer(i,q.correct));assert.ok(g.complete());assert.equal(g.s.finished,true);assert.deepEqual(g.s.completed,[0,1,2,3,4]);assert.equal(g.s.xp,425);assert.equal(g.complete(),false);
});
test('패배해도 완료한 퀘스트와 수집 기록은 보존한다',()=>{
 const g=new Adventure();g.accept();g.collect('clues','bench');g.s.energy=0;g.s.checkpoint=2410;for(let i=0;i<6;i++)g.hurt();assert.equal(g.s.hp,0);g.respawn();assert.equal(g.s.hp,6);assert.equal(g.s.energy,20);assert.equal(g.s.x,2410);assert.deepEqual(g.s.clues,['bench']);
});
test('저장과 재개가 퀘스트·소지품·기력을 보존한다',()=>{
 const g=new Adventure();g.accept();g.collect('clues','bench');g.spend(40);g.s.introSeen=true;const restored=new Adventure(JSON.parse(g.serialize()));assert.equal(restored.s.accepted,true);assert.deepEqual(restored.s.clues,['bench']);assert.equal(restored.s.energy,60);assert.equal(restored.s.introSeen,true);
});
test('기력 문제는 이미 소개한 학습 범위에서 출제한다',()=>{
 const g=new Adventure();assert.ok(g.quizPool().every(q=>q.level===0));g.s.quest=2;g.accept();assert.ok(g.quizPool().every(q=>q.level<=2));assert.equal(g.quizPool().length,9);assert.equal(QUESTS.length,5);assert.equal(QUESTIONS.length,15);for(const q of QUESTIONS){assert.equal(q.a.length,3);assert.ok(q.correct>=0&&q.correct<3);}
});
test('지원하지 않는 저장 버전은 안전하게 새 게임으로 시작한다',()=>{
 const g=new Adventure({version:999,quest:4,finished:true});assert.equal(g.s.quest,0);assert.equal(g.s.finished,false);
});


test('헤어·머리색 16가지 조합과 이름을 저장하고 이전 캐릭터를 이전한다',()=>{
 const g=new Adventure({version:1,quest:2,accepted:true,supplies:['water'],avatar:'female',playerName:'새봄',profileReady:true});assert.equal(g.s.appearanceReady,false);assert.equal(g.s.hair,3);assert.equal(g.s.profileReady,true);
 assert.equal(g.setProfile(0,0,'   '),false);for(const pair of [[4,0],[-1,0],[0,4],[0,1.5]])assert.equal(g.setProfile(...pair,'새봄'),false);
 for(let hair=0;hair<4;hair++)for(let color=0;color<4;color++){assert.ok(g.setProfile(hair,color,'  새봄  '));const r=new Adventure(JSON.parse(g.serialize()));assert.equal(r.s.hair,hair);assert.equal(r.s.color,color);assert.equal(r.s.playerName,'새봄');assert.equal(r.s.appearanceReady,true);assert.equal(r.s.quest,2);assert.deepEqual(r.s.supplies,['water']);assert.ok(!('avatar'in r.s));assert.ok(!('face'in r.s));assert.equal(r.s.styleVersion,2);}
 g.setProfile(0,0,'하나둘셋넷다섯여섯일곱');assert.equal(Array.from(g.s.playerName).length,8);
 const old=new Adventure({version:1,hair:2,face:3,quest:3,playerName:'기록이',profileReady:true,appearanceReady:true});assert.equal(old.s.color,0);assert.equal(old.s.styleVersion,0);assert.equal(old.s.quest,3);assert.ok(!('face'in old.s));
 const bad=new Adventure({version:1,hair:99,color:-1});assert.equal(bad.s.hair,0);assert.equal(bad.s.color,0);
});


test('전투·물품·기력 정답만으로는 학습 확인을 건너뛸 수 없다',()=>{
 const g=new Adventure();g.accept();['a','b','c'].forEach(id=>g.collect('clues',id));assert.ok(g.evidenceReady());g.charge(true);assert.equal(g.complete(),false);g.recordPractice(LESSONS[0].practice[0].id,false);g.recordPractice(LESSONS[0].practice[0].id,true);assert.equal(g.s.practiceFirst[0],LESSONS[0].practice[0].id+':0');assert.equal(g.complete(),false);learn(g);assert.ok(g.complete());assert.equal(g.recordPractice('response-now',true),false);assert.equal(g.recordTestAnswer(0,0),false);
});
test('첫 평가 점수는 재도전으로 덮어쓰지 않고 틀린 영역만 재확인한다',()=>{
 const g=new Adventure({version:1,quest:4,accepted:true,learned:4,bossDead:true,plans:['shade','water'],taskPhases:{4:2}});assert.equal(g.recordTestAnswer(0,1),false);g.collect('plans','help');assert.ok(g.finalReady());learn(g);
 FINAL_TEST.forEach((q,i)=>assert.ok(g.recordTestAnswer(i,i===2?(q.correct+1)%3:q.correct)));assert.equal(g.testScore(),4);assert.equal(g.recordTestAnswer(2,FINAL_TEST[2].correct),false);assert.equal(g.complete(),false);assert.equal(g.recordReview(2,false),false);
 const r=new Adventure(JSON.parse(g.serialize()));assert.equal(r.testScore(),4);assert.deepEqual(r.testGaps(),[2]);assert.ok(r.recordReview(2,true));assert.equal(r.testScore(),4);assert.ok(r.hasPassedTest());assert.ok(r.complete());assert.equal(r.s.finished,true);
});
test('필수 선택13개·최종확인5개·재확인5개는 서로 다른 상황을 다룬다',()=>{
 assert.equal(LESSONS.flatMap(l=>l.practice).length,13);assert.equal(FINAL_TEST.length,5);assert.equal(REVIEW_TEST.length,5);const all=[...LESSONS.flatMap(l=>l.practice),...FINAL_TEST,...REVIEW_TEST];assert.equal(new Set(all.map(q=>q.id)).size,23);assert.equal(new Set(all.map(q=>q.q)).size,23);for(const q of all){assert.equal(q.a.length,3);assert.ok(q.correct>=0&&q.correct<3);assert.ok(q.why.length>8);}for(let i=0;i<5;i++){assert.equal(FINAL_TEST[i].topic,i);assert.equal(REVIEW_TEST[i].topic,i);assert.notEqual(FINAL_TEST[i].q,REVIEW_TEST[i].q);}assert.notDeepEqual(LESSONS[3].practice[1].diagram,FINAL_TEST[3].diagram);
});

test('더위의 모습과 폭염 이름을 나누고 천 문제는 천의 사용만 비교한다',()=>{const first=LESSONS[0].practice;const a=first.findIndex(q=>q.id==='heat-name');assert.ok(!first[a].a.some(v=>v.includes('폭염:')));assert.equal(first[a+1].id,'heat-label');assert.equal(first[a+1].a[first[a+1].correct],'폭염');const cloth=LESSONS[2].practice.find(q=>q.id==='shelter-shade');assert.ok(cloth.a.every(v=>v.includes('천')));assert.ok(!cloth.a.some(v=>/뛰|쉬지/.test(v)));assert.deepEqual(cloth.choiceArts,['clothShade','clothClosed','clothLayers']);});


test('옛 수호석 완료 저장은 생각과 가호를 거쳐 최대 기력120을 한 번만 받는다',()=>{
 const g=new Adventure({version:1,finished:true,quest:4,completed:[0,1,2,3,4],testAnswers:[1,0,2,0,1],playerName:'구름',energy:70});assert.deepEqual(g.s.stones,[0]);assert.equal(g.maxEnergy(),100);assert.equal(g.bless(),false);assert.equal(g.advanceVillage(),false);assert.equal(g.reflect(),true);assert.equal(g.reflect(),false);assert.equal(g.bless(),true);assert.equal(g.bless(),false);assert.equal(g.maxEnergy(),120);assert.equal(g.s.energy,90);g.spend(10);g.charge(true);assert.equal(g.s.energy,90);g.respawn();assert.equal(g.s.energy,90);assert.equal(new Adventure(JSON.parse(g.serialize())).maxEnergy(),120);
});
test('온샘마을 이동은 프로필·가호·수호석과 첫 평가를 보존하고 새 학습을 시작한다',()=>{
 const g=new Adventure({version:1,finished:true,quest:4,completed:[0,1,2,3,4],testAnswers:[1,0,2,0,1],practiceDone:['heat-clues'],playerName:'구름',hair:2,color:3,xp:300,profileReady:true,appearanceReady:true,styleVersion:2});g.reflect();g.bless();assert.ok(g.advanceVillage());assert.equal(g.advanceVillage(),false);assert.equal(g.s.chapter,1);assert.equal(g.s.quest,0);assert.equal(g.s.finished,false);assert.equal(g.s.playerName,'구름');assert.equal(g.s.hair,2);assert.equal(g.s.color,3);assert.equal(g.s.xp,300);assert.equal(g.s.energy,120);assert.deepEqual(g.s.testAnswers,[]);assert.deepEqual(g.s.practiceDone,[]);assert.deepEqual(g.s.journeys[0].testAnswers,[1,0,2,0,1]);assert.equal(g.content().name,'온샘마을');assert.equal(g.recordPractice('heat-clues',true),false);assert.equal(g.recordPractice('cold-clues',true),true);const r=new Adventure(JSON.parse(g.serialize()));assert.deepEqual(r.s.stones,[0]);assert.deepEqual(r.s.blessings,[0]);assert.equal(r.content(),COLD);assert.equal(r.maxEnergy(),120);
});
test('한파 마을도 다섯 부탁·필수16개·새 확인5개와 오답 재확인 후 두 번째 수호석을 준다',()=>{
 const g=new Adventure({version:1,chapter:1,blessings:[0],stones:[0],reflected:[0]});assert.equal(COLD.lessons.flatMap(l=>l.practice).length,13);const ids=[...COLD.lessons.flatMap(l=>l.practice),...COLD.final,...COLD.review].map(q=>q.id);assert.equal(new Set(ids).size,23);
 for(let stage=0;stage<5;stage++){
  g.accept();if(stage===0)['empty','notice','resident'].forEach(x=>g.collect('clues',x));if(stage===1){for(let i=0;i<4;i++)g.kill('dust-'+i);g.reportBattle();g.acceptFollowUp();['a','b'].forEach(x=>g.collect('crates',x));}if(stage===2){for(let i=0;i<3;i++)g.kill('thorn-'+i);g.reportBattle();g.acceptFollowUp();['water','cups','cloth'].forEach(x=>g.collect('supplies',x));}if(stage===3)[0,1,2].forEach(x=>g.collect('records','record-'+x));if(stage===4){g.s.bossDead=true;g.reportBattle();g.acceptFollowUp();['shade','water','help'].forEach(x=>g.collect('plans',x));}
  assert.equal(g.complete(),false);COLD.lessons[stage].practice.forEach(q=>g.recordPractice(q.id,true));if(stage===3)research(g);if(stage===4){COLD.final.forEach((q,i)=>g.recordTestAnswer(i,i===3?(q.correct+1)%3:q.correct));assert.equal(g.testScore(),4);assert.equal(g.complete(),false);assert.equal(g.recordReview(3,true),true);assert.equal(g.testScore(),4);}assert.ok(g.complete());
 }
 assert.deepEqual(g.s.stones,[0,1]);assert.equal(g.s.finished,true);assert.ok(g.reflect());assert.ok(g.bless());assert.equal(g.maxEnergy(),120);assert.equal(g.maxHp(),7);assert.ok(g.advanceVillage());assert.equal(g.s.chapter,2);assert.equal(g.content(),DROUGHT);
});


test('모든 복합 부탁은 전투·보고·새 부탁 수락·물품 순서를 저장한다',()=>{
 for(const chapter of [0,1,2])for(const quest of [1,2,4]){
  const g=new Adventure({version:1,chapter,quest,accepted:true,learned:quest}),r=g.request();assert.equal(g.collect(r.collection,'first'),false);assert.equal(g.acceptFollowUp(),false);assert.equal(g.reportBattle(),false);
  if(r.enemy==='boss')g.s.bossDead=true;else for(let i=0;i<r.count;i++)g.kill(r.enemy+'-'+i);assert.equal(g.collect(r.collection,'first'),false);assert.ok(g.reportBattle());assert.equal(g.taskPhase(),1);const restored=new Adventure(JSON.parse(g.serialize()));assert.equal(restored.taskPhase(),1);assert.equal(restored.collect(r.collection,'first'),false);assert.ok(restored.acceptFollowUp());assert.equal(restored.acceptFollowUp(),false);assert.ok(restored.collect(r.collection,'first'));assert.equal(restored.complete(),false);
 }
 const legacy=new Adventure({version:1,quest:1,accepted:true,crates:['crate-0'],killed:['dust-0','dust-1','dust-2','dust-3']});assert.equal(legacy.taskPhase(),2);assert.deepEqual(legacy.s.crates,['crate-0']);assert.ok(legacy.collect('crates','crate-1'));
});

test('기상청 원자료의 지역·기간·단위·평년과 평가지 자료를 구별한다',()=>{
 assert.deepEqual(CHARTS.heatAnnual.series[0].values,[31,13.1,7.7,11.8,10.6,14.2,30.1]);assert.equal(CHARTS.heatAnnual.baseline.value,11);assert.equal(CHARTS.heatAnnual.normalPeriod,'1991~2020년');assert.deepEqual(CHARTS.heatMonth.series[0].values,[0,2.8,4.3,16.9,6]);assert.deepEqual(CHARTS.heatMonth.series[1].values,[.1,.7,4.1,5.9,.2]);assert.deepEqual(CHARTS.coldWinter.series[0].values,[7,3.1,4.3]);assert.deepEqual(CHARTS.coldSnow.series.map(s=>s.values),[[4.3,21.9],[6.4,15.9]]);assert.equal(CHARTS.assessment.source.kind,'exercise');
 for(const c of Object.values(CHARTS)){assert.ok(c.presentation==='table'||['일','mm','cm'].includes(c.unit));assert.ok(c.scope.length>10);if(c.presentation==='table'){assert.ok(c.columns.length>=2);assert.ok(c.rows.length>=2);assert.ok(c.rows.every(r=>r.length===c.columns.length));if(c.source.kind==='observed')assert.match(c.source.url,/(?:kma|weather)\.go\.kr/);else assert.equal(c.source.kind,'textbook');continue;}assert.equal(c.yMax%c.tick,0);for(const s of c.series){assert.equal(s.values.length,c.labels.length);assert.ok(s.values.every(v=>v>=0&&v<=c.yMax));}if(c.source.kind==='observed')assert.match(c.source.url,/(?:kma|weather)\.go\.kr/);}
 const annual=CHARTS.heatAnnual;assert.equal(annual.series[0].values.filter(v=>v>annual.baseline.value).length,5);assert.ok(annual.series[0].values.some((v,i,a)=>i&&v<a[i-1]));
 for(const chapter of [0,1,2]){const g=new Adventure({version:1,chapter});const all=[...g.content().questions,...g.content().lessons.flatMap(l=>l.practice),...g.content().final,...g.content().review,...g.content().research.flatMap(r=>r.questions)];for(const q of all){assert.equal(q.a.length,3);assert.equal(new Set(q.a).size,3);assert.ok(q.a[q.correct]);assert.ok((q.why||q.hint).length>8);}}
});

test('자료 부탁 네 개는 수락·해석·보고를 거쳐야 완료되고 중간 기록을 이어간다',()=>{
 for(const chapter of [0,1,2]){const g=new Adventure({version:1,chapter,quest:3,accepted:true,learned:3,records:['a','b','c'],energy:30,playerName:'자료별'});assert.equal(g.acceptResearch(g.nextResearch().id),false);g.content().lessons[3].practice.forEach(q=>g.recordPractice(q.id,true));assert.equal(g.complete(),false);const r=g.nextResearch(),q=r.questions[0];assert.equal(g.recordResearch(q.id,q.correct),false);assert.equal(g.acceptResearch(g.content().research[1].id),false);assert.ok(g.acceptResearch(r.id));assert.equal(g.finishResearch(r.id),false);const wrong=(q.correct+1)%3;assert.equal(g.recordResearch(q.id,wrong),false);assert.ok(g.recordResearch(q.id,q.correct));const restored=new Adventure(JSON.parse(g.serialize()));assert.equal(restored.s.researchFirst[0],q.id+':'+wrong);assert.equal(restored.s.energy,30);assert.ok(restored.s.researchAccepted.includes(r.id));assert.equal(restored.s.researchAnswers.length,1);for(const q2 of r.questions.slice(1))assert.ok(restored.recordResearch(q2.id,q2.correct));assert.equal(restored.complete(),false);assert.ok(restored.finishResearch(r.id));assert.equal(restored.finishResearch(r.id),false);const next=restored.nextResearch();assert.equal(next.id,restored.content().research[1].id);assert.equal(restored.recordResearch(next.questions[0].id,next.questions[0].correct),false);assert.ok(restored.acceptResearch(next.id));next.questions.forEach(q=>restored.recordResearch(q.id,q.correct));assert.ok(restored.finishResearch(next.id));assert.equal(restored.s.xp,50);assert.equal(restored.complete(),false);research(restored);assert.equal(restored.s.xp,restored.content().research.length*25);assert.ok(restored.complete());assert.equal(restored.s.quest,4);assert.equal(restored.s.researchDone.length,restored.content().research.length);}
});

test('문항 갱신 뒤에도 옛 첫 평가와 캐릭터·기력을 보존한다',()=>{
 for(const chapter of [0,1,2]){const key=chapter===2?DROUGHT.final.map(q=>q.correct):chapter?[0,1,2,0,1]:[1,0,2,0,1];const g=new Adventure({version:1,chapter,quest:4,finished:true,testAnswers:key,energy:17,playerName:'기존별',hair:2,color:3});assert.equal(g.testScore(),5);assert.equal(g.s.assessmentEdition,1);assert.equal(g.s.energy,17);assert.equal(g.s.playerName,'기존별');assert.deepEqual(g.s.testAnswers,key);assert.deepEqual(g.s.researchDone,[]);assert.equal(g.recordResearch(g.content().research[0].questions[0].id,0),false);}
});


test('복원은 수호석 회복 뒤 한 번만 저장하고 옛 완료 저장은 현재 마을의 연출을 남긴다',()=>{
 for(const chapter of [0,1,2]){const g=new Adventure({version:1,chapter,energy:17});assert.equal(g.restoreVillage(),false);g.s.finished=true;assert.equal(g.restoreVillage(),false);g.s.stones.push(chapter);assert.ok(g.restoreVillage());assert.equal(g.restoreVillage(),false);const r=new Adventure(JSON.parse(g.serialize()));assert.deepEqual(r.s.restored,[chapter]);assert.equal(r.s.energy,17);}
 const old=new Adventure({version:1,chapter:1,finished:true,stones:[0,1],energy:27,blessings:[0],hair:3,color:2,playerName:'복원별'});assert.deepEqual(old.s.restored,[0]);assert.equal(old.s.energy,27);assert.ok(old.restoreVillage());assert.deepEqual(new Adventure(JSON.parse(old.serialize())).s.restored,[0,1]);
});
test('다섯 마을의 학습·첫 평가·복원·외형을 보존하고 가호는 기력과 하트를 번갈아 늘린다',()=>{
 const g=new Adventure();g.setProfile(2,3,'들판별');const first=[];
 for(let chapter=0;chapter<5;chapter++){
  for(let stage=0;stage<5;stage++){g.accept();if(stage===0)['empty','notice','resident'].forEach(id=>g.collect('clues',id));if(stage===1||stage===2){const r=g.request();for(let n=0;n<r.count;n++)g.kill(r.enemy+'-'+n);assert.ok(g.reportBattle());assert.ok(g.acceptFollowUp());if(chapter===3&&stage===1){g.recordPractice(g.content().deliveryId,true);assert.ok(g.finishRoute());}(stage===1?['crate-0','crate-1']:['water','cups','cloth']).forEach(id=>g.collect(r.collection,id));}if(stage===3)[0,1,2].forEach(n=>g.collect('records','record-'+n));if(stage===4){g.s.bossDead=true;g.reportBattle();g.acceptFollowUp();['shade','water','help'].forEach(id=>g.collect('plans',id));}learn(g);if(stage===4){g.content().final.forEach((q,i)=>g.recordTestAnswer(i,i===1?(q.correct+1)%3:q.correct));g.recordReview(1,true);first.push([...g.s.testAnswers]);}assert.ok(g.complete());}
  assert.equal(g.testScore(),4);assert.ok(g.restoreVillage());g.reflect();g.bless();assert.equal(g.maxEnergy(),[120,120,140,140,160][chapter]);assert.equal(g.maxHp(),[6,7,7,8,8][chapter]);if(chapter<4)assert.ok(g.advanceVillage());else assert.equal(g.advanceVillage(),false);
 }
 const r=new Adventure(JSON.parse(g.serialize()));assert.deepEqual(r.s.stones,[0,1,2,3,4]);assert.deepEqual(r.s.restored,[0,1,2,3,4]);assert.deepEqual(r.s.journeys.map(j=>j.chapter),[0,1,2,3]);r.s.journeys.forEach((j,i)=>assert.deepEqual(j.testAnswers,first[i]));assert.equal(r.s.playerName,'들판별');assert.equal(r.s.hair,2);assert.equal(r.s.color,3);assert.equal(r.maxEnergy(),160);assert.equal(r.maxHp(),8);assert.equal(r.finaleReady(),false);assert.ok(r.beginWeave());for(const c of LINK_MISSION.cases){for(const id of c.riskAnswers)assert.ok(r.toggleWeaveActivity(c.id,id));assert.ok(r.checkWeaveActivities(c.id));for(const id of c.responseAnswers)assert.ok(r.toggleWeaveResponse(c.id,id));assert.ok(r.checkWeaveResponses(c.id));for(const [i,t]of c.tasks.entries())assert.ok(r.answerWeaveWord(c.id,i,t.answer));r.nextWeaveCase();}assert.ok(r.finaleReady());assert.ok(r.finishAdventure());assert.equal(r.finishAdventure(),false);assert.equal(new Adventure(JSON.parse(r.serialize())).s.endingSeen,true);
});
test('가뭄의 강수량 원자료와 물품별 개념을 정확하게 연결한다',()=>{
 assert.deepEqual(CHARTS.rainAnnual.series[0].values,[1150.4,1746,1414.6]);assert.equal(CHARTS.rainAnnual.baseline.value,1331.7);assert.deepEqual(CHARTS.rainWinter.series[0].values,[13.3,236.7,39.6]);assert.equal(CHARTS.rainWinter.baseline.value,89);assert.equal(CHARTS.rainAnnual.unit,'mm');assert.equal(CHARTS.rainWinter.unit,'mm');assert.match(CHARTS.rainWinter.note,/연속된 세 겨울이 아니/);assert.equal(DROUGHT.lessons.flatMap(l=>l.practice).length,13);assert.equal(DROUGHT.questions.length,15);assert.equal(DROUGHT.research.flatMap(r=>r.questions).length,15);assert.deepEqual(DROUGHT.lessons[2].practice.map(q=>q.id),['drought-water','drought-cloth','drought-hose']);assert.deepEqual(COLD.lessons[2].practice.map(q=>q.id),['cold-coat','cold-help','cold-pipe']);assert.ok(COLD.lessons[3].practice[1].diagram);assert.ok(DROUGHT.lessons[3].practice[1].diagram);for(const q of DROUGHT.questions)assert.equal(q.diagram,undefined,'energy questions include all needed information in the visible prompt');
});


test('부탁·가호·패배의 기력 보상은 소량만 주고 마을 이동은 남은 양을 보존한다',()=>{
 for(const chapter of [0,1,2]){const g=new Adventure({version:1,chapter,energy:17});g.accept();['empty','notice','resident'].forEach(id=>g.collect('clues',id));learn(g);assert.ok(g.complete());assert.equal(g.s.energy,22);assert.equal(g.complete(),false);assert.equal(g.s.energy,22);const saved=new Adventure(JSON.parse(g.serialize()));assert.equal(saved.s.energy,22);}
 const capped=new Adventure({version:1,energy:99});capped.accept();['a','b','c'].forEach(id=>capped.collect('clues',id));learn(capped);capped.complete();assert.equal(capped.s.energy,100);
 const g=new Adventure({version:1,finished:true,quest:4,stones:[0],energy:17});g.reflect();assert.ok(g.bless());assert.equal(g.maxEnergy(),120);assert.equal(g.s.energy,37);assert.equal(g.bless(),false);assert.equal(g.s.energy,37);assert.ok(g.advanceVillage());assert.equal(g.s.energy,37);g.s.energy=0;g.respawn();assert.equal(g.s.energy,20);g.respawn();assert.equal(g.s.energy,20);g.s.energy=70;g.respawn();assert.equal(g.s.energy,70);
});


test('추가 표와 그래프는 원자료 수치·기간·지역 범위를 보존한다',()=>{
 assert.deepEqual(CHARTS.heatMonthTable.rows,[['7월',4.3,4.1],['8월',16.9,5.9],['9월',6,.2]]);assert.deepEqual(CHARTS.heatRegions.series[0].values,[46,51,44]);assert.equal(CHARTS.heatRegions.axisLabel,'지역');assert.equal(CHARTS.heatRegions.baseline,undefined);assert.deepEqual(CHARTS.coldPeriodTable.rows,[['겨울 전체',4.3,6.4],['2월',2.4,1.5]]);assert.deepEqual(CHARTS.coldFebruary.series[0].values,[.1,2.4]);assert.equal(CHARTS.coldFebruary.baseline.value,1.5);assert.deepEqual(CHARTS.rainMonthTable.rows,[['2월',102.6,35.7],['8월',87.3,282.6]]);assert.deepEqual(CHARTS.rainSummer.series.map(s=>s.values),[[383.6,87.3,241],[296.5,282.6,155.1]]);
 for(const chapter of [0,1,2]){const c=new Adventure({version:1,chapter}).content();assert.equal(c.research.length,chapter===1?4:5);assert.equal(c.research.flatMap(r=>r.questions).length,c.research.length*3);assert.equal(c.charts[c.research[2].chart].presentation,'table');assert.notEqual(c.charts[c.research[3].chart].presentation,'table');for(const r of c.research)assert.equal(r.questions.length,3);}
});


test('교과서 이미지의 두 표는 익명 지역·연도별 값·평년을 정확히 보존한다',()=>{
 assert.deepEqual(CHARTS.textbookHeat.rows.map(r=>r[1]),[7.5,8.2,20.5,8.8,31.2,14.2,3.5,15,6.7,13]);assert.deepEqual(CHARTS.textbookDrought.rows.map(r=>r[1]),[249,238,134,110,34,190,11,105,65,11]);assert.equal(CHARTS.textbookHeat.baseline.value,8.5);assert.equal(CHARTS.textbookDrought.baseline.value,58.4);for(const [c,location]of [[CHARTS.textbookHeat,'○○시'],[CHARTS.textbookDrought,'○○지방']]){assert.equal(c.source.kind,'textbook');assert.match(c.title,new RegExp(location));assert.equal(c.layout,'yearBlocks');assert.equal(c.rows.length,10);assert.deepEqual(c.rows.map(r=>r[0]),Array.from({length:10},(_,i)=>String(2014+i)));assert.equal(c.normalPeriod,'1991~2020년');assert.ok(!c.title.includes('전국 평균'));}
});
test('물빛마을의 자료·순차 부탁·우회길 완료와 저장은 분리된다',()=>{
 assert.equal(FLOOD.lessons.flatMap(l=>l.practice).length,13);assert.equal(FLOOD.questions.length,15);assert.equal(FLOOD.research.length,4);assert.deepEqual(CHARTS.floodWetDays.series[0].values,[108.2,114.5]);assert.deepEqual(CHARTS.floodIntenseHour.series[0].values,[2.9,2.7]);assert.equal(CHARTS.floodIntenseHour.baseline.value,1.9);assert.deepEqual(CHARTS.floodHeavyDay.series[0].values,[3.8,2.4]);assert.deepEqual(CHARTS.floodRainTable.rows,[['강수량(mm)',1746,1414.6],['강수일수(일)',108.2,114.5]]);
 const g=new Adventure({version:1,chapter:3,quest:1,accepted:true,learned:1,energy:37});assert.equal(g.routeReady(),false);assert.equal(g.finishRoute(),false);for(let i=0;i<4;i++)g.kill('dust-'+i);g.reportBattle();g.acceptFollowUp();assert.equal(g.finishRoute(),false);g.recordPractice(FLOOD.deliveryId,true);assert.ok(g.routeReady());assert.equal(g.collect('crates','crate-0'),false);assert.equal(g.evidenceReady(),false);assert.ok(g.finishRoute());assert.equal(g.s.energy,37);assert.equal(g.s.xp,20);assert.equal(g.finishRoute(),false);assert.ok(g.collect('crates','crate-0'));const r=new Adventure(JSON.parse(g.serialize()));assert.equal(r.s.chapter,3);assert.equal(r.s.routeCleared,true);assert.equal(r.s.energy,37);assert.equal(r.s.xp,20);
});


test('가호 종류·피해·회복·옛 저장 이전은 중복 보상이나 재접속 회복을 만들지 않는다',()=>{
 for(let chapter=0;chapter<4;chapter++){
  const g=new Adventure({version:1,blessingEdition:2,chapter,finished:true,quest:4,hp:2,energy:37,reflected:[chapter],blessings:Array.from({length:chapter},(_,i)=>i)}),energy=g.maxEnergy(),hp=g.maxHp();
  assert.ok(g.bless());assert.equal(g.maxEnergy(),energy+(chapter%2===0?20:0));assert.equal(g.maxHp(),hp+(chapter%2===1?1:0));assert.equal(g.s.energy,chapter%2===0?57:37);assert.equal(g.s.hp,g.maxHp());assert.equal(g.bless(),false);
  g.hurt();const r=new Adventure(JSON.parse(g.serialize()));assert.equal(r.s.hp,g.maxHp()-1);assert.equal(r.s.energy,g.s.energy);r.respawn();assert.equal(r.s.hp,g.maxHp());
 }
 const old={version:1,chapter:3,blessings:[0,1,2,3],hp:4,energy:170,playerName:'구름',hair:2,color:3,practiceDone:['kept'],testAnswers:[1,0,2,0,1]};
 const migrated=new Adventure(old);assert.equal(migrated.maxEnergy(),140);assert.equal(migrated.maxHp(),8);assert.equal(migrated.s.hp,6,'old missing2 hearts remain missing2 after capacity migration');assert.equal(migrated.s.energy,140);assert.deepEqual(migrated.s.practiceDone,['kept']);assert.deepEqual(migrated.s.testAnswers,old.testAnswers);assert.equal(migrated.s.playerName,'구름');assert.equal(migrated.s.hair,2);assert.equal(migrated.s.color,3);
 migrated.hurt();const resumed=new Adventure(JSON.parse(migrated.serialize()));assert.equal(resumed.s.hp,5);assert.equal(resumed.s.blessingEdition,2);assert.equal(resumed.s.energy,140);assert.deepEqual(resumed.s.blessings,[0,1,2,3]);
 const completed=new Adventure({version:1,blessingEdition:2,chapter:3,blessings:[0,1,2,3],hp:1,energy:3});completed.accept();['a','b','c'].forEach(id=>completed.collect('clues',id));completed.content().lessons[0].practice.forEach(q=>completed.recordPractice(q.id,true));assert.ok(completed.complete());assert.equal(completed.s.hp,8);assert.equal(completed.s.energy,8);
});


test('다섯 마을은 마지막3문항 없이 대응 선택 뒤5문항만 확인하고 옛 답안을 보존한다',()=>{
 for(let chapter=0;chapter<5;chapter++){
  const g=new Adventure({version:1,chapter,quest:4,learned:4,accepted:true,bossDead:true,taskPhases:{4:2},plans:['shade','water']});assert.equal(g.content().lessons[4].practice.length,0);assert.equal(g.content().lessons.flatMap(l=>l.practice).length,13);assert.equal(g.finalReady(),false);assert.equal(g.recordTestAnswer(0,0),false);assert.ok(g.collect('plans','help'));assert.ok(g.finalReady());g.content().final.forEach((q,i)=>assert.ok(g.recordTestAnswer(i,q.correct)));assert.ok(g.complete());assert.equal(g.s.practiceDone.length,0);
 }
 const old=new Adventure({version:1,chapter:3,quest:4,learned:4,accepted:true,bossDead:true,plans:['shade','water','help'],practiceDone:['flood-response-now'],practiceFirst:['flood-response-now:0'],testAnswers:[2,0]});assert.deepEqual(old.s.testAnswers,[2,0]);assert.deepEqual(old.s.practiceDone,['flood-response-now']);assert.deepEqual(old.s.practiceFirst,['flood-response-now:0']);assert.ok(old.recordTestAnswer(2,old.content().final[2].correct));
});
test('별고개 원자료는 눈일수·눈높이·기간·지역을 구별하며 엔딩은다섯수호석 뒤열린다',()=>{
 assert.equal(SNOW.questions.length,15);assert.equal(SNOW.lessons.flatMap(l=>l.practice).length,13);assert.equal(SNOW.research.length,4);assert.deepEqual(CHARTS.snowWinter.series[0].values,[16.1,21.9]);assert.equal(CHARTS.snowWinter.baseline.value,15.9);assert.deepEqual(CHARTS.snowFebruary.series[0].values,[5.2,6.1]);assert.equal(CHARTS.snowFebruary.baseline.value,4.4);assert.deepEqual(CHARTS.snowAmountTable.rows,[['눈일수(일)',21.9,15.9],['새 눈 합계(cm)',27.4,25.9]]);assert.deepEqual(CHARTS.snowStations.series[0].values,[6.4,13.2,14.2]);assert.equal(CHARTS.snowStations.unit,'cm');assert.equal(CHARTS.snowStations.baseline,undefined);assert.match(CHARTS.snowStations.source.detail,/최고 날짜는 다를/);
 const g=new Adventure({version:1,chapter:4,finished:true,restored:[4],blessings:[4],stones:[4]});assert.equal(g.finaleReady(),false);assert.equal(g.finishAdventure(),false);for(const q of [...SNOW.questions,...SNOW.lessons.flatMap(l=>l.practice),...SNOW.final,...SNOW.review,...SNOW.research.flatMap(r=>r.questions)]){assert.equal(q.a.length,3);assert.equal(new Set(q.a).size,3);assert.ok(q.a[q.correct]);assert.ok((q.why||q.hint).length>8);}
});

function finalFixture(extra={}){return new Adventure({version:1,blessingEdition:2,chapter:4,finished:true,quest:4,restored:[0,1,2,3,4],reflected:[0,1,2,3,4],blessings:[0,1,2,3,4],stones:[0,1,2,3,4],energy:37,hp:5,xp:835,testAnswers:[0,1,2,0,1],playerName:'하늘별',hair:2,color:3,profileReady:true,...extra});}
test('피해야 할 행동과 알맞은 행동은 서로 다른 단계이며 첫 오답과 중간 저장을 보존한다',()=>{
 for(const extra of [{chapter:3},{finished:false},{stones:[0,1,2,3]},{blessings:[0,1,2,3]},{restored:[0,1,2,3]}]){const g=finalFixture(extra);if(extra.stones)g.s.stones=extra.stones;assert.equal(g.beginWeave(),false);assert.equal(g.finishAdventure(),false);}
 const g=finalFixture(),[a,b]=LINK_MISSION.cases;assert.ok(g.beginWeave());assert.equal(g.toggleWeaveActivity(b.id,b.riskAnswers[0]),false);assert.equal(g.toggleWeaveResponse(a.id,a.responseAnswers[0]),false);assert.equal(g.answerWeaveWord(a.id,0,a.tasks[0].answer),false);
 a.responseAnswers.slice(0,2).forEach(id=>g.toggleWeaveActivity(a.id,id));assert.equal(g.checkWeaveActivities(a.id),false,'the two safe actions in the screenshot do not identify risks');const first=structuredClone(g.s.weaveAttempts[0]);a.responseAnswers.slice(0,2).forEach(id=>g.toggleWeaveActivity(a.id,id));a.riskAnswers.forEach(id=>g.toggleWeaveActivity(a.id,id));assert.ok(g.checkWeaveActivities(a.id));assert.equal(g.weaveStatus(a.id),'responses');assert.equal(g.answerWeaveWord(a.id,0,a.tasks[0].answer),false,'risk identification alone never unlocks word sentences');
 a.riskAnswers.forEach(id=>g.toggleWeaveResponse(a.id,id));assert.equal(g.checkWeaveResponses(a.id),false,'unsafe actions are never accepted as appropriate responses');a.riskAnswers.forEach(id=>g.toggleWeaveResponse(a.id,id));g.toggleWeaveResponse(a.id,a.responseAnswers[0]);const partial=new Adventure(JSON.parse(g.serialize()));assert.equal(partial.weaveStatus(a.id),'responses');assert.deepEqual(partial.s.weaveResponses[a.id],[a.responseAnswers[0]]);assert.deepEqual(partial.s.weaveAttempts[0],first);assert.equal(partial.s.energy,37);a.responseAnswers.slice(1).forEach(id=>partial.toggleWeaveResponse(a.id,id));assert.ok(partial.checkWeaveResponses(a.id));assert.equal(partial.weaveStatus(a.id),'words');
 assert.equal(partial.answerWeaveWord(a.id,1,a.tasks[1].answer),false);assert.equal(partial.answerWeaveWord(a.id,0,a.tasks[0].words[1]),false);assert.ok(partial.answerWeaveWord(a.id,0,a.tasks[0].answer));const r=new Adventure(JSON.parse(partial.serialize()));assert.deepEqual(r.s.weaveWords[a.id],[a.tasks[0].answer]);assert.equal(r.nextWeaveCase(),false);a.tasks.slice(1).forEach((t,i)=>assert.ok(r.answerWeaveWord(a.id,i+1,t.answer)));assert.equal(r.s.weaveCursor,0);assert.ok(r.nextWeaveCase());assert.equal(r.weaveCase().id,b.id);
 const before=[r.s.energy,r.s.hp,r.s.xp,[...r.s.testAnswers],r.s.playerName,r.s.hair,r.s.color];for(const c of LINK_MISSION.cases.slice(1)){c.riskAnswers.forEach(id=>assert.ok(r.toggleWeaveActivity(c.id,id)));assert.ok(r.checkWeaveActivities(c.id));c.responseAnswers.forEach(id=>assert.ok(r.toggleWeaveResponse(c.id,id)));assert.ok(r.checkWeaveResponses(c.id));c.tasks.forEach((t,i)=>assert.ok(r.answerWeaveWord(c.id,i,t.answer)));r.nextWeaveCase();}assert.ok(r.finaleReady());assert.ok(r.finishAdventure());assert.equal(r.finishAdventure(),false);assert.deepEqual([r.s.energy,r.s.hp,r.s.xp,[...r.s.testAnswers],r.s.playerName,r.s.hair,r.s.color],before);const done=new Adventure(JSON.parse(r.serialize()));assert.ok(done.s.graduationSeen);assert.equal(done.s.weaveAttempts.length,25);assert.equal(done.s.weaveAttempts[2].value,a.tasks[0].words[1]);
});
test('다섯 기후 모두 피할 행동 세 개와 알맞은 대응 세 개를 구분하며 새 활동 그림이 없다',()=>{
 assert.deepEqual(LINK_MISSION.cases.map(c=>c.climate),['폭염','한파','가뭄','홍수','폭설']);assert.ok(LINK_MISSION.activities.every(a=>!a.art));for(const c of LINK_MISSION.cases){assert.equal(c.tasks.length,3);assert.equal(c.actions.length,6);assert.equal(c.riskAnswers.length,3);assert.equal(c.responseAnswers.length,3);assert.equal(new Set([...c.riskAnswers,...c.responseAnswers]).size,6);for(const a of c.actions){assert.equal(c.riskAnswers.includes(a.id),a.kind==='avoid');assert.equal(c.responseAnswers.includes(a.id),a.kind==='safe');assert.ok(a.text.endsWith('기'));}for(const t of c.tasks){assert.equal(new Set(t.words).size,3);assert.ok(t.words.includes(t.answer));assert.ok(t.why.length>10);}assert.ok(CHARTS[c.chart]?.source);assert.ok(c.limit);assert.match(c.sourceNote,/48쪽/);}
 const heat=LINK_MISSION.cases[0];assert.ok(heat.actions.some(a=>a.kind==='avoid'&&a.text.includes('운동하기')));assert.ok(heat.actions.some(a=>a.kind==='safe'&&a.text.includes('물')));assert.match(heat.tasks.map(t=>t.answer).join(),/온열 질환/);
});
test('이전 학습 기록을 보관하고 새 행동 구분을 채워 넣지 않으며 기존 수료증을 유지한다',()=>{
 const maps={weaveActivities:{},weaveImpacts:{}};for(const c of LINK_MISSION.cases){maps.weaveActivities[c.id]=c.activity;maps.weaveImpacts[c.id]=c.impact;}
 const partial=finalFixture({...maps,weaveStarted:true,weaveCompleted:true});assert.equal(partial.s.weaveCompleted,false);assert.deepEqual(partial.s.weaveActivityDone,[]);assert.equal(partial.s.playerName,'하늘별');assert.equal(partial.s.energy,37);
 const awarded=finalFixture({...maps,weaveStarted:true,endingSeen:true,graduationSeen:true});assert.ok(awarded.s.weaveLegacyCompleted);assert.ok(awarded.s.graduationSeen);assert.ok(new Adventure(JSON.parse(awarded.serialize())).s.graduationSeen);
 const previous={weaveEdition:2,weavePicks:{},weaveWords:{},weaveAttempts:[{key:'heat-2018:activities',caseId:'heat-2018',value:['clothes']}]};for(const c of LINK_MISSION.cases){previous.weavePicks[c.id]=c.tasks.map(t=>t.activity);previous.weaveWords[c.id]=c.tasks.map(t=>t.answer);}const legacy=finalFixture({...previous,endingSeen:true,graduationSeen:true});assert.ok(legacy.s.graduationSeen);assert.deepEqual(legacy.s.weavePrevious.attempts,previous.weaveAttempts);assert.deepEqual(legacy.s.weaveResponseDone,[]);
 const notAwarded=finalFixture({...previous,weaveStarted:true});assert.equal(notAwarded.s.weaveCompleted,false);assert.equal(notAwarded.s.weaveCursor,0);assert.deepEqual(notAwarded.s.weavePrevious.words,previous.weaveWords);assert.equal(notAwarded.s.energy,37);
 const broken=finalFixture({weaveEdition:3,weaveStarted:true,weaveCompleted:true,weaveCursor:4,weavePicks:{'heat-2018':['bad']},weaveWords:{'heat-2018':['bad']},weaveActivityDone:['heat-2018'],weaveAttempts:[null,{key:'bad',caseId:'bad',value:[]}],graduationSeen:true,endingSeen:true});assert.equal(broken.s.weaveCompleted,false);assert.equal(broken.s.graduationSeen,false);assert.equal(broken.s.weaveCursor,0);assert.deepEqual(broken.s.weaveAttempts,[]);
});

test('마지막 테스트 체크포인트는 원래 진행을 바꾸지 않고 외형과 소리 설정을 유지한다',()=>{
 const original=new Adventure({version:1,playerName:'이어온별',hair:3,color:2,profileReady:true,quest:1,energy:37,hp:4,music:false,sound:true});const before=original.serialize(),checkpoint=finalTestCheckpoint(JSON.parse(before));assert.equal(original.serialize(),before);const g=new Adventure(checkpoint);assert.equal(g.s.playerName,'이어온별');assert.equal(g.s.hair,3);assert.equal(g.s.color,2);assert.equal(g.s.music,false);assert.equal(g.s.energy,160);assert.equal(g.s.hp,8);assert.ok(g.weaveReady());assert.equal(g.s.weaveStarted,false);assert.equal(g.s.endingSeen,false);assert.equal(g.s.graduationSeen,false);assert.equal(g.s.x,4870);assert.equal(new Adventure(finalTestCheckpoint(null)).s.playerName,'수호대원');
});
