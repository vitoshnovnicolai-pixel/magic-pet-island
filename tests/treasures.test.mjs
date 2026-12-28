import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,normalize,apply,valid,RARE_FINDS,RARE_DROP_CHANCE,RARE_FARM_FIND_CHANCE,WEEKLY_FIND_GOAL,weekKey,QUESTS} from '../docs/game.mjs';

const t=Date.parse('2026-12-29T12:00:00Z');
const uuid=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;

test('rare adventure drops use server supplied roll and retain source and unique instance',()=>{
 let s=fresh(t);s.pets.fox.fullness=100;
 s=apply(s,{type:'adventure_start',adventureId:'meadow',petId:'fox'},t);
 s.journey.trip.readyAt=t;
 s=apply(s,{type:'adventure_claim'},t,{rareRoll:.01,instanceId:uuid(1)});
 assert.deepEqual(s.extras.finds,[{instanceId:uuid(1),itemId:RARE_FINDS[0].id,source:'adventure',obtainedAt:t}]);
 assert.equal(valid(s),true);
});

test('fishing can award each rare item and chance threshold does not drop',()=>{
 const dropAt=RARE_DROP_CHANCE/RARE_FINDS.length;
 for(let i=0;i<RARE_FINDS.length;i++){
  let s=fresh(t);s=apply(s,{type:'fish_start'},t);s.world.fishing.round.biteAt=t;s.world.fishing.round.expiresAt=t+7000;
  s=apply(s,{type:'fish_pull'},t,{rareRoll:dropAt*i+.001,instanceId:uuid(i+2)});
  assert.equal(s.extras.finds[0].itemId,RARE_FINDS[i].id);assert.equal(s.extras.finds[0].source,'fishing');
 }
 let s=fresh(t);s=apply(s,{type:'fish_start'},t);s.world.fishing.round.biteAt=t;s.world.fishing.round.expiresAt=t+7000;
 s=apply(s,{type:'fish_pull',rareRoll:0,instanceId:uuid(9)},t,{rareRoll:RARE_DROP_CHANCE,instanceId:uuid(10)});
 assert.equal(s.extras.finds.length,0);
});

test('client supplied drop values are ignored and invalid item instances are rejected',()=>{
 let s=fresh(t);s=apply(s,{type:'fish_start'},t);s.world.fishing.round.biteAt=t;s.world.fishing.round.expiresAt=t+7000;
 s=apply(s,{type:'fish_pull',rareRoll:0,instanceId:uuid(11)},t);
 assert.equal(s.extras.finds.length,0);
 const legacy=structuredClone(s);delete legacy.extras.finds;assert.equal(normalize(legacy,t).extras.finds.length,0);
 assert.equal(valid({...s,extras:{...s.extras,finds:[{instanceId:'fake',itemId:RARE_FINDS[0].id,source:'fishing',obtainedAt:t}]}}),false);
});

test('farm harvest has a separate free 6% rare-find roll and stores farm as the source',()=>{
 let s=fresh(t);s.farm.plots[0]={crop:'berry',readyAt:t};
 s=apply(s,{type:'harvest',plot:0},t,{rareRoll:.01,instanceId:uuid(20),findChance:RARE_FARM_FIND_CHANCE});
 assert.equal(s.extras.finds.length,1);assert.equal(s.extras.finds[0].source,'farm');assert.equal(s.extras.finds[0].itemId,RARE_FINDS[0].id);assert.equal(valid(s),true);
 let miss=fresh(t);miss.farm.plots[0]={crop:'berry',readyAt:t};
 miss=apply(miss,{type:'harvest',plot:0},t,{rareRoll:RARE_FARM_FIND_CHANCE,instanceId:uuid(21),findChance:RARE_FARM_FIND_CHANCE});
 assert.equal(miss.extras.finds.length,0);assert.equal(miss.farm.food,2);
});

test('five claimed daily quests earn one guaranteed weekly rare find and reset on Monday UTC',()=>{
 let s=fresh(t);assert.equal(s.journey.weekly.week,weekKey(t));
 for(let i=0;i<WEEKLY_FIND_GOAL;i++){
  const now=t+i*86400000;s=normalize(s,now);const q=QUESTS[i%QUESTS.length];s.daily.counts[q.id]=q.target;
  s=apply(s,{type:'claim',questId:q.id},now,i===WEEKLY_FIND_GOAL-1?{rareRoll:.5,instanceId:uuid(30)}:{});
 }
 assert.equal(s.journey.weekly.claims,WEEKLY_FIND_GOAL);assert.equal(s.journey.weekly.rewardClaimed,true);assert.equal(s.extras.finds.length,1);assert.equal(s.extras.finds[0].source,'quest');assert.notEqual(s.extras.finds[0].instanceId,undefined);assert.equal(valid(s),true);
 const monday=Date.parse('2027-01-04T00:00:00Z'),rolled=normalize(s,monday);assert.equal(rolled.journey.weekly.week,weekKey(monday));assert.equal(rolled.journey.weekly.claims,0);assert.equal(rolled.journey.weekly.rewardClaimed,false);assert.equal(rolled.extras.finds.length,1);
});
test('legacy journey save gains weekly chest without losing progress',()=>{const s=fresh(t);delete s.journey.weekly;s.journey.completed=3;const migrated=normalize(s,t);assert.equal(migrated.journey.completed,3);assert.equal(migrated.journey.weekly.claims,0);assert.equal(migrated.journey.weekly.week,weekKey(t));});
