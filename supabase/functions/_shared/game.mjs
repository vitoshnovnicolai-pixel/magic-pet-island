export const VERSION='1.4.0';
export const PETS=[
 {id:'fox',name:'Луми',kind:'Лисёнок-листик',emoji:'🦊',cost:0,color:'#fce3bb',trait:'Любит тёплые солнечные лучи'},
 {id:'dragon',name:'Нуби',kind:'Облачный дракон',emoji:'🐲',cost:60,color:'#d4e9ff',trait:'Собирает облака в кармашки'},
 {id:'rabbit',name:'Моти',kind:'Лунный кролик',emoji:'🐰',cost:90,color:'#fce4ee',trait:'Слышит тихий звон звёзд'},
 {id:'turtle',name:'Флори',kind:'Цветочная черепашка',emoji:'🐢',cost:120,color:'#d9f2da',trait:'Выращивает цветы на панцире'},
 {id:'owl',name:'Солли',kind:'Солнечный совёнок',emoji:'🦉',cost:160,color:'#fff1bc',trait:'Прячет солнечные искорки'},
 {id:'cat',name:'Селена',kind:'Звёздная кошечка',emoji:'🐱',cost:220,color:'#e9dcff',trait:'Зажигает маленькие звёзды'},
 {id:'axolotl',name:'Бабл',kind:'Коралловый аксолотль',emoji:'🫧',cost:280,color:'#ffe0e4',trait:'Пускает радужные пузырьки'},
 {id:'griffin',name:'Вири',kind:'Лесной грифон',emoji:'🪶',cost:350,color:'#e1f3de',trait:'Охраняет нежные ростки'},
 {id:'unicorn',name:'Пиппа',kind:'Лавандовый единорог',emoji:'🦄',cost:400,color:'#e9dcff',trait:'Оставляет радужные следы'},
 {id:'otter',name:'Капи',kind:'Водяная выдра',emoji:'🦦',cost:450,color:'#d7f0e9',trait:'Дружит с водяными лилиями'},
 {id:'salamander',name:'Искра',kind:'Огненная саламандра',emoji:'🦎',cost:500,color:'#ffe3c3',trait:'Согревает маленькими искрами'},
 {id:'deer',name:'Флора',kind:'Оленёнок-бабочка',emoji:'🦌',cost:550,color:'#e4f1df',trait:'Танцует среди цветов'}
];
export const CROPS=[
 {id:'apple',name:'Яблоко',emoji:'🍎',cost:5,reward:12,duration:45000,food:1},
 {id:'berry',name:'Ягоды',emoji:'🍓',cost:10,reward:24,duration:90000,food:2},
 {id:'pumpkin',name:'Тыква',emoji:'🎃',cost:20,reward:50,duration:180000,food:3},
 {id:'hay',name:'Сочная трава',emoji:'🌾',cost:8,reward:0,duration:60000,food:3}
];
export const QUESTS=[
 {id:'feed',label:'Покорми питомцев',target:2,reward:20,emoji:'🍎'},
 {id:'gather',label:'Собери монеты в саду',target:3,reward:30,emoji:'✦'},
 {id:'harvest',label:'Собери урожай',target:2,reward:40,emoji:'🌱'}
];
export const ITEMS=[
 {id:'bow',name:'Лесной бантик',icon:'🎀',cost:25,type:'wear'},
 {id:'crown',name:'Звёздная корона',icon:'👑',cost:65,type:'wear'},
 {id:'flower',name:'Цветочный венок',icon:'🌺',cost:45,type:'wear'},
 {id:'lantern',name:'Волшебный фонарь',icon:'🏮',cost:35,type:'decor'},
 {id:'fountain',name:'Радужный фонтан',icon:'⛲',cost:90,type:'decor'},
 {id:'mushroom',name:'Сказочный гриб',icon:'🍄',cost:50,type:'decor'}
];
export const MATERIALS=[
 {id:'petal',name:'Лепесток',icon:'🌸'},
 {id:'crystal',name:'Кристалл',icon:'💎'},
 {id:'pearl',name:'Жемчужина',icon:'🫧'}
];
export const CRAFTED_ITEMS=[
 {id:'petal-lantern',name:'Фонарик лепестков',icon:'🏮',type:'decor'},
 {id:'crystal-orb',name:'Кристальная сфера',icon:'🔮',type:'decor'},
 {id:'pearl-fountain',name:'Жемчужный фонтан',icon:'⛲',type:'decor'}
];
export const RECIPES=[
 {id:'petal-lantern',cost:{petal:3,crystal:1}},
 {id:'crystal-orb',cost:{crystal:3,pearl:1}},
 {id:'pearl-fountain',cost:{pearl:3,petal:1}}
];
export const AREAS=[
 {id:'home',name:'Лесная бухта',icon:'🏝️',cost:0},
 {id:'forest',name:'Светящийся лес',icon:'🍄',cost:120},
 {id:'beach',name:'Коралловый берег',icon:'🐚',cost:200}
];
export const HOUSE_COSTS=[75,150],REST_COOLDOWN=60000,PLAY_REWARD=15,PLAY_LIMIT=3;
export const SYMBOLS=['🍃','⭐','🌸','💧'];
export const MATCH_SYMBOLS=['🌈','🫐','🍀','⭐','🍓','🐚','🌙','💎'],MATCH_LIMIT=3,MATCH_REWARD=25,MATCH_TILES=16;
export const FISH_TYPES=[{id:'minnow',label:'Серебряная рыбка',icon:'🐟',reward:12,xp:3},{id:'koi',label:'Золотой карп',icon:'🐠',reward:20,xp:5},{id:'starfish',label:'Морская звезда',icon:'⭐',reward:30,xp:8}],FISH_LIMIT=5,FISH_BITE_DELAY=4000,FISH_WINDOW=7000;
export const RARE_DROP_CHANCE=.18,RARE_FARM_FIND_CHANCE=.06,WEEKLY_FIND_GOAL=5;
export const RARE_FINDS=[
 {id:'moon-pearl',name:'Лунная жемчужина',icon:'🌙',rarity:'Редкая'},
 {id:'cloud-feather',name:'Пёрышко облачного грифона',icon:'🪶',rarity:'Редкая'},
 {id:'waterfall-shell',name:'Раковина водопада',icon:'🐚',rarity:'Редкая'}
];
export const fishBiteRemaining=(round,now=Date.now())=>round?Math.max(0,round.biteAt-now):0;
export const fishWindowRemaining=(round,now=Date.now())=>round?Math.max(0,round.expiresAt-now):0;
export const houseCost=s=>HOUSE_COSTS[s.world.house]??null;
export const restRemaining=(s,now=Date.now())=>s.world.lastRest?Math.max(0,REST_COOLDOWN-(now-s.world.lastRest)):0;
export function skyAt(now=Date.now()){
 const h=new Date(now).getUTCHours(),period=h<6||h>=20?'night':h<9?'dawn':h>=17?'dusk':'day';
 const weather=['clear','cloud','rain','clear'][Math.floor(now/1800000)%4];
 return {period,weather};
}
const blankPlay=now=>({day:dayKey(now),wins:0,round:null});
const blankMatch=now=>({day:dayKey(now),wins:0,round:null});
const blankFishing=now=>({day:dayKey(now),casts:0,catches:0,round:null});
const blankWorld=now=>({house:0,lastRest:0,areas:['home'],area:'home',play:blankPlay(now),match:blankMatch(now),fishing:blankFishing(now)});
function makeMatchBoard(seed){const board=Array.from({length:MATCH_SYMBOLS.length},(_,id)=>[id,id]).flat();let x=(seed>>>0)||1;for(let i=board.length-1;i>0;i--){x^=x<<13;x^=x>>>17;x^=x<<5;const j=(x>>>0)%(i+1);[board[i],board[j]]=[board[j],board[i]];}return board;}
function validWorld(s){
 if(!Object.hasOwn(s,'world'))return true;
 const w=s.world;
 if(!w||!int(w.house,0,2)||!int(w.lastRest)||!Array.isArray(w.areas)||!w.areas.includes('home')||new Set(w.areas).size!==w.areas.length||!w.areas.every(id=>AREAS.some(a=>a.id===id))||!w.areas.includes(w.area))return false;
 const p=w.play;
 if(!p||typeof p.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(p.day)||!int(p.wins,0,PLAY_LIMIT)||(p.round!==null&&!(p.wins<PLAY_LIMIT&&p.round&&Array.isArray(p.round.sequence)&&p.round.sequence.length===3&&p.round.sequence.every(x=>int(x,0,SYMBOLS.length-1))&&int(p.round.step,0,2))))return false;
 if(!Object.hasOwn(w,'match'))return true;
 const m=w.match;
 if(!m||typeof m.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(m.day)||!int(m.wins,0,MATCH_LIMIT))return false;
 const r=m.round;if(r!==null){
  if(!r||!Array.isArray(r.board)||r.board.length!==MATCH_TILES||!r.board.every(x=>int(x,0,MATCH_SYMBOLS.length-1))||MATCH_SYMBOLS.some((_,id)=>r.board.filter(x=>x===id).length!==2)||!Array.isArray(r.matched)||new Set(r.matched).size!==r.matched.length||!r.matched.every(x=>int(x,0,MATCH_TILES-1))||!Array.isArray(r.open)||r.open.length>2||new Set(r.open).size!==r.open.length||!r.open.every(x=>int(x,0,MATCH_TILES-1)&&!r.matched.includes(x))||!int(r.moves,0,10000)||r.matched.some(x=>!r.matched.some(y=>y!==x&&r.board[y]===r.board[x])))return false;
  if(r.open.length===2&&r.board[r.open[0]]===r.board[r.open[1]])return false;
 }
 if(m.wins>=MATCH_LIMIT&&r!==null)return false;
 if(!Object.hasOwn(w,'fishing'))return true;
 const f=w.fishing;if(!f||typeof f.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(f.day)||!int(f.casts,0,FISH_LIMIT)||!int(f.catches,0,FISH_LIMIT)||f.catches>f.casts)return false;
 const fr=f.round;return fr===null||f.casts>0&&fr&&FISH_TYPES.some(x=>x.id===fr.fishId)&&int(fr.biteAt)&&int(fr.expiresAt)&&fr.expiresAt===fr.biteAt+FISH_WINDOW;
}
export const ADVENTURES=[
 {id:'meadow',name:'Цветочная тропа',area:'home',icon:'🌼',duration:45000,food:10,min:20,coins:25,xp:10,material:'petal'},
 {id:'crystal',name:'Тайна кристаллов',area:'forest',icon:'💎',duration:90000,food:15,min:30,coins:45,xp:15,material:'crystal'},
 {id:'pearl',name:'Жемчужная бухта',area:'beach',icon:'🐚',duration:150000,food:20,min:40,coins:70,xp:20,material:'pearl'}
];
export const CARE_ACTIONS=[
 {id:'brush',label:'Расчесать',icon:'🪮'},
 {id:'wash',label:'Искупать',icon:'🫧'},
 {id:'hug',label:'Обнять',icon:'💝'}
];
export const CARE_COOLDOWN=60000,CARE_POINTS=5;
export const JOURNEY_QUESTS=[
 {id:'care',label:'Позаботься о питомцах',target:2,reward:15,emoji:'💗'},
 {id:'adventure',label:'Заверши приключение',target:1,reward:25,emoji:'🧭'}
];
export const ACHIEVEMENTS=[
 {id:'first_trip',label:'Первое путешествие',icon:'🧭',target:1,reward:20,progress:s=>s.journey.completed},
 {id:'traveler',label:'Путешественник',icon:'🗺️',target:5,reward:50,progress:s=>s.journey.completed},
 {id:'friend',label:'Верный друг',icon:'💗',target:25,reward:30,progress:s=>Math.max(0,...Object.values(s.journey.bonds).map(b=>b.points))},
 {id:'collector',label:'Коллекционер',icon:'🐾',target:4,reward:40,progress:s=>Object.keys(s.pets).length},
 {id:'evolution',label:'Волшебный друг',icon:'✨',target:150,reward:40,progress:s=>Math.max(0,...Object.values(s.pets).map(p=>p.xp))},
 {id:'builder',label:'Уютный дом',icon:'🏡',target:2,reward:35,progress:s=>s.world.house},
 {id:'explorer',label:'Исследователь острова',icon:'🌍',target:3,reward:50,progress:s=>s.world.areas.length},
 {id:'artisan',label:'Мастер чудес',icon:'🛠️',target:3,reward:45,progress:s=>CRAFTED_ITEMS.filter(i=>s.extras.items.includes(i.id)).length}
];
export const bondOf=(s,id)=>s.journey.bonds[id]?.points??0;
export const careRemaining=(s,id,now=Date.now())=>s.journey.bonds[id]?Math.max(0,CARE_COOLDOWN-(now-s.journey.bonds[id].lastCare)):0;
export const tripRemaining=(s,now=Date.now())=>s.journey.trip?Math.max(0,s.journey.trip.readyAt-now):0;
const journeyDaily=now=>({day:dayKey(now),counts:{care:0,adventure:0},claimed:[]});
const blankWeekly=now=>({week:weekKey(now),claims:0,rewardClaimed:false});
const blankJourney=now=>({trip:null,completed:0,bonds:{},achievements:[],materials:{petal:0,crystal:0,pearl:0},daily:journeyDaily(now),weekly:blankWeekly(now)});
function validJourney(s){
 if(!Object.hasOwn(s,'journey'))return true;
 const j=s.journey;
 if(!j||Object.hasOwn(j,'materials')&&(!j.materials||MATERIALS.some(m=>!int(j.materials[m.id],0,999)))||!int(j.completed)||!j.bonds||typeof j.bonds!=='object'||Array.isArray(j.bonds)||!Object.entries(j.bonds).every(([id,b])=>Object.hasOwn(s.pets,id)&&b&&int(b.points,0,100)&&int(b.lastCare)))return false;
 if(j.trip!==null&&(!j.trip||!ADVENTURES.some(a=>a.id===j.trip.id&&s.world?.areas.includes(a.area))||!Object.hasOwn(s.pets,j.trip.petId)||!int(j.trip.readyAt)))return false;
 if(!Array.isArray(j.achievements)||new Set(j.achievements).size!==j.achievements.length||!j.achievements.every(id=>ACHIEVEMENTS.some(a=>a.id===id)))return false;
 const d=j.daily;
 const dailyOk=!!d&&typeof d.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)&&d.counts&&JOURNEY_QUESTS.every(q=>int(d.counts[q.id],0,q.target))&&Array.isArray(d.claimed)&&new Set(d.claimed).size===d.claimed.length&&d.claimed.every(id=>JOURNEY_QUESTS.some(q=>q.id===id&&d.counts[id]>=q.target));
 if(!dailyOk)return false;if(!Object.hasOwn(j,'weekly'))return true;
 const w=j.weekly;return !!w&&typeof w==='object'&&typeof w.week==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(w.week)&&int(w.claims,0,WEEKLY_FIND_GOAL)&&typeof w.rewardClaimed==='boolean'&&(!w.rewardClaimed||w.claims>=WEEKLY_FIND_GOAL);
}
function journeyProgress(s,id){const q=JOURNEY_QUESTS.find(q=>q.id===id);s.journey.daily.counts[id]=Math.min(q.target,s.journey.daily.counts[id]+1);}
export const EGG_TIME=60000;
export const petStage=p=>p.xp>=150?3:p.xp>=50?2:1;
export const stageName=p=>['Малыш','Юный друг','Волшебный друг'][petStage(p)-1];
export const eggRemaining=(egg,now=Date.now())=>egg?Math.max(0,egg.readyAt-now):0;
const blankExtras=()=>({egg:null,items:[],equipped:{},decor:null,finds:[]});
function validExtras(s){
 if(!Object.hasOwn(s,'extras'))return true;
 const e=s.extras;
 if(!e||!Array.isArray(e.items)||new Set(e.items).size!==e.items.length||!e.items.every(id=>ITEMS.some(x=>x.id===id)||CRAFTED_ITEMS.some(x=>x.id===id)))return false;
 if(e.egg!==null&&(!e.egg||!PETS.some(p=>p.id===e.egg.petId&&p.cost>0)||Object.hasOwn(s.pets,e.egg.petId)||!int(e.egg.readyAt)))return false;
 if(!e.equipped||typeof e.equipped!=='object'||Array.isArray(e.equipped)||!Object.entries(e.equipped).every(([pet,id])=>Object.hasOwn(s.pets,pet)&&e.items.includes(id)&&ITEMS.some(i=>i.id===id&&i.type==='wear')))return false;
 if(Object.hasOwn(e,'finds')&&(!Array.isArray(e.finds)||e.finds.length>1000||new Set(e.finds.map(x=>x?.instanceId)).size!==e.finds.length||!e.finds.every(x=>x&&typeof x==='object'&&RARE_FINDS.some(i=>i.id===x.itemId)&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x.instanceId)&&['adventure','fishing','farm','quest'].includes(x.source)&&int(x.obtainedAt))))return false;
 return e.decor===null||e.items.includes(e.decor)&&(ITEMS.some(i=>i.id===e.decor&&i.type==='decor')||CRAFTED_ITEMS.some(i=>i.id===e.decor));
}
export const FEED_COST=10,GATHER_REWARD=20,GATHER_COOLDOWN=30000;
export const level=p=>1+Math.floor(p.xp/50);
export const dayKey=(now=Date.now())=>new Date(now).toISOString().slice(0,10);
export const weekKey=(now=Date.now())=>{const d=new Date(now);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);};
export const upgradeCost=s=>[100,220][s.islandLevel-1]??null;
export const gatherReward=s=>GATHER_REWARD+5*((s.islandLevel??1)-1);
const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const blankDaily=now=>({day:dayKey(now),counts:{feed:0,gather:0,harvest:0},claimed:[]});
export function fresh(now=Date.now()){return normalize({version:1,coins:100,pets:{fox:{xp:0,fullness:55,lastFed:now}},selected:'fox',lastGather:0,revision:0},now);}
export function valid(s){
 if(!s||s.version!==1||!int(s.coins)||!int(s.revision)||!int(s.lastGather)||!s.pets||typeof s.pets!=='object'||Array.isArray(s.pets)||!Object.hasOwn(s.pets,'fox')||!Object.hasOwn(s.pets,s.selected)||!Object.entries(s.pets).every(([id,p])=>PETS.some(x=>x.id===id)&&p&&int(p.xp)&&int(p.fullness,0,100)&&int(p.lastFed)))return false;
 // Version 1 saves are intentionally supported; new fields are additive.
 const extension=['islandLevel','farm','daily'].filter(k=>Object.hasOwn(s,k));
 if(!validExtras(s)||!validWorld(s)||!validJourney(s))return false;
 if(extension.length===0)return !Object.hasOwn(s,'extras')&&!Object.hasOwn(s,'world')&&!Object.hasOwn(s,'journey');
 if(extension.length!==3||!int(s.islandLevel,1,3)||!s.farm||!int(s.farm.food)||!Array.isArray(s.farm.plots)||s.farm.plots.length!==s.islandLevel+1)return false;
 if(!s.farm.plots.every(p=>p===null||p&&CROPS.some(c=>c.id===p.crop)&&int(p.readyAt)))return false;
 const d=s.daily;
 return !!d&&typeof d.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)&&d.counts&&QUESTS.every(q=>int(d.counts[q.id],0,q.target))&&Array.isArray(d.claimed)&&new Set(d.claimed).size===d.claimed.length&&d.claimed.every(id=>QUESTS.some(q=>q.id===id&&d.counts[id]>=q.target));
}
export function normalize(s,now=Date.now()){
 if(!valid(s))throw new Error('Повреждённое сохранение');
 const t=structuredClone(s);
 if(!Object.hasOwn(t,'islandLevel')){t.islandLevel=1;t.farm={food:0,plots:[null,null]};t.daily=blankDaily(now);}
 if(!Object.hasOwn(t,'extras'))t.extras=blankExtras();
 if(!Object.hasOwn(t.extras,'finds'))t.extras.finds=[];
 if(!Object.hasOwn(t,'world'))t.world=blankWorld(now);
 if(!Object.hasOwn(t.world,'match'))t.world.match=blankMatch(now);
 if(!Object.hasOwn(t.world,'fishing'))t.world.fishing=blankFishing(now);
 if(!Object.hasOwn(t,'journey'))t.journey=blankJourney(now);
 if(!Object.hasOwn(t.journey,'materials'))t.journey.materials={petal:0,crystal:0,pearl:0};
 if(t.journey.daily.day!==dayKey(now))t.journey.daily=journeyDaily(now);
 if(!Object.hasOwn(t.journey,'weekly'))t.journey.weekly=blankWeekly(now);else if(t.journey.weekly.week!==weekKey(now))t.journey.weekly=blankWeekly(now);
 if(t.world.play.day!==dayKey(now))t.world.play=blankPlay(now);
 if(t.world.match.day!==dayKey(now))t.world.match=blankMatch(now);
 if(t.world.fishing.day!==dayKey(now))t.world.fishing=blankFishing(now);
 if(t.daily.day!==dayKey(now))t.daily=blankDaily(now);
 return t;
}
export function fullness(p,now=Date.now()){return Math.max(0,p.fullness-Math.floor(Math.max(0,now-p.lastFed)/60000));}
export function remaining(s,now=Date.now()){return s.lastGather===0?0:Math.max(0,GATHER_COOLDOWN-(now-s.lastGather));}
export function cropRemaining(plot,now=Date.now()){return plot?Math.max(0,plot.readyAt-now):0;}
function progress(t,id){const q=QUESTS.find(q=>q.id===id);t.daily.counts[id]=Math.min(q.target,t.daily.counts[id]+1);}
function awardRareFind(s,source,now,options){
 const roll=options?.rareRoll,instanceId=options?.instanceId,chance=options?.findChance??RARE_DROP_CHANCE;
 if(!Number.isFinite(roll)||roll<0||roll>=chance||typeof instanceId!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(instanceId))return null;
 if(s.extras.finds.some(x=>x.instanceId===instanceId))return null;
 const item=RARE_FINDS[Math.min(RARE_FINDS.length-1,Math.floor(roll/(chance/RARE_FINDS.length)))];
 s.extras.finds.push({instanceId,itemId:item.id,source,obtainedAt:now});return item;
}
export function apply(s,a,now=Date.now(),options={}){
 if(!a||typeof a.type!=='string')throw new Error('Неизвестное действие');
 const t=normalize(s,now),pet=PETS.find(p=>p.id===a.petId);
 if(a.type==='gather'){
  if(remaining(t,now)>0)throw new Error('Сад ещё восстанавливается');
  t.coins+=gatherReward(t);t.lastGather=now;progress(t,'gather');
 }else if(a.type==='unlock'){
  if(!pet||Object.hasOwn(t.pets,pet.id))throw new Error('Питомец уже открыт или не найден');
  if(t.extras.egg?.petId===pet.id)throw new Error('Этот питомец уже ждёт в яйце');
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
  t.coins+=c.reward;t.farm.food+=c.food;t.farm.plots[a.plot]=null;progress(t,'harvest');if(options?.findChance===RARE_FARM_FIND_CHANCE)awardRareFind(t,'farm',now,options);
 }else if(a.type==='claim'){
  const q=QUESTS.find(q=>q.id===a.questId);
  if(!q||t.daily.counts[q.id]<q.target||t.daily.claimed.includes(q.id))throw new Error('Награда пока недоступна');
  t.daily.claimed.push(q.id);t.coins+=q.reward;
  if(!t.journey.weekly.rewardClaimed){t.journey.weekly.claims=Math.min(WEEKLY_FIND_GOAL,t.journey.weekly.claims+1);if(t.journey.weekly.claims>=WEEKLY_FIND_GOAL){const find=awardRareFind(t,'quest',now,{...options,findChance:1});if(find)t.journey.weekly.rewardClaimed=true;}}
 }else if(a.type==='start_egg'){
  if(!pet||pet.cost===0||Object.hasOwn(t.pets,pet.id)||t.extras.egg)throw new Error('Выбери ещё не открытого питомца и свободное гнездо');
  if(t.coins<pet.cost)throw new Error('Недостаточно монет');
  t.coins-=pet.cost;t.extras.egg={petId:pet.id,readyAt:now+EGG_TIME};
 }else if(a.type==='hatch'){
  const e=t.extras.egg;
  if(!e||eggRemaining(e,now)>0||Object.hasOwn(t.pets,e.petId))throw new Error('Яйцо ещё не готово');
  t.pets[e.petId]={xp:0,fullness:55,lastFed:now};t.selected=e.petId;t.extras.egg=null;
 }else if(a.type==='buy_item'){
  const item=ITEMS.find(i=>i.id===a.itemId);
  if(!item||t.extras.items.includes(item.id))throw new Error('Предмет уже есть или не найден');
  if(t.coins<item.cost)throw new Error('Недостаточно монет');
  t.coins-=item.cost;t.extras.items.push(item.id);
 }else if(a.type==='equip'){
  const item=ITEMS.find(i=>i.id===a.itemId&&i.type==='wear');
  if(!pet||!Object.hasOwn(t.pets,pet.id)||!item||!t.extras.items.includes(item.id))throw new Error('Предмет или питомец недоступен');
  t.extras.equipped[pet.id]=item.id;
 }else if(a.type==='unequip'){
  if(!pet||!Object.hasOwn(t.pets,pet.id)||!Object.hasOwn(t.extras.equipped,pet.id))throw new Error('Нет аксессуара');
  delete t.extras.equipped[pet.id];
 }else if(a.type==='place_decor'){
  const item=ITEMS.find(i=>i.id===a.itemId&&i.type==='decor')||CRAFTED_ITEMS.find(i=>i.id===a.itemId);
  if(!item||!t.extras.items.includes(item.id))throw new Error('Украшение недоступно');
  t.extras.decor=item.id;
 }else if(a.type==='remove_decor'){
  if(t.extras.decor===null)throw new Error('Нет украшения');
  t.extras.decor=null;
 }else if(a.type==='build_house'){
  const cost=houseCost(t);
  if(cost===null)throw new Error('Домик полностью улучшен');
  if(t.coins<cost)throw new Error('Недостаточно монет');
  t.coins-=cost;t.world.house++;
 }else if(a.type==='rest'){
  if(!t.world.house||restRemaining(t,now)>0||!pet||!Object.hasOwn(t.pets,pet.id))throw new Error('Отдых пока недоступен');
  const p=t.pets[pet.id],f=fullness(p,now);
  if(f>=100)throw new Error('Питомец уже сыт');
  p.fullness=Math.min(100,f+10*t.world.house);p.lastFed=now;t.world.lastRest=now;
 }else if(a.type==='open_area'){
  const area=AREAS.find(x=>x.id===a.areaId);
  if(!area||t.world.areas.includes(area.id))throw new Error('Территория уже открыта или не найдена');
  if(t.coins<area.cost)throw new Error('Недостаточно монет');
  t.coins-=area.cost;t.world.areas.push(area.id);t.world.area=area.id;
 }else if(a.type==='visit_area'){
  if(!t.world.areas.includes(a.areaId))throw new Error('Территория закрыта');
  t.world.area=a.areaId;
 }else if(a.type==='play_start'){
  const p=t.world.play;
  if(p.wins>=PLAY_LIMIT||p.round)throw new Error('Раунд уже начат или награды закончились');
  const seed=Math.floor(now/1000)+t.revision;
  p.round={sequence:[seed%4,(seed+t.revision+1)%4,(seed*3+2)%4],step:0};
 }else if(a.type==='play_choose'){
  const p=t.world.play,r=p.round;
  if(!r||!int(a.choice,0,SYMBOLS.length-1)||r.sequence[r.step]!==a.choice)throw new Error('Попробуй другой символ');
  if(r.step===2){p.round=null;p.wins++;t.coins+=PLAY_REWARD;}
  else r.step++;
 }else if(a.type==='match_start'){
  const m=t.world.match;if(m.wins>=MATCH_LIMIT||m.round)throw new Error('Все игры на сегодня сыграны или раунд уже идёт');
  m.round={board:makeMatchBoard(Math.floor(now/1000)+t.revision),matched:[],open:[],moves:0};
 }else if(a.type==='match_flip'){
  const m=t.world.match,r=m.round,index=a.tile;
  if(!r||!int(index,0,MATCH_TILES-1)||r.open.length>=2||r.matched.includes(index)||r.open.includes(index))throw new Error('Этот кубик сейчас нельзя открыть');
  if(r.open.length===0)r.open=[index];
  else{const first=r.open[0];r.moves++;if(r.board[first]===r.board[index]){r.matched.push(first,index);r.open=[];if(r.matched.length===MATCH_TILES){m.round=null;m.wins++;t.coins+=MATCH_REWARD;}}else r.open=[first,index];}
 }else if(a.type==='match_clear'){
  const m=t.world.match,r=m.round;if(!r||r.open.length!==2||r.board[r.open[0]]===r.board[r.open[1]])throw new Error('Сначала открой две разные пары');r.open=[];
 }else if(a.type==='fish_start'){
  const f=t.world.fishing;if(f.casts>=FISH_LIMIT)throw new Error('Сегодня все забросы уже использованы');if(f.round&&now<=f.round.expiresAt)throw new Error('Поплавок уже в воде');
  const seed=Math.floor(now/1000)+t.revision*7,fish=FISH_TYPES[seed%FISH_TYPES.length];f.casts++;f.round={fishId:fish.id,biteAt:now+FISH_BITE_DELAY,expiresAt:now+FISH_BITE_DELAY+FISH_WINDOW};
 }else if(a.type==='fish_pull'){
  const f=t.world.fishing,r=f.round;if(!r)throw new Error('Сначала забрось удочку');if(now<r.biteAt)throw new Error('Рыбка ещё не клюнула');if(now>r.expiresAt)throw new Error('Рыбка уплыла');const fish=FISH_TYPES.find(x=>x.id===r.fishId);f.catches++;f.round=null;t.coins+=fish.reward;t.pets[t.selected].xp+=fish.xp;awardRareFind(t,'fishing',now,options);
 }else if(a.type==='care'){
  if(!pet||!Object.hasOwn(t.pets,pet.id)||!CARE_ACTIONS.some(c=>c.id===a.careId)||careRemaining(t,pet.id,now)>0)throw new Error('Забота пока недоступна');
  const points=bondOf(t,pet.id);
  if(points>=100)throw new Error('Дружба достигла максимума');
  t.journey.bonds[pet.id]={points:Math.min(100,points+CARE_POINTS),lastCare:now};
  t.pets[pet.id].xp+=3;journeyProgress(t,'care');
 }else if(a.type==='adventure_start'){
  const trip=ADVENTURES.find(x=>x.id===a.adventureId);
  if(!trip||!pet||!Object.hasOwn(t.pets,pet.id)||!t.world.areas.includes(trip.area)||t.journey.trip)throw new Error('Приключение недоступно');
  const p=t.pets[pet.id],f=fullness(p,now);
  if(f<trip.min)throw new Error('Сначала покорми питомца');
  p.fullness=f-trip.food;p.lastFed=now;
  t.journey.trip={id:trip.id,petId:pet.id,readyAt:now+trip.duration};
 }else if(a.type==='adventure_claim'){
  const active=t.journey.trip;
  if(!active||tripRemaining(t,now)>0)throw new Error('Питомец ещё в пути');
  const trip=ADVENTURES.find(x=>x.id===active.id);
  t.coins+=trip.coins;t.pets[active.petId].xp+=trip.xp;t.journey.materials[trip.material]=Math.min(999,t.journey.materials[trip.material]+1);t.journey.completed++;t.journey.trip=null;journeyProgress(t,'adventure');awardRareFind(t,'adventure',now,options);
 }else if(a.type==='craft'){
  const recipe=RECIPES.find(x=>x.id===a.recipeId),item=CRAFTED_ITEMS.find(x=>x.id===a.recipeId);
  if(!recipe||!item||t.extras.items.includes(item.id))throw new Error('Рецепт уже использован или не найден');
  if(Object.entries(recipe.cost).some(([id,count])=>t.journey.materials[id]<count))throw new Error('Собери нужные материалы в походах');
  for(const [id,count] of Object.entries(recipe.cost))t.journey.materials[id]-=count;
  t.extras.items.push(item.id);
 }else if(a.type==='journey_claim'){
  const q=JOURNEY_QUESTS.find(x=>x.id===a.questId),d=t.journey.daily;
  if(!q||d.counts[q.id]<q.target||d.claimed.includes(q.id))throw new Error('Награда задания недоступна');
  d.claimed.push(q.id);t.coins+=q.reward;
 }else if(a.type==='achievement_claim'){
  const award=ACHIEVEMENTS.find(x=>x.id===a.achievementId);
  if(!award||t.journey.achievements.includes(award.id)||award.progress(t)<award.target)throw new Error('Достижение ещё не выполнено');
  t.journey.achievements.push(award.id);t.coins+=award.reward;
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
