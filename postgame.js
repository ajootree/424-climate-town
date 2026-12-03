// Postgame games own their physics and resources; village blessings never enter these runs.
export const POSTGAME_RULES={speed:190,jump:690,gravity:1600,bossHp:720,bossSlamRadius:300,energy:160,hearts:8,energyRegen:18};
const pgClamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function pgPlayer(x,y){return {x,y,vx:0,vy:0,dir:1,onGround:true,attack:0,cooldown:0,invincible:0,distance:0};}
export class BossTrial{
 constructor(chapter){this.chapter=pgClamp(Math.floor(chapter)||0,0,4);this.runTime=0;this.status='running';this.hp=8;this.energy=160;this.player=pgPlayer(460,568);this.boss={x:1380,y:568,hp:720,max:720,phase:'rest',phaseT:0,turn:0,hit:0};this.magic=[];this.floaters=[];}
 jump(){if(this.status==='running'&&this.player.onGround){this.player.vy=-690;this.player.onGround=false;return true;}return false;}
 hurt(){if(this.player.invincible>0||this.status!=='running')return false;this.hp--;this.player.invincible=1.7;if(this.hp<=0)this.status='failed';return true;}
 attack(skill=false){const p=this.player,b=this.boss,cost=skill?25:10;if(this.status!=='running'||p.cooldown>0||this.energy<cost)return false;this.energy-=cost;p.cooldown=skill?.8:.32;p.attack=skill?.4:.22;const hit=Math.abs(b.x-p.x)<(skill?180:125)+90&&Math.abs(b.y-p.y)<210&&(b.x-p.x)*p.dir>-90;if(hit){const damage=skill?30:10;b.hp=Math.max(0,b.hp-damage);b.hit=.22;this.floaters.push({x:b.x,y:b.y-190,t:.7,text:String(damage)});if(!b.hp){this.status='cleared';this.magic=[];}}return hit;}
 update(dt,axis=0){if(this.status!=='running')return;dt=pgClamp(dt,0,.04);this.runTime+=dt;const p=this.player,b=this.boss;p.cooldown=Math.max(0,p.cooldown-dt);p.attack=Math.max(0,p.attack-dt);p.invincible=Math.max(0,p.invincible-dt);this.energy=Math.min(160,this.energy+18*dt);p.vx=pgClamp(axis,-1,1)*190;if(Math.abs(axis)>.1)p.dir=axis>0?1:-1;const before=p.x;p.x=pgClamp(p.x+p.vx*dt,120,2080);p.distance+=Math.abs(p.x-before);p.vy+=1600*dt;p.y+=p.vy*dt;if(p.y>=568){p.y=568;p.vy=0;p.onGround=true;}b.hit=Math.max(0,b.hit-dt);b.phaseT+=dt;
  if(b.phase==='rest'&&b.phaseT>=2.1){b.phaseT=0;if(b.turn++%2===0){b.phase='cast';const x=pgClamp(p.x,180,2020),targets=b.hp<=b.max/2?[x,x-210,x+210]:[x];this.magic=targets.map(x=>({x:pgClamp(x,180,2020),y:128,phase:'warn',t:0,hit:false}));}else b.phase='warn';}
  else if(b.phase==='cast'&&b.phaseT>=2.85){b.phase='rest';b.phaseT=0;}
  else if(b.phase==='warn'&&b.phaseT>=1.1){b.phase='strike';b.phaseT=0;}
  else if(b.phase==='strike'){if(Math.abs(p.x-b.x)<POSTGAME_RULES.bossSlamRadius&&p.y>498)this.hurt();if(b.phaseT>=.3){b.phase='rest';b.phaseT=0;}}
  if(Math.abs(p.x-b.x)<38&&Math.abs(p.y-b.y)<85)this.hurt();
  for(const m of this.magic){m.t+=dt;if(m.phase==='warn'){if(m.t>=1.6){m.phase='fall';m.t=0;}continue;}if(m.phase==='fall'){const prev=m.y;m.y=128+440*Math.min(1,m.t/.75)**2;if(!m.hit&&Math.abs(p.x-m.x)<44&&m.y>=p.y-92&&prev-42<=p.y){this.hurt();m.hit=true;}if(m.t>=.75){m.phase='impact';m.t=0;if(!m.hit&&Math.abs(p.x-m.x)<62&&p.y>498){this.hurt();m.hit=true;}}}}
  this.magic=this.magic.filter(m=>m.phase!=='impact'||m.t<.4);for(const f of this.floaters){f.t-=dt;f.y-=25*dt;}this.floaters=this.floaters.filter(f=>f.t>0);
 }
 result(){return {kind:'boss',chapter:this.chapter,cleared:this.status==='cleared',time:Math.round(this.runTime*100)/100,hearts:this.hp};}
}
export class EndlessRoad{
 constructor(seed=Date.now()){this.runTime=0;this.status='running';this.lane=1;this.visualLane=1;this.passed=0;this.events=[];this.nextSpawn=.8;this.seed=seed>>>0;this.distance=0;}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 step(dir){if(this.status==='running')this.lane=pgClamp(this.lane+Math.sign(dir),0,2);}
 update(dt){if(this.status!=='running')return;dt=pgClamp(dt,0,.04);this.runTime+=dt;this.distance=Math.floor(this.runTime*22);this.visualLane+=(this.lane-this.visualLane)*Math.min(1,dt*13);
  while(this.runTime>=this.nextSpawn){const index=this.passed+this.events.filter(e=>!e.checked).length;this.events.push({start:this.nextSpawn,travel:Math.max(2.2,3.8-this.runTime/75),safe:Math.floor(this.random()*3),checked:false,art:index%2?'routeBranch':'routeBarrier'});this.nextSpawn+=Math.max(1.25,1.9-this.runTime/120);}
  for(const e of this.events){if(e.checked||this.runTime<e.start+e.travel)continue;e.checked=true;if(this.lane!==e.safe){this.status='failed';return;}this.passed++;}this.events=this.events.filter(e=>this.runTime<e.start+e.travel+.5);
 }
 result(){return {kind:'road',distance:this.distance,passed:this.passed,time:Math.round(this.runTime*100)/100};}
}
export const CLIMB_COURSE={edition:2,total:120,stages:5,perStage:24,checkpointEvery:12};
export class SkyClimb{
 constructor(){
  this.total=CLIMB_COURSE.total;this.checkpointEvery=CLIMB_COURSE.checkpointEvery;this.runTime=0;this.status='running';this.player=pgPlayer(220,590);this.cameraY=0;this.maxHeight=0;this.highestPlatform=0;this.gems=0;this.falls=0;this.jumpBuffer=0;this.coyote=.12;
  this.platforms=[{x:0,y:590,w:920,index:0,checkpoint:true,stage:0}];let center=220,y=590;
  const widths=[184,150,118,92,72],rises=[84,94,102,110,116],widthPattern=[0,-16,12,-24,-8,4],risePattern=[0,8,-8,12,-4,6],turns=[1,1,-1,1,-1,-1,1,-1,1,1,-1,-1],offsets=[130,158,112,174,142,165,124,153,108,169,137,160];
  for(let i=1;i<=this.total;i++){
   const stage=Math.floor((i-1)/24),checkpoint=i%this.checkpointEvery===0,w=checkpoint?270:widths[stage]+widthPattern[(i-1)%6],rise=rises[stage]+risePattern[(i-1)%6],prev=this.platforms[i-1];
   // Plan for 25fps semi-implicit physics, with landing room on both ledges.
   const safeJump=690-1600*.04/2,flight=(safeJump+Math.sqrt(safeJump**2-3200*rise))/1600,maxShift=prev.w/2+w/2+190*flight-30;
   const desired=prev.checkpoint&&i>1?230+((i/12|0)%2)*18:offsets[(i-1)%12]+stage*3,shift=Math.min(desired,maxShift),direction=turns[(i-1)%12],left=w/2+32,right=920-w/2-32;
   let next=i===1?220:center+direction*shift;if(next<left||next>right)next=center-direction*shift;center=pgClamp(next,left,right);y-=rise;
   this.platforms.push({x:center-w/2,y,w,index:i,checkpoint,stage});
  }
  this.goalHeight=Math.round((590-y)/10);this.items=this.platforms.slice(1).map(p=>({x:p.x+p.w/2,y:p.y-50,index:p.index,collected:false}));this.checkpoint=this.platforms[0];this.checkpointX=220;this.pickups=[];
 }
 get stage(){return Math.min(4,Math.floor(this.highestPlatform/24));}

 jump(){if(this.status!=='running')return false;if(this.player.onGround||this.coyote>0){this.player.vy=-690;this.player.onGround=false;this.coyote=0;this.jumpBuffer=0;return true;}this.jumpBuffer=.13;return false;}
 respawn(){this.falls++;const p=this.player,spot=this.checkpoint;p.x=this.checkpointX;p.y=spot.y;p.vy=0;p.vx=0;p.onGround=true;p.invincible=1.2;this.coyote=.12;this.jumpBuffer=0;this.cameraY=Math.min(0,p.y-440);}
 update(dt,axis=0){if(this.status!=='running')return;dt=pgClamp(dt,0,.04);this.runTime+=dt;const p=this.player;this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);this.coyote=p.onGround?.12:Math.max(0,this.coyote-dt);p.invincible=Math.max(0,p.invincible-dt);p.vx=pgClamp(axis,-1,1)*190;if(Math.abs(axis)>.1)p.dir=axis>0?1:-1;const oldX=p.x,prev=p.y;p.x=pgClamp(p.x+p.vx*dt,24,896);p.distance+=Math.abs(p.x-oldX);p.vy+=1600*dt;p.y+=p.vy*dt;p.onGround=false;
  for(const plat of this.platforms){if(p.vy>=0&&prev<=plat.y+3&&p.y>=plat.y&&p.x>=plat.x-13&&p.x<=plat.x+plat.w+13){p.y=plat.y;p.vy=0;p.onGround=true;this.coyote=.12;this.highestPlatform=Math.max(this.highestPlatform,plat.index);if(plat.checkpoint&&plat.index>this.checkpoint.index){this.checkpoint=plat;this.checkpointX=plat.x+plat.w/2;}break;}}
  for(const item of this.items)if(!item.collected&&Math.abs(p.x-item.x)<47&&p.y>=item.y-15&&p.y<=item.y+95){item.collected=true;this.gems++;this.pickups.push({x:item.x,y:item.y,t:.8});}
  const summit=this.platforms[this.total];if(p.onGround&&p.y===summit.y&&Math.abs(p.x-summit.x-summit.w/2)<42)this.status='cleared';
  this.maxHeight=Math.max(this.maxHeight,Math.round((590-p.y)/10));if(this.status==='running'&&p.y>this.cameraY+840)this.respawn();if(p.onGround&&this.jumpBuffer>0)this.jump();const target=Math.min(0,p.y-385);if(target<this.cameraY)this.cameraY+=(target-this.cameraY)*Math.min(1,dt*8);for(const pick of this.pickups){pick.t-=dt;pick.y-=45*dt;}this.pickups=this.pickups.filter(i=>i.t>0);
 }
 result(){return {kind:'climb',course:CLIMB_COURSE.edition,total:this.total,cleared:this.status==='cleared',height:this.maxHeight,gems:this.gems,falls:this.falls,time:Math.round(this.runTime*100)/100};}
}
