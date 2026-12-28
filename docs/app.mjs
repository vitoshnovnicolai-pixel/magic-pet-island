import {VERSION,PETS,CROPS,QUESTS,FEED_COST,fresh,valid,normalize,apply,level,fullness,remaining,cropRemaining,upgradeCost,gatherReward,dayKey} from './game.mjs?v=020';
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand()}catch{}
const apiUrl=window.MAGIC_PET_CONFIG?.apiUrl?.trim()||'';
const cloud=Boolean(apiUrl), storageKey='magic-pet-island:v1:local',soundKey='magic-pet-island:sound';
let state=null,busy=false,tab='island',toastTimer,bubbleTimer,animationTimer,soundOn=false,ctx;
try{soundOn=localStorage.getItem(soundKey)==='on'}catch{}
function soundUI(){const b=$('sound');b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'Выключить звуки':'Включить звуки');}
function audioReady(){if(!soundOn)return;try{const A=window.AudioContext||window.webkitAudioContext;if(A){ctx??=new A();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}}catch{}}
function fx(type){
 if(!soundOn||!ctx||ctx.state!=='running')return;
 try{const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(type==='feed'?320:520,t);osc.frequency.exponentialRampToValueAtTime(type==='feed'?185:900,t+.12);gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.19);}catch{}
}
function showToast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000);}
function bubble(message){$('bubble').textContent=message;$('bubble').hidden=false;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>$('bubble').hidden=true,1800);}
function animate(){const el=$('hero-pet');el.classList.remove('happy');void el.offsetWidth;el.classList.add('happy');clearTimeout(animationTimer);animationTimer=setTimeout(()=>el.classList.remove('happy'),650);}
function localRead(){const saved=localStorage.getItem(storageKey);if(!saved)return fresh();try{const s=JSON.parse(saved);if(valid(s))return normalize(s);}catch{}throw new Error('Сохранение повреждено. Не удаляйте данные сайта; обратитесь в поддержку.');}
function localWrite(s){localStorage.setItem(storageKey,JSON.stringify(s));}
async function request(action){
 if(!tg?.initData)throw new Error('Облачный режим доступен только после запуска из Telegram.');
 const res=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:tg.initData,action:{...action,clientVersion:VERSION}}),signal:AbortSignal.timeout(15000)});
 let data;try{data=await res.json()}catch{throw new Error('Сервер недоступен ('+res.status+'). Проверьте URL функции.')}
 if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка сервера ('+res.status+')');
 if(!valid(data.state))throw new Error('Некорректный ответ сервера');return normalize(data.state);
}
const icons=Object.fromEntries(PETS.map(p=>[p.id,'./assets/'+p.id+'.webp']));
function art(p){return '<img class="pet-art" src="'+icons[p.id]+'" alt="'+p.kind+'" draggable="false">'}
function portrait(p){return '<div class="portrait" style="background:'+p.color+'">'+art(p)+'</div>'}
const disabled=b=>b?'disabled':'';
function render(){
 if(!state)return;
 $('coins').textContent=state.coins.toLocaleString('ru-RU');
 const p=PETS.find(p=>p.id===state.selected),own=state.pets[p.id],f=fullness(own),xp=own.xp%50;
 $('petcount').textContent=Object.keys(state.pets).length+' из '+PETS.length+' друзей';
 $('hero-pet').innerHTML=art(p);$('island-decor').innerHTML=state.islandLevel===1?'':state.islandLevel===2?'🌷 <span>🏮</span>':'🌷 <span>⛲</span> 🌈';
 $('pet-card').innerHTML='<div class="pet-info">'+portrait(p)+'<div class="details"><h3>'+p.name+'</h3><p class="species">'+p.kind+'</p><span class="lv">Уровень '+level(own)+'</span></div></div><div class="stats"><div><div class="stat-label"><span>Сытость</span><span id="fullness">'+f+'%</span></div><div class="bar"><i id="fullbar" style="width:'+f+'%"></i></div></div><div><div class="stat-label"><span>Опыт</span><span>'+xp+'/50</span></div><div class="bar xp"><i style="width:'+(xp*2)+'%"></i></div></div></div><div class="feed-actions"><button class="primary" id="feed" data-act="feed" data-pet="'+p.id+'" '+disabled(busy||f===100||state.coins<FEED_COST)+'>🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span></button><button class="secondary" id="feed-crop" data-act="feed_crop" data-pet="'+p.id+'" '+disabled(busy||f===100||state.farm.food<1)+'>🧺 Корм: '+state.farm.food+'</button></div>';
 $('mini-pets').innerHTML=PETS.map(q=>'<button class="mini '+(state.pets[q.id]?'':'locked ')+(q.id===p.id?'active':'')+'" data-act="'+(state.pets[q.id]?'select':'discover')+'" data-pet="'+q.id+'" '+disabled(busy)+'>'+portrait(q)+'<span>'+(state.pets[q.id]?q.name:'🔒 '+q.name)+'</span></button>').join('');
 $('collection-list').innerHTML=PETS.map(q=>{const owned=state.pets[q.id];return '<article class="collection-item">'+portrait(q)+'<h3>'+q.name+'</h3><span class="species">'+q.kind+'</span><p>'+q.trait+'</p><button class="primary" data-pet="'+q.id+'" data-act="'+(owned?'select':'unlock')+'" '+disabled(busy||(!owned&&state.coins<q.cost))+'>'+(owned?(state.selected===q.id?'На острове':'Выбрать'):'Открыть · ✦ '+q.cost)+'</button></article>'}).join('');
 const cost=upgradeCost(state);
 $('upgrade-card').innerHTML='<div class="upgrade-row"><span class="upgrade-art">'+['🌿','🏡','⛲'][state.islandLevel-1]+'</span><div><strong>Остров · уровень '+state.islandLevel+'/3</strong><small>'+state.farm.plots.length+' грядки · +'+gatherReward(state)+' монет в саду</small></div></div>'+(cost===null?'<p>Остров полностью улучшен!</p>':'<p>Следующий уровень: новая грядка, украшения и +5 монет за сбор.</p><button class="primary" data-act="upgrade" '+disabled(busy||state.coins<cost)+'>Улучшить · ✦ '+cost+'</button>');
 renderFarm();renderQuests();tick();
}
function renderFarm(){
 $('food-count').textContent=state.farm.food;
 $('plots').innerHTML=state.farm.plots.map((p,i)=>{
 if(p){const c=CROPS.find(c=>c.id===p.crop);return '<article class="plot planted"><div class="plot-art">'+c.emoji+'</div><strong>'+c.name+'</strong><small id="plot-time-'+i+'"></small><button class="primary" id="harvest-'+i+'" data-act="harvest" data-plot="'+i+'" '+disabled(busy||cropRemaining(p)>0)+'>Собрать · +'+c.reward+' ✦</button></article>';}
 return '<article class="plot"><div class="plot-art">🌱</div><strong>Грядка '+(i+1)+'</strong><small>Выбери семена</small><div class="seed-buttons">'+CROPS.map(c=>'<button class="secondary" data-act="plant" data-plot="'+i+'" data-crop="'+c.id+'" '+disabled(busy||state.coins<c.cost)+'>'+c.emoji+' '+c.cost+' ✦</button>').join('')+'</div></article>';
 }).join('');
 $('seed-guide').innerHTML=CROPS.map(c=>'<div class="seed-line"><span>'+c.emoji+' '+c.name+'</span><small>'+c.duration/1000+' сек. · +'+c.reward+' ✦ · 🧺 '+c.food+'</small></div>').join('');
}
function renderQuests(){$('quest-list').innerHTML=QUESTS.map(q=>{const n=state.daily.counts[q.id],claimed=state.daily.claimed.includes(q.id);return '<article class="shop-card quest"><div class="quest-top"><span class="quest-icon">'+q.emoji+'</span><div><strong>'+q.label+'</strong><small>'+n+' / '+q.target+'</small></div><span class="tag">+'+q.reward+' ✦</span></div><div class="bar"><i style="width:'+(100*n/q.target)+'%"></i></div><button class="primary" data-act="claim" data-quest="'+q.id+'" '+disabled(busy||claimed||n<q.target)+'>'+(claimed?'✓ Получено':n>=q.target?'Забрать награду':'В процессе')+'</button></article>'}).join('');}
function tick(){
 if(!state)return;const seconds=Math.ceil(remaining(state)/1000);
 $('gather').disabled=busy||seconds>0;$('gather').innerHTML=seconds>0?'✿ Сад: '+seconds+' сек.':'<span>✿</span> Собрать монеты <b>+'+gatherReward(state)+'</b>';
 const f=fullness(state.pets[state.selected]);if($('fullness')){$('fullness').textContent=f+'%';$('fullbar').style.width=f+'%';$('feed').disabled=busy||f===100||state.coins<FEED_COST;$('feed').innerHTML='🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span>';$('feed-crop').disabled=busy||f===100||state.farm.food<1;}
 state.farm.plots.forEach((p,i)=>{if(!p)return;const t=Math.ceil(cropRemaining(p)/1000),label=$('plot-time-'+i),btn=$('harvest-'+i);if(label)label.textContent=t?'Растёт · '+t+' сек.':'✨ Урожай готов';if(btn)btn.disabled=busy||t>0;});
 if(!busy&&state.daily.day!==dayKey()){state=normalize(state);renderQuests();}
}
function switchTab(next){if(!['island','collection','farm','quests','shop'].includes(next))return;tab=next;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==tab);document.querySelectorAll('nav button').forEach(el=>el.dataset.tab===tab?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));window.scrollTo(0,0);}
async function action(type,petId,extra={}){
 if(busy||!state)return;if(type==='discover'){switchTab('collection');return;}
 audioReady();busy=true;render();
 try{
 const a={type,petId,...extra},previous=state;
 if(cloud){state=await request({...a,expectedRevision:state.revision});}else{const next=apply(localRead(),a);localWrite(next);state=next;}
 if(type==='feed'||type==='feed_crop'){bubble('Ням! Спасибо! ♥');animate();showToast(level(state.pets[petId])>level(previous.pets[petId])?'Новый уровень! ✨':type==='feed'?'+10 опыта · −10 монет':'+10 опыта · −1 корм');}
 if(type==='gather')showToast('+'+gatherReward(state)+' монет в копилку!');
 if(type==='plant')showToast('Семена посажены!');
 if(type==='harvest')showToast('Урожай собран! Монеты и корм получены.');
 if(type==='claim')showToast('Награда получена! ✨');
 if(type==='upgrade'){showToast('Остров стал ещё уютнее!');animate();}
 if(type==='unlock'){showToast('Новый друг присоединился!');switchTab('island');animate();}
 if(type==='select')switchTab('island');
 fx(type);try{tg?.HapticFeedback?.impactOccurred('light')}catch{}
 }catch(e){showToast(e.message||'Не удалось выполнить действие');if(cloud){try{state=await request({type:'load'})}catch{}}}
 finally{busy=false;render();}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id==='sound'){soundOn=!soundOn;try{localStorage.setItem(soundKey,soundOn?'on':'off')}catch{}soundUI();audioReady();fx('tap');}else if(b.id==='hero-pet'){audioReady();animate();bubble('Привет! ♥');fx('tap');}else if(b.dataset.tab)switchTab(b.dataset.tab);else if(b.dataset.act)action(b.dataset.act,b.dataset.pet,{...(b.dataset.plot!==undefined?{plot:Number(b.dataset.plot)}:{}),cropId:b.dataset.crop,questId:b.dataset.quest});else if(b.id==='gather')action('gather');else if(b.id==='retry')start();});
window.addEventListener('storage',e=>{if(!cloud&&e.key===storageKey&&!busy){try{state=localRead();render()}catch{showToast('Ошибка сохранения')}}});
const bg=new Image();bg.onload=()=>document.querySelector('.scene').classList.add('has-art');bg.src='./assets/island.webp';
async function start(){
 $('loading').hidden=false;$('loading').innerHTML='<span>✦</span> Загружаем остров…';
 try{
 if(cloud){state=await request({type:'load'});$('mode').textContent='Облачное сохранение · v'+VERSION;}
 else{state=localRead();localWrite(state);$('mode').textContent='Локальная демо · v'+VERSION;}
 soundUI();render();$('loading').hidden=true;$('main').setAttribute('aria-busy','false');
 }catch(e){$('loading').innerHTML='<span>✦</span><strong>Не удалось открыть остров</strong><p id="load-error"></p><button id="retry" class="primary">Повторить</button>';$('load-error').textContent=e.message||'Проверьте подключение';}
}
start();setInterval(tick,1000);
