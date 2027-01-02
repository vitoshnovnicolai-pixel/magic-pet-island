import {fresh,valid,apply,normalize,RARE_FARM_FIND_CHANCE,WEEKLY_FIND_GOAL} from '../_shared/game.mjs';
import {verifyInitData} from '../_shared/auth.mjs';

const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
function json(body:unknown, status=200){return Response.json(body,{status,headers:cors});}
const url=Deno.env.get('SUPABASE_URL');
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const token=Deno.env.get('BOT_TOKEN');
async function db(path:string,method='GET',body?:unknown,prefer?:string){
 const res=await fetch(url+'/rest/v1/magic_pet_players'+path,{method,headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 if(!res.ok)throw new Error('database failure');
 if(res.status===204||prefer?.split(',').some(p=>p.trim()==='return=minimal'))return null;
 return await res.json();
}

async function referralDb(table:string,path:string,method='GET',body?:unknown,prefer?:string){
 const res=await fetch(url+'/rest/v1/'+table+path,{method,headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 if(!res.ok)throw new Error('referral database failure');
 if(res.status===204||prefer?.split(',').some(p=>p.trim()==='return=minimal'))return null;
 return await res.json();
}
async function referralInfo(id:string){
 let codes=await referralDb('magic_pet_referral_codes','?owner_telegram_id=eq.'+id+'&select=code&limit=1') as Array<{code:string}>;
 if(!codes.length){const code=crypto.randomUUID().replaceAll('-','').slice(0,16);await referralDb('magic_pet_referral_codes','?on_conflict=owner_telegram_id','POST',{owner_telegram_id:id,code},'resolution=ignore-duplicates,return=minimal');codes=await referralDb('magic_pet_referral_codes','?owner_telegram_id=eq.'+id+'&select=code&limit=1') as Array<{code:string}>;}
 const referrals=await referralDb('magic_pet_referrals','?inviter_telegram_id=eq.'+id+'&select=created_at&order=created_at.desc&limit=100') as Array<{created_at:string}>;
 return {code:codes[0]?.code||'',referrals:referrals.map(r=>({createdAt:r.created_at}))};
}
async function attachReferral(invited:string,initData:string){
 const params=new URLSearchParams(initData),start=params.get('start_param')||'';if(!start.startsWith('ref_'))return;
 const code=start.slice(4);if(!/^[a-f0-9]{16}$/i.test(code))return;
 const rows=await referralDb('magic_pet_referral_codes','?code=eq.'+encodeURIComponent(code)+'&select=owner_telegram_id&limit=1') as Array<{owner_telegram_id:string}>;
 const inviter=rows[0]?.owner_telegram_id;if(!inviter||String(inviter)===invited)return;
 await referralDb('magic_pet_referrals','?on_conflict=invited_telegram_id','POST',{inviter_telegram_id:inviter,invited_telegram_id:invited},'resolution=ignore-duplicates,return=minimal');
}
async function rpc(name:string,args:Record<string,unknown>){
 const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(args)});
 if(!res.ok){let detail='';try{detail=(await res.json()).message||''}catch{};if(detail.includes('revision conflict'))throw new Error('REVISION_CONFLICT');if(detail.includes('item unavailable')||detail.includes('listing unavailable'))throw new Error('ITEM_UNAVAILABLE');throw new Error('market database failure');}
 return await res.json();
}
// Only authenticated Telegram opens; keep analytics failures independent of gameplay.
async function recordVisit(id:string,initData:string,isNew:boolean){
 const start=new URLSearchParams(initData).get('start_param')||'';
 const campaigns:Record<string,string>={src_findmini:'findmini',src_tgfind:'tgfind',src_tgappmarket:'tgappmarket',src_tgappru:'tgappru',src_tgapp:'tgapp',src_telegram:'telegram',src_social:'social'};
 const source=!start?'direct':/^ref_[a-f0-9]{16}$/i.test(start)?'referral':Object.hasOwn(campaigns,start)?campaigns[start]:'other';
 const encoder=new TextEncoder();
 const hmacKey=await crypto.subtle.importKey('raw',encoder.encode(token!),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',hmacKey,encoder.encode('mpi-analytics-v1:'+id)));
 const visitorKey=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const res=await fetch(url+'/rest/v1/rpc/magic_pet_record_visit',{method:'POST',headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_visitor_key:visitorKey,p_source:source,p_is_new:isNew}),signal:AbortSignal.timeout(1500)});
 if(!res.ok)throw new Error('analytics write failed');
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return json({ok:false,error:'Метод не поддерживается'},405);
 if(!url||!key||!token)return json({ok:false,error:'Сервер не настроен'},503);
 let payload;try{const raw=await req.text();if(raw.length>12000)return json({ok:false,error:'Запрос слишком большой'},413);payload=JSON.parse(raw)}catch{return json({ok:false,error:'Некорректный запрос'},400);}
 if(!payload||typeof payload!=='object')return json({ok:false,error:'Некорректный запрос'},400);
 let id;try{id=await verifyInitData(payload.initData,token)}catch{return json({ok:false,error:'Откройте игру заново из Telegram'},401);}
 const action=payload.action;
 if(!action||!['load','gather','feed','feed_crop','unlock','select','plant','harvest','claim','upgrade','start_egg','hatch','buy_item','equip','unequip','place_decor','remove_decor','build_house','rest','open_area','visit_area','play_start','play_choose','match_start','match_flip','match_clear','care','adventure_start','adventure_claim','journey_claim','achievement_claim','craft','fish_start','fish_pull','market_browse','market_list','market_cancel','referral_get'].includes(action.type))return json({ok:false,error:'Неизвестное действие'},400);
 try{
 if(['fish_start','fish_pull'].includes(action.type)&&!['0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рыбалки.'},409);
 const filter='?telegram_id=eq.'+id;
 let rows=await db(filter+'&select=state'),newPlayer=false;
 if(!rows.length){const inserted=await db('?on_conflict=telegram_id','POST',{telegram_id:id,state:fresh(),revision:0},'resolution=ignore-duplicates,return=representation');newPlayer=Array.isArray(inserted)&&inserted.length>0;rows=await db(filter+'&select=state');}
 const state=rows[0]?.state;if(!valid(state))throw new Error('bad data');
 if(newPlayer&&action.type==='load'){try{await attachReferral(id,payload.initData)}catch{}}
 if(action.type==='referral_get'){if(!['1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для приглашения друзей.'},409);const referral=await referralInfo(id);return json({ok:true,state:normalize(state),referral});}
 if(!['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&state.extras?.finds?.length)return json({ok:false,error:'Обновите игру, чтобы безопасно открыть новые находки.'},409);
 if(!['0.2.0','0.3.0','0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&Object.keys(state.pets).some(id=>['cat','axolotl','griffin'].includes(id)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.3.0','0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&['start_egg','hatch','buy_item','equip','unequip','place_decor','remove_decor'].includes(action.type))return json({ok:false,error:'Обновите игру.'},409);
 const newPets=['unicorn','otter','salamander','deer'];
 const crafted=['petal-lantern','crystal-orb','pearl-fountain'];
 if(!['0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&(state.extras?.items?.some(id=>crafted.includes(id))||crafted.includes(state.extras?.decor)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&(Object.keys(state.pets).some(id=>newPets.includes(id))||newPets.includes(state.extras?.egg?.petId)||newPets.includes(action.petId)||['build_house','rest','open_area','visit_area','play_start','play_choose','match_start','match_flip','match_clear'].includes(action.type)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion)&&['care','adventure_start','adventure_claim','journey_claim','achievement_claim'].includes(action.type))return json({ok:false,error:'Обновите игру.'},409);
 if(action.type==='craft'&&action.clientVersion!=='0.6.0'&&!['0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру.'},409);
 if(['match_start','match_flip','match_clear'].includes(action.type)&&!['0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру.'},409);
 if(action.type==='load'){try{await recordVisit(id,payload.initData,newPlayer)}catch{console.warn('Analytics visit not saved');}return json({ok:true,state:normalize(state)});}
 const weekly=normalize(state).journey.weekly,weeklyDropDue=action.type==='claim'&&!weekly.rewardClaimed&&weekly.claims+1>=WEEKLY_FIND_GOAL;
 if(weeklyDropDue&&!['1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру, чтобы получить недельный сундук.'},409);
 if(action.type==='market_browse'){
  if(!['1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рынка предметов.'},409);
  const listings=await rpc('market_browse',{p_viewer:id});return json({ok:true,state:normalize(state),listings});
 }
 if(['market_list','market_cancel'].includes(action.type)){
  if(!['1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рынка предметов.'},409);
  if(action.expectedRevision!==state.revision)return json({ok:false,error:'Прогресс обновился. Повторите действие.'},409);
  try{
   if(action.type==='market_list'){
    if(typeof action.instanceId!=='string'||!Number.isSafeInteger(action.priceStars))return json({ok:false,error:'Выберите находку и целую цену в Stars.'},400);
    await rpc('market_list_item',{p_seller:id,p_expected_revision:state.revision,p_instance:action.instanceId,p_price_stars:action.priceStars});
   }else{
    if(typeof action.listingId!=='string')return json({ok:false,error:'Объявление не найдено.'},400);
    await rpc('market_cancel_listing',{p_seller:id,p_listing:action.listingId,p_expected_revision:state.revision});
   }
  }catch(e){if(e instanceof Error&&e.message==='REVISION_CONFLICT')return json({ok:false,error:'Прогресс обновился. Повторите действие.'},409);if(e instanceof Error&&e.message==='ITEM_UNAVAILABLE')return json({ok:false,error:'Предмет уже выставлен или объявление недоступно.'},409);throw e;}
  const changed=await db(filter+'&select=state');return json({ok:true,state:normalize(changed[0].state)});
 }
 if(action.expectedRevision!==state.revision)return json({ok:false,error:'Прогресс обновился. Повторите действие.'},409);
 const randomDrop=['adventure_claim','fish_pull'].includes(action.type)&&['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0'].includes(action.clientVersion),farmDrop=action.type==='harvest'&&['1.3.0','1.4.0','1.5.0'].includes(action.clientVersion);
 const dropOptions=randomDrop||farmDrop||weeklyDropDue?{rareRoll:crypto.getRandomValues(new Uint32Array(1))[0]/0x100000000,instanceId:crypto.randomUUID(),...(farmDrop?{findChance:RARE_FARM_FIND_CHANCE}:{}),...(weeklyDropDue?{findChance:1}:{})}:{};
 let next;try{next=apply(state,action,Date.now(),dropOptions)}catch(e){return json({ok:false,error:e instanceof Error?e.message:'Действие недоступно'},400);}
 const changed=await db(filter+'&revision=eq.'+state.revision,'PATCH',{state:next,revision:next.revision,updated_at:new Date().toISOString()},'return=representation');
 if(!changed.length)return json({ok:false,error:'Прогресс обновился. Повторите действие.'},409);
 return json({ok:true,state:next});
 }catch{return json({ok:false,error:'Ошибка сохранения. Попробуйте позже.'},500);}
});
