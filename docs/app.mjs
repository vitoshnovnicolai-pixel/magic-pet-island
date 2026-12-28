import {PETS,FEED_COST,GATHER_REWARD,fresh,valid,apply,level,fullness,remaining} from './game.mjs';
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand()}catch{}
const apiUrl=window.MAGIC_PET_CONFIG?.apiUrl?.trim()||'';
const cloud=Boolean(apiUrl), storageKey='magic-pet-island:v1:local';
let state=null,busy=false,tab='island',toastTimer,bubbleTimer;
function showToast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000);}
function bubble(message){$('bubble').textContent=message;$('bubble').hidden=false;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>$('bubble').hidden=true,1800);}
function localRead(){const saved=localStorage.getItem(storageKey);if(!saved)return fresh();try{const s=JSON.parse(saved);if(valid(s))return s;}catch{}throw new Error('Сохранение повреждено. Не удаляйте данные сайта; обратитесь в поддержку.');}
function localWrite(s){localStorage.setItem(storageKey,JSON.stringify(s));}
async function request(action){
 if(!tg?.initData)throw new Error('Облачный режим доступен только после запуска из Telegram.');
 const res=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:tg.initData,action}),signal:AbortSignal.timeout(15000)});
 let data;try{data=await res.json()}catch{throw new Error('Сервер недоступен ('+res.status+'). Проверьте URL функции.')}
 if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка сервера ('+res.status+')');
 if(!valid(data.state))throw new Error('Некорректный ответ сервера');return data.state;
}
const icons=Object.fromEntries(PETS.map(p=>[p.id,'./assets/'+p.id+'.webp']));
function art(p){return '<img class="pet-art" src="'+icons[p.id]+'" alt="'+p.kind+'" draggable="false">'}
function portrait(p){return '<div class="portrait" style="background:'+p.color+'">'+art(p)+'</div>'}
function render(){
 if(!state)return;
 $('coins').textContent=state.coins.toLocaleString('ru-RU');
 const p=PETS.find(p=>p.id===state.selected),own=state.pets[p.id],f=fullness(own),xp=own.xp%50;
 $('petcount').textContent=Object.keys(state.pets).length+' из '+PETS.length+' друзей';
 $('hero-pet').innerHTML=art(p);
 $('pet-card').innerHTML='<div class="pet-info">'+portrait(p)+'<div class="details"><h3>'+p.name+'</h3><p class="species">'+p.kind+'</p><span class="lv">Уровень '+level(own)+'</span></div></div><div class="stats"><div><div class="stat-label"><span>Сытость</span><span id="fullness">'+f+'%</span></div><div class="bar"><i id="fullbar" style="width:'+f+'%"></i></div></div><div><div class="stat-label"><span>Опыт</span><span>'+xp+'/50</span></div><div class="bar xp"><i style="width:'+(xp*2)+'%"></i></div></div></div><button class="primary" id="feed" data-act="feed" data-pet="'+p.id+'" '+(busy||f===100||state.coins<FEED_COST?'disabled':'')+'>🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span></button>';
 $('mini-pets').innerHTML=PETS.map(q=>'<button class="mini '+(state.pets[q.id]?'':'locked ')+(q.id===p.id?'active':'')+'" data-act="'+(state.pets[q.id]?'select':'discover')+'" data-pet="'+q.id+'" '+(busy?'disabled':'')+'>'+portrait(q)+'<span>'+(state.pets[q.id]?q.name:'🔒 '+q.name)+'</span></button>').join('');
 $('collection-list').innerHTML=PETS.map(q=>{const owned=state.pets[q.id];return '<article class="collection-item">'+portrait(q)+'<h3>'+q.name+'</h3><span class="species">'+q.kind+'</span><p>'+q.trait+'</p><button class="primary" data-pet="'+q.id+'" data-act="'+(owned?'select':'unlock')+'" '+(busy||(!owned&&state.coins<q.cost)?'disabled':'')+'>'+(owned?(state.selected===q.id?'На острове':'Выбрать'):'Открыть · ✦ '+q.cost)+'</button></article>'}).join('');
 tick();
}
function tick(){
 if(!state)return;const seconds=Math.ceil(remaining(state)/1000);$('gather').disabled=busy||seconds>0;$('gather').innerHTML=seconds>0?'✿ Сад: '+seconds+' сек.':'<span>✿</span> Собрать монеты <b>+'+GATHER_REWARD+'</b>';
 const f=fullness(state.pets[state.selected]);if($('fullness')){$('fullness').textContent=f+'%';$('fullbar').style.width=f+'%';$('feed').disabled=busy||f===100||state.coins<FEED_COST;$('feed').innerHTML='🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span>';}
}
function switchTab(next){if(!['island','collection','shop'].includes(next))return;tab=next;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==tab);document.querySelectorAll('nav button').forEach(el=>el.dataset.tab===tab?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));window.scrollTo(0,0);}
async function action(type,petId){
 if(busy||!state)return;if(type==='discover'){switchTab('collection');return;}
 busy=true;render();
 try{
 const a={type,petId};const previous=state;
 if(cloud){state=await request({...a,expectedRevision:state.revision});}else {const current=localRead();const next=apply(current,a);localWrite(next);state=next;}
 if(type==='feed'){bubble('Ням! Спасибо! ♥');showToast(level(state.pets[petId])>level(previous.pets[petId])?'Новый уровень! ✨':'+10 опыта · −10 монет');}
 if(type==='gather')showToast('+'+GATHER_REWARD+' монет в копилку!');
 if(type==='unlock'){showToast('Новый друг присоединился!');switchTab('island');}
 if(type==='select')switchTab('island');
 try{tg?.HapticFeedback?.impactOccurred('light')}catch{}
 }catch(e){showToast(e.message||'Не удалось выполнить действие');if(cloud){try{state=await request({type:'load'})}catch{}}}
 finally{busy=false;render();}
}
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn||btn.disabled)return;if(btn.dataset.tab)switchTab(btn.dataset.tab);else if(btn.dataset.act)action(btn.dataset.act,btn.dataset.pet);else if(btn.id==='gather')action('gather');else if(btn.id==='retry')start();});
window.addEventListener('storage',e=>{if(!cloud&&e.key===storageKey&&!busy){try{state=localRead();render()}catch{showToast('Ошибка сохранения')}}});
const bg=new Image();bg.onload=()=>document.querySelector('.scene').classList.add('has-art');bg.src='./assets/island.webp';
async function start(){
 $('loading').hidden=false;$('loading').innerHTML='<span>✦</span> Загружаем остров…';
 try{
 if(cloud){state=await request({type:'load'});$('mode').textContent='Облачное сохранение';}
 else{state=localRead();localWrite(state);$('mode').textContent='Локальная демо-версия';}
 render();$('loading').hidden=true;$('main').setAttribute('aria-busy','false');
 }catch(e){$('loading').innerHTML='<span>✦</span><strong>Не удалось открыть остров</strong><p id="load-error"></p><button id="retry" class="primary">Повторить</button>';$('load-error').textContent=e.message||'Проверьте подключение';}
}
start();setInterval(tick,1000);
