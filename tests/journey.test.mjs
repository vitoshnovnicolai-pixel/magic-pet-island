import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,apply,normalize,valid,ADVENTURES,CARE_COOLDOWN,bondOf,careRemaining,tripRemaining,ACHIEVEMENTS,CRAFTED_ITEMS} from '../docs/game.mjs';
const t=Date.parse('2026-12-28T12:00:00Z'),a=(s,type,extra={},now=t)=>apply(s,{type,...extra},now);
test('v0.4 save migrates without changing old world, inventory, farm, pets, coins or revision',()=>{
 let s=fresh(t);s.coins=250;s=a(s,'build_house');s=a(s,'buy_item',{itemId:'bow'});s=a(s,'equip',{itemId:'bow',petId:'fox'});s=a(s,'plant',{plot:0,cropId:'apple'});delete s.journey;
 const old=structuredClone(s),n=normalize(s,t);for(const k in s)assert.deepEqual(n[k],old[k]);assert.deepEqual(s,old);assert.equal(n.journey.completed,0);assert.equal(n.journey.trip,null);
});
test('care increases friendship and XP, server cooldown and invalid type/unknown pet rejected',()=>{
 let s=fresh(t);assert.throws(()=>a(s,'care',{petId:'dragon',careId:'hug'}));assert.throws(()=>a(s,'care',{petId:'fox',careId:'unknown'}));
 s=a(s,'care',{petId:'fox',careId:'brush',points:1000});assert.equal(bondOf(s,'fox'),5);assert.equal(s.pets.fox.xp,3);assert.equal(careRemaining(s,'fox',t+1),CARE_COOLDOWN-1);assert.throws(()=>a(s,'care',{petId:'fox',careId:'hug'},t+59999));
 s=a(s,'care',{petId:'fox',careId:'wash'},t+CARE_COOLDOWN);assert.equal(s.journey.daily.counts.care,2);assert.equal(bondOf(s,'fox'),10);
});
test('friendship cap prevents endless XP and care is tracked per pet',()=>{
 let s=fresh(t);s.coins=1000;s=a(s,'unlock',{petId:'dragon'});s.journey.bonds.fox={points:95,lastCare:t-60000};s=a(s,'care',{petId:'fox',careId:'hug'});assert.equal(bondOf(s,'fox'),100);assert.throws(()=>a(s,'care',{petId:'fox',careId:'hug'},t+60000));s=a(s,'care',{petId:'dragon',careId:'wash'});assert.equal(bondOf(s,'dragon'),5);
});
test('adventure costs only fullness, uses selected known route and server time, rewards once after reload',()=>{
 let s=fresh(t),c=s.coins;const trip=ADVENTURES[0];s=a(s,'adventure_start',{petId:'fox',adventureId:trip.id,duration:0,reward:9999});assert.equal(s.coins,c);assert.equal(s.pets.fox.fullness,45);assert.equal(tripRemaining(s,t+1),44999);
 assert.throws(()=>a(s,'adventure_start',{petId:'fox',adventureId:trip.id}));assert.throws(()=>a(s,'adventure_claim',{},t+44999));s=normalize(JSON.parse(JSON.stringify(s)),t+45000);s=a(s,'adventure_claim',{coins:100000},t+45000);assert.equal(s.coins,c+25);assert.equal(s.pets.fox.xp,10);assert.equal(s.journey.completed,1);assert.equal(s.journey.trip,null);assert.equal(s.journey.materials.petal,1);assert.throws(()=>a(s,'adventure_claim',{},t+45000));
});
test('locked territory, insufficient fullness and unknown pet cannot start; unlocked route exact payout',()=>{
 let s=fresh(t);assert.throws(()=>a(s,'adventure_start',{petId:'fox',adventureId:'crystal'}));assert.throws(()=>a(s,'adventure_start',{petId:'owl',adventureId:'meadow'}));s.pets.fox.fullness=19;assert.throws(()=>a(s,'adventure_start',{petId:'fox',adventureId:'meadow'}));s.coins=300;s.pets.fox.fullness=55;s=a(s,'open_area',{areaId:'forest'});s=a(s,'adventure_start',{petId:'fox',adventureId:'crystal'});assert.equal(s.pets.fox.fullness,40);s=a(s,'adventure_claim',{},t+90000);assert.equal(s.coins,225);assert.equal(s.pets.fox.xp,15);
});
test('daily care and trip quests pay once; midnight resets quests but not active trip or bond',()=>{
 let s=fresh(t);s=a(s,'care',{petId:'fox',careId:'brush'});assert.throws(()=>a(s,'journey_claim',{questId:'care'}));s=a(s,'care',{petId:'fox',careId:'wash'},t+60000);s=a(s,'journey_claim',{questId:'care'},t+60000);assert.equal(s.coins,115);assert.throws(()=>a(s,'journey_claim',{questId:'care'},t+60000));
 s=a(s,'adventure_start',{petId:'fox',adventureId:'meadow'},t+60000);const next=normalize(s,t+86400000);assert.deepEqual(next.journey.trip,s.journey.trip);assert.equal(bondOf(next,'fox'),10);assert.equal(next.journey.daily.counts.care,0);const n=a(next,'adventure_claim',{},t+86400000);assert.equal(n.journey.daily.counts.adventure,1);assert.equal(a(n,'journey_claim',{questId:'adventure'},t+86400000).coins,165);
});
test('achievements reward existing progress and cannot be claimed twice or with forged reward',()=>{
 let s=fresh(t);assert.throws(()=>a(s,'achievement_claim',{achievementId:'collector'}));s.pets.fox.xp=150;s=a(s,'achievement_claim',{achievementId:'evolution',reward:9999});assert.equal(s.coins,140);assert.throws(()=>a(s,'achievement_claim',{achievementId:'evolution'}));assert.equal(ACHIEVEMENTS.length,8);assert.equal(normalize(s,t+86400000).journey.achievements[0],'evolution');
});
test('reject corrupt bonds, invalid trip pet or route, duplicate awards and over-limit daily counters',()=>{
 const s=fresh(t);assert.equal(valid({...s,journey:{...s.journey,bonds:{fox:{points:101,lastCare:t}}}}),false);assert.equal(valid({...s,journey:{...s.journey,trip:{id:'pearl',petId:'fox',readyAt:t}}}),false);assert.equal(valid({...s,journey:{...s.journey,achievements:['traveler','traveler']}}),false);assert.equal(valid({...s,journey:{...s.journey,daily:{...s.journey.daily,counts:{care:3,adventure:0}}}}),false);
});
test('adventure, care and achievement interface static controls, motion accessibility',()=>{
 const h=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8'),c=readFileSync(new URL('../docs/style.css',import.meta.url),'utf8');
 for(const id of ['care-card','trip-shortcut','adventures','journey-status','adventure-list','achievement-count','achievements'])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.match(h,/data-tab="adventures"/);assert.match(c,/@keyframes travelBob/);assert.match(c,/prefers-reduced-motion:reduce/);
});
test('all three original adventure card illustrations are present and valid WebP',()=>{
 for(const a of ADVENTURES){const path=new URL('../docs/assets/adventure-'+a.id+'.webp',import.meta.url);assert.ok(existsSync(path));assert.equal(readFileSync(path).subarray(8,12).toString(),'WEBP');}
 const app=readFileSync(new URL('../docs/app.mjs',import.meta.url),'utf8');assert.match(app,/game\.mjs\?v=140/);assert.match(app,/i18n\.mjs\?v=140/);
});

test('craft consumes exact trip materials once and persists crafted decor',()=>{
 let s=fresh(t);s.journey.materials={petal:3,crystal:1,pearl:0};const before=s.revision;s=a(s,'craft',{recipeId:'petal-lantern'});assert.deepEqual(s.journey.materials,{petal:0,crystal:0,pearl:0});assert.ok(s.extras.items.includes('petal-lantern'));assert.equal(s.revision,before+1);assert.equal(normalize(JSON.parse(JSON.stringify(s)),t).extras.items.includes('petal-lantern'),true);assert.throws(()=>a(s,'craft',{recipeId:'petal-lantern'}));assert.throws(()=>a(s,'craft',{recipeId:'crystal-orb'}));assert.equal(valid({...s,journey:{...s.journey,materials:{petal:1000,crystal:0,pearl:0}}}),false);assert.equal(CRAFTED_ITEMS.length,3);
});
