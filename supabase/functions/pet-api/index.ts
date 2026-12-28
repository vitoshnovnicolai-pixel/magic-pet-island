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
async function rpc(name:string,args:Record<string,unknown>){
 const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(args)});
 if(!res.ok){let detail='';try{detail=(await res.json()).message||''}catch{};if(detail.includes('revision conflict'))throw new Error('REVISION_CONFLICT');if(detail.includes('item unavailable')||detail.includes('listing unavailable'))throw new Error('ITEM_UNAVAILABLE');throw new Error('market database failure');}
 return await res.json();
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return json({ok:false,error:'Метод не поддерживается'},405);
 if(!url||!key||!token)return json({ok:false,error:'Сервер не настроен'},503);
 let payload;try{const raw=await req.text();if(raw.length>12000)return json({ok:false,error:'Запрос слишком большой'},413);payload=JSON.parse(raw)}catch{return json({ok:false,error:'Некорректный запрос'},400);}
 if(!payload||typeof payload!=='object')return json({ok:false,error:'Некорректный запрос'},400);
 let id;try{id=await verifyInitData(payload.initData,token)}catch{return json({ok:false,error:'Откройте игру заново из Telegram'},401);}
 const action=payload.action;
 if(!action||!['load','gather','feed','feed_crop','unlock','select','plant','harvest','claim','upgrade','start_egg','hatch','buy_item','equip','unequip','place_decor','remove_decor','build_house','rest','open_area','visit_area','play_start','play_choose','match_start','match_flip','match_clear','care','adventure_start','adventure_claim','journey_claim','achievement_claim','craft','fish_start','fish_pull','market_browse','market_list','market_cancel'].includes(action.type))return json({ok:false,error:'Неизвестное действие'},400);
 try{
 if(['fish_start','fish_pull'].includes(action.type)&&!['0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рыбалки.'},409);
 const filter='?telegram_id=eq.'+id;
 let rows=await db(filter+'&select=state');
 if(!rows.length){await db('?on_conflict=telegram_id','POST',{telegram_id:id,state:fresh(),revision:0},'resolution=ignore-duplicates,return=minimal');rows=await db(filter+'&select=state');}
 const state=rows[0]?.state;if(!valid(state))throw new Error('bad data');
 if(!['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&state.extras?.finds?.length)return json({ok:false,error:'Обновите игру, чтобы безопасно открыть новые находки.'},409);
 if(!['0.2.0','0.3.0','0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&Object.keys(state.pets).some(id=>['cat','axolotl','griffin'].includes(id)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.3.0','0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&['start_egg','hatch','buy_item','equip','unequip','place_decor','remove_decor'].includes(action.type))return json({ok:false,error:'Обновите игру.'},409);
 const newPets=['unicorn','otter','salamander','deer'];
 const crafted=['petal-lantern','crystal-orb','pearl-fountain'];
 if(!['0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&(state.extras?.items?.some(id=>crafted.includes(id))||crafted.includes(state.extras?.decor)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.4.0','0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&(Object.keys(state.pets).some(id=>newPets.includes(id))||newPets.includes(state.extras?.egg?.petId)||newPets.includes(action.petId)||['build_house','rest','open_area','visit_area','play_start','play_choose','match_start','match_flip','match_clear'].includes(action.type)))return json({ok:false,error:'Обновление игры: закройте и снова откройте Mini App.'},409);
 if(!['0.5.0','0.5.1','0.6.0','0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion)&&['care','adventure_start','adventure_claim','journey_claim','achievement_claim'].includes(action.type))return json({ok:false,error:'Обновите игру.'},409);
 if(action.type==='craft'&&action.clientVersion!=='0.6.0'&&!['0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру.'},409);
 if(['match_start','match_flip','match_clear'].includes(action.type)&&!['0.7.0','0.7.1','0.7.2','0.8.0','0.9.0','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру.'},409);
 if(action.type==='load')return json({ok:true,state:normalize(state)});
 const weekly=normalize(state).journey.weekly,weeklyDropDue=action.type==='claim'&&!weekly.rewardClaimed&&weekly.claims+1>=WEEKLY_FIND_GOAL;
 if(weeklyDropDue&&action.clientVersion!=='1.4.0')return json({ok:false,error:'Обновите игру, чтобы получить недельный сундук.'},409);
 if(action.type==='market_browse'){
  if(!['1.2.0','1.3.0','1.4.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рынка предметов.'},409);
  const listings=await rpc('market_browse',{p_viewer:id});return json({ok:true,state:normalize(state),listings});
 }
 if(['market_list','market_cancel'].includes(action.type)){
  if(!['1.2.0','1.3.0','1.4.0'].includes(action.clientVersion))return json({ok:false,error:'Обновите игру для рынка предметов.'},409);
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
 const randomDrop=['adventure_claim','fish_pull'].includes(action.type)&&['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0'].includes(action.clientVersion),farmDrop=action.type==='harvest'&&['1.3.0','1.4.0'].includes(action.clientVersion);
 const dropOptions=randomDrop||farmDrop||weeklyDropDue?{rareRoll:crypto.getRandomValues(new Uint32Array(1))[0]/0x100000000,instanceId:crypto.randomUUID(),...(farmDrop?{findChance:RARE_FARM_FIND_CHANCE}:{}),...(weeklyDropDue?{findChance:1}:{})}:{};
 let next;try{next=apply(state,action,Date.now(),dropOptions)}catch(e){return json({ok:false,error:e instanceof Error?e.message:'Действие недоступно'},400);}
 const changed=await db(filter+'&revision=eq.'+state.revision,'PATCH',{state:next,revision:next.revision,updated_at:new Date().toISOString()},'return=representation');
 if(!changed.length)return json({ok:false,error:'Прогресс обновился. Повторите действие.'},409);
 return json({ok:true,state:next});
 }catch{return json({ok:false,error:'Ошибка сохранения. Попробуйте позже.'},500);}
});
