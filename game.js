(() => {
  const canvas=document.getElementById('raceCanvas'),ctx=canvas.getContext('2d');
  const $=id=>document.getElementById(id);
  let racers=[],running=false,finished=false,last=0,elapsed=0,raf=0,selected=null,nextId=1;
  const colors=['#d99a61','#b9a078','#e0b77a','#a97850','#c68c64','#d7c18f','#8f765c','#e2a46f'];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
  function add(name){name=(name||'').trim().replace(/^@/,'');if(!name)return;if(racers.some(r=>r.name.toLowerCase()===name.toLowerCase())){selected=racers.find(r=>r.name.toLowerCase()===name.toLowerCase());update();return}const r={id:nextId++,name:'@'+name.slice(0,18),progress:0,boost:0,likes:0,gifts:0,color:colors[(nextId-2)%colors.length],finished:false};racers.push(r);selected=r;update();draw()}
  function update(){ $('runnerCount').textContent=racers.length+' CORREDOR'+(racers.length===1?'':'ES');$('likeBtn').disabled=!selected||finished;$('giftBtn').disabled=!selected||finished;$('startBtn').disabled=racers.length===0||running;$('startBtn').textContent=finished?'▶ NUEVA CARRERA':'▶ INICIAR CARRERA';$('raceStatus').textContent=finished?'CARRERA FINALIZADA':running?'¡EN COMPETENCIA!':racers.length?'CORREDORES LISTOS':'ESPERANDO CORREDORES';$('raceHint').textContent=selected?'Seleccionado: '+selected.name:'Agrega participantes para comenzar';renderBoard();draw()}
  function renderBoard(){const sorted=[...racers].sort((a,b)=>b.progress-a.progress);$('leaderboardRows').innerHTML=sorted.length?sorted.map((r,i)=>'<div class="rank-row"><span class="rank-num">#'+(i+1)+'</span><span class="rank-name">'+escapeHtml(r.name)+(r===selected?' ◀':'')+'</span><span class="rank-progress">'+Math.round(r.progress)+'% · ♥ '+r.likes+' · 🎁 '+r.gifts+'</span></div>').join(''):'<div class="empty">Todavía no hay corredores en pista.</div>'}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function like(){if(!selected||finished)return;selected.likes++;selected.boost+=2.2;update()}
  function gift(){if(!selected||finished)return;selected.gifts++;selected.boost+=18;update()}
  function start(){if(!racers.length)return;if(finished){racers.forEach(r=>{r.progress=0;r.boost=0;r.finished=false});elapsed=0;finished=false}running=true;last=0;$('raceStatus').textContent='¡EN COMPETENCIA!';update();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  function tick(t){if(!running)return;if(!last)last=t;const dt=Math.min((t-last)/1000,.05);last=t;elapsed+=dt;$('raceClock').textContent=fmt(elapsed);let winner=null;racers.forEach(r=>{const base=5.2+(r.id%4)*.45;const turbo=r.boost;r.progress=clamp(r.progress+(base+turbo)*dt,0,100);r.boost=Math.max(0,r.boost-dt*9);if(r.progress>=100&&!r.finished){r.finished=true;if(!winner)winner=r}});if(winner){running=false;finished=true;$('raceStatus').textContent='🏆 GANÓ '+winner.name;$('raceHint').textContent='¡Felicidades '+winner.name+'!';update();return}renderBoard();draw();raf=requestAnimationFrame(tick)}
  function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
  function roundRect(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}
  function capy(x,y,scale,color,name,boost){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);if(boost>0){ctx.fillStyle='#d7ff72';ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(-32,0,19,8,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
    // cola y patas
    ctx.fillStyle='#65472f';ctx.beginPath();ctx.ellipse(-18,11,4,7,0,0,Math.PI*2);ctx.ellipse(14,11,4,7,0,0,Math.PI*2);ctx.fill();
    // cuerpo
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,29,17,0,0,Math.PI*2);ctx.fill();
    // cabeza
    ctx.beginPath();ctx.ellipse(20,-8,15,13,-.1,0,Math.PI*2);ctx.fill();
    // oreja
    ctx.beginPath();ctx.ellipse(12,-19,5,5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#39271d';ctx.beginPath();ctx.arc(25,-11,1.8,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(32,-4,3,2,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 9px DM Sans';ctx.textAlign='center';ctx.fillText(name.length>17?name.slice(0,16)+'…':name,2,-27);
    ctx.restore()}
  function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);const pad=16,rows=Math.max(3,racers.length),rowH=Math.min(49,(h-25)/rows);ctx.fillStyle='#0c1b13';ctx.fillRect(0,0,w,h);
    // fondo de jungla
    for(let i=0;i<16;i++){const x=(i*137+28)%w,y=(i*71+9)%h;ctx.fillStyle=i%2?'#244b31':'#1d3d29';ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(x,y,10+(i%3)*4,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
    const count=Math.max(3,racers.length);for(let i=0;i<count;i++){const y=pad+i*rowH;roundRect(ctx,8,y,w-16,rowH-4,8,i%2?'#1a3023':'#172b20');ctx.strokeStyle='#46624a';ctx.globalAlpha=.28;ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(12,y+rowH-6);ctx.lineTo(w-12,y+rowH-6);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}
    const startX=70,finishX=w-68;ctx.strokeStyle='#d8edbd';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(finishX,5);ctx.lineTo(finishX,h-5);ctx.stroke();ctx.setLineDash([]);
    racers.forEach((r,i)=>{const y=pad+i*rowH+rowH*.43,x=startX+(finishX-startX)*r.progress/100;ctx.fillStyle='#ffffff1a';ctx.fillRect(startX,y+17,finishX-startX,2);ctx.fillStyle=r.color;ctx.fillRect(startX,y+17,(finishX-startX)*r.progress/100,2);capy(x,y,Math.min(1.05,rowH/39),r.color,r.name,r.boost)});
    ctx.fillStyle='#d3e8c7';ctx.font='800 9px DM Sans';ctx.textAlign='center';ctx.fillText('SALIDA',startX,12);ctx.fillText('META',finishX,12);
    if(!racers.length){ctx.fillStyle='#a7bca9';ctx.font='600 13px DM Sans';ctx.textAlign='center';ctx.fillText('TU COMUNIDAD APARECERÁ AQUÍ',w/2,h/2)}
  }
  $('addBtn').addEventListener('click',()=>{add($('racerName').value);$('racerName').value='';$('racerName').focus()});
  $('racerName').addEventListener('keydown',e=>{if(e.key==='Enter')$('addBtn').click()});
  $('likeBtn').addEventListener('click',like);$('giftBtn').addEventListener('click',gift);$('startBtn').addEventListener('click',start);
  $('resetBtn').addEventListener('click',()=>{running=false;finished=false;cancelAnimationFrame(raf);racers=[];selected=null;elapsed=0;nextId=1;$('raceClock').textContent='00:00';update()});
  canvas.addEventListener('click',e=>{const rect=canvas.getBoundingClientRect(),y=e.clientY-rect.top,i=Math.floor((y-16)/Math.min(49,(canvas.clientHeight-25)/Math.max(3,racers.length)));if(racers[i]){selected=racers[i];update()}});
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);resize();update();
})();