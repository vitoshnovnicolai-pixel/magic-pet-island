import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,apply,normalize,valid,PETS,skyAt,PLAY_LIMIT,PLAY_REWARD,restRemaining} from '../docs/game.mjs';
const t=Date.parse('2026-12-28T12:00:00Z'),a=(s,type,extra={},now=t)=>apply(s,{type,...extra},now);
test('v0.3 save upgrades without changing coins, farm, pets, inventory or revision',()=>{
 let s=a(fresh(t),'buy_item',{itemId:'bow'});s=a(s,'equip',{itemId:'bow',petId:'fox'});s=a(s,'plant',{plot:0,cropId:'apple'});delete s.world;delete s.journey;
 const old=structuredClone(s),n=normalize(s,t);for(const k in s)assert.deepEqual(n[k],old[k]);assert.deepEqual(s,old);assert.equal(n.world.house,0);assert.deepEqual(n.world.areas,['home']);
});
test('house levels charge exact price and rest has server cooldown, no extra XP',()=>{
 let s=fresh(t);s.coins=300;assert.throws(()=>a(s,'rest',{petId:'fox'}));s=a(s,'build_house');assert.equal(s.coins,225);assert.equal(s.world.house,1);
 s=a(s,'rest',{petId:'fox'});assert.equal(s.pets.fox.fullness,65);assert.equal(s.pets.fox.xp,0);assert.equal(restRemaining(s,t+1),59999);assert.throws(()=>a(s,'rest',{petId:'fox'},t+59999));
 s=a(s,'build_house');assert.equal(s.coins,75);assert.equal(s.world.house,2);assert.throws(()=>a(s,'build_house'));s=a(s,'rest',{petId:'fox'},t+60000);assert.equal(s.pets.fox.fullness,84);
});
test('territory access costs coins once; switching is free, locked areas rejected',()=>{
 let s=fresh(t);s.coins=500;assert.throws(()=>a(s,'visit_area',{areaId:'forest'}));s=a(s,'open_area',{areaId:'forest',cost:0});assert.equal(s.coins,380);assert.equal(s.world.area,'forest');assert.throws(()=>a(s,'open_area',{areaId:'forest'}));s=a(s,'open_area',{areaId:'beach'});assert.equal(s.coins,180);s=a(s,'visit_area',{areaId:'home'});assert.equal(s.coins,180);assert.equal(s.world.area,'home');assert.throws(()=>a(s,'visit_area',{areaId:'bad'}));
});
test('symbol game requires three correct choices, only three rewards per UTC day',()=>{
 let s=fresh(t);assert.throws(()=>a(s,'play_choose',{choice:0}));for(let i=0;i<PLAY_LIMIT;i++){
  const coins=s.coins;s=a(s,'play_start');assert.throws(()=>a(s,'play_start'));const seq=s.world.play.round.sequence;assert.throws(()=>a(s,'play_choose',{choice:(seq[0]+1)%4}));assert.throws(()=>a(s,'play_choose',{choice:'0'}));
  s=a(s,'play_choose',{choice:seq[0]});assert.equal(s.coins,coins);s=a(s,'play_choose',{choice:seq[1]});assert.equal(s.coins,coins);s=a(s,'play_choose',{choice:seq[2],reward:100000});assert.equal(s.coins,coins+PLAY_REWARD);assert.equal(s.world.play.round,null);
 }assert.throws(()=>a(s,'play_start'));let next=normalize(s,t+86400000);assert.equal(next.world.play.wins,0);assert.equal(next.coins,s.coins);assert.equal(next.revision,s.revision);
});
test('12 pets with distinct assets for each of three stages, and two area backgrounds',()=>{
 assert.equal(PETS.length,12);for(const p of PETS)for(let stage=1;stage<=3;stage++){const path=new URL('../docs/assets/'+p.id+(stage===1?'':'-stage'+stage)+'.webp',import.meta.url);assert.ok(existsSync(path),path);assert.equal(readFileSync(path).subarray(8,12).toString(),'WEBP');}
 for(const id of ['forest','beach'])assert.ok(existsSync(new URL('../docs/assets/'+id+'.webp',import.meta.url)));
 assert.ok(existsSync(new URL('../docs/assets/island-theme.mp3',import.meta.url)));
 let s=fresh(t);s.coins=2500;for(const petId of ['unicorn','otter','salamander','deer'])s=a(s,'unlock',{petId});assert.equal(s.coins,600);assert.equal(s.selected,'deer');
});
test('time and weather use deterministic UTC phases; corrupt world rejected',()=>{
 assert.equal(skyAt(Date.parse('2026-12-28T02:00:00Z')).period,'night');assert.equal(skyAt(Date.parse('2026-12-28T07:00:00Z')).period,'dawn');assert.equal(skyAt(t).period,'day');assert.equal(skyAt(Date.parse('2026-12-28T18:00:00Z')).period,'dusk');
 const s=fresh(t);assert.equal(valid({...s,world:{...s.world,house:3}}),false);assert.equal(valid({...s,world:{...s.world,area:'forest'}}),false);assert.equal(valid({...s,world:{...s.world,play:{...s.world.play,wins:4}}}),false);
});
test('world controls and motion accessibility present in HTML/CSS',()=>{
 const h=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8'),c=readFileSync(new URL('../docs/style.css',import.meta.url),'utf8');
 for(const id of ['scene','hero-mover','weather-layer','weather-label','house-card','area-list','game-card','music'])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.match(c,/@keyframes petWander/);assert.match(c,/@keyframes rainfall/);assert.match(c,/prefers-reduced-motion:reduce/);
});
