import { createRaceScene } from './scene3d.js';

(() => {
  const host=document.getElementById('race3d');
  const scene=createRaceScene(host);
  const $=id=>document.getElementById(id);
  let racers=[],running=false,finished=false,last=0,elapsed=0,raf=0,selected=null,nextId=1;
  const colors=['#d99a61','#b9a078','#e0b77a','#a97850','#c68c64','#d7c18f','#8f765c','#e2a46f','#bd8054','#d0a36d'];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function add(name){name=(name||'').trim().replace(/^@/,'');if(!name)return;if(racers.some(r=>r.name.toLowerCase()===('@'+name).toLowerCase())){selected=racers.find(r=>r.name.toLowerCase()===('@'+name).toLowerCase());update();return}const r={id:nextId++,name:'@'+name.slice(0,18),progress:0,boost:0,likes:0,gifts:0,color:colors[(nextId-2)%colors.length],finished:false,phase:Math.random()*6.28};racers.push(r);selected=r;update()}
  function update(){ $('runnerCount').textContent=racers.length+' CORREDOR'+(racers.length===1?'':'ES');$('likeBtn').disabled=!selected||finished;$('giftBtn').disabled=!selected||finished;$('startBtn').disabled=racers.length===0||running;$('startBtn').textContent=finished?'▶ NUEVA CARRERA':'▶ INICIAR CARRERA';$('raceStatus').textContent=finished?'CARRERA FINALIZADA':running?'¡EN COMPETENCIA!':racers.length?'CORREDORES LISTOS':'ESPERANDO CORREDORES';$('raceHint').textContent=selected?'Seleccionado: '+selected.name:'Agrega participantes para comenzar';renderBoard();scene.sync(racers,selected?.id);scene.render()}
  function renderBoard(){const sorted=[...racers].sort((a,b)=>b.progress-a.progress);$('leaderboardRows').innerHTML=sorted.length?sorted.map((r,i)=>'<div class="rank-row"><span class="rank-num">#'+(i+1)+'</span><span class="rank-name">'+escapeHtml(r.name)+(r===selected?' ◀':'')+'</span><span class="rank-progress">'+Math.round(r.progress)+'% · ♥ '+r.likes+' · 🎁 '+r.gifts+'</span></div>').join(''):'<div class="empty">Todavía no hay corredores en pista.</div>'}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function like(){if(!selected||finished)return;selected.likes++;selected.boost+=2.8;update()}
  function gift(){if(!selected||finished)return;selected.gifts++;selected.boost+=24;update()}
  function start(){if(!racers.length)return;if(finished){racers.forEach(r=>{r.progress=0;r.boost=0;r.finished=false});elapsed=0;finished=false}$('raceClock').textContent='00:00';running=true;last=0;$('raceStatus').textContent='¡EN COMPETENCIA!';update();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  function tick(t){if(!running)return;if(!last)last=t;const dt=Math.min((t-last)/1000,.05);last=t;elapsed+=dt;$('raceClock').textContent=fmt(elapsed);let winner=null;racers.forEach(r=>{const base=5.2+(r.id%4)*.45;r.progress=clamp(r.progress+(base+r.boost)*dt,0,100);r.boost=Math.max(0,r.boost-dt*10);if(r.progress>=100&&!r.finished){r.finished=true;if(!winner)winner=r}});if(winner){running=false;finished=true;$('raceStatus').textContent='🏆 GANÓ '+winner.name;$('raceHint').textContent='¡Felicidades '+winner.name+'!';update();return}renderBoard();scene.sync(racers,selected?.id);scene.render();raf=requestAnimationFrame(tick)}
  function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
  $('addBtn').addEventListener('click',()=>{add($('racerName').value);$('racerName').value='';$('racerName').focus()});
  $('racerName').addEventListener('keydown',e=>{if(e.key==='Enter')$('addBtn').click()});
  $('likeBtn').addEventListener('click',like);$('giftBtn').addEventListener('click',gift);$('startBtn').addEventListener('click',start);
  $('resetBtn').addEventListener('click',()=>{running=false;finished=false;cancelAnimationFrame(raf);racers=[];selected=null;elapsed=0;nextId=1;$('raceClock').textContent='00:00';update()});
  $('leaderboardRows').addEventListener('click',e=>{const row=e.target.closest('.rank-row');if(!row)return;const name=row.querySelector('.rank-name')?.textContent.replace(' ◀','');selected=racers.find(r=>r.name===name)||selected;update()});
  function idleFrame(){scene.render();if(!running)raf=requestAnimationFrame(idleFrame)}
  update();raf=requestAnimationFrame(idleFrame);
  window.addEventListener('beforeunload',()=>scene.dispose());
})();