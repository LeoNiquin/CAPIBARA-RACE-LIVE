import { createRaceScene } from './scene3d.js?v=squid-doll-1';
(() => {
  const host=document.getElementById('race3d'),scene=createRaceScene(host),$=id=>document.getElementById(id);
  let racers=[],running=false,finished=false,counting=false,registering=false,countdownTimer=null,registrationTimer=null,last=0,elapsed=0,raf=0,selected=null,nextId=1,audio=null,registrationEnds=0,signalGreen=true,signalChangeAt=0,signalCycle=0,timeLeft=60;
  const colors=['#d99a61','#b9a078','#e0b77a','#a97850','#c68c64','#d7c18f','#8f765c','#e2a46f','#bd8054','#d0a36d'];
  // Efectos de Squid Game obtenidos del repositorio público showman-sharma/red-light-green-light.
  // La licencia MIT del repositorio no especifica por separado los derechos de estos audios.
  const seriesAudio={
    music:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/squidSong.mp3'),
    doll:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/RLGLsong.mp3'),
    shot:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/gunShot.mp3'),
    eliminated:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/kill.mp3'),
    victory:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/squidWin.mp3'),
    final:new Audio('https://raw.githubusercontent.com/showman-sharma/red-light-green-light/main/sounds/win.mp3')
  };
  Object.values(seriesAudio).forEach(a=>{a.preload='auto';a.volume=.72});
  seriesAudio.music.loop=true;seriesAudio.music.volume=.20;
  function playSeriesSound(kind){
    const key=kind==='red'?'shot':kind==='doll'||kind==='green'||kind==='start'?'doll':kind==='eliminated'?'eliminated':kind==='win'?'victory':null;
    const a=key?seriesAudio[key]:null;if(!a)return;
    try{a.pause();a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch{}
  }
  function startSeriesMusic(){try{const p=seriesAudio.music.play();if(p&&p.catch)p.catch(()=>{});}catch{}}
  function stopSeriesMusic(){try{seriesAudio.music.pause();seriesAudio.music.currentTime=0;}catch{}}
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function sound(kind){
    playSeriesSound(kind);
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      if(!audio)audio=new AC();if(audio.state==='suspended')audio.resume();
      const now=audio.currentTime;
      const patterns={
        eliminated:{notes:[220,165,110,55],type:'sawtooth',gain:.13,step:.12,duration:.55},
        capybara:{notes:[330,440,660,880,1175],type:'triangle',gain:.09,step:.065,duration:.22},
        rose:{notes:[659,880,1175],type:'sine',gain:.075,step:.075,duration:.24},
        win:{notes:[523,659,784,1046,1318],type:'triangle',gain:.13,step:.12,duration:.42},
        start:{notes:[392,523,659,784],type:'square',gain:.075,step:.11,duration:.3},
        like:{notes:[740,980],type:'sine',gain:.035,step:.045,duration:.1},
        countdown:{notes:[440],type:'square',gain:.075,step:0,duration:.16},
        green:{notes:[523,784,1046],type:'sine',gain:.09,step:.085,duration:.38},
        red:{notes:[330,247,185],type:'sawtooth',gain:.12,step:.12,duration:.48},
        doll:{notes:[392,370,311,247],type:'triangle',gain:.085,step:.18,duration:.5}
      };
      const p=patterns[kind]||patterns.like;
      p.notes.forEach((hz,i)=>{
        const at=now+i*p.step,o=audio.createOscillator(),g=audio.createGain();
        o.type=p.type;o.frequency.setValueAtTime(hz,at);
        if(kind==='red')o.frequency.exponentialRampToValueAtTime(Math.max(45,hz*.72),at+.18);
        if(kind==='doll')o.frequency.setValueAtTime(hz,at);
        g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(p.gain,at+.018);
        g.gain.exponentialRampToValueAtTime(.0001,at+p.duration);
        o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+p.duration+.02);
      });
      if(kind==='red'||kind==='eliminated'){
        const length=Math.floor(audio.sampleRate*.28),buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);
        for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
        const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
        src.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='red'?850:420;
        g.gain.value=kind==='red'?.055:.09;src.connect(filter);filter.connect(g);g.connect(audio.destination);src.start(now);src.stop(now+.28);
      }
    }catch{}
  }

  // Audio real de público (grabaciones CC0 / dominio público alojadas en Wikimedia Commons).
  const crowdAudio={
    ambience:new Audio('https://commons.wikimedia.org/wiki/Special:Redirect/file/Festival_concert_people_crowd.ogg'),
    cheer:new Audio('https://commons.wikimedia.org/wiki/Special:Redirect/file/Ohhh_ahhh.ogg'),
    applause:new Audio('https://commons.wikimedia.org/wiki/Special:Redirect/file/Applause_ii.ogg')
  };
  crowdAudio.ambience.loop=true;crowdAudio.ambience.preload='auto';crowdAudio.ambience.volume=.17;
  crowdAudio.cheer.preload='auto';crowdAudio.cheer.volume=.72;
  crowdAudio.applause.preload='auto';crowdAudio.applause.volume=.58;
  let crowdStarted=false;
  function playCrowdClip(key,volume){
    const a=crowdAudio[key];if(!a)return;
    try{a.pause();a.currentTime=0;if(volume!==undefined)a.volume=volume;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch{}
  }
  function crowdCheer(level='medium'){
    playCrowdClip(level==='big'?'applause':'cheer',level==='big'?.72:.58);
    // Keep the existing short synthesized accents layered quietly under the real recording.
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      if(!audio)audio=new AC();if(audio.state==='suspended')audio.resume();
      const now=audio.currentTime,duration=level==='big'?1.2:.55;
      for(let i=0;i<(level==='big'?4:2);i++){
        const osc=audio.createOscillator(),gain=audio.createGain(),at=now+i*.07;
        osc.type='triangle';osc.frequency.setValueAtTime(420+i*115,at);
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(level==='big'?.006:.003,at+.04);
        gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+duration);
      }
    }catch{}
  }
  function startCrowdAmbience(){
    if(crowdStarted)return;crowdStarted=true;
    try{const p=crowdAudio.ambience.play();if(p&&p.catch)p.catch(()=>{crowdStarted=false;});}catch{crowdStarted=false;}
  }
  function stopCrowdAmbience(){
    crowdStarted=false;
    Object.values(crowdAudio).forEach(a=>{try{a.pause();a.currentTime=0;}catch{}});
  }
  function unlockArenaAudio(){
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audio)audio=new AC();if(audio.state==='suspended')audio.resume();startCrowdAmbience();crowdCheer('medium');document.removeEventListener('pointerdown',unlockArenaAudio,true);document.removeEventListener('keydown',unlockArenaAudio,true);}catch{}
  }
  document.addEventListener('pointerdown',unlockArenaAudio,true);
  document.addEventListener('keydown',unlockArenaAudio,true);
  let lastSpoken='',lastActionVoiceAt=0,lastToastAt=0,toastTimer=null;
  function showToast(message,force=false){const el=$('activityToast');if(!el)return;const now=Date.now();if(!force&&now-lastToastAt<1300)return;lastToastAt=now;el.textContent=message;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
  function speakAction(message){const now=Date.now();if(now-lastActionVoiceAt<4200)return;lastActionVoiceAt=now;speak(message)}
  function speak(message){
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
    try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='es-PE';u.rate=1.02;u.pitch=1.04;u.volume=1;const voices=window.speechSynthesis.getVoices();const spanish=voices.find(v=>/^es-PE$/i.test(v.lang))||voices.find(v=>/^es[-_]/i.test(v.lang));if(spanish)u.voice=spanish;window.speechSynthesis.speak(u);}catch{}
  }
  function detectGender(name){
    const clean=(name||'').replace(/^@/,'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
    const parts=clean.split(/[^a-z]+/).filter(Boolean);
    const femaleNames=new Set(['ana','maria','maría','sofia','sofia','lucia','luisa','carmen','rosa','paola','camila','valeria','daniela','gabriela','fernanda','andrea','diana','karla','carla','laura','elena','isabel','julia','julieta','marta','monica','veronica','patricia','claudia','brenda','milagros','ximena','jimena','alicia','natalia','adriana','mariana','alejandra','estefania','flor','fatima','dayana','yessica','jessica','lesly','luz','miriam','noelia','abigail','kiara','thalia','tatiana','angela','angelica','vanessa','melissa','emily','emilia','ariana','alondra','abril','estrella','cristina','silvia','sandra','nancy','reyna','reina','erika','doris','elizabeth','mabel','mayra','brigitte','yuliana','yohana','milena']);
    if(parts.some(p=>femaleNames.has(p)))return 'female';
    const last=parts[parts.length-1]||'';
    const maleExceptions=new Set(['joshua','luca','nikita','sasha','elisha','noa','isma','bautista']);
    if(last.length>=3&&last.endsWith('a')&&!maleExceptions.has(last))return 'female';
    return 'male';
  }
  function find(name){name=(name||'').trim().replace(/^@/,'').slice(0,18);if(!name)return null;return racers.find(x=>x.name.toLowerCase()===name.toLowerCase())||null}
  function findOrAdd(name){name=(name||'').trim().replace(/^@/,'').slice(0,18);if(!name)return null;let r=find(name);if(!r){r={id:nextId++,name:name,progress:0,boost:0,slow:0,obstacleIndex:0,likes:0,gifts:0,roses:0,color:colors[(nextId-2)%colors.length],gender:detectGender(name),finished:false,eliminated:false,phase:Math.random()*6.28};racers.push(r);}selected=r;return r;}
  function eliminate(r){if(!r||r.eliminated||r.finished)return;r.eliminated=true;r.boost=0;sound('eliminated');crowdCheer('big');showToast('☠️ '+r.name+' ¡ELIMINADO!',true);speak('¡Eliminado! '+r.name+' se movió durante la luz roja.');update();if(racers.every(x=>x.eliminated||x.finished)){stopSeriesMusic();running=false;finished=true;$('raceStatus').textContent='TODOS ELIMINADOS';$('raceHint').textContent='No quedan participantes en juego.';showToast('☠️ ¡TODOS ELIMINADOS!',true);}}
  
  function add(name){if(!registering&&!running&&!counting)return;const r=findOrAdd(name);if(r)update()}
  function update(){
    paintSignal();
    const aliveCount=racers.filter(r=>!r.eliminated&&!r.finished).length,deadCount=racers.filter(r=>r.eliminated).length;
    const savedCount=racers.filter(r=>r.finished).length;$('runnerCount').textContent=aliveCount+' EN JUEGO · '+savedCount+' SALVADOS · '+deadCount+' ELIMINADOS';
    $('likeBtn').disabled=!selected||(!registering&&!counting&&!running);
    $('roseBtn').disabled=!selected||!running;
    $('capybaraBtn').disabled=!selected||!running;
    $('startBtn').disabled=registering||counting||running;
    $('startBtn').textContent=finished?'▶ NUEVA RONDA':racers.length?'▶ ABRIR INSCRIPCIONES':'▶ ABRIR INSCRIPCIONES';
    $('raceStatus').textContent=finished?'CARRERA FINALIZADA':registering?'INSCRIPCIONES ABIERTAS':counting?'PREPÁRATE':running?'¡EN COMPETENCIA!':racers.length?'CORREDORES LISTOS':'ESPERANDO INSCRIPCIONES';
    $('raceHint').textContent=registering?'Inscripciones: '+Math.max(0,Math.ceil((registrationEnds-Date.now())/1000))+' segundos':selected?'Seleccionado: '+selected.name:running?'Envía likes para avanzar · 60 segundos':'Abre las inscripciones para iniciar';
    renderBoard();scene.sync(racers,selected?.id);scene.render(signalGreen);
  }
  function renderBoard(){const sorted=[...racers].sort((a,b)=>b.progress-a.progress);$('leaderboardRows').innerHTML=sorted.length?sorted.map((r,i)=>'<div class="rank-row"><span class="rank-num">#'+(i+1)+'</span><span class="rank-name">'+escapeHtml(r.name)+(r===selected?' ◀':'')+'</span><span class="rank-progress">'+(r.eliminated?'ELIMINADO':r.finished?'🏁 SALVADO':r.progress.toFixed(1)+' m')+' · 🌹 '+r.roses+' · ♥ '+r.likes+(r.boost?' · ⚡ '+r.boost:'')+'</span></div>').join(''):'<div class="empty">Todavía no hay corredores en pista.</div>'}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function like(username,count=1){
    // El primer like abre la inscripción; durante la carrera cada like impulsa a su capibara.
    // Si la ronda anterior terminó, openRegistration prepara una ronda nueva.
    if(!registering&&!counting&&!running)openRegistration();
    const existed=username?find(username):selected;
    const r=username?findOrAdd(username):selected;if(!r)return;
    if(username&&!existed){speak(r.name+' se une a la carrera desde la salida.');}
    const amount=Math.max(1,Math.min(10000,Math.floor(Number(count)||1)));
    r.likes+=amount;sound('like');
    if(running){
      if(!signalGreen){eliminate(r);return}
      const turboLikes=Math.min(amount,r.boost||0);r.boost=Math.max(0,(r.boost||0)-turboLikes);const meters=turboLikes*1.4+(amount-turboLikes)*.7;r.progress=clamp(r.progress+meters,0,100);
      showToast('❤️ '+r.name+' AVANZA '+meters.toFixed(1)+' m'+(turboLikes?' · TURBO x2':'')+' · '+r.progress.toFixed(1)+' m',true);
      if(Date.now()-lastLikeCheerAt>1200){crowdCheer('medium');lastLikeCheerAt=Date.now()}
      update();checkWinner(r);return;
    }
    if(Date.now()-lastLikeCheerAt>2200){crowdCheer('medium');lastLikeCheerAt=Date.now()}
    showToast('❤️ '+r.name+' se unió · '+r.likes+' MG',true);update();
  }
  function rose(username,count=1){if(!running)return;const r=username?find(username):selected;if(!r||r.eliminated)return;if(!signalGreen){eliminate(r);return}const n=Math.max(1,Math.min(10000,Math.floor(Number(count)||1)));r.roses+=n;r.progress=clamp(r.progress+n*.7,0,100);sound('rose');crowdCheer('medium');showToast('🌹 ¡'+r.name+' AVANZA!');speakAction(n>1?'¡'+r.name+' envió '+n+' rosas! Su capibara avanza.':'¡Rosa recibida! '+r.name+' hace avanzar a su capibara.');update();checkWinner(r)}
  function capybara(username){if(!running)return;const r=username?find(username):selected;if(!r||r.eliminated)return;if(!signalGreen){eliminate(r);return}r.gifts++;r.boost=Math.min(24,r.boost+8);sound('capybara');crowdCheer('big');showToast('🐹 TURBO PARA '+r.name+' ¡ACELERA!',true);speakAction('¡Regalo de capibara! '+r.name+' activa el turbo y acelera.');update()}
  function checkWinner(r){if(r.progress>=100&&!r.finished&&!r.eliminated){r.finished=true;sound('win');crowdCheer('big');showToast('🏁 ¡'+r.name+' LLEGÓ A LA META Y ESTÁ SALVADO!',true);speak('¡'+r.name+' llegó a la meta y está a salvo! La carrera continúa.');update();if(racers.every(x=>x.finished||x.eliminated)){stopSeriesMusic();running=false;finished=true;$('raceStatus').textContent='🏁 TODOS RESUELTOS';$('raceHint').textContent='Los que llegaron a la meta están salvados.';update()}}}
  function openRegistration(){if(registering||counting||running)return;if(finished){racers=[];selected=null;nextId=1;elapsed=0;timeLeft=60;finished=false;$('raceClock').textContent='00:00'}registering=true;registrationEnds=Date.now()+30000;$('raceStatus').textContent='INSCRIPCIONES ABIERTAS';showToast('📣 ¡INSCRIPCIONES ABIERTAS! ENTRA A LA CARRERA',true);speak('¡Inscripciones abiertas! Tienen treinta segundos para entrar. Escribe tu nombre o envía un like para que aparezca tu capibara. Durante la carrera, cada like la hace avanzar; si dejas de enviar likes, se detiene. Los regalos también ayudan y la capibara activa turbo. ¡Participa!');sound('start');crowdCheer('medium');update();clearInterval(registrationTimer);registrationTimer=setInterval(()=>{const left=Math.max(0,Math.ceil((registrationEnds-Date.now())/1000));$('raceHint').textContent='Inscripciones: '+left+' segundos';if(left<=0){clearInterval(registrationTimer);registrationTimer=null;registering=false;beginCountdown()}},200); }
  function beginCountdown(){if(!racers.length){$('raceStatus').textContent='SIN CORREDORES';$('raceHint').textContent='Reinicia para abrir otra inscripción';update();return}if(running||counting||finished)return;counting=true;let n=3;const overlay=$('countdown');overlay.hidden=false;overlay.textContent=String(n);$('raceStatus').textContent='PREPÁRATE';$('raceHint').textContent='La carrera comienza en…';speak('La carrera comienza en tres. Recuerda: cada like hace avanzar a tu capibara. Si dejas de enviar likes, se detiene. ¡Con turbo avanza el doble!');sound('start');crowdCheer('medium');update();countdownTimer=setInterval(()=>{n--;if(n>0){overlay.textContent=String(n);speak(String(n));sound('countdown')}else if(n===0){overlay.textContent='¡YA!';sound('start');crowdCheer('big');showToast('🏁 ¡COMIENZA LA CARRERA! TIENEN 60 SEGUNDOS',true);speak('¡Ya! ¡Comienza la carrera! Tienen un minuto para llegar a la meta. ¡Envía likes para avanzar! Si dejas de enviar likes, tu capibara se detiene. ¡Usa regalos para activar turbo!');sound('start')}else{clearInterval(countdownTimer);countdownTimer=null;overlay.hidden=true;counting=false;startNow()}},1000)}
  function paintSignal(){const banner=$('signalBanner'),label=$('signalText');if(!banner||!label)return;banner.dataset.signal=signalGreen?'green':'red';label.textContent=signalGreen?'🟢 LUZ VERDE · ¡AVANCEN!':'🔴 LUZ ROJA · ¡QUIETOS!'}
  function startNow(){startSeriesMusic();timeLeft=60;$('raceClock').textContent='01:00';running=true;signalGreen=true;signalCycle=0;signalChangeAt=Date.now()+10000;paintSignal();sound('green');startCrowdAmbience();last=0;update();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  function tick(t){if(!running)return;if(!last)last=t;const dt=Math.min((t-last)/1000,.05);last=t;timeLeft=Math.max(0,timeLeft-dt);$('raceClock').textContent=fmt(timeLeft);if(timeLeft<=0){finishByTime();return}if(Date.now()>=signalChangeAt){signalGreen=!signalGreen;if(signalGreen){signalCycle++;const greenSeconds=Math.max(3,10-signalCycle*1.5);signalChangeAt=Date.now()+greenSeconds*1000;}else{const redSeconds=Math.max(1,3-signalCycle*.35);signalChangeAt=Date.now()+redSeconds*1000;}paintSignal();if(!signalGreen){sound('red');sound('doll');showToast('🔴 ¡LUZ ROJA! ¡NO SE MUEVAN!',true);speak('Jugaremos. ¡Luz roja! ¡Quietos! La muñeca está mirando.');}else{sound('green');showToast('🟢 ¡LUZ VERDE! ¡AVANCEN!',true);speak('¡Luz verde! ¡Muévete, muévete! ¡Corre hacia la meta!');crowdCheer('medium');}}if(!signalGreen){scene.sync(racers,selected?.id);scene.render(signalGreen);raf=requestAnimationFrame(tick);return}renderBoard();scene.sync(racers,selected?.id);scene.render(signalGreen);raf=requestAnimationFrame(tick)}
  function finishByTime(){
    if(!running)return;stopSeriesMusic();running=false;finished=true;timeLeft=0;$('raceClock').textContent='00:00';
    const doomed=racers.filter(r=>!r.finished&&!r.eliminated);
    doomed.forEach(r=>{r.eliminated=true;r.boost=0;});
    const safe=racers.filter(r=>r.finished);
    if(doomed.length){sound('eliminated');crowdCheer('big');showToast('🔴 ¡TIEMPO! '+doomed.length+' CAPIBARAS ELIMINADAS',true);}
    if(safe.length){sound('win');showToast('🏆 ¡'+safe.length+' CAPIBARA(S) SALVADA(S)! LLEGARON A LA META',true);speak('¡Se acabó el tiempo! '+safe.length+' capibara(s) llegaron a la meta y están salvadas. Las demás han sido eliminadas.');$('raceStatus').textContent='🏆 '+safe.length+' SALVADOS · '+doomed.length+' ELIMINADOS';$('raceHint').textContent='A salvo: '+safe.map(r=>r.name).join(', ');}
    else{speak('¡Se acabó el tiempo! Nadie llegó a la meta. Todos han sido eliminados.');$('raceStatus').textContent='☠️ TODOS ELIMINADOS';$('raceHint').textContent='Nadie logró llegar a la meta.';}
    update();
  }
  function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
  $('addBtn').addEventListener('click',()=>{add($('racerName').value);$('racerName').value='';$('racerName').focus()});$('racerName').addEventListener('keydown',e=>{if(e.key==='Enter')$('addBtn').click()});
  $('likeBtn').addEventListener('click',()=>like());$('roseBtn').addEventListener('click',()=>rose());$('capybaraBtn').addEventListener('click',()=>capybara());$('startBtn').addEventListener('click',openRegistration);
  $('resetBtn').addEventListener('click',()=>{stopSeriesMusic();running=false;finished=false;counting=false;registering=false;signalGreen=true;signalCycle=0;paintSignal();clearInterval(countdownTimer);clearInterval(registrationTimer);countdownTimer=registrationTimer=null;$('countdown').hidden=true;cancelAnimationFrame(raf);racers=[];selected=null;elapsed=0;timeLeft=60;nextId=1;registrationEnds=0;$('raceClock').textContent='00:00';update()});
  $('leaderboardRows').addEventListener('click',e=>{const row=e.target.closest('.rank-row');if(!row)return;const name=row.querySelector('.rank-name')?.textContent.replace(' ◀','');selected=racers.find(r=>r.name===name)||selected;update()});
  window.CapybaraRaceEvents={
    like:(username,count=1)=>like(username,count),
    rose:(username,count=1)=>rose(username,count),
    gift:(username,giftName,count=1)=>{rose(username,count);if(/capybara|capibara/i.test(giftName||''))capybara(username)},
    capybara:username=>capybara(username),
    join:username=>{if(registering||counting||running){const r=findOrAdd(username);if(r)update()}}
  };
  function idleFrame(){scene.render(signalGreen);if(!running)raf=requestAnimationFrame(idleFrame)}
  function connectTikTokBridge(){
    const badge=$('liveStatus'),url='ws://127.0.0.1:21213';let socket;
    const setStatus=(label,online=false)=>{if(badge){badge.textContent=label;badge.classList.toggle('connected',online)}};
    const connect=()=>{
      try{socket=new WebSocket(url)}catch{setStatus('TIKTOK DESCONECTADO');return}
      socket.addEventListener('open',()=>setStatus('PUENTE LOCAL CONECTADO',true));
      socket.addEventListener('message',event=>{try{const data=JSON.parse(event.data);if(data.type==='status'){setStatus(data.label||'CONECTADO',!!data.connected);return}if(data.type==='like')like(data.username,data.count||1);if(data.type==='gift'){rose(data.username,data.count||1);if(/capybara|capibara/i.test(data.giftName||''))capybara(data.username)}}catch(error){console.warn('Evento TikTok inválido:',error)}});
      socket.addEventListener('close',()=>{setStatus('TIKTOK DESCONECTADO');setTimeout(connect,3000)});
      socket.addEventListener('error',()=>{setStatus('TIKTOK DESCONECTADO');socket.close()});
    };connect();
  }
  update();connectTikTokBridge();raf=requestAnimationFrame(idleFrame);window.addEventListener('beforeunload',()=>{stopCrowdAmbience();stopSeriesMusic();scene.dispose()});
})();
