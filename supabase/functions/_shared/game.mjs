export const VERSION = '0.1.0';
export const PETS = [
 {id:'fox',name:'Луми',kind:'Лисёнок-листик',emoji:'🦊',cost:0,color:'#fce3bb',trait:'Любит тёплые солнечные лучи'},
 {id:'dragon',name:'Нуби',kind:'Облачный дракон',emoji:'🐲',cost:60,color:'#d4e9ff',trait:'Собирает облака в кармашки'},
 {id:'rabbit',name:'Моти',kind:'Лунный кролик',emoji:'🐰',cost:90,color:'#fce4ee',trait:'Слышит тихий звон звёзд'},
 {id:'turtle',name:'Флори',kind:'Цветочная черепашка',emoji:'🐢',cost:120,color:'#d9f2da',trait:'Выращивает цветы на панцире'},
 {id:'owl',name:'Солли',kind:'Солнечный совёнок',emoji:'🦉',cost:160,color:'#fff1bc',trait:'Прячет солнечные искорки'}
];
export const FEED_COST=10, GATHER_REWARD=20, GATHER_COOLDOWN=30000;
export const level = p => 1 + Math.floor(p.xp/50);
export function fresh(now=Date.now()) {
 return {version:1,coins:100,pets:{fox:{xp:0,fullness:55,lastFed:now}},selected:'fox',lastGather:0,revision:0};
}
export function valid(s) {
 return !!s && s.version===1 && Number.isSafeInteger(s.coins) && s.coins>=0 &&
 Number.isSafeInteger(s.revision) && s.revision>=0 && Number.isSafeInteger(s.lastGather) && s.lastGather>=0 &&
 s.pets && typeof s.pets==='object' && !Array.isArray(s.pets) && Object.hasOwn(s.pets,'fox') &&
 Object.hasOwn(s.pets,s.selected) && Object.entries(s.pets).every(([id,p])=>PETS.some(x=>x.id===id)&&p&&Number.isSafeInteger(p.xp)&&p.xp>=0&&Number.isInteger(p.fullness)&&p.fullness>=0&&p.fullness<=100&&Number.isSafeInteger(p.lastFed)&&p.lastFed>=0);
}
export function fullness(p,now=Date.now()) { return Math.max(0,p.fullness-Math.floor(Math.max(0,now-p.lastFed)/60000)); }
export function remaining(s,now=Date.now()) { return s.lastGather===0 ? 0 : Math.max(0,GATHER_COOLDOWN-(now-s.lastGather)); }
export function apply(s,a,now=Date.now()) {
 if(!valid(s)) throw new Error('Повреждённое сохранение');
 if(!a||typeof a.type!=='string') throw new Error('Неизвестное действие');
 const t=structuredClone(s);
 const pet=PETS.find(p=>p.id===a.petId);
 if(a.type==='gather') {
  if(remaining(t,now)>0) throw new Error('Сад ещё восстанавливается');
  t.coins+=GATHER_REWARD;t.lastGather=now;
 } else if(a.type==='unlock') {
  if(!pet||Object.hasOwn(t.pets,pet.id)) throw new Error('Питомец уже открыт или не найден');
  if(t.coins<pet.cost) throw new Error('Недостаточно монет');
  t.coins-=pet.cost;t.pets[pet.id]={xp:0,fullness:55,lastFed:now};t.selected=pet.id;
 } else if(a.type==='select') {
  if(!pet||!Object.hasOwn(t.pets,pet.id)) throw new Error('Сначала открой питомца');
  t.selected=pet.id;
 } else if(a.type==='feed') {
  if(!pet||!Object.hasOwn(t.pets,pet.id)) throw new Error('Сначала открой питомца');
  const p=t.pets[pet.id], f=fullness(p,now);
  if(f>=100) throw new Error('Питомец уже сыт');
  if(t.coins<FEED_COST) throw new Error('Недостаточно монет');
  t.coins-=FEED_COST;p.fullness=Math.min(100,f+25);p.xp+=10;p.lastFed=now;
 } else throw new Error('Неизвестное действие');
 t.revision++;return t;
}
