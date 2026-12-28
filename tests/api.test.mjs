import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {fresh,FISH_WINDOW} from '../docs/game.mjs';
test('Edge Function handler: authentication, creation, server authority, revision conflict, separate accounts (mock REST)',async()=>{
 const token='111:FAKE', env={SUPABASE_URL:'https://example.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake-key',BOT_TOKEN:token};
 let handle;const nativeFetch=globalThis.fetch,rows=new Map(),listings=new Map();
 globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handle=fn;}};
 globalThis.fetch=async(input,opts)=>{
 const u=new URL(input),id=u.searchParams.get('telegram_id')?.slice(3),rev=u.searchParams.get('revision')?.slice(3);
 assert.equal(opts.headers.Authorization,'Bearer fake-key');
 if(u.pathname.includes('/rpc/')){const body=JSON.parse(opts.body);if(u.pathname.endsWith('/market_browse'))return Response.json([...listings.values()].filter(x=>x.status==='listed').map(x=>({...x,isMine:String(x.seller)===String(body.p_viewer)})));if(u.pathname.endsWith('/market_list_item')){assert.equal(String(body.p_seller),'104');if(body.p_price_stars<1)return Response.json({message:'invalid price'},{status:400});const row=rows.get(String(body.p_seller));if(row.revision!==body.p_expected_revision)return Response.json({message:'revision conflict'},{status:400});const idx=row.state.extras.finds.findIndex(x=>x.instanceId===body.p_instance);if(idx<0)return Response.json({message:'item unavailable'},{status:400});const item=row.state.extras.finds.splice(idx,1)[0],listing={id:'listing-1',itemId:item.itemId,priceStars:body.p_price_stars,status:'listed',seller:body.p_seller};row.revision++;row.state.revision=row.revision;listings.set(listing.id,listing);return Response.json(listing);}if(u.pathname.endsWith('/market_cancel_listing')){const row=rows.get(String(body.p_seller)),listing=listings.get(body.p_listing);if(!listing||String(listing.seller)!==String(body.p_seller))return Response.json({message:'listing unavailable'},{status:400});if(row.revision!==body.p_expected_revision)return Response.json({message:'revision conflict'},{status:400});row.state.extras.finds.push({instanceId:'00000000-0000-4000-8000-000000000001',itemId:listing.itemId,source:'fishing',obtainedAt:Date.now()});row.revision++;row.state.revision=row.revision;listing.status='cancelled';return Response.json({id:listing.id,status:'cancelled'});}throw Error('unknown rpc');}
 if(opts.method==='GET')return Response.json(rows.has(id)?[structuredClone(rows.get(id))]:[]);
 const body=JSON.parse(opts.body);
 if(opts.method==='POST'){if(!rows.has(body.telegram_id))rows.set(body.telegram_id,body);return new Response(null,{status:201});}
 if(opts.method==='PATCH'){const row=rows.get(id);if(!row||String(row.revision)!==rev)return Response.json([]);rows.set(id,{...row,...body});return Response.json([rows.get(id)]);}
 throw Error('bad mock');
 };
 function init(id){const fields={auth_date:String(Math.floor(Date.now()/1000)),user:JSON.stringify({id})};const check='auth_date='+fields.auth_date+'\nuser='+fields.user;const secret=createHmac('sha256','WebAppData').update(token).digest();return new URLSearchParams({...fields,hash:createHmac('sha256',secret).update(check).digest('hex')}).toString();}
 async function call(action,initData=init(101)){const res=await handle(new Request('https://example.invalid',{method:'POST',body:JSON.stringify({initData,action:{clientVersion:"0.5.0",...action}})}));return [res.status,await res.json()];}
 try{
 await import('../supabase/functions/pet-api/index.ts');
 assert.equal((await call({type:'load'},'fake'))[0],401);
 let [status,result]=await call({type:'load'});assert.equal(status,200);assert.equal(result.state.coins,100);
 [status,result]=await call({type:'feed',petId:'fox',coins:999999,expectedRevision:0});assert.equal(status,200);assert.equal(result.state.coins,90);
 assert.equal((await call({type:'feed',petId:'fox',expectedRevision:0}))[0],409);
 assert.equal((await call({type:'grantCoins',expectedRevision:1}))[0],400);
 [status,result]=await call({type:'load'},init(102));assert.equal(result.state.coins,100);
 assert.equal((await call({type:'gather',expectedRevision:1}))[1].state.coins,110);
 assert.equal((await call({type:'gather',expectedRevision:2}))[0],400);
 assert.equal(rows.size,2);
 const old=fresh();delete old.farm;delete old.daily;delete old.islandLevel;delete old.extras;delete old.world;delete old.journey;old.revision=5;old.coins=60;
 rows.set('103',{telegram_id:'103',state:old,revision:5});
 const legacyInit=init(103);
 let load=await call({type:'load'},legacyInit);assert.equal(load[1].state.coins,60);assert.equal(load[1].state.farm.plots.length,2);assert.equal(rows.get('103').state.farm,undefined);
 let planted=await call({type:'plant',cropId:'apple',plot:0,expectedRevision:5},legacyInit);assert.equal(planted[0],200);assert.equal(planted[1].state.coins,55);
 assert.equal((await call({type:'harvest',plot:0,expectedRevision:6},legacyInit))[0],400);
 rows.get('103').state.farm.plots[0].readyAt=Date.now()-1;
 let harvested=await call({type:'harvest',plot:0,expectedRevision:6},legacyInit);assert.equal(harvested[1].state.farm.food,1);assert.equal(harvested[1].state.coins,67);
 assert.equal((await call({type:'harvest',plot:0,expectedRevision:7},legacyInit))[0],400);
 assert.equal((await call({type:'feed_crop',petId:'fox',expectedRevision:7},legacyInit))[1].state.farm.food,0);
 assert.equal((await call({type:'claim',questId:'feed',expectedRevision:8},legacyInit))[0],400);
 rows.get('103').state.coins=500;
 assert.equal((await call({type:'upgrade',expectedRevision:8},legacyInit))[1].state.farm.plots.length,3);
 assert.equal((await call({type:'unlock',petId:'cat',expectedRevision:9},legacyInit))[1].state.selected,'cat');
 assert.equal((await call({type:'load',clientVersion:'0.1.0'},legacyInit))[0],409);
 assert.equal((await call({type:'load'},legacyInit))[1].state.selected,'cat');
 rows.get('103').state.coins=500;
 assert.equal((await call({type:'start_egg',petId:'rabbit',expectedRevision:10},legacyInit))[0],200);
 assert.equal((await call({type:'hatch',expectedRevision:11},legacyInit))[0],400);
 rows.get('103').state.extras.egg.readyAt=Date.now()-1;
 assert.equal((await call({type:'hatch',expectedRevision:11},legacyInit))[1].state.selected,'rabbit');
 assert.equal((await call({type:'buy_item',itemId:'bow',expectedRevision:12},legacyInit))[0],200);
 assert.equal((await call({type:'equip',petId:'rabbit',itemId:'bow',expectedRevision:13},legacyInit))[1].state.extras.equipped.rabbit,'bow');
 assert.equal((await call({type:'buy_item',itemId:'crown',clientVersion:'0.2.0',expectedRevision:14},legacyInit))[0],409);
 assert.equal((await call({type:'load',clientVersion:'0.2.0'},legacyInit))[0],200);
 rows.get('103').state.coins=800;
 assert.equal((await call({type:'build_house',expectedRevision:14},legacyInit))[1].state.world.house,1);
 assert.equal((await call({type:'open_area',areaId:'forest',expectedRevision:15},legacyInit))[1].state.world.area,'forest');
 assert.equal((await call({type:'play_start',clientVersion:'0.3.0',expectedRevision:16},legacyInit))[0],409);
 let play=await call({type:'play_start',expectedRevision:16},legacyInit);
 const seq=play[1].state.world.play.round.sequence;
 assert.equal((await call({type:'play_choose',choice:(seq[0]+1)%4,expectedRevision:17},legacyInit))[0],400);
 for(let i=0;i<3;i++)play=await call({type:'play_choose',choice:seq[i],expectedRevision:17+i},legacyInit);
 assert.equal(play[1].state.world.play.wins,1);
 assert.equal((await call({type:'unlock',petId:'unicorn',expectedRevision:20},legacyInit))[1].state.selected,'unicorn');
 assert.equal((await call({type:'load',clientVersion:'0.3.0'},legacyInit))[0],409);
 assert.equal((await call({type:'care',petId:'unicorn',careId:'brush',clientVersion:'0.4.0',expectedRevision:21},legacyInit))[0],409);
 assert.equal((await call({type:'care',petId:'unicorn',careId:'brush',expectedRevision:21},legacyInit))[1].state.journey.bonds.unicorn.points,5);
 assert.equal((await call({type:'care',petId:'unicorn',careId:'wash',expectedRevision:22},legacyInit))[0],400);
 const pre=rows.get('103').state.coins;
 assert.equal((await call({type:'adventure_start',petId:'unicorn',adventureId:'meadow',expectedRevision:22},legacyInit))[1].state.coins,pre);
 assert.equal((await call({type:'adventure_claim',expectedRevision:23},legacyInit))[0],400);
 rows.get('103').state.journey.trip.readyAt=Date.now()-1;
 assert.equal((await call({type:'adventure_claim',expectedRevision:23},legacyInit))[1].state.coins,pre+25);
 assert.equal((await call({type:'adventure_claim',expectedRevision:24},legacyInit))[0],400);
 assert.equal((await call({type:'achievement_claim',achievementId:'first_trip',expectedRevision:24},legacyInit))[1].state.coins,pre+45);
 assert.equal((await call({type:'journey_claim',questId:'adventure',expectedRevision:25},legacyInit))[1].state.coins,pre+70);
 assert.equal((await call({type:'load',clientVersion:'0.4.0'},legacyInit))[0],200);
 const fisherInit=init(104);assert.equal((await call({type:'fish_start',clientVersion:'0.8.0',expectedRevision:0},fisherInit))[0],409);let fishing=await call({type:'fish_start',clientVersion:'0.9.0',expectedRevision:0},fisherInit);assert.equal(fishing[0],200);assert.equal(fishing[1].state.world.fishing.casts,1);rows.get('104').state.world.fishing.round.biteAt=Date.now()-1;rows.get('104').state.world.fishing.round.expiresAt=rows.get('104').state.world.fishing.round.biteAt+FISH_WINDOW;fishing=await call({type:'fish_pull',clientVersion:'0.9.0',expectedRevision:1},fisherInit);assert.equal(fishing[0],200);assert.equal(fishing[1].state.world.fishing.catches,1);
 fishing=await call({type:'fish_start',clientVersion:'1.1.0',expectedRevision:2},fisherInit);assert.equal(fishing[0],200);rows.get('104').state.world.fishing.round.biteAt=Date.now()-1;rows.get('104').state.world.fishing.round.expiresAt=rows.get('104').state.world.fishing.round.biteAt+FISH_WINDOW;fishing=await call({type:'fish_pull',clientVersion:'1.1.0',expectedRevision:3,rareRoll:0,instanceId:'attacker-controlled'},fisherInit);assert.equal(fishing[0],200);assert.ok(fishing[1].state.extras.finds.every(x=>x.instanceId!=='attacker-controlled'));rows.get('104').state.extras.finds=[{instanceId:'00000000-0000-4000-8000-000000000001',itemId:'moon-pearl',source:'fishing',obtainedAt:Date.now()}];assert.equal((await call({type:'load',clientVersion:'0.9.0'},fisherInit))[0],409);
 assert.equal((await call({type:'market_browse',clientVersion:'1.1.0'},fisherInit))[0],409);let market=await call({type:'market_browse',clientVersion:'1.2.0'},fisherInit);assert.equal(market[0],200,JSON.stringify(market));assert.deepEqual(market[1].listings,[]);market=await call({type:'market_list',clientVersion:'1.2.0',instanceId:'00000000-0000-4000-8000-000000000001',priceStars:25,expectedRevision:4},fisherInit);assert.equal(market[0],200,JSON.stringify(market));assert.equal(market[1].state.revision,5);assert.equal(market[1].state.extras.finds.length,0);assert.equal((await call({type:'market_list',clientVersion:'1.2.0',instanceId:'00000000-0000-4000-8000-000000000001',priceStars:25,expectedRevision:5},fisherInit))[0],409);market=await call({type:'market_browse',clientVersion:'1.2.0'},fisherInit);assert.equal(market[1].listings[0].isMine,true);market=await call({type:'market_cancel',clientVersion:'1.2.0',listingId:'listing-1',expectedRevision:5},fisherInit);assert.equal(market[0],200);assert.equal(market[1].state.revision,6);assert.equal(market[1].state.extras.finds.length,1);market=await call({type:'market_list',clientVersion:'1.2.0',instanceId:'00000000-0000-4000-8000-000000000001',priceStars:30,expectedRevision:6},fisherInit);assert.equal(market[0],200);assert.equal(market[1].state.revision,7);assert.equal(market[1].state.extras.finds.length,0);assert.equal((await call({type:'load',clientVersion:'1.3.0'},fisherInit))[0],200);assert.equal((await call({type:'market_browse',clientVersion:'1.3.0'},fisherInit))[0],200);
 const weeklyInit=init(105);let weekly=await call({type:'load',clientVersion:'1.4.0'},weeklyInit);assert.equal(weekly[0],200);rows.get('105').state.journey.weekly.claims=4;rows.get('105').state.daily.counts.feed=2;assert.equal((await call({type:'claim',questId:'feed',clientVersion:'1.3.0',expectedRevision:0,rareRoll:0,instanceId:'attacker-controlled'},weeklyInit))[0],409);weekly=await call({type:'claim',questId:'feed',clientVersion:'1.4.0',expectedRevision:0,rareRoll:0,instanceId:'attacker-controlled'},weeklyInit);assert.equal(weekly[0],200);assert.equal(weekly[1].state.journey.weekly.rewardClaimed,true);assert.equal(weekly[1].state.extras.finds.length,1);assert.equal(weekly[1].state.extras.finds[0].source,'quest');assert.notEqual(weekly[1].state.extras.finds[0].instanceId,'attacker-controlled');
 }finally{globalThis.fetch=nativeFetch;delete globalThis.Deno;}
});
