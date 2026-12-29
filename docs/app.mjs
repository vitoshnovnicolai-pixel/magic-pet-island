import {VERSION,PETS,CROPS,QUESTS,FEED_COST,fresh,valid,normalize,apply,level,fullness,remaining,cropRemaining,upgradeCost,gatherReward,dayKey,ITEMS,petStage,stageName,eggRemaining,AREAS,houseCost,restRemaining,skyAt,SYMBOLS,PLAY_LIMIT,PLAY_REWARD,ADVENTURES,CARE_ACTIONS,CARE_POINTS,bondOf,careRemaining,tripRemaining,JOURNEY_QUESTS,ACHIEVEMENTS,MATERIALS,RECIPES,CRAFTED_ITEMS,MATCH_SYMBOLS,MATCH_LIMIT,MATCH_REWARD,FISH_TYPES,FISH_LIMIT,fishBiteRemaining,fishWindowRemaining,RARE_FINDS,RARE_DROP_CHANCE,RARE_FARM_FIND_CHANCE,WEEKLY_FIND_GOAL} from './game.mjs?v=150';
import {translateText,initialLocale} from './i18n.mjs?v=150';
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand()}catch{}
const apiUrl=window.MAGIC_PET_CONFIG?.apiUrl?.trim()||'';
const cloud=Boolean(apiUrl), storageKey='magic-pet-island:v1:local',soundKey='magic-pet-island:sound',localeKey='magic-pet-island:language';
let locale='ru';try{locale=initialLocale({saved:localStorage.getItem(localeKey),telegramCode:tg?.initDataUnsafe?.user?.language_code,browserCode:navigator.language});}catch{locale=initialLocale({telegramCode:tg?.initDataUnsafe?.user?.language_code,browserCode:navigator.language});}
let state=null,busy=false,tab='island',toastTimer,bubbleTimer,animationTimer,mismatchTimer=0,soundOn=false,ctx,marketListings=[],referralData=null,referralLoading=false;
const rawTextNodes=new WeakMap(),rawAttributes=new WeakMap();
function localize(root=document.body){
 const walk=node=>{
  if(node.nodeType===3){if(!rawTextNodes.has(node))rawTextNodes.set(node,node.nodeValue);node.nodeValue=translateText(rawTextNodes.get(node),locale);return;}
  if(node.nodeType!==1)return;
  const saved=rawAttributes.get(node)||{};
  for(const name of ['aria-label','alt','title','placeholder'])if(node.hasAttribute(name)){if(!(name in saved))saved[name]=node.getAttribute(name);node.setAttribute(name,translateText(saved[name],locale));}
  if(node.tagName==='META'&&node.name==='description'&&node.hasAttribute('content')){if(!('content' in saved))saved.content=node.getAttribute('content');node.setAttribute('content',translateText(saved.content,locale));}
  rawAttributes.set(node,saved);
  for(const child of Array.from(node.childNodes||[]))walk(child);
 };
 if(root)walk(root);if(document.documentElement)document.documentElement.lang=locale;const picker=$('language');if(picker&&picker.value!==locale)picker.value=locale;
}
try{soundOn=localStorage.getItem(soundKey)==='on'}catch{}
let musicAudio=null,musicOn=false;
function musicUI(){const b=$('music');b.setAttribute('aria-pressed',String(musicOn));b.setAttribute('aria-label',musicOn?'Выключить музыку':'Включить музыку');b.textContent=musicOn?'♫':'♪';}
async function toggleMusic(){
 try{
  if(musicOn){musicAudio?.pause();musicOn=false;musicUI();return;}
  if(!musicAudio){musicAudio=new Audio('./assets/island-theme.mp3');musicAudio.loop=true;musicAudio.volume=.5;musicAudio.preload='none';}
  await musicAudio.play();musicOn=true;musicUI();
 }catch{musicOn=false;musicUI();showToast('Музыка недоступна на этом устройстве');}
}
document.addEventListener('visibilitychange',()=>{if(!musicAudio||!musicOn)return;if(document.hidden)musicAudio.pause();else musicAudio.play().catch(()=>{musicOn=false;musicUI();});});
function soundUI(){const b=$('sound');b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'Выключить звуки':'Включить звуки');}
function audioReady(){if(!soundOn)return;try{const A=window.AudioContext||window.webkitAudioContext;if(A){ctx??=new A();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}}catch{}}
function fx(type){
 if(!soundOn||!ctx||ctx.state!=='running')return;
 try{const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';const tones={match_flip:[480,900],match_clear:[300,220],plant:[280,440],harvest:[480,1000],feed:[320,185],feed_crop:[320,185],play_choose:[640,1100],build_house:[260,520],rest:[340,285],open_area:[440,880],visit_area:[440,740],hatch:[550,1200],care:[450,720],adventure_start:[300,650],adventure_claim:[650,1200],achievement_claim:[520,1100],craft:[650,1200],fish_start:[260,420],fish_pull:[520,1150]};const [a,b]=tones[type]||[520,900];osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+.12);gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.19);}catch{}
}
function showToast(message){$('toast').textContent=translateText(message,locale);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000);}
function bubble(message){$('bubble').textContent=translateText(message,locale);$('bubble').hidden=false;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>$('bubble').hidden=true,1800);}
function animate(kind='happy'){
 const el=$('hero-pet'),p=$('pet-particles');for(const c of ['happy','wiggle','twirl','evolve'])el.classList.remove(c);void el.offsetWidth;el.classList.add(kind);
 p.innerHTML=['♥','✧','✦','♥','✧','✦'].map((x,i)=>'<i style="--x:'+((i-2.5)*24)+'px">'+x+'</i>').join('');
 clearTimeout(animationTimer);animationTimer=setTimeout(()=>{el.classList.remove(kind);p.innerHTML='';},1000);
}
function interact(kind){if(!state)return;audioReady();animate(kind);bubble(kind==='wiggle'?'Как приятно! ♥':kind==='twirl'?'Ура, играем! ✨':'Привет! ♥');fx('tap');}
function localRead(){const saved=localStorage.getItem(storageKey);if(!saved)return fresh();try{const s=JSON.parse(saved);if(valid(s))return normalize(s);}catch{}throw new Error('Сохранение повреждено. Не удаляйте данные сайта; обратитесь в поддержку.');}
function localWrite(s){localStorage.setItem(storageKey,JSON.stringify(s));}
async function requestData(action){
 if(!tg?.initData)throw new Error('Облачный режим доступен только после запуска из Telegram.');
 const res=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:tg.initData,action:{...action,clientVersion:VERSION}}),signal:AbortSignal.timeout(15000)});
 let data;try{data=await res.json()}catch{throw new Error('Сервер недоступен ('+res.status+'). Проверьте URL функции.')}
 if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка сервера ('+res.status+')');
 if(!valid(data.state))throw new Error('Некорректный ответ сервера');return data;
}
async function request(action){return normalize((await requestData(action)).state);}
const icons=Object.fromEntries(PETS.map(p=>[p.id,'./assets/'+p.id+'.webp']));
function art(p){const owned=state?.pets[p.id],stage=owned?petStage(owned):1;const src=stage>1?'./assets/'+p.id+'-stage'+stage+'.webp':icons[p.id];return '<img class="pet-art" src="'+src+'" alt="'+p.kind+'" draggable="false">'}
function portrait(p){return '<div class="portrait" style="background:'+p.color+'">'+art(p)+'</div>'}
const disabled=b=>b?'disabled':'';
function render(){
 if(!state)return;renderReferrals();
 $('coins').textContent=state.coins.toLocaleString('ru-RU');
 const p=PETS.find(p=>p.id===state.selected),own=state.pets[p.id],f=fullness(own),xp=own.xp%50;
 $('petcount').textContent=Object.keys(state.pets).length+' из '+PETS.length+' друзей';
 const stage=petStage(own),wear=ITEMS.find(i=>i.id===state.extras.equipped[p.id]),decor=ITEMS.find(i=>i.id===state.extras.decor);
 $('hero-pet').setAttribute('data-stage',String(stage));$('hero-pet').innerHTML=art(p)+(wear?'<span class="wearable">'+wear.icon+'</span>':'');$('island-decor').innerHTML=(state.islandLevel===1?'':state.islandLevel===2?'🌷 <span>🏮</span>':'🌷 <span>⛲</span> 🌈')+(decor?'<span class="placed-decor">'+decor.icon+'</span>':'');
 $('pet-card').innerHTML='<div class="pet-info">'+portrait(p)+'<div class="details"><h3>'+p.name+'</h3><p class="species">'+p.kind+'</p><span class="lv">Уровень '+level(own)+'</span> <span class="stage-pill">'+stageName(own)+'</span></div></div><div class="stats"><div><div class="stat-label"><span>Сытость</span><span id="fullness">'+f+'%</span></div><div class="bar"><i id="fullbar" style="width:'+f+'%"></i></div></div><div><div class="stat-label"><span>Опыт</span><span>'+xp+'/50</span></div><div class="bar xp"><i style="width:'+(xp*2)+'%"></i></div></div></div><div class="feed-actions"><button class="primary" id="feed" data-act="feed" data-pet="'+p.id+'" '+disabled(busy||f===100||state.coins<FEED_COST)+'>🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span></button><button class="secondary" id="feed-crop" data-act="feed_crop" data-pet="'+p.id+'" '+disabled(busy||f===100||state.farm.food<1)+'>🧺 Корм: '+state.farm.food+'</button></div>';
 $('mini-pets').innerHTML=PETS.map(q=>'<button class="mini '+(state.pets[q.id]?'':'locked ')+(q.id===p.id?'active':'')+'" data-act="'+(state.pets[q.id]?'select':'discover')+'" data-pet="'+q.id+'" '+disabled(busy)+'>'+portrait(q)+'<span>'+(state.pets[q.id]?q.name:'🔒 '+q.name)+'</span></button>').join('');
 $('collection-list').innerHTML=PETS.map(q=>{const owned=state.pets[q.id];return '<article class="collection-item">'+portrait(q)+'<h3>'+q.name+'</h3><span class="species">'+q.kind+'</span><p>'+q.trait+'</p><button class="primary" data-pet="'+q.id+'" data-act="'+(owned?'select':'unlock')+'" '+disabled(busy||(!owned&&(state.coins<q.cost||state.extras.egg?.petId===q.id)))+'>'+(owned?(state.selected===q.id?'На острове':'Выбрать'):'Открыть · ✦ '+q.cost)+'</button>'+(!owned?'<button class="secondary egg-option" data-act="start_egg" data-pet="'+q.id+'" '+disabled(busy||!!state.extras.egg||state.coins<q.cost)+'>🥚 Вылупить · '+q.cost+'</button>':'<small class="collection-stage">'+stageName(owned)+'</small>')+'</article>'}).join('');
 const cost=upgradeCost(state);
 $('upgrade-card').innerHTML='<div class="upgrade-row"><span class="upgrade-art">'+['🌿','🏡','⛲'][state.islandLevel-1]+'</span><div><strong>Остров · уровень '+state.islandLevel+'/3</strong><small>'+state.farm.plots.length+' грядки · +'+gatherReward(state)+' монет в саду</small></div></div>'+(cost===null?'<p>Остров полностью улучшен!</p>':'<p>Следующий уровень: новая грядка, украшения и +5 монет за сбор.</p><button class="primary" data-act="upgrade" '+disabled(busy||state.coins<cost)+'>Улучшить · ✦ '+cost+'</button>');
 renderFarm();renderQuests();renderExtras();renderWorld();renderJourney();tick();localize();
}
function renderFarm(){
 $('food-count').textContent=state.farm.food;
 $('plots').innerHTML=state.farm.plots.map((p,i)=>{
 if(p){const c=CROPS.find(c=>c.id===p.crop),progress=Math.max(0,Math.min(1,1-cropRemaining(p)/c.duration)),stage=progress<.34?1:progress<.68?2:3;return `<article class="plot planted"><div class="crop-bed" id="plot-art-${i}" data-stage="${stage}" style="--growth:${Math.round(progress*100)}%"><span class="crop-soil"></span><span class="crop-sprite">${c.emoji}</span><span class="crop-sparkle">✦</span></div><strong>${c.name}</strong><div class="bar crop-progress"><i style="width:${Math.round(progress*100)}%"></i></div><small id="plot-time-${i}"></small><button class="primary" id="harvest-${i}" data-act="harvest" data-plot="${i}" ${disabled(busy||cropRemaining(p)>0)}>${c.reward?'Собрать · +'+c.reward+' ✦':'Собрать · 🧺 +'+c.food+' корм'}</button></article>`;}
 return `<article class="plot"><div class="crop-bed seed-bed" data-stage="0"><span class="crop-soil"></span><span class="crop-sprite">🌱</span></div><strong>Грядка ${i+1}</strong><small>Выбери семена</small><div class="seed-buttons">${CROPS.map(c=>`<button class="secondary" data-act="plant" data-plot="${i}" data-crop="${c.id}" ${disabled(busy||state.coins<c.cost)}>${c.emoji} ${c.cost} ✦</button>`).join('')}</div></article>`;
 }).join('');
 $('seed-guide').innerHTML=CROPS.map(c=>`<div class="seed-line"><span>${c.emoji} ${c.name}</span><small>${c.duration/1000} сек. · ${c.reward?'+'+c.reward+' ✦':'без монет'} · 🧺 ${c.food} корм</small></div>`).join('');
}
function renderQuests(){
 const renderQ=(q,d,type)=>{const n=d.counts[q.id],claimed=d.claimed.includes(q.id);return '<article class="shop-card quest"><div class="quest-top"><span class="quest-icon">'+q.emoji+'</span><div><strong>'+q.label+'</strong><small>'+n+' / '+q.target+'</small></div><span class="tag">+'+q.reward+' ✦</span></div><div class="bar"><i style="width:'+(100*n/q.target)+'%"></i></div><button class="primary" data-act="'+type+'" data-quest="'+q.id+'" '+disabled(busy||claimed||n<q.target)+'>'+(claimed?'✓ Получено':n>=q.target?'Забрать награду':'В процессе')+'</button></article>';};
 $('quest-list').innerHTML=QUESTS.map(q=>renderQ(q,state.daily,'claim')).concat(JOURNEY_QUESTS.map(q=>renderQ(q,state.journey.daily,'journey_claim'))).join('');
 const weekly=state.journey.weekly;const progress=Math.min(WEEKLY_FIND_GOAL,weekly.claims);$('weekly-card').innerHTML='<div class="weekly-head"><span>🎁</span><div><h2>Недельный сундук</h2><small>Забери '+WEEKLY_FIND_GOAL+' наград ежедневных заданий</small></div><strong>'+progress+' / '+WEEKLY_FIND_GOAL+'</strong></div><div class="bar"><i style="width:'+100*progress/WEEKLY_FIND_GOAL+'%"></i></div><p>'+(weekly.rewardClaimed?'Сундук открыт! Редкая находка уже в инвентаре ✨':'Каждая полученная награда задания приближает к бесплатному сундуку. Сброс по понедельникам, UTC.')+'</p>';
 $('achievement-count').textContent=state.journey.achievements.length+' / '+ACHIEVEMENTS.length;
 $('achievements').innerHTML=ACHIEVEMENTS.map(a=>{const n=Math.min(a.target,a.progress(state)),claimed=state.journey.achievements.includes(a.id);return '<article class="achievement"><span class="award-icon '+(n>=a.target?'earned':'')+'">'+a.icon+'</span><div><strong>'+a.label+'</strong><small>'+n+' / '+a.target+' · +'+a.reward+' ✦</small><div class="bar"><i style="width:'+100*n/a.target+'%"></i></div></div><button class="secondary" data-act="achievement_claim" data-achievement="'+a.id+'" '+disabled(busy||claimed||n<a.target)+'>'+(claimed?'✓':n>=a.target?'Забрать':'В пути')+'</button></article>';}).join('');
}
function renderExtras(){
 const e=state.extras,egg=e.egg,active=e.equipped[state.selected];
 $('album').innerHTML='<strong>Альбом коллекционера</strong><span>'+Object.keys(state.pets).length+' / '+PETS.length+' питомцев</span><div class="bar"><i style="width:'+100*Object.keys(state.pets).length/PETS.length+'%"></i></div>';
 $('egg-nest').innerHTML=egg?'<div class="egg-display">🥚</div><div><h2>Волшебное яйцо</h2><p>'+PETS.find(p=>p.id===egg.petId).name+' · <span id="egg-time"></span></p><button class="primary" id="hatch" data-act="hatch" '+disabled(busy||eggRemaining(egg)>0)+'>Вылупить питомца</button></div>':'<div class="egg-display empty">🪺</div><div><h2>Волшебное гнездо</h2><p>Выбери яйцо известного питомца в коллекции. Вылупление через 60 сек.</p></div>';
 const ownedItems=e.items.length?e.items.map(id=>{
 const i=ITEMS.find(x=>x.id===id)||CRAFTED_ITEMS.find(x=>x.id===id),used=i.type==='wear'?active===id:e.decor===id;
 return '<div class="inventory-row"><span>'+i.icon+'</span><strong>'+i.name+'</strong><button class="secondary" data-act="'+(i.type==='wear'?(used?'unequip':'equip'):(used?'remove_decor':'place_decor'))+'" data-item="'+id+'" data-pet="'+state.selected+'" '+disabled(busy)+'>'+(used?'Снять':i.type==='wear'?'Надеть':'Поставить')+'</button></div>';
 }).join(''):'<p>Пока пусто. Украшения можно купить за монеты ниже.</p>';
 const finds=e.finds||[];
 $('inventory').innerHTML=ownedItems+'<div class="rare-finds"><h3>Редкие находки <span>'+finds.length+'</span></h3><p>Ищи в походах и на рыбалке — шанс '+Math.round(RARE_DROP_CHANCE*100)+'%. Урожай фермы приносит находку с шансом '+Math.round(RARE_FARM_FIND_CHANCE*100)+'%.</p>'+(finds.length?finds.map(f=>{const i=RARE_FINDS.find(x=>x.id===f.itemId);return '<div class="inventory-row rare-row"><span>'+i.icon+'</span><strong>'+i.name+'</strong><small>'+i.rarity+' · '+(f.source==='fishing'?'рыбалка':f.source==='farm'?'ферма':'поход')+'</small></div>';}).join(''):'<small>Пока ничего не найдено. Сокровища ждут! ✨</small>')+'</div>';
 $('market-owned').innerHTML=cloud?(finds.length?finds.map(f=>{const i=RARE_FINDS.find(x=>x.id===f.itemId);return '<div class="inventory-row rare-row"><span>'+i.icon+'</span><strong>'+i.name+'</strong><button class="secondary" data-market-list="'+f.instanceId+'" '+disabled(busy)+'>Выставить</button></div>';}).join(''):'<small>Редких находок пока нет. Найди предмет в походе или на рыбалке.</small>'):'<small>Объявления доступны в облачной игре, открытой из Telegram.</small>';
 $('market-board').innerHTML=marketListings.length?marketListings.map(x=>{const i=RARE_FINDS.find(y=>y.id===x.itemId);return '<div class="inventory-row rare-row"><span>'+i.icon+'</span><strong>'+i.name+'</strong><small>✦ '+x.priceStars+' Stars'+(x.isMine?' · Моё объявление':'')+'</small>'+(x.isMine?'<button class="secondary" data-market-cancel="'+x.id+'" '+disabled(busy)+'>Снять</button>':'<button class="secondary" disabled>Покупка скоро</button>')+'</div>';}).join(''):'<small>Пока нет объявлений.</small>';
 $('item-shop').innerHTML=ITEMS.map(i=>'<article class="item"><span>'+i.icon+'</span><strong>'+i.name+'</strong><small>'+(i.type==='wear'?'Аксессуар':'Для острова')+'</small><button class="secondary" data-act="buy_item" data-item="'+i.id+'" '+disabled(busy||e.items.includes(i.id)||state.coins<i.cost)+'>'+(e.items.includes(i.id)?'✓ В инвентаре':'✦ '+i.cost)+'</button></article>').join('');
}
function renderWorld(){
 const w=state.world,cost=houseCost(state),pet=state.pets[state.selected],f=fullness(pet);
 $('scene').setAttribute('data-area',w.area);$('scene-label').innerHTML=AREAS.find(a=>a.id===w.area).icon+' '+AREAS.find(a=>a.id===w.area).name;
 $('scene').setAttribute('data-house-level',String(w.house));
 $('house-card').innerHTML='<div class="upgrade-row"><span class="upgrade-art">'+['🪵','🏡','🏰'][w.house]+'</span><div><h2>Домик питомца</h2><small>Уровень '+w.house+' / 2</small></div></div><p>'+(w.house?'Отдых восстанавливает '+10*w.house+' сытости каждые 60 секунд.':'Построй домик, чтобы питомец мог отдыхать.')+'</p>'+(cost===null?'':'<button class="primary" data-act="build_house" '+disabled(busy||state.coins<cost)+'>'+(w.house?'Улучшить':'Построить')+' · ✦ '+cost+'</button>')+(w.house?'<button class="secondary rest-btn" id="rest" data-act="rest" data-pet="'+state.selected+'" '+disabled(busy||f===100||restRemaining(state)>0)+'>Отдохнуть</button>':'');
 $('area-list').innerHTML=AREAS.map(a=>'<article class="area-card area-'+a.id+'"><div class="area-cover"></div><strong>'+a.icon+' '+a.name+'</strong><button class="secondary" data-act="'+(w.areas.includes(a.id)?'visit_area':'open_area')+'" data-area="'+a.id+'" '+disabled(busy||a.id===w.area||(!w.areas.includes(a.id)&&state.coins<a.cost))+'>'+(a.id===w.area?'Ты здесь':w.areas.includes(a.id)?'Посетить':'Открыть · ✦ '+a.cost)+'</button></article>').join('');
 const g=w.play,r=g.round;
 $('game-card').innerHTML='<div class="upgrade-row"><span class="upgrade-art">🧩</span><div><h2>Найди символ</h2><small>Награды: '+g.wins+' / '+PLAY_LIMIT+' сегодня · +'+PLAY_REWARD+' ✦ за раунд</small></div></div><p>Помоги питомцу найти такой же символ. Три верных ответа — награда. Без штрафов и таймера.</p>'+(r?'<div class="game-target"><span>'+SYMBOLS[r.sequence[r.step]]+'</span><small>Шаг '+(r.step+1)+' / 3</small></div><div class="symbol-grid">'+SYMBOLS.map((sym,i)=>'<button class="secondary" data-act="play_choose" data-choice="'+i+'" '+disabled(busy)+'>'+sym+'</button>').join('')+'</div>':g.wins>=PLAY_LIMIT?'<p>Все награды на сегодня получены.</p>':'<button class="primary" data-act="play_start" '+disabled(busy)+'>Играть</button>');
 renderMatch();renderFishing();
}
function renderMatch(){
 const m=state.world.match,r=m.round;
 $('match-card').innerHTML=`<div class="upgrade-row"><span class="upgrade-art">🎲</span><div><h2>Сложи одинаковые кубики</h2><small>${m.wins} / ${MATCH_LIMIT} наград сегодня · +${MATCH_REWARD} ✦ за поле</small></div></div><p>Открывай пары. Найди все восемь, чтобы собрать поле и получить монеты.</p>${r?`<div class="match-score">Ходы: ${r.moves} · пары: ${r.matched.length/2} / 8</div><div class="cube-board">${r.board.map((id,i)=>{const shown=r.matched.includes(i)||r.open.includes(i),matched=r.matched.includes(i);return `<button class="cube ${shown?'revealed':''} ${matched?'matched':''}" data-act="match_flip" data-tile="${i}" aria-label="${shown?MATCH_SYMBOLS[id]:'Закрытый кубик'}" ${disabled(busy||matched||r.open.includes(i)||r.open.length>=2)}>${shown?MATCH_SYMBOLS[id]:'✦'}</button>`}).join('')}</div>`:m.wins>=MATCH_LIMIT?'<div class="match-done">🏆 Все награды на сегодня собраны!</div>':'<button class="primary" data-act="match_start" '+disabled(busy)+'>Начать игру</button>'}`;
 if(r?.open.length===2&&r.board[r.open[0]]!==r.board[r.open[1]]&&mismatchTimer===0){mismatchTimer=setTimeout(()=>{mismatchTimer=0;const now=state?.world.match.round;if(now?.open.length===2&&now.board[now.open[0]]!==now.board[now.open[1]])action('match_clear');},850);}
}
function renderFishing(){
 const f=state.world.fishing,r=f.round,spent=f.casts>=FISH_LIMIT;
 $('fishing-card').innerHTML=`<div class="upgrade-row"><span class="upgrade-art">🎣</span><div><h2>Рыбалка у водопада</h2><small>Забросы ${f.casts}/${FISH_LIMIT} · поймано ${f.catches}</small></div></div><p>Забрось удочку и следи за поплавком. Улов приносит монеты и опыт питомцу.</p>${r?`<div id="fishing-status" class="fishing-status" aria-live="polite"></div><button id="fishing-action" class="primary fishing-action" data-act="fish_pull" ${disabled(busy)}>Ждём поклёвку…</button>`:spent?'<div class="match-done">🐟 До новых забросов — завтра!</div>':'<button id="fishing-action" class="primary fishing-action" data-act="fish_start" '+disabled(busy)+'>🎣 Забросить удочку</button>'}`;
 tickFishing();
}
function tickFishing(){
 const f=state?.world?.fishing,r=f?.round,button=$('fishing-action'),status=$('fishing-status');if(!r||!button)return;const now=Date.now(),bite=fishBiteRemaining(r,now),left=fishWindowRemaining(r,now);
 if(status)status.className='fishing-status '+(bite?'waiting':left?'biting':'missed');
 if(bite){if(status)status.textContent='Поплавок тихо качается… '+Math.ceil(bite/1000)+' сек.';button.dataset.act='fish_pull';button.disabled=busy;button.textContent='Ждём поклёвку…';}
 else if(left){if(status)status.textContent='Поклёвка! Подсекай скорее!';button.dataset.act='fish_pull';button.disabled=busy;button.textContent='Подсечь!';}
 else{if(status)status.textContent='Рыбка уплыла — этот заброс потрачен.';button.dataset.act='fish_start';button.disabled=busy||f.casts>=FISH_LIMIT;button.textContent=f.casts>=FISH_LIMIT?'На сегодня хватит':'Забросить ещё раз';}
}
function updateSky(){
 const sky=skyAt(),el=$('scene');el.setAttribute('data-period',sky.period);el.setAttribute('data-weather',sky.weather);
 $('weather-label').textContent=({night:'🌙 Ночь',dawn:'🌅 Рассвет',day:'☀ День',dusk:'🌇 Закат'})[sky.period]+' · '+({clear:'Ясно',cloud:'Облачно',rain:'Дождь'})[sky.weather];
 // Keep the precipitation nodes stable rather than recreating them each tick.
 const layer=$('weather-layer');if(layer.dataset.weather!==sky.weather){layer.dataset.weather=sky.weather;layer.innerHTML=Array.from({length:12},(_,i)=>'<i style="--x:'+(i*9%100)+'%;--delay:'+(-i*.17)+'s"></i>').join('');}
}
function movePet(event){if(!state)return;const rect=$('scene').getBoundingClientRect();const x=Math.max(22,Math.min(78,(event.clientX-rect.left)/rect.width*100));const y=Math.max(43,Math.min(68,(event.clientY-rect.top)/rect.height*100));const m=$('hero-mover');m.style.left=(x-50)+'%';m.style.top=(y-60)+'%';}
function renderJourney(){
 const j=state.journey,p=PETS.find(p=>p.id===state.selected),points=bondOf(state,p.id),active=j.trip;
 $('care-card').innerHTML='<div class="care-title"><span>💗</span><div><h2>Дружба с питомцем</h2><small id="care-timer">'+(points===100?'Лучший друг':'Можно позаботиться')+'</small></div><strong>'+points+' / 100</strong></div><div class="bar friendship"><i style="width:'+points+'%"></i></div><div class="care-actions">'+CARE_ACTIONS.map(c=>'<button class="secondary" id="care-'+c.id+'" data-act="care" data-care="'+c.id+'" data-pet="'+p.id+'" '+disabled(busy||points>=100||careRemaining(state,p.id)>0)+'><span>'+c.icon+'</span>'+c.label+'</button>').join('')+'</div><small>+5 дружбы и +3 опыта за уход, один раз в минуту.</small>';
 $('trip-shortcut').textContent=active?'Питомец в приключении':'Исследуй остров и найди сокровища';
 if(active){
  const a=ADVENTURES.find(a=>a.id===active.id),pet=PETS.find(p=>p.id===active.petId);
  const progress=Math.max(0,Math.min(1,1-tripRemaining(state)/a.duration)),[walkX,walkY]=journeyPosition(progress);
  $('journey-status').innerHTML='<div class="trip-scene route-'+a.id+'" aria-label="Питомец идёт по маршруту"><svg class="trip-path" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path d="M 28 99 C 66 40, 100 118, 144 77 S 223 42, 255 74 S 327 112, 370 47"/></svg><span class="trip-start">🏝️</span><span class="trip-destination">🎁</span><div class="trip-walker" id="trip-walker" style="left:'+walkX+'%;top:'+walkY+'%">'+art(pet)+'<span class="step-paws">🐾</span></div><div class="trip-scene-label">'+a.icon+' '+a.name+'</div></div><div class="trip-heading"><div><strong>'+pet.name+' в пути</strong><small id="trip-time">Шагает к сокровищу…</small></div><span class="trip-footprint" aria-hidden="true">🐾</span></div><div class="bar trip-bar"><i id="trip-progress" style="width:'+(progress*100)+'%"></i></div><button class="primary" id="trip-claim" data-act="adventure_claim" '+disabled(busy||tripRemaining(state)>0)+'>Забрать +'+a.coins+' ✦ и '+a.xp+' XP</button>';
 }else $('journey-status').innerHTML='<div class="travel-active"><div class="travel-avatar">'+art(p)+'</div><div><strong>'+p.name+' готов к приключениям</strong><small>Завершено: '+j.completed+' · Выбери маршрут ниже</small></div></div>';
 $('adventure-list').innerHTML=ADVENTURES.map(a=>{const unlocked=state.world.areas.includes(a.area),full=fullness(state.pets[p.id]),mat=MATERIALS.find(m=>m.id===a.material);return '<article class="adventure-card"><div class="adventure-cover route-'+a.id+'"><span>'+a.icon+' '+a.name+'</span></div><div class="adventure-body"><div class="adventure-reward"><span>⏱ '+a.duration/1000+' сек.</span><span>✦ +'+a.coins+'</span><span>✨ +'+a.xp+' XP</span></div><small>Расход сытости: '+a.food+' · нужно от '+a.min+'%</small><small class="trip-loot">В сундуке: '+mat.icon+' '+mat.name+'</small>'+(unlocked?'<button class="primary" id="adventure-'+a.id+'" data-act="adventure_start" data-adventure="'+a.id+'" data-pet="'+p.id+'" '+disabled(busy||!!active||full<a.min)+'>'+(active?'Питомец в пути':full<a.min?'Нужно покормить':'Отправиться')+'</button>':'<button class="secondary" data-tab="island">🔒 Открыть территорию</button>')+'</div></article>';}).join('');
 $('workshop').innerHTML=`<div class="workshop-banner"><span>🛠️</span><div><h2>Мастерская чудес</h2><small>Привози материалы из походов и создавай декор</small></div></div><div class="material-bag">${MATERIALS.map(m=>`<div class="material-chip"><span>${m.icon}</span><strong>${state.journey.materials[m.id]}</strong><small>${m.name}</small></div>`).join('')}</div><div class="recipe-list">${RECIPES.map(r=>{const item=CRAFTED_ITEMS.find(i=>i.id===r.id),owned=state.extras.items.includes(item.id),enough=Object.entries(r.cost).every(([id,n])=>state.journey.materials[id]>=n);return `<article class="recipe-card"><span class="recipe-icon">${item.icon}</span><div><strong>${item.name}</strong><small>${Object.entries(r.cost).map(([id,n])=>MATERIALS.find(m=>m.id===id).icon+' '+n).join(' · ')}</small></div><button class="secondary" data-act="craft" data-recipe="${r.id}" ${disabled(busy||owned||!enough)}>${owned?'✓ Создано':'Создать'}</button></article>`;}).join('')}</div>`;
}
function journeyPosition(progress){
 const points=[[8,66],[21,47],[36,57],[51,42],[67,54],[82,38],[91,48]];
 const scaled=Math.max(0,Math.min(.999999,progress))* (points.length-1),index=Math.floor(scaled),fraction=scaled-index;
 return points[index].map((v,i)=>v+(points[index+1][i]-v)*fraction);
}
function tickJourney(){
 const p=state.selected,j=state.journey,points=bondOf(state,p),t=Math.ceil(careRemaining(state,p)/1000);
 const label=$('care-timer');if(label)label.textContent=points>=100?'Лучший друг':t?'Уход через '+t+' сек.':'Можно позаботиться';
 for(const c of CARE_ACTIONS){const b=$('care-'+c.id);if(b)b.disabled=busy||points>=100||t>0;}
 const full=fullness(state.pets[p]);for(const a of ADVENTURES){const b=$('adventure-'+a.id);if(b){b.disabled=busy||!!j.trip||full<a.min;b.textContent=j.trip?'Питомец в пути':full<a.min?'Нужно покормить':'Отправиться';}}
 if(j.trip){const a=ADVENTURES.find(x=>x.id===j.trip.id),left=tripRemaining(state),label=$('trip-time'),bar=$('trip-progress'),btn=$('trip-claim'),walker=$('trip-walker'),progress=Math.max(0,Math.min(1,1-left/a.duration));if(label)label.textContent=left?'Идёт по тропинке · '+Math.ceil(left/1000)+' сек.':'✨ Нашёл сокровище!';if(bar)bar.style.width=(progress*100)+'%';if(walker){const [x,y]=journeyPosition(progress);walker.style.left=x+'%';walker.style.top=y+'%';}if(btn)btn.disabled=busy||left>0;if(!left)$('trip-shortcut').textContent='Приключение завершено!';}
}
function tick(){
 if(!state)return;updateSky();const seconds=Math.ceil(remaining(state)/1000);
 $('gather').disabled=busy||seconds>0;$('gather').innerHTML=seconds>0?'✿ Сад: '+seconds+' сек.':'<span>✿</span> Собрать монеты <b>+'+gatherReward(state)+'</b>';
 const f=fullness(state.pets[state.selected]);if($('fullness')){$('fullness').textContent=f+'%';$('fullbar').style.width=f+'%';$('feed').disabled=busy||f===100||state.coins<FEED_COST;$('feed').innerHTML='🍎 '+(f===100?'Питомец сыт':'Покормить')+' <span class="price">✦ '+FEED_COST+'</span>';$('feed-crop').disabled=busy||f===100||state.farm.food<1;}
 state.farm.plots.forEach((p,i)=>{if(!p)return;const t=Math.ceil(cropRemaining(p)/1000),label=$('plot-time-'+i),btn=$('harvest-'+i);if(label)label.textContent=t?'Растёт · '+t+' сек.':'✨ Урожай готов';if(btn)btn.disabled=busy||t>0;const art=$('plot-art-'+i),crop=CROPS.find(c=>c.id===p.crop),ratio=Math.max(0,Math.min(1,1-cropRemaining(p)/crop.duration));if(art){art.dataset.stage=ratio<.34?'1':ratio<.68?'2':'3';art.style?.setProperty?.('--growth',Math.round(ratio*100)+'%');const bar=art.parentElement?.querySelector('.crop-progress i');if(bar)bar.style.width=Math.round(ratio*100)+'%';}});
 if(state.extras.egg){const t=Math.ceil(eggRemaining(state.extras.egg)/1000),label=$('egg-time'),btn=$('hatch');if(label)label.textContent=t?'ещё '+t+' сек.':'готово!';if(btn)btn.disabled=busy||t>0;}
 const rest=$('rest');if(rest){const t=Math.ceil(restRemaining(state)/1000);rest.disabled=busy||fullness(state.pets[state.selected])===100||t>0;rest.textContent=t?'Отдых через '+t+' сек.':'Отдохнуть';}
 tickJourney();tickFishing();if(!busy&&(state.world.play.day!==dayKey()||state.world.fishing.day!==dayKey()||state.daily.day!==dayKey()||state.journey.daily.day!==dayKey())){state=normalize(state);renderWorld();renderQuests();renderJourney();}localize();
}
function renderReferrals(){
 const root=$('referral-card');if(!root)return;
 if(!cloud){root.innerHTML='<div class="referral-intro"><span>🔗</span><div><h2>Пригласи друга на остров</h2><p>Сначала открой игру из Telegram, чтобы получить персональную ссылку.</p></div></div>';return;}
 if(referralLoading){root.innerHTML='<div class="referral-empty">Загружаем друзей…</div>';return;}
 if(!referralData){root.innerHTML='<div class="referral-intro"><span>🔗</span><div><h2>Пригласи друга на остров</h2><p>Поделись ссылкой, чтобы друг открыл игру в Telegram.</p></div></div><button id="referral-retry" class="primary" style="margin-top:14px">Получить ссылку</button>';return;}
 const link='https://t.me/MagicPetIslandGameBot?startapp='+encodeURIComponent('ref_'+referralData.code),rows=referralData.referrals||[];
 const list=rows.length?'<div class="referral-list">'+rows.map((r,i)=>'<div class="referral-row"><span>🐾</span><div><strong>Приглашённый игрок '+(i+1)+'</strong><small>Присоединился · '+new Date(r.createdAt).toLocaleDateString(locale==='en'?'en-US':'ru-RU',{day:'numeric',month:'short'})+'</small></div></div>').join('')+'</div>':'<div class="referral-empty">Пока никто не присоединился. Отправь ссылку другу!</div>';
 root.innerHTML='<div class="referral-intro"><span>🐾</span><div><h2>Пригласи друга на остров</h2><p>Поделись ссылкой, чтобы друг открыл игру в Telegram.</p></div></div><div class="referral-link" id="referral-link">'+link+'</div><div class="referral-actions"><button id="referral-copy" class="secondary">📋 Скопировать</button><button id="referral-share" class="primary">✉️ Поделиться</button></div><div class="referral-count"><span>Приглашено друзей</span><strong>'+rows.length+'</strong></div>'+list;
}
async function loadReferrals(force=false){
 if(!cloud){renderReferrals();return;}if(referralLoading||(!force&&referralData))return;
 referralLoading=true;renderReferrals();try{const data=await requestData({type:'referral_get'});state=normalize(data.state);referralData=data.referral;}
 catch(e){referralData=null;showToast(e.message||'Не удалось получить ссылку. Попробуй ещё раз.');}
 finally{referralLoading=false;render();}
}
async function shareReferral(){
 if(!referralData)return;const url='https://t.me/MagicPetIslandGameBot?startapp='+encodeURIComponent('ref_'+referralData.code),shareUrl='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent('Загляни на мой волшебный остров в Magic Pet Island!');
 try{if(tg?.openTelegramLink)tg.openTelegramLink(shareUrl);else if(navigator.share)await navigator.share({title:'Magic Pet Island',text:'Загляни на мой волшебный остров в Magic Pet Island!',url});else await copyReferral();}catch(e){if(e?.name!=='AbortError')await copyReferral();}
}
async function copyReferral(){const el=$('referral-link');if(!el)return;try{await navigator.clipboard.writeText(el.textContent);showToast('Ссылка скопирована!');}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(el);selection.removeAllRanges();selection.addRange(range);showToast('Выдели ссылку и скопируй её.');}}
function switchTab(next){if(!['island','collection','farm','quests','adventures','shop','referrals'].includes(next))return;tab=next;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==tab);document.querySelectorAll('nav button').forEach(el=>el.dataset.tab===tab?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));window.scrollTo(0,0);if(next==='shop'&&cloud&&!busy)marketAction('market_browse');if(next==='referrals')loadReferrals();}
async function action(type,petId,extra={}){
 if(busy||!state)return;if(type==='discover'){switchTab('collection');return;}
 audioReady();busy=true;render();
 try{
 const a={type,petId,...extra},previous=state;
 if(cloud){state=await request({...a,expectedRevision:state.revision});}else{const weeklyDue=type==='claim'&&!state.journey.weekly.rewardClaimed&&state.journey.weekly.claims+1>=WEEKLY_FIND_GOAL;const options=['adventure_claim','fish_pull','harvest'].includes(type)||weeklyDue?{rareRoll:crypto.getRandomValues(new Uint32Array(1))[0]/2**32,instanceId:crypto.randomUUID(),...(type==='harvest'?{findChance:RARE_FARM_FIND_CHANCE}:{}),...(weeklyDue?{findChance:1}:{})}:{};const next=apply(localRead(),a,Date.now(),options);localWrite(next);state=next;}
 if(type==='feed'||type==='feed_crop'){bubble('Ням! Спасибо! ♥');animate(petStage(state.pets[petId])>petStage(previous.pets[petId])?'evolve':'happy');showToast(level(state.pets[petId])>level(previous.pets[petId])?'Новый уровень! ✨':type==='feed'?'+10 опыта · −10 монет':'+10 опыта · −1 корм');}
 if(type==='gather')showToast('+'+gatherReward(state)+' монет в копилку!');
 if(type==='plant')showToast('Семена посажены — грядка оживает! 🌱');
 if(type==='harvest'){const crop=CROPS.find(c=>c.id===previous.farm.plots[extra.plot]?.crop),found=state.extras.finds.at(-1),isNew=state.extras.finds.length>previous.extras.finds.length;showToast(isNew?'Редкая находка с фермы: '+RARE_FINDS.find(i=>i.id===found.itemId).icon+' '+RARE_FINDS.find(i=>i.id===found.itemId).name+'!':crop?.reward?'Урожай собран! +'+crop.reward+' монет и +'+crop.food+' корма.':'Кормовая трава собрана! +'+crop.food+' корма 🌾');}
 if(type==='care'){bubble('Мы лучшие друзья! ♥');animate(petStage(state.pets[petId])>petStage(previous.pets[petId])?'evolve':extra.careId==='wash'?'twirl':'wiggle');showToast('+5 дружбы · +3 XP');}
 if(type==='adventure_start')showToast('Счастливого пути! 🧭');
 if(type==='adventure_claim'){const tr=ADVENTURES.find(a=>a.id===previous.journey.trip?.id),mat=MATERIALS.find(m=>m.id===tr.material),found=state.extras.finds.at(-1),isNew=state.extras.finds.length>previous.extras.finds.length;showToast(isNew?'Редкая находка: '+RARE_FINDS.find(i=>i.id===found.itemId).icon+' '+RARE_FINDS.find(i=>i.id===found.itemId).name+'!':'Сокровища найдены! +'+tr.coins+' монет · +'+tr.xp+' XP · '+mat.icon+' '+mat.name);}
 if(type==='craft'){showToast('Готово! '+CRAFTED_ITEMS.find(i=>i.id===extra.recipeId).name+' в инвентаре ✨');animate('evolve');}
 if(type==='claim'){const found=state.extras.finds.at(-1),isNew=state.extras.finds.length>previous.extras.finds.length;showToast(isNew?'Недельный сундук: '+RARE_FINDS.find(i=>i.id===found.itemId).icon+' '+RARE_FINDS.find(i=>i.id===found.itemId).name+'!':'Награда получена! ✨');}else if(type==='journey_claim'||type==='achievement_claim')showToast('Награда получена! ✨');
 if(type==='upgrade'){showToast('Остров стал ещё уютнее!');animate();}
 if(type==='unlock'){showToast('Новый друг присоединился!');switchTab('island');animate();}
 if(type==='build_house'){showToast(previous.world.house===0?'Домик улучшен! На острове новый дом!':'Остров преобразился — загляни домой! ✨');}
 if(type==='rest'){showToast('Питомец отдохнул!');animate('wiggle');}
 if(type==='open_area'||type==='visit_area'){showToast('Привет, новые места!');switchTab('island');}
 if(type==='match_flip'){const prev=previous.world.match,now=state.world.match;if(now.wins>prev.wins){showToast('Все пары собраны! +'+MATCH_REWARD+' монет 🧩');animate('evolve');}else showToast('Кубик открыт!');}
 if(type==='fish_start')showToast('Удочка заброшена. Следи за поплавком! 🎣');
 if(type==='fish_pull'){const fish=FISH_TYPES.find(x=>x.id===previous.world.fishing.round?.fishId),found=state.extras.finds.at(-1),isNew=state.extras.finds.length>previous.extras.finds.length;showToast(isNew?'Редкая находка: '+RARE_FINDS.find(i=>i.id===found.itemId).icon+' '+RARE_FINDS.find(i=>i.id===found.itemId).name+'!':fish.icon+' '+fish.label+'! +'+fish.reward+' монет · +'+fish.xp+' XP');animate('happy');}
 if(type==='play_choose'){if(!state.world.play.round){showToast('Раунд завершён! +'+PLAY_REWARD+' монет');animate('evolve');}else showToast('Верно!');}
 if(type==='start_egg')showToast('Яйцо в гнезде! Вылупится через минуту.');
 if(type==='hatch'){showToast('Новый друг вылупился! ✨');switchTab('island');animate('evolve');}
 if(type==='buy_item')showToast('Предмет добавлен в инвентарь.');
 if(['equip','unequip','place_decor','remove_decor'].includes(type)){switchTab('island');animate('wiggle');}
 if(type==='select')switchTab('island');
 fx(type);try{tg?.HapticFeedback?.impactOccurred('light')}catch{}
 }catch(e){showToast(e.message||'Не удалось выполнить действие');if(cloud){try{state=await request({type:'load'})}catch{}}}
 finally{busy=false;render();}
}
async function marketAction(type,extra={}){
 if(busy||!state)return;busy=true;render();
 try{
  if(type==='market_browse'){
   const data=await requestData({type});state=normalize(data.state);marketListings=data.listings||[];
  }else{
   const data=await requestData({type,...extra,expectedRevision:state.revision});state=normalize(data.state);
   const browse=await requestData({type:'market_browse'});state=normalize(browse.state);marketListings=browse.listings||[];
   showToast(type==='market_list'?'Объявление опубликовано. Покупки Stars пока закрыты.':'Объявление снято, предмет возвращён в инвентарь.');
  }
 }catch(e){showToast(e.message||'Не удалось выполнить действие');}
 finally{busy=false;render();}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.marketList){const price=Number($('market-price')?.value);if(!Number.isSafeInteger(price)||price<1||price>100000){showToast('Укажи целую цену от 1 до 100000 Stars.');return;}marketAction('market_list',{instanceId:b.dataset.marketList,priceStars:price});}
 else if(b.dataset.marketCancel)marketAction('market_cancel',{listingId:b.dataset.marketCancel});
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.closest('.scene'))movePet(e);return;}if(b.disabled)return;if(b.id==='referral-copy')copyReferral();else if(b.id==='referral-share')shareReferral();else if(b.id==='referral-retry')loadReferrals(true);else if(b.id==='music')toggleMusic();else if(b.id==='sound'){soundOn=!soundOn;try{localStorage.setItem(soundKey,soundOn?'on':'off')}catch{}soundUI();audioReady();fx('tap');}else if(b.id==='hero-pet')interact('happy');else if(b.id==='pet-play')interact('twirl');else if(b.id==='pet-pet')interact('wiggle');else if(b.dataset.tab)switchTab(b.dataset.tab);else if(b.dataset.act)action(b.dataset.act,b.dataset.pet,{...(b.dataset.plot!==undefined?{plot:Number(b.dataset.plot)}:{}),cropId:b.dataset.crop,tile:b.dataset.tile===undefined?undefined:Number(b.dataset.tile),questId:b.dataset.quest,itemId:b.dataset.item,areaId:b.dataset.area,careId:b.dataset.care,adventureId:b.dataset.adventure,achievementId:b.dataset.achievement,recipeId:b.dataset.recipe,...(b.dataset.choice!==undefined?{choice:Number(b.dataset.choice)}:{})});else if(b.id==='gather')action('gather');else if(b.id==='retry')start();});
document.addEventListener('change',e=>{if(e.target?.id!=='language')return;locale=e.target.value==='en'?'en':'ru';try{localStorage.setItem(localeKey,locale)}catch{}render();localize();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.closest('.scene'))movePet(e);return;}if(b.disabled)return;if(b.id==='referral-copy')copyReferral();else if(b.id==='referral-share')shareReferral();else if(b.id==='referral-retry')loadReferrals(true);else if(b.id==='music')toggleMusic();else if(b.id==='sound'){soundOn=!soundOn;try{localStorage.setItem(soundKey,soundOn?'on':'off')}catch{}soundUI();audioReady();fx('tap');}else if(b.id==='hero-pet')interact('happy');else if(b.id==='pet-play')interact('twirl');else if(b.id==='pet-pet')interact('wiggle');else if(b.dataset.tab)switchTab(b.dataset.tab);else if(b.dataset.act)action(b.dataset.act,b.dataset.pet,{...(b.dataset.plot!==undefined?{plot:Number(b.dataset.plot)}:{}),cropId:b.dataset.crop,tile:b.dataset.tile===undefined?undefined:Number(b.dataset.tile),questId:b.dataset.quest,itemId:b.dataset.item,areaId:b.dataset.area,careId:b.dataset.care,adventureId:b.dataset.adventure,achievementId:b.dataset.achievement,recipeId:b.dataset.recipe,...(b.dataset.choice!==undefined?{choice:Number(b.dataset.choice)}:{})});else if(b.id==='gather')action('gather');else if(b.id==='retry')start();});
window.addEventListener('storage',e=>{if(!cloud&&e.key===storageKey&&!busy){try{state=localRead();render()}catch{showToast('Ошибка сохранения')}}});
const bg=new Image();bg.onload=()=>document.querySelector('.scene').classList.add('has-art');bg.src='./assets/island.webp';
async function start(){
 $('loading').hidden=false;$('loading').innerHTML='<span>✦</span> Загружаем остров…';
 try{
 if(cloud){state=await request({type:'load'});$('mode').textContent='Облачное сохранение · v'+VERSION;try{const m=await requestData({type:'market_browse'});marketListings=m.listings||[];}catch{marketListings=[];}}
 else{state=localRead();localWrite(state);$('mode').textContent='Локальная демо · v'+VERSION;}
 soundUI();musicUI();render();$('loading').hidden=true;$('main').setAttribute('aria-busy','false');
 }catch(e){$('loading').innerHTML='<span>✦</span><strong>Не удалось открыть остров</strong><p id="load-error"></p><button id="retry" class="primary">Повторить</button>';$('load-error').textContent=e.message||'Проверьте подключение';}
}
start();setInterval(tick,1000);
