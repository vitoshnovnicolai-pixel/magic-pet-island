import {test} from 'node:test';
import assert from 'node:assert/strict';
test('interface logic: starts, feeds, gathers, unlocks, navigates and reloads local progress (mock DOM)',async()=>{
 const elements=new Map(),listeners={},data=new Map();
 const el=id=>{if(!elements.has(id))elements.set(id,{id,hidden:false,innerHTML:'',textContent:'',disabled:false,dataset:{},style:{},classList:{add(){},remove(){}},setAttribute(){},removeAttribute(){}});return elements.get(id)};
 const views=['island','collection','farm','quests','shop'].map(el);
 globalThis.document={getElementById:el,querySelector:()=>el('scene'),querySelectorAll:s=>s==='.view'?views:[],addEventListener:(k,v)=>listeners[k]=v};
 globalThis.window={MAGIC_PET_CONFIG:{apiUrl:''},scrollTo(){},addEventListener(){}};
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.Image=class{set src(v){this.onload?.()}};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 const oldTimeout=globalThis.setTimeout;globalThis.setTimeout=()=>0;
 const click=async(btn)=>{listeners.click({target:{closest:()=>btn}});await Promise.resolve();await Promise.resolve();};
 try{
 await import('../docs/app.mjs?interface-test=1');
 assert.equal(el('coins').textContent,'100');assert.equal(el('loading').hidden,true);
 await click({dataset:{act:'feed',pet:'fox'}});assert.equal(el('coins').textContent,'90');assert.equal(el('fullness').textContent,'80%');
 await click({id:'gather',dataset:{}});assert.equal(el('coins').textContent,'110');assert.equal(el('gather').disabled,true);
 await click({dataset:{tab:'collection'}});assert.equal(el('collection').hidden,false);assert.equal(el('island').hidden,true);
 await click({dataset:{act:'unlock',pet:'dragon'}});assert.equal(el('coins').textContent,'50');assert.match(el('pet-card').innerHTML,/Нуби/);assert.equal(el('island').hidden,false);
 await import('../docs/app.mjs?interface-test=2');assert.equal(el('coins').textContent,'50');assert.match(el('pet-card').innerHTML,/Нуби/);
 await click({dataset:{tab:'farm'}});assert.equal(el('farm').hidden,false);assert.match(el('plots').innerHTML,/Грядка 2/);
 await click({dataset:{act:'plant',plot:'0',crop:'apple'}});assert.equal(el('coins').textContent,'45');assert.match(el('plots').innerHTML,/Яблоко/);
 await click({dataset:{tab:'quests'}});assert.equal(el('quests').hidden,false);assert.match(el('quest-list').innerHTML,/Покорми питомцев/);
 await click({dataset:{tab:'shop'}});assert.equal(el('shop').hidden,false);
 assert.match(el('item-shop').innerHTML,/Лесной бантик/);
 await click({dataset:{act:'buy_item',item:'bow'}});assert.equal(el('coins').textContent,'20');assert.match(el('inventory').innerHTML,/Лесной бантик/);
 await click({dataset:{act:'equip',item:'bow',pet:'dragon'}});assert.match(el('hero-pet').innerHTML,/🎀/);assert.equal(el('island').hidden,false);
 await click({id:'pet-play',dataset:{}});assert.match(el('pet-particles').innerHTML,/♥/);
 await import('../docs/app.mjs?interface-test=3');assert.match(el('hero-pet').innerHTML,/🎀/);assert.equal(el('coins').textContent,'20');
 assert.match(el('house-card').innerHTML,/Построить/);assert.match(el('area-list').innerHTML,/Светящийся лес/);
 await click({dataset:{act:'play_start'}});assert.match(el('game-card').innerHTML,/Шаг 1/);
 const saved=JSON.parse(data.get('magic-pet-island:v1:local'));for(const choice of saved.world.play.round.sequence)await click({dataset:{act:'play_choose',choice:String(choice)}});
 assert.equal(el('coins').textContent,'35');assert.match(el('game-card').innerHTML,/1 \/ 3/);
 }finally{globalThis.setInterval=interval;globalThis.setTimeout=oldTimeout;}
});
