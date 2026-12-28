import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,apply,normalize,valid,PETS,skyAt,PLAY_LIMIT,PLAY_REWARD,restRemaining,MATCH_LIMIT,MATCH_REWARD,MATCH_SYMBOLS,FISH_TYPES,FISH_LIMIT,FISH_BITE_DELAY,FISH_WINDOW} from '../docs/game.mjs';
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
 for(const id of ['scene','hero-mover','weather-layer','weather-label','house-card','area-list','game-card','match-card','fishing-card','music'])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.match(c,/scene-upgrade-l1/);assert.match(c,/scene-upgrade-l2/);assert.match(c,/transition:opacity 1s/);assert.match(c,/@keyframes petWander/);assert.match(c,/@keyframes rainfall/);assert.match(c,/prefers-reduced-motion:reduce/);
});

test('matching cube board saves moves, clears misses, pays exact reward once and resets daily',()=>{
 let s=fresh(t);assert.throws(()=>a(s,'match_flip',{tile:0}));s=a(s,'match_start');const round=s.world.match.round;assert.equal(round.board.length,16);assert.equal(new Set(round.board).size,8);for(let id=0;id<MATCH_SYMBOLS.length;id++)assert.equal(round.board.filter(x=>x===id).length,2);assert.throws(()=>a(s,'match_start'));assert.throws(()=>a(s,'match_flip',{tile:16}));
 const first=0,other=round.board.findIndex((v,i)=>i!==first&&v!==round.board[first]);s=a(s,'match_flip',{tile:first});s=a(s,'match_flip',{tile:other});assert.deepEqual(s.world.match.round.open,[first,other]);assert.equal(s.world.match.round.moves,1);assert.throws(()=>a(s,'match_flip',{tile:2}));s=a(s,'match_clear');assert.deepEqual(s.world.match.round.open,[]);
 for(let round=0;round<MATCH_LIMIT;round++){if(round>0)s=a(s,'match_start');for(let id=0;id<MATCH_SYMBOLS.length;id++){const pair=[];s.world.match.round.board.forEach((v,i)=>{if(v===id&&!s.world.match.round.matched.includes(i))pair.push(i)});if(pair.length===2){s=a(s,'match_flip',{tile:pair[0]});s=a(s,'match_flip',{tile:pair[1]});}}assert.equal(s.world.match.round,null);assert.equal(s.world.match.wins,round+1);}assert.equal(s.coins,100+MATCH_LIMIT*MATCH_REWARD);assert.throws(()=>a(s,'match_start'));const next=normalize(s,t+86400000);assert.equal(next.world.match.wins,0);assert.equal(next.coins,s.coins);assert.equal(MATCH_LIMIT,3);
});

test('house upgrades crossfade complete island backgrounds and remove the standalone house overlay',()=>{
 const app=readFileSync(new URL('../docs/app.mjs',import.meta.url),'utf8'),html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../docs/style.css',import.meta.url),'utf8');assert.match(app,/data-house-level/);assert.doesNotMatch(app,/houseIllustration|house-upgrading/);assert.match(app,/Остров преобразился/);assert.doesNotMatch(html,/house-art/);for(const id of ['scene-upgrade-l1','scene-upgrade-l2'])assert.match(html,new RegExp('class=\"scene-upgrade-bg '+id+'\"'));for(const name of ['island-house-lv1.webp','island-house-lv2.webp']){const path=new URL('../docs/assets/'+name,import.meta.url);assert.ok(existsSync(path),name);assert.equal(readFileSync(path).subarray(8,12).toString(),'WEBP');assert.match(css,new RegExp(name));}assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/background-position:center 28%/);assert.match(css,/scene\[data-period=\"night\"\] \.scene-upgrade-bg/);assert.match(css,/scene\[data-period=\"dawn\"\] \.scene-upgrade-bg/);assert.match(css,/scene\[data-period=\"dusk\"\] \.scene-upgrade-bg/);assert.match(css,/@keyframes waterGlint/);assert.match(html,/style\.css\?v=090/);
});

test('fishing keeps the bite server-timed, rewards exact catch, saves rounds and caps daily casts',()=>{
 let s=fresh(t);assert.equal(s.world.fishing.casts,0);assert.throws(()=>a(s,'fish_pull',{},t));s=a(s,'fish_start',{},t);const round=s.world.fishing.round,fish=FISH_TYPES.find(x=>x.id===round.fishId),initial=s.coins;assert.equal(s.world.fishing.casts,1);assert.throws(()=>a(s,'fish_start',{},t+1000));assert.throws(()=>a(s,'fish_pull',{},t+FISH_BITE_DELAY-1));assert.equal(normalize(s,t+1000).world.fishing.round.fishId,fish.id);
 s=a(s,'fish_pull',{},t+FISH_BITE_DELAY);assert.equal(s.world.fishing.round,null);assert.equal(s.world.fishing.catches,1);assert.equal(s.coins,initial+fish.reward);assert.equal(s.pets.fox.xp,fish.xp);
 let miss=a(s,'fish_start',{},t+10000);assert.throws(()=>a(miss,'fish_pull',{},t+10000+FISH_BITE_DELAY+FISH_WINDOW+1));let retry=a(miss,'fish_start',{},t+10000+FISH_BITE_DELAY+FISH_WINDOW+1);assert.equal(retry.world.fishing.casts,3);
 for(let i=3;i<FISH_LIMIT;i++){const start=t+30000+i*15000;retry=a(retry,'fish_start',{},start);retry=a(retry,'fish_pull',{},start+FISH_BITE_DELAY);}
 assert.equal(retry.world.fishing.casts,FISH_LIMIT);assert.throws(()=>a(retry,'fish_start',{},t+150000));const next=normalize(retry,t+86400000);assert.equal(next.world.fishing.casts,0);assert.equal(next.world.fishing.catches,0);
 const old=structuredClone(fresh(t));delete old.world.fishing;const migrated=normalize(old,t);assert.equal(migrated.world.fishing.casts,0);assert.equal(valid({...migrated,world:{...migrated.world,fishing:{...migrated.world.fishing,catches:FISH_LIMIT+1}}}),false);
});
