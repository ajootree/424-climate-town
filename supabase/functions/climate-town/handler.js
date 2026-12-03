const jsonHeaders={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
const normalize=value=>String(value||'').normalize('NFKC').trim().toLocaleLowerCase('ko-KR');
export async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join('');}
export async function accountEmail(school,nickname){return await digest(`climate-town-v1:${school.office}:${school.code}:${normalize(nickname)}`)+'@climate-town.invalid';}
export async function pinAuthPassword(email,pin,secret){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(`climate-town-pin-v1:${email}:${pin}`));return Array.from(new Uint8Array(signature),n=>n.toString(16).padStart(2,'0')).join('');}
export function createHandler({url,anonKey,serviceKey,fetcher=fetch,origins=['https://ajootree.github.io','http://localhost:3000']}){
 const allowed=new Set(origins),schoolCache=new Map();let pinSecret=null;
 return async function handle(req){
  const origin=req.headers.get('origin'),cors={...jsonHeaders,...(origin&&allowed.has(origin)?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,content-type,apikey','Access-Control-Allow-Methods':'POST,OPTIONS'}:{})};
  const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
  if(origin&&!allowed.has(origin))return reply({code:'origin',message:'이 게임 주소에서는 연결할 수 없어요.'},403);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply({message:'POST only'},405);
  const upstream=async(path,{method='GET',body,token,admin=false}={})=>{const headers={apikey:admin?serviceKey:anonKey,Authorization:'Bearer '+(token||(admin?serviceKey:anonKey)),'Content-Type':'application/json'};const r=await fetcher(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});const data=await r.json().catch(()=>({}));return {ok:r.ok,status:r.status,data};};
  try{
   const raw=await req.text();if(new TextEncoder().encode(raw).length>270000)return reply({message:'저장 내용이 너무 커요.'},413);let body;try{body=JSON.parse(raw);}catch{return reply({message:'잘못된 요청이에요.'},400);}
   const getPinSecret=async()=>{if(!pinSecret){const r=await upstream('/rest/v1/ct_pin_secret?id=eq.1&select=secret',{admin:true});if(!r.ok||typeof r.data?.[0]?.secret!=='string'||r.data[0].secret.length<64)throw Error('PIN service unavailable');pinSecret=r.data[0].secret;}return pinSecret;};
   if(body.action==='pin-login'){
    const school=body.school,nickname=String(body.nickname||'').normalize('NFKC').trim(),pin=body.password;
    if(!/^[A-Z]\d{2}$/.test(school?.office)||!/^\d{6,10}$/.test(school?.code)||!/^[가-힣a-zA-Z0-9_-]{2,8}$/.test(nickname)||typeof pin!=='string'||!/^\d{4}$/.test(pin))return reply({message:'학교·닉네임과 숫자 4자리 비밀번호를 확인해 주세요.'},400);
    const email=await accountEmail(school,nickname),rate=await upstream('/rest/v1/rpc/ct_take_rate',{method:'POST',admin:true,body:{p_key:'pin-login:'+await digest(email),p_limit:8,p_seconds:900}});
    if(!rate.ok)return reply({message:'로그인 서버에 연결하지 못했어요. 다시 시도해 주세요.'},503);
    if(rate.data!==true)return reply({message:'로그인 시도가 많아요. 15분 뒤 다시 시도해 주세요.'},429);
    const password=await pinAuthPassword(email,pin,await getPinSecret()),auth=await upstream('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
    if(!auth.ok)return reply({message:auth.status===429?'잠시 기다렸다가 다시 로그인해 주세요.':'학교·닉네임·비밀번호를 확인해 주세요.'},auth.status===429?429:401);
    if(auth.data.user?.app_metadata?.game_id!=='climate-town-v1')return reply({message:'마을수호대 계정으로 로그인해 주세요.'},403);
    return reply({session:auth.data});
   }
   if(body.action==='register'){
    const school=body.school,nickname=String(body.nickname||'').normalize('NFKC').trim(),password=body.password;
    if(!/^[A-Z]\d{2}$/.test(school?.office)||!/^\d{6,10}$/.test(school?.code)||!/^[가-힣a-zA-Z0-9_-]{2,8}$/.test(nickname)||typeof password!=='string'||!/^\d{4}$/.test(password)||body.confirmPassword!==password||body.acknowledged!==true)return reply({message:'학교·닉네임·비밀번호를 확인해 주세요.'},400);
    const ip=req.headers.get('x-forwarded-for')?.split(',').pop()?.trim()||'unknown',bucket='register:'+await digest(ip),rate=await upstream('/rest/v1/rpc/ct_take_rate',{method:'POST',admin:true,body:{p_key:bucket,p_limit:120,p_seconds:3600}});
    if(!rate.ok)return reply({message:'등록 서버를 준비하고 있어요. 잠시 후 다시 시도해 주세요.'},503);
    if(rate.data!==true)return reply({message:'등록 요청이 많아요. 잠시 후 다시 시도해 주세요.'},429);
    const schoolKey=school.office+':'+school.code;let verified=schoolCache.get(schoolKey);
    if(!verified||verified.until<Date.now()){
     const query=new URLSearchParams({Type:'json',pIndex:'1',pSize:'5',ATPT_OFCDC_SC_CODE:school.office,SD_SCHUL_CODE:school.code});const r=await fetcher('https://open.neis.go.kr/hub/schoolInfo?'+query,{signal:AbortSignal.timeout(10000)});const data=await r.json();const row=data.schoolInfo?.[1]?.row?.find(x=>x.ATPT_OFCDC_SC_CODE===school.office&&x.SD_SCHUL_CODE===school.code);if(!r.ok||!row)return reply({message:'실제 학교를 확인하지 못했어요. 학교를 다시 검색해 주세요.'},400);verified={name:row.SCHUL_NM,region:row.LCTN_SC_NM,until:Date.now()+21600000};schoolCache.set(schoolKey,verified);
    }
    const email=await accountEmail(school,nickname),authPassword=await pinAuthPassword(email,password,await getPinSecret()),created=await upstream('/auth/v1/admin/users',{method:'POST',admin:true,body:{email,password:authPassword,email_confirm:true,app_metadata:{game_id:'climate-town-v1',credential_version:'pin-v1'}}});
    if(!created.ok)return reply({message:created.data.code==='email_exists'||created.data.code==='email_address_not_authorized'||created.data.msg?.includes('already')?'이 학교에서 이미 쓰는 닉네임이에요. 다른 닉네임을 골라 주세요.':'등록하지 못했어요. 비밀번호를 확인하거나 잠시 후 다시 시도해 주세요.'},created.status===429?429:409);
    const id=(created.data.user||created.data).id;if(!id)throw Error('missing user');
    const inserted=await upstream('/rest/v1/ct_players',{method:'POST',admin:true,body:{user_id:id,school_office:school.office,school_code:school.code,school_name:verified.name,school_region:verified.region,nickname,nickname_key:normalize(nickname)}});
    if(!inserted.ok){await upstream('/auth/v1/admin/users/'+id,{method:'DELETE',admin:true});return reply({message:'등록을 마치지 못했어요. 잠시 후 다시 시도해 주세요.'},503);}
    return reply({registered:true},201);
   }
   const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];if(!token)return reply({message:'다시 로그인해 주세요.'},401);
   const auth=await upstream('/auth/v1/user',{token});const user=auth.data;if(!auth.ok)return reply({message:'로그인이 만료됐어요. 다시 로그인해 주세요.'},401);
   if(user.app_metadata?.game_id!=='climate-town-v1')return reply({message:'마을수호대 계정으로 로그인해 주세요.'},403);
   const profileResult=await upstream('/rest/v1/ct_players?user_id=eq.'+encodeURIComponent(user.id)+'&select=user_id,nickname,school_name,school_region,school_office,school_code',{token});const row=profileResult.data?.[0];if(!profileResult.ok||!row)return reply({message:'수호대원 등록 정보를 찾지 못했어요.'},403);
   const profile={id:user.id,nickname:row.nickname,school:{name:row.school_name,region:row.school_region,office:row.school_office,code:row.school_code}};
   if(body.action==='load'){
    const saved=await upstream('/rest/v1/ct_saves?user_id=eq.'+encodeURIComponent(user.id)+'&select=state,revision,updated_at',{token});if(!saved.ok)return reply({message:'모험을 불러오지 못했어요. 다시 시도해 주세요.'},503);return reply({profile,state:saved.data?.[0]?.state||null,revision:saved.data?.[0]?.revision||0,updatedAt:saved.data?.[0]?.updated_at||null});
   }
   if(body.action==='save'){
    if(!body.state||body.state.version!==1||!Number.isInteger(body.revision)||body.revision<0||!Number.isInteger(body.state.chapter)||body.state.chapter<0||body.state.chapter>4)return reply({message:'저장 내용을 확인하지 못했어요.'},400);
    const state={...body.state,playerName:profile.nickname},saved=await upstream('/rest/v1/rpc/ct_save_checkpoint',{method:'POST',token,body:{p_state:state,p_revision:body.revision}});
    if(!saved.ok)return reply({code:saved.data.code==='PT409'?'conflict':'save',message:saved.data.code==='PT409'?'다른 기기의 새 기록이 있어요. 다시 로그인해 불러와 주세요.':'서버에 저장하지 못했어요. 다시 시도해 주세요.'},saved.data.code==='PT409'?409:503);
    return reply({revision:saved.data[0].revision,updatedAt:saved.data[0].updated_at});
   }
   return reply({message:'알 수 없는 요청이에요.'},400);
  }catch{return reply({message:'서버 연결이 잠깐 끊겼어요. 다시 시도해 주세요.'},503);}
 };
}
