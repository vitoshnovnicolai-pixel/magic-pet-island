import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {fresh} from '../docs/game.mjs';
test('Edge Function handler: authentication, creation, server authority, revision conflict, separate accounts (mock REST)',async()=>{
 const token='111:FAKE', env={SUPABASE_URL:'https://example.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake-key',BOT_TOKEN:token};
 let handle;const nativeFetch=globalThis.fetch,rows=new Map();
 globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handle=fn;}};
 globalThis.fetch=async(input,opts)=>{
 const u=new URL(input),id=u.searchParams.get('telegram_id')?.slice(3),rev=u.searchParams.get('revision')?.slice(3);
 assert.equal(opts.headers.Authorization,'Bearer fake-key');
 if(opts.method==='GET')return Response.json(rows.has(id)?[structuredClone(rows.get(id))]:[]);
 const body=JSON.parse(opts.body);
 if(opts.method==='POST'){if(!rows.has(body.telegram_id))rows.set(body.telegram_id,body);return new Response(null,{status:201});}
 if(opts.method==='PATCH'){const row=rows.get(id);if(!row||String(row.revision)!==rev)return Response.json([]);rows.set(id,{...row,...body});return Response.json([rows.get(id)]);}
 throw Error('bad mock');
 };
 function init(id){const fields={auth_date:String(Math.floor(Date.now()/1000)),user:JSON.stringify({id})};const check='auth_date='+fields.auth_date+'\nuser='+fields.user;const secret=createHmac('sha256','WebAppData').update(token).digest();return new URLSearchParams({...fields,hash:createHmac('sha256',secret).update(check).digest('hex')}).toString();}
 async function call(action,initData=init(101)){const res=await handle(new Request('https://example.invalid',{method:'POST',body:JSON.stringify({initData,action})}));return [res.status,await res.json()];}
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
 }finally{globalThis.fetch=nativeFetch;delete globalThis.Deno;}
});
