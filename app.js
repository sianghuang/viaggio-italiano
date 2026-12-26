'use strict';
const $ = id => document.getElementById(id);
const paths = {
  cards:'M8 5h12v16H8zM5 17 2 4l12-2 .5 2M12 10h4m-4 4h3',
  book:'M12 6C8 3 5 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2v15',
  chat:'M21 11a9 8 0 0 1-9 8H9l-6 3 1.5-6A9 8 0 1 1 21 11ZM8 11h.1m4 0h.1m4 0h.1',
  tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  star:'M12 2.4 15 9l7 .6-5.3 4.8 1.7 7L12 17.7l-6.4 3.7 1.7-7L2 9.6 9 9Z',
  hand:'M9 12V4a1.6 1.6 0 0 1 3.2 0v7-2a1.6 1.6 0 0 1 3.2 0v3-2a1.6 1.6 0 0 1 3.2 0v3-1a1.6 1.6 0 0 1 3.2 0v4c0 4-3 6-6 6h-3c-3 0-4-2-5-3l-4-6c-1-2 1-3 2-2l3.2 3Z',
  volume:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  close:'M5 5l14 14M19 5 5 19', copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  cup:'M3 5h13v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM16 7h2a3 3 0 0 1 0 6h-2M2 21h17',
  train:'M5 4q0-2 7-2t7 2v12q0 2-2 2H7q-2 0-2-2ZM5 11h14M9 14h.2m6 0h.2M8 18l-3 4m11-4 3 4',
  bed:'M2 19V5m0 11h20v3-7q0-2-2-2h-8v6M6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  landmark:'M2 8l10-6 10 6ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20'
};
function icon(key){
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
function load(key,fallback){
  try { return JSON.parse(localStorage.getItem('ciao.'+key)) ?? fallback; } catch { return fallback; }
}
function save(key,value){
  try {localStorage.setItem('ciao.'+key,JSON.stringify(value));} catch { notify('此瀏覽器無法保留設定'); }
}
let timer;
function notify(message){
  clearTimeout(timer);
  $('toast').textContent=message;
  $('toast').hidden=false;
  timer=setTimeout(()=>{$('toast').hidden=true;},3800);
}
const pressed=(button,value)=>button.setAttribute('aria-pressed',String(value));
const active=button=>button.getAttribute('aria-pressed')==='true';
const synth=window.speechSynthesis;
let playing,voiceName=load('voice','');
function voices(){
  return (synth?.getVoices()||[]).filter(v=>/^it(?:[-_]|$)/i.test(v.lang))
    .sort((a,b)=>Number(b.lang==='it-IT')-Number(a.lang==='it-IT'));
}
function listVoices(){
  const options=voices();
  $('voice').replaceChildren(new Option(options.length?'自動選擇（it-IT）':'自動選擇（內建音檔）',''),
    new Option('內建音檔（可離線）','offline'),...options.map(v=>new Option(v.name,v.voiceURI)));
  $('voice').value=voiceName==='offline'||options.some(v=>v.voiceURI===voiceName)?voiceName:'';
}
function stop(){
  if(!playing)return;
  const old=playing;
  playing=null;
  old.el.classList.remove('playing');
  clearTimeout(old.timer);
  if(old.audio)old.audio.pause();
  else synth?.cancel();
}
function say(it,el,scale=1){
  stop();
  const run=playing={el};
  el.classList.add('playing');
  const speed=Number($('rate').value)*scale;
  function finish(error=false){
    if(playing!==run)return;
    clearTimeout(run.timer);
    el.classList.remove('playing');playing=null;
    if(error)notify('無法播放。請檢查裝置音量或切換語音。');
  }
  function useRecording(){
    if(playing!==run||run.audio)return;
    clearTimeout(run.timer);
    if(!audioClips[it]){finish(true);return;}
    const audio=run.audio=new Audio('data:audio/mpeg;base64,'+audioClips[it]);
    if(run.u)synth.cancel();
    audio.playbackRate=Math.max(.5,speed/.9);
    audio.onended=()=>finish();
    audio.onerror=()=>finish(true);
    audio.play().catch(()=>finish(true));
  }
  const options=voices();
  if(it.startsWith('syllable:')||voiceName==='offline'||!options.length||!window.SpeechSynthesisUtterance){
    useRecording();return;
  }
  const u=run.u=new SpeechSynthesisUtterance(it);
  u.lang='it-IT';
  u.voice=options.find(v=>v.voiceURI===voiceName)||options[0];
  u.rate=speed;
  u.onstart=()=>clearTimeout(run.timer);
  u.onend=()=>{if(!run.audio)finish();};
  u.onerror=useRecording;
  run.timer=setTimeout(useRecording,2600);
  try{synth.resume();synth.speak(u);}catch{useRecording();}
}
listVoices();
synth?.addEventListener?.('voiceschanged',listVoices);
$('settings').onclick=()=>{listVoices();document.querySelector('dialog').showModal();};
$('voice').onchange=e=>{voiceName=e.target.value;save('voice',voiceName);};
$('rate').value=load('rate',0.9);
function updateRate(){$('speed').value=Number($('rate').value).toFixed(2)+'×';}
updateRate();
$('rate').oninput=()=>{updateRate();save('rate',$('rate').value);};
$('test').onclick=()=>say('Buongiorno! Un caffè, per favore.',$('test'));
function addOptions(id,items){
  $(id).add(new Option('全部情境',''));
  items.forEach(x=>$(id).add(new Option(x,x)));
}
const topicArt={
  餐飲:0,美食:0,交通:1,機場:1,住宿:2,景點:3,
  方向:1,購物:2,時間:1,數字:0,常用:3,求助:2
};
addOptions('group',Object.keys(vocabulary));
addOptions('scene',topics);
const stars = new Set(load('stars',[]));
function toggleStar(it){
  if(stars.has(it))stars.delete(it);else stars.add(it);
  save('stars',[...stars]);
}
function shuffle(items,previous){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  if(a.length>1&&a[0]===previous)a.push(a.shift());
  return a;
}
let deck=[],pos=0,current,revealed=false;
// Keep each topic's order and position independently, using stable Italian words as keys.
function roundKey(){return 'round.'+($('group').value||'all');}
function resetDeck(resume=true){
  const topic=$('group').value;
  const favorites=active($('favs'));
  const pool=words.filter(w=>(!topic||w.topic===topic)&&(!favorites||stars.has(w.it)));
  const previous=resume&&!favorites?load(roundKey(),null):null;
  const byName=new Map(pool.map(w=>[w.it,w]));
  const order=previous?.order;
  if(Array.isArray(order)&&order.length===pool.length&&new Set(order).size===pool.length&&
     order.every(it=>byName.has(it))&&Number.isInteger(previous.pos)&&previous.pos>=0&&previous.pos<order.length){
    deck=order.map(it=>byName.get(it));
    pos=previous.pos;
  }else{
    deck=shuffle(pool,current);
    if(!current&&!topic&&!favorites&&!previous){
      const first=deck.findIndex(w=>w.it==='caffè');
      if(first>0)[deck[0],deck[first]]=[deck[first],deck[0]];
    }
    pos=0;
  }
  renderWord();
}
function flip(open){
  revealed=open;
  $('flip').setAttribute('aria-expanded',String(open));
  $('flip').setAttribute('aria-label',(open?'隱藏答案':'顯示答案')+' '+current.it);
  $('prompt').hidden=open;
  $('meaning').hidden=!open;
}
function renderWord(){
  stop();
  current=deck[pos];
  $('study').hidden=!current;
  $('none').hidden=!!current;
  $('progress').textContent=(current?pos+1:0)+' / '+deck.length;
  $('meter').max=deck.length||1;
  $('meter').value=current?pos+1:0;
  if(!current)return;
  if(!active($('favs'))){
    save('lastTopic',$('group').value);
    save(roundKey(),{order:deck.map(w=>w.it),pos});
  }
  const {topic,it,zh,split,stress,example,translation,note}=current;
  const i=topicArt[topic];
  document.querySelector('.picture').dataset.pic=i;
  $('topic').innerHTML=icon(['cup','train','bed','landmark'][i])+topic;
  pressed($('star'),stars.has(it));
  $('word').textContent=it;
  $('word').classList.toggle('long',it.length>8);
  $('word').classList.toggle('extra',it.length>11);
  $('sounds').classList.toggle('many',split.length>=5);
  $('zh').textContent=zh;
  $('example').innerHTML=example+icon('volume');
  $('trans').textContent=translation;
  $('note').textContent=note;
  $('sounds').replaceChildren(...split.map((part,k)=>{
    const b=document.createElement('button');
    b.textContent=part;
    if(k+1===stress)b.className='accent';
    b.setAttribute('aria-label',(k+1===stress?'重音 ':'音節 ')+part);
    const sound='syllable:'+it+':'+part.toLowerCase();
    const clip=Object.hasOwn(audioClips,sound)?sound:'syllable:'+part.toLowerCase();
    b.onclick=()=>say(clip,b,.92);
    return b;
  }));
  flip(false);
}
$('flip').onclick=()=>flip(!revealed);
document.querySelector('.picture').onclick=()=>$('flip').click();
$('star').onclick=()=>{
  toggleStar(current.it);
  if(active($('favs'))){deck.splice(pos,1);if(pos>=deck.length)pos=0;renderWord();}
  else pressed($('star'),stars.has(current.it));
};
$('speak').onclick=()=>say(current.it,$('speak'));
$('example').onclick=()=>say(current.example,$('example'));
$('next').onclick=()=>{if(++pos>=deck.length)resetDeck(false);else renderWord();};
$('group').onchange=()=>resetDeck();
$('favs').onclick=()=>{pressed($('favs'),!active($('favs')));resetDeck();};
$('allWords').onclick=()=>{pressed($('favs'),false);$('group').value='';resetDeck();};
const lastTopic=load('lastTopic','');
if(Object.hasOwn(vocabulary,lastTopic))$('group').value=lastTopic;
resetDeck();

function renderGrammar(index){
  stop();
  Array.from($('units').children).forEach((button,i)=>pressed(button,i===index));
  $('patterns').replaceChildren(...lessons[index][1].map(([lead,zh,tip,options])=>{
    const panel=document.createElement('article');
    panel.innerHTML=`<div class="line"><h2><span lang="it">${lead} …</span>${zh}</h2>
      <button class="listen">${icon('volume')}聽例句</button></div>
      <p>${tip}</p><div class="choices"></div><div class="demo"></div>`;
    const listen=panel.querySelector('.listen');
    const choices=panel.querySelector('.choices');
    const choose=j=>{
      stop();
      const [tail,translation]=options[j];
      Array.from(choices.children).forEach((b,k)=>pressed(b,k===j));
      panel.querySelector('.demo').innerHTML=`<span lang="it">${lead} <b>${tail}</b></span>${translation}`;
      listen.onclick=()=>say(lead+' '+tail,listen);
    };
    options.forEach(([tail],j)=>{
      const b=document.createElement('button');
      b.lang='it'; b.textContent=tail.replace(/[?.]$/,''); b.onclick=()=>choose(j);choices.append(b);
    });
    choose(0);
    return panel;
  }));
}
lessons.forEach(([name],i)=>{
  const b=document.createElement('button');
  b.textContent=name;b.onclick=()=>renderGrammar(i);$('units').append(b);
});
renderGrammar(0);

const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’'.,!?]/g,'').trim();
let lastDraw;
function renderTalk(single=false){
  stop();
  const q=normalize($('query').value);
  const pool=conversations.filter(c=>(!$('scene').value||c.topic===$('scene').value)
    &&(!active($('saved'))||stars.has(c.it))&&normalize([c.label,c.it,c.zh,c.topic].join(' ')).includes(q));
  const showOne=single&&pool.length>0;
  if(showOne)lastDraw=shuffle(pool,lastDraw)[0];
  $('draw').disabled=!pool.length;
  $('summary').innerHTML=pool.length?`<span>${pool.length} 句　·　點詞語聽發音</span>${showOne?'<button class="filter" id="reset">顯示全部</button>':''}`:'';
  if($('reset'))$('reset').onclick=()=>renderTalk();
  $('phrases').replaceChildren(...(showOne?[lastDraw]:pool).map(c=>{
    const panel=document.createElement('article');
    panel.innerHTML=`<div class="line"><strong>${c.topic}　/　${c.label}</strong>
       <button class="star" aria-label="收藏這句">${icon('star')}</button></div>
       <div class="chunks" lang="it"></div><p class="translation">${c.zh}</p>
       <div class="actions"><button class="listen">${icon('volume')}整句播放</button><button class="slow">慢速</button>
       <button class="copy" aria-label="複製義大利文">${icon('copy')}複製</button></div>`;
    const star=panel.querySelector('.star');
    pressed(star,stars.has(c.it));
    star.onclick=()=>{
      toggleStar(c.it);pressed(star,stars.has(c.it));
      if(active($('saved')))renderTalk(showOne);
    };
    c.parts.forEach(part=>{
      const b=document.createElement('button');
      b.textContent=part;
      b.onclick=()=>say(part.replace(/[,.!?]/g,''),b,.85);
      panel.querySelector('.chunks').append(b);
    });
    panel.querySelector('.listen').onclick=e=>say(c.it,e.currentTarget);
    panel.querySelector('.slow').onclick=e=>say(c.it,e.currentTarget,.72);
    panel.querySelector('.copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(c.it);notify('已複製義大利文');}
      catch{notify('無法自動複製，請長按文字選取。');}
    };
    return panel;
  }));
  if(!pool.length){
    $('phrases').innerHTML='<div class="empty">沒有符合的會話。<button id="allTalk" class="filter">顯示全部會話</button></div>';
    $('allTalk').onclick=()=>{$('scene').value='';$('query').value='';pressed($('saved'),false);renderTalk();};
  }
}
$('query').oninput=()=>renderTalk();
$('scene').onchange=()=>renderTalk();
$('saved').onclick=()=>{pressed($('saved'),!active($('saved')));renderTalk();};
$('hide').onclick=()=>{
  const hide=!active($('hide'));pressed($('hide'),hide);
  $('hide').textContent=hide?'顯示中文':'隱藏中文';
  $('phrases').classList.toggle('hide',hide);
};
$('draw').onclick=()=>renderTalk(true);
function route(){
  stop();
  const hash=['#words','#grammar','#talk'].includes(location.hash)?location.hash:'#words';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash===hash)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    $(a.hash.slice(1)).hidden=a.hash!==hash;
  });
  if(hash==='#talk')renderTalk();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',stop);
route();
