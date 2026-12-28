import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,normalize,apply,valid,CROPS,dayKey} from '../docs/game.mjs';
const t=Date.parse('2026-12-28T12:00:00Z');
const act=(s,type,extra={},now=t)=>apply(s,{type,...extra},now);
test('legacy save is preserved exactly and gains additive fields without revision change',()=>{
 const original={version:1,coins:60,revision:5,selected:'dragon',lastGather:t-1000,pets:{fox:{xp:30,fullness:70,lastFed:t},dragon:{xp:10,fullness:80,lastFed:t}}};
 const copy=structuredClone(original),s=normalize(original,t);
 for(const k of Object.keys(original))assert.deepEqual(s[k],original[k]);
 assert.deepEqual(original,copy);assert.equal(s.islandLevel,1);assert.deepEqual(s.farm,{food:0,plots:[null,null]});assert.ok(valid(s));
});
test('all crops have server timing, exact rewards and cannot be harvested twice',()=>{
 for(const c of CROPS){
  let s=act(fresh(t),'plant',{plot:0,cropId:c.id});assert.equal(s.coins,100-c.cost);
  assert.throws(()=>act(s,'harvest',{plot:0},t+c.duration-1));
  assert.throws(()=>act(s,'plant',{plot:0,cropId:c.id}));
  s=act(s,'harvest',{plot:0},t+c.duration);assert.equal(s.coins,100-c.cost+c.reward);assert.equal(s.farm.food,c.food);
  assert.throws(()=>act(s,'harvest',{plot:0},t+c.duration));
 }
});
test('invalid crops and plots rejected, crop food feeds without coins',()=>{
 let s=fresh(t);for(const plot of [-1,2,0.5,'0'])assert.throws(()=>act(s,'plant',{plot,cropId:'apple'}));
 assert.throws(()=>act(s,'plant',{plot:0,cropId:'fake'}));assert.throws(()=>act(s,'feed_crop',{petId:'fox'}));
 s=act(s,'plant',{plot:0,cropId:'apple'});s=act(s,'harvest',{plot:0},t+45000);
 const coins=s.coins;s=act(s,'feed_crop',{petId:'fox'},t+45000);assert.equal(s.coins,coins);assert.equal(s.farm.food,0);assert.equal(s.pets.fox.xp,10);assert.equal(s.daily.counts.feed,1);
});
test('daily quests claim once and roll over at UTC midnight without losing farm',()=>{
 let s=fresh(t);assert.throws(()=>act(s,'claim',{questId:'feed'}));
 s=act(act(s,'feed',{petId:'fox'}),'feed',{petId:'fox'});
 const coins=s.coins;s=act(s,'claim',{questId:'feed'});assert.equal(s.coins,coins+20);assert.throws(()=>act(s,'claim',{questId:'feed'}));
 s=act(s,'plant',{plot:1,cropId:'berry'});const next=normalize(s,t+86400000);
 assert.equal(next.daily.day,dayKey(t+86400000));assert.deepEqual(next.daily.claimed,[]);assert.equal(next.daily.counts.feed,0);assert.deepEqual(next.farm,s.farm);assert.equal(next.revision,s.revision);
});
test('upgrade unlocks farm plots and boosts garden reward, capped at level 3',()=>{
 let s=fresh(t);s.coins=500;s=act(s,'upgrade');assert.equal(s.coins,400);assert.equal(s.farm.plots.length,3);s=act(s,'upgrade');assert.equal(s.coins,180);assert.equal(s.islandLevel,3);assert.equal(s.farm.plots.length,4);assert.throws(()=>act(s,'upgrade'));s=act(s,'gather');assert.equal(s.coins,210);
});
test('three new pets unlock, persist and retain existing pet',()=>{
 let s=fresh(t);s.coins=1000;for(const petId of ['cat','axolotl','griffin'])s=act(s,'unlock',{petId});
 assert.equal(s.coins,150);assert.equal(s.selected,'griffin');assert.equal(Object.keys(s.pets).length,4);assert.deepEqual(JSON.parse(JSON.stringify(s)),s);assert.ok(valid(s));
});
test('invalid expansion save rejected',()=>{
 const s=fresh(t);assert.equal(valid({...s,islandLevel:3}),false);assert.equal(valid({...s,farm:{food:-1,plots:[null,null]}}),false);assert.equal(valid({...s,daily:{...s.daily,claimed:['feed']}}),false);
});
