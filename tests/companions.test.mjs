import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,apply,normalize,valid,petStage,stageName,EGG_TIME,ITEMS} from '../docs/game.mjs';
const t=Date.parse('2026-12-28T15:00:00Z'), act=(s,type,extra={},now=t)=>apply(s,{type,...extra},now);
test('v0.2 save migration preserves all fields and revision, including crops and quest history',()=>{
 let old=act(fresh(t),'plant',{plot:0,cropId:'apple'});delete old.extras;delete old.world;delete old.journey;
 const snapshot=structuredClone(old),s=normalize(old,t);
 for(const k in old)assert.deepEqual(s[k],old[k]);assert.deepEqual(old,snapshot);assert.deepEqual(s.extras,{egg:null,items:[],equipped:{},decor:null,finds:[]});
});
test('egg reserves known pet, charges once, cannot hatch early or unlock twice',()=>{
 let s=act(fresh(t),'start_egg',{petId:'dragon'});assert.equal(s.coins,40);assert.equal(s.extras.egg.petId,'dragon');assert.equal(s.extras.egg.readyAt,t+EGG_TIME);
 assert.throws(()=>act(s,'hatch',{},t+EGG_TIME-1));assert.throws(()=>act(s,'unlock',{petId:'dragon'}));assert.throws(()=>act(s,'start_egg',{petId:'rabbit'}));
 s=act(JSON.parse(JSON.stringify(s)),'hatch',{},t+EGG_TIME);assert.equal(s.coins,40);assert.equal(s.selected,'dragon');assert.equal(s.extras.egg,null);assert.throws(()=>act(s,'hatch',{},t+EGG_TIME));
});
test('reject egg invalid pet, owned pet or insufficient coins',()=>{
 const s=fresh(t);for(const petId of ['fox','fake','griffin'])assert.throws(()=>act(s,'start_egg',{petId}));
});
test('evolution stages derived from existing XP, no reset',()=>{
 assert.equal(petStage({xp:49}),1);assert.equal(petStage({xp:50}),2);assert.equal(petStage({xp:149}),2);assert.equal(petStage({xp:150}),3);assert.equal(stageName({xp:150}),'Волшебный друг');
 let s=fresh(t);s.pets.fox.xp=40;s=act(s,'feed',{petId:'fox'});assert.equal(petStage(s.pets.fox),2);
});
test('cosmetics purchase, equip, remove, persistence and server price',()=>{
 let s=act(fresh(t),'buy_item',{itemId:'bow',cost:0});assert.equal(s.coins,75);assert.throws(()=>act(s,'buy_item',{itemId:'bow'}));
 s=act(s,'equip',{itemId:'bow',petId:'fox'});assert.equal(s.extras.equipped.fox,'bow');assert.throws(()=>act(s,'equip',{itemId:'bow',petId:'dragon'}));assert.throws(()=>act(s,'equip',{itemId:'crown',petId:'fox'}));
 s=act(s,'unequip',{petId:'fox'});assert.equal(s.extras.equipped.fox,undefined);assert.deepEqual(s.extras.items,['bow']);assert.ok(valid(JSON.parse(JSON.stringify(s))));
});
test('decoration placement is owned, type-checked and removable without deleting inventory',()=>{
 let s=act(fresh(t),'buy_item',{itemId:'lantern'});assert.equal(s.coins,65);assert.throws(()=>act(s,'equip',{petId:'fox',itemId:'lantern'}));assert.throws(()=>act(s,'place_decor',{itemId:'fountain'}));
 s=act(s,'place_decor',{itemId:'lantern'});assert.equal(s.extras.decor,'lantern');s=act(s,'remove_decor');assert.equal(s.extras.decor,null);assert.deepEqual(s.extras.items,['lantern']);
});
test('reject corrupt extras and all real-payment actions',()=>{
 assert.equal(ITEMS.length,6);let s=fresh(t);assert.equal(valid({...s,extras:{...s.extras,items:['bow','bow']}}),false);assert.equal(valid({...s,extras:{...s.extras,equipped:{fox:'crown'}}}),false);assert.equal(valid({...s,extras:{...s.extras,egg:{petId:'fox',readyAt:t}}}),false);assert.throws(()=>act(s,'purchase_stars',{coins:1000}));
});
test('HTML binds all new controls and cache version; animation reduced-motion fallback exists',async()=>{
 const {readFileSync}=await import('node:fs');const html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../docs/style.css',import.meta.url),'utf8');
 for(const id of ['egg-nest','album','inventory','item-shop','pet-particles','pet-play','pet-pet','hero-pet','language'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.match(html,/app\.mjs\?v=110/);assert.match(html,/style\.css\?v=110/);assert.match(css,/prefers-reduced-motion:reduce/);for(const anim of ['breathe','wiggle','twirl','evolve','burst','eggRock','butterfly'])assert.match(css,new RegExp('@keyframes '+anim));
});
test('rare finds are shown with disclosed chance and source in inventory',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('../docs/app.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('../docs/style.css',import.meta.url),'utf8');
 assert.match(app,/Редкие находки/);assert.match(app,/RARE_DROP_CHANCE/);assert.match(app,/f\.source==='fishing'/);assert.match(css,/\.rare-finds/);assert.match(css,/\.rare-row/);
});
