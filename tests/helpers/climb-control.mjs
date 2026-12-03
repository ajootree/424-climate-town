// Digital keyboard controller used to verify the whole course, including edge take-offs.
export function climbInput(run,control={},dt=.04){
 const p=run.player,dead=Math.max(3,190*dt*.55),axisTo=x=>Math.abs(x-p.x)<=dead?0:Math.sign(x-p.x);
 if(p.onGround){const here=run.platforms.find(plat=>Math.abs(plat.y-p.y)<.01);if(!here)return {axis:0,jump:false};const item=run.items.find(item=>item.index===here.index&&!item.collected);if(item&&Math.abs(item.x-p.x)>25)return {axis:axisTo(item.x),jump:false};if(here.index===run.total)return {axis:axisTo(here.x+here.w/2),jump:false};
  const next=run.platforms[here.index+1];control.target=next.index;const center=next.x+next.w/2,rise=here.y-next.y,safeJump=690-1600*.04/2,flight=(safeJump+Math.sqrt(safeJump**2-3200*rise))/1600,reach=190*flight-8,direction=Math.sign(center-p.x)||1;
  const desired=Math.abs(center-p.x)<=reach*.92?p.x:center-direction*reach,launch=Math.max(here.x+18,Math.min(here.x+here.w-18,desired));
  if(Math.abs(p.x-launch)>dead)return {axis:axisTo(launch),jump:false};return {axis:axisTo(center),jump:true};
 }
 const target=run.platforms[control.target||1];return {axis:axisTo(target.x+target.w/2),jump:false};
}
