export const VERSION='0.2.0';
export const PETS=[
 {id:'fox',name:'Луми',kind:'Лисёнок-листик',emoji:'🦊',cost:0,color:'#fce3bb',trait:'Любит тёплые солнечные лучи'},
 {id:'dragon',name:'Нуби',kind:'Облачный дракон',emoji:'🐲',cost:60,color:'#d4e9ff',trait:'Собирает облака в кармашки'},
 {id:'rabbit',name:'Моти',kind:'Лунный кролик',emoji:'🐰',cost:90,color:'#fce4ee',trait:'Слышит тихий звон звёзд'},
 {id:'turtle',name:'Флори',kind:'Цветочная черепашка',emoji:'🐢',cost:120,color:'#d9f2da',trait:'Выращивает цветы на панцире'},
 {id:'owl',name:'Солли',kind:'Солнечный совёнок',emoji:'🦉',cost:160,color:'#fff1bc',trait:'Прячет солнечные искорки'},
 {id:'cat',name:'Селена',kind:'Звёздная кошечка',emoji:'🐱',cost:220,color:'#e9dcff',trait:'Зажигает маленькие звёзды'},
 {id:'axolotl',name:'Бабл',kind:'Коралловый аксолотль',emoji:'🫧',cost:280,color:'#ffe0e4',trait:'Пускает радужные пузырьки'},
 {id:'griffin',name:'Вири',kind:'Лесной грифон',emoji:'🪶',cost:350,color:'#e1f3de',trait:'Охраняет нежные ростки'}
];
export const CROPS=[
 {id:'apple',name:'Яблоко',emoji:'🍎',cost:5,reward:12,duration:45000,food:1},
 {id:'berry',name:'Ягоды',emoji:'🍓',cost:10,reward:24,duration:90000,food:2},
 {id:'pumpkin',name:'Тыква',emoji:'🎃',cost:20,reward:50,duration:180000,food:3}
];
export const QUESTS=[
 {id:'feed',label:'Покорми питомцев',target:2,reward:20,emoji:'🍎'},
 {id:'gather',label:'Собери монеты в саду',target:3,reward:30,emoji:'✦'},
 {id:'harvest',label:'Собери урожай',target:2,reward:40,emoji:'🌱'}
];
export const FEED_COST=10,GATHER_REWARD=20,GATHER_COOLDOWN=30000;
export const level=p=>1+Math.floor(p.xp/50);
export const dayKey=(now=Date.now())=>new Date(now).toISOString().slice(0,10);
export const upgradeCost=s=>[100,220][s.islandLevel-1]??null;
export const gatherReward=s=>GATHER_REWARD+5*((s.islandLevel??1)-1);
const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const blankDaily=now=>({day:dayKey(now),counts:{feed:0,gather:0,harvest:0},claimed:[]});
export function fresh(now=Date.now()){return normalize({version:1,coins:100,pets:{fox:{xp:0,fullness:55,lastFed:now}},selected:'fox',lastGather:0,revision:0},now);}
export function valid(s){
 if(!s||s.version!==1||!int(s.coins)||!int(s.revision)||!int(s.lastGather)||!s.pets||typeof s.pets!=='object'||Array.isArray(s.pets)||!Object.hasOwn(s.pets,'fox')||!Object.hasOwn(s.pets,s.selected)||!Object.entries(s.pets).every(([id,p])=>PETS.some(x=>x.id===id)&&p&&int(p.xp)&&int(p.fullness,0,100)&&int(p.lastFed)))return false;
 // Version 1 saves are intentionally supported; new fields are additive.
 const extension=['islandLevel','farm','daily'].filter(k=>Object.hasOwn(s,k));
 if(extension.length===0)return true;
 if(extension.length!==3||!int(s.islandLevel,1,3)||!s.farm||!int(s.farm.food)||!Array.isArray(s.farm.plots)||s.farm.plots.length!==s.islandLevel+1)return false;
 if(!s.farm.plots.every(p=>p===null||p&&CROPS.some(c=>c.id===p.crop)&&int(p.readyAt)))return false;
 const d=s.daily;
 return !!d&&typeof d.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)&&d.counts&&QUESTS.every(q=>int(d.counts[q.id],0,q.target))&&Array.isArray(d.claimed)&&new Set(d.claimed).size===d.claimed.length&&d.claimed.every(id=>QUESTS.some(q=>q.id===id&&d.counts[id]>=q.target));
}
export function normalize(s,now=Date.now()){
 if(!valid(s))throw new Error('Повреждённое сохранение');
 const t=structuredClone(s);
 if(!Object.hasOwn(t,'islandLevel')){t.islandLevel=1;t.farm={food:0,plots:[null,null]};t.daily=blankDaily(now);}
 if(t.daily.day!==dayKey(now))t.daily=blankDaily(now);
 return t;
}
export function fullness(p,now=Date.now()){return Math.max(0,p.fullness-Math.floor(Math.max(0,now-p.lastFed)/60000));}
export function remaining(s,now=Date.now()){return s.lastGather===0?0:Math.max(0,GATHER_COOLDOWN-(now-s.lastGather));}
export function cropRemaining(plot,now=Date.now()){return plot?Math.max(0,plot.readyAt-now):0;}
function progress(t,id){const q=QUESTS.find(q=>q.id===id);t.daily.counts[id]=Math.min(q.target,t.daily.counts[id]+1);}
export function apply(s,a,now=Date.now()){
 if(!a||typeof a.type!=='string')throw new Error('Неизвестное действие');
 const t=normalize(s,now),pet=PETS.find(p=>p.id===a.petId);
 if(a.type==='gather'){
  if(remaining(t,now)>0)throw new Error('Сад ещё восстанавливается');
  t.coins+=gatherReward(t);t.lastGather=now;progress(t,'gather');
 }else if(a.type==='unlock'){
  if(!pet||Object.hasOwn(t.pets,pet.id))throw new Error('Питомец уже открыт или не найден');
  if(t.coins<pet.cost)throw new Error('Недостаточно монет');
  t.coins-=pet.cost;t.pets[pet.id]={xp:0,fullness:55,lastFed:now};t.selected=pet.id;
 }else if(a.type==='select'){
  if(!pet||!Object.hasOwn(t.pets,pet.id))throw new Error('Сначала открой питомца');
  t.selected=pet.id;
 }else if(a.type==='feed'||a.type==='feed_crop'){
  if(!pet||!Object.hasOwn(t.pets,pet.id))throw new Error('Сначала открой питомца');
  const p=t.pets[pet.id],f=fullness(p,now);
  if(f>=100)throw new Error('Питомец уже сыт');
  if(a.type==='feed_crop'){if(t.farm.food<1)throw new Error('Сначала собери урожай');t.farm.food--;}
  else{if(t.coins<FEED_COST)throw new Error('Недостаточно монет');t.coins-=FEED_COST;}
  p.fullness=Math.min(100,f+25);p.xp+=10;p.lastFed=now;progress(t,'feed');
 }else if(a.type==='plant'){
  const c=CROPS.find(c=>c.id===a.cropId);
  if(!int(a.plot,0,t.farm.plots.length-1)||!c||t.farm.plots[a.plot]!==null)throw new Error('Грядка недоступна');
  if(t.coins<c.cost)throw new Error('Недостаточно монет');
  t.coins-=c.cost;t.farm.plots[a.plot]={crop:c.id,readyAt:now+c.duration};
 }else if(a.type==='harvest'){
  if(!int(a.plot,0,t.farm.plots.length-1)||!t.farm.plots[a.plot])throw new Error('Грядка пуста');
  const p=t.farm.plots[a.plot],c=CROPS.find(c=>c.id===p.crop);
  if(cropRemaining(p,now)>0)throw new Error('Урожай ещё растёт');
  t.coins+=c.reward;t.farm.food+=c.food;t.farm.plots[a.plot]=null;progress(t,'harvest');
 }else if(a.type==='claim'){
  const q=QUESTS.find(q=>q.id===a.questId);
  if(!q||t.daily.counts[q.id]<q.target||t.daily.claimed.includes(q.id))throw new Error('Награда пока недоступна');
  t.daily.claimed.push(q.id);t.coins+=q.reward;
 }else if(a.type==='upgrade'){
  const cost=upgradeCost(t);
  if(cost===null)throw new Error('Остров полностью улучшен');
  if(t.coins<cost)throw new Error('Недостаточно монет');
  t.coins-=cost;t.islandLevel++;t.farm.plots.push(null);
 }else throw new Error('Неизвестное действие');
 t.revision++;
 if(!valid(t))throw new Error('Недопустимое состояние');
 return t;
}
