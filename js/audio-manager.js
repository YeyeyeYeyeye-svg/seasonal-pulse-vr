/* 节序·生息 | Local BGM & SFX manager
   All music files are local assets. Playback starts only after a user gesture. */
(function () {
  'use strict';
  const BASE = 'assets/audio/';
  const TERM_SEASON = {
    '立春':'spring','雨水':'spring','惊蛰':'spring','春分':'spring','清明':'spring','谷雨':'spring',
    '立夏':'summer','小满':'summer','芒种':'summer','夏至':'summer','小暑':'summer','大暑':'summer',
    '立秋':'autumn','处暑':'autumn','白露':'autumn','秋分':'autumn','寒露':'autumn','霜降':'autumn',
    '立冬':'winter','小雪':'winter','大雪':'winter','冬至':'winter','小寒':'winter','大寒':'winter'
  };
  const TRACKS = {
    opening: 'opening.mp3',
    baduanjin: 'baduanjin.mp3',
    menu: 'menu.mp3',
    spring: 'seasons/spring.mp3',
    summer: 'seasons/summer.mp3',
    autumn: 'seasons/autumn.mp3',
    winter: 'seasons/winter.mp3',
    transition: 'transition.mp3',
    completion: 'completion.mp3',
    exit: 'exit.mp3',
    gameExplore: 'games/explore.mp3',
    gameSuccess: 'games/success.mp3',
    gameReward: 'games/reward.mp3'
  };
  const MOVEMENTS = {
    1:'movements/movement-01.mp3',2:'movements/movement-02.mp3',
    3:'movements/movement-03.mp3',4:'movements/movement-04.mp3',
    5:'movements/movement-05.mp3',6:'movements/movement-06.mp3',
    7:'movements/movement-07.mp3',8:'movements/movement-08.mp3'
  };
  const TERMS = {
    '立春':'terms/term-01.mp3','雨水':'terms/term-02.mp3','惊蛰':'terms/term-03.mp3','春分':'terms/term-04.mp3',
    '清明':'terms/term-05.mp3','谷雨':'terms/term-06.mp3','立夏':'terms/term-07.mp3','小满':'terms/term-08.mp3',
    '芒种':'terms/term-09.mp3','夏至':'terms/term-10.mp3','小暑':'terms/term-11.mp3','大暑':'terms/term-12.mp3',
    '立秋':'terms/term-13.mp3','处暑':'terms/term-14.mp3','白露':'terms/term-15.mp3','秋分':'terms/term-16.mp3',
    '寒露':'terms/term-17.mp3','霜降':'terms/term-18.mp3','立冬':'terms/term-19.mp3','小雪':'terms/term-20.mp3',
    '大雪':'terms/term-21.mp3','冬至':'terms/term-22.mp3','小寒':'terms/term-23.mp3','大寒':'terms/term-24.mp3'
  };
  const state = {
    unlocked:false, enabled:localStorage.getItem('solar24.audio.enabled') !== 'false',
    volume:Math.max(0,Math.min(1,Number(localStorage.getItem('solar24.audio.volume') || 0.42))),
    currentKey:null, currentPath:null, active:0, players:[], fadeTimer:null
  };
  function makePlayer() {
    const a = new Audio();
    a.preload = 'auto';
    a.loop = true;
    a.volume = 0;
    a.setAttribute('playsinline','');
    return a;
  }
  state.players=[makePlayer(),makePlayer()];
  state.players.forEach(a=>a.addEventListener('ended',()=>{
    updateButton();
    uiStatus('片段播放完成');
  }));
  function uiStatus(message) {
    const el=document.getElementById('s24-audio-status');
    if(el) el.textContent=message;
  }
  function injectUI() {
    if(document.getElementById('s24-audio-dock')) return;
    const dock=document.createElement('div');
    dock.id='s24-audio-dock';
    dock.innerHTML='<button type="button" id="s24-audio-toggle" aria-label="开启或暂停背景音乐">♫ 开启国风音乐</button><label title="背景音乐音量">音量 <input id="s24-audio-volume" type="range" min="0" max="1" step="0.01"></label><span id="s24-audio-status">音乐待开启</span>';
    const style=document.createElement('style');
    style.textContent=`
      #s24-audio-dock{position:fixed;z-index:9998;left:16px;bottom:16px;display:flex;align-items:center;gap:9px;padding:8px 11px;border-radius:14px;background:rgba(24,43,36,.88);border:1px solid rgba(224,194,133,.55);box-shadow:0 6px 24px #0003;color:#f5e8ce;font:12px/1.3 system-ui,"Microsoft YaHei",sans-serif;backdrop-filter:blur(10px)}
      #s24-audio-toggle{border:0;border-radius:9px;padding:9px 12px;background:linear-gradient(135deg,#b78b4b,#e5c987);color:#26372e;font-weight:700;cursor:pointer}
      #s24-audio-dock label{display:flex;align-items:center;gap:5px;white-space:nowrap}
      #s24-audio-volume{width:74px;accent-color:#d5b36f}
      #s24-audio-status{max-width:150px;color:#e7d6b2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      @media(max-width:640px){#s24-audio-dock{left:8px;bottom:8px;gap:6px;padding:6px}#s24-audio-status{display:none}#s24-audio-volume{width:55px}}
    `;
    document.head.appendChild(style); document.body.appendChild(dock);
    const slider=dock.querySelector('#s24-audio-volume'); slider.value=state.volume;
    slider.addEventListener('input',()=>{state.volume=Number(slider.value);localStorage.setItem('solar24.audio.volume',String(state.volume));state.players.forEach(a=>{if(a===state.players[state.active])a.volume=state.volume;});});
    dock.querySelector('#s24-audio-toggle').addEventListener('click',()=>{
      if(!state.enabled){state.enabled=true;localStorage.setItem('solar24.audio.enabled','true');}
      if(!state.unlocked){state.unlocked=true;}
      if(state.players.some(a=>!a.paused)){pause();return;}
      const path=state.currentPath||initialTrack();
      if(path===TRACKS.opening) playOpening();
      else if(path) playPath(path,state.currentKey||'menu');
    });
    updateButton();
  }
  function updateButton() {
    const b=document.getElementById('s24-audio-toggle');
    if(!b)return;
    const playing=state.players.some(a=>!a.paused);
    b.textContent=playing?'♫ 暂停音乐':(state.enabled?'♫ 开启国风音乐':'♫ 音乐已关闭');
  }
  function initialTrack() {
    const page=location.pathname.split('/').pop()||'home.html';
    if(page==='home.html' || page==='index.html' || page==='vr-desktop-preview.html') return TRACKS.opening;
    if(page==='solar-term-select.html') return seasonTrack(currentTerm());
    if(page==='seasonal-agent.html') return seasonTrack(currentTerm());
    if(page==='baduanjin-guide.html') return 'menu.mp3';
    return 'menu.mp3';
  }
  function currentTerm() {
    try {
      const saved=sessionStorage.getItem('selectedTerm');
      if(saved)return saved;
    } catch(e){}
    const el=document.getElementById('current-term');
    if(el && el.textContent.trim()) return el.textContent.trim();
    // Approximate solar-term boundaries as a fallback when the user enters VR directly.
    const dates = [
      ['小寒',1,5],['大寒',1,20],['立春',2,4],['雨水',2,19],['惊蛰',3,5],['春分',3,20],
      ['清明',4,4],['谷雨',4,20],['立夏',5,5],['小满',5,21],['芒种',6,5],['夏至',6,21],
      ['小暑',7,7],['大暑',7,22],['立秋',8,7],['处暑',8,23],['白露',9,7],['秋分',9,23],
      ['寒露',10,8],['霜降',10,23],['立冬',11,7],['小雪',11,22],['大雪',12,7],['冬至',12,22]
    ];
    const now=new Date(), key=now.getMonth()*100+now.getDate();
    let current=dates[dates.length-1][0];
    for(let i=0;i<dates.length;i++){
      const d=dates[i], next=dates[(i+1)%dates.length];
      const start=d[1]*100+d[2], end=next[1]*100+next[2];
      if((end>start && key>=start && key<end) || (end<=start && (key>=start || key<end))){current=d[0];break;}
    }
    return current;
  }
  function seasonTrack(term) {
    const season=TERM_SEASON[term]||'spring';
    return TRACKS[season];
  }
  function playPath(path,key,options) {
    if(!state.enabled)return;
    if(!state.unlocked){uiStatus('请点击开启音乐');return;}
    if(!path){uiStatus('未设置音轨');return;}
    const nextIndex=1-state.active, next=state.players[nextIndex], current=state.players[state.active];
    const fullPath=BASE+path;
    if(state.currentPath===path && !current.paused){updateButton();return;}
    clearInterval(state.fadeTimer);
    next.pause(); next.src=fullPath; next.currentTime=0; next.loop=!(options&&options.loop===false);
    next.volume=0;
    next.play().then(()=>{
      const duration=(options&&options.fadeMs)||1100, steps=22, interval=duration/steps;
      let n=0;
      state.fadeTimer=setInterval(()=>{
        n++;
        const ratio=Math.min(1,n/steps);
        next.volume=state.volume*ratio;
        current.volume=state.volume*(1-ratio);
        if(ratio>=1){clearInterval(state.fadeTimer);current.pause();current.currentTime=0;current.volume=0;state.active=nextIndex;state.currentPath=path;state.currentKey=key;updateButton();}
      },interval);
      state.currentPath=path;state.currentKey=key;
      uiStatus('播放中 · '+key);
      updateButton();
    }).catch(()=>{
      uiStatus('音频待上传：'+path.split('/').pop());
      updateButton();
    });
  }
  function play(key, options) { playPath(TRACKS[key],key,options); }
  function playStage(stage) {
    if(stage==='opening') playPath(TRACKS.opening,'进入体验',{loop:false,fadeMs:900});
    else play('menu');
  }
  function playOpening() {
    playPath(TRACKS.opening,'进入页面',{loop:false,fadeMs:900});
  }
  function playBaduanjin() {
    playPath(TRACKS.baduanjin,'八段锦整体练习',{loop:true,fadeMs:900});
  }
  function playTerm(term) {
    const name=String(term||currentTerm());
    const season=TERM_SEASON[name]||'spring';
    playPath(TERMS[name]||TRACKS[season], '节气 · '+name);
  }
  function playMovement(id) {
    const n=Number(id);
    playPath(TRACKS.baduanjin,'八段锦整体练习 · 第'+n+'式',{loop:true,fadeMs:900});
  }
  function playGame() { play('gameExplore'); }
  function playGameSuccess() {
    playPath(TRACKS.gameSuccess,'游戏 · 完成提示',{loop:false,fadeMs:450});
  }
  function playCompletion() { play('completion'); }
  function playExit() {
    playPath(TRACKS.exit,'退出体验',{loop:false,fadeMs:700});
  }
  function pause() { state.players.forEach(a=>a.pause()); updateButton(); uiStatus('已暂停'); }
  function resume() {
    if(!state.enabled)return;
    const a=state.players[state.active];
    if(a.src){a.play().then(()=>{uiStatus('播放中');updateButton();}).catch(()=>uiStatus('点击音乐按钮继续播放'));}
    else playPath(initialTrack(),'场景音乐');
  }
  function unlock() {
    state.unlocked=true;
  }
  function setEnabled(value) {
    state.enabled=!!value;localStorage.setItem('solar24.audio.enabled',String(state.enabled));
    if(!state.enabled)pause();else updateButton();
  }
  window.AudioExperience={play,playStage,playOpening,playBaduanjin,playTerm,playMovement,playGame,playGameSuccess,playCompletion,playExit,pause,resume,unlock,setEnabled};
  document.addEventListener('DOMContentLoaded',injectUI);
  if(document.readyState!=='loading')injectUI();
  // Do not autoplay. The first explicit user click is the audio permission gesture.
})();