(() => {
  const canvas=document.getElementById('raceCanvas'),ctx=canvas.getContext('2d');
  const $=id=>document.getElementById(id);
  let racers=[],running=false,finished=false,last=0,elapsed=0,raf=0,selected=null,nextId=1,animTime=0;
  const colors=['#d99a61','#b9a078','#e0b77a','#a97850','#c68c64','#d7c18f','#8f765c','#e2a46f','#bd8054','#d0a36d'];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
  function add(name){name=(name||'').trim().replace(/^@/,'');if(!name)return;if(racers.some(r=>r.name.toLowerCase()===('@'+name).toLowerCase())){selected=racers.find(r=>r.name.toLowerCase()===('@'+name).toLowerCase());update();return}const r={id:nextId++,name:'@'+name.slice(0,18),progress:0,boost:0,likes:0,gifts:0,color:colors[(nextId-2)%colors.length],finished:false,phase:Math.random()*6.28};racers.push(r);selected=r;update()}
  function update(){ $('runnerCount').textContent=racers.length+' CORREDOR'+(racers.length===1?'':'ES');$('likeBtn').disabled=!selected||finished;$('giftBtn').disabled=!selected||finished;$('startBtn').disabled=racers.length===0||running;$('startBtn').textContent=finished?'▶ NUEVA CARRERA':'▶ INICIAR CARRERA';$('raceStatus').textContent=finished?'CARRERA FINALIZADA':running?'¡EN COMPETENCIA!':racers.length?'CORREDORES LISTOS':'ESPERANDO CORREDORES';$('raceHint').textContent=selected?'Seleccionado: '+selected.name:'Agrega participantes para comenzar';renderBoard();fitCanvas();draw()}
  function renderBoard(){const sorted=[...racers].sort((a,b)=>b.progress-a.progress);$('leaderboardRows').innerHTML=sorted.length?sorted.map((r,i)=>'<div class="rank-row"><span class="rank-num">#'+(i+1)+'</span><span class="rank-name">'+escapeHtml(r.name)+(r===selected?' ◀':'')+'</span><span class="rank-progress">'+Math.round(r.progress)+'% · ♥ '+r.likes+' · 🎁 '+r.gifts+'</span></div>').join(''):'<div class="empty">Todavía no hay corredores en pista.</div>'}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function fitCanvas(){const rows=Math.max(3,racers.length);canvas.style.height=Math.min(560,Math.max(235,rows*48+32))+'px'}
  function like(){if(!selected||finished)return;selected.likes++;selected.boost+=2.8;update()}
  function gift(){if(!selected||finished)return;selected.gifts++;selected.boost+=24;update()}
  function start(){if(!racers.length)return;if(finished){racers.forEach(r=>{r.progress=0;r.boost=0;r.finished=false});elapsed=0;finished=false}running=true;last=0;$('raceStatus').textContent='¡EN COMPETENCIA!';update();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  function tick(t){if(!running)return;if(!last)last=t;const dt=Math.min((t-last)/1000,.05);last=t;elapsed+=dt;animTime+=dt;$('raceClock').textContent=fmt(elapsed);let winner=null;racers.forEach(r=>{const base=5.2+(r.id%4)*.45;r.progress=clamp(r.progress+(base+r.boost)*dt,0,100);r.boost=Math.max(0,r.boost-dt*10);if(r.progress>=100&&!r.finished){r.finished=true;if(!winner)winner=r}});if(winner){running=false;finished=true;$('raceStatus').textContent='🏆 GANÓ '+winner.name;$('raceHint').textContent='¡Felicidades '+winner.name+'!';update();return}renderBoard();draw();raf=requestAnimationFrame(tick)}
  function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
  function rr(x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
  function ellipse(x,y,rx,ry,fill,rot=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
  function capy(x,y,s,color,name,boost,phase,isSelected){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    // sombra suave y resplandor de turbo
    ellipse(0,15,34,6,'#02090666');
    if(boost>0){ctx.globalAlpha=.35+.2*Math.sin(animTime*18);ellipse(-34,0,22,10,'#d7ff72');ctx.globalAlpha=1}
    // patas animadas
    const swing=Math.sin(animTime*13+phase)*4;
    ctx.strokeStyle='#65472f';ctx.lineWidth=5;ctx.lineCap='round';
    for(const [px,off] of [[-17,0],[12,Math.PI]]){ctx.beginPath();ctx.moveTo(px,7);ctx.lineTo(px+swing*Math.cos(off),17+Math.abs(swing)*.25);ctx.stroke()}
    // cuerpo con volumen
    const grad=ctx.createRadialGradient(-8,-9,3,0,0,36);grad.addColorStop(0,'#f2c38a');grad.addColorStop(.3,color);grad.addColorStop(1,'#67452e');
    ellipse(0,0,29,17,grad);
    // hocico/cabeza
    ellipse(20,-8,15,13,color,-.1);ellipse(30,-4,7,5,'#d9a477');
    // orejitas
    ellipse(12,-19,5,5,'#795034');ellipse(12,-19,2.5,2.5,'#e0ad7d');
    // ojo y nariz
    ellipse(25,-11,1.8,2,'#21170f');ellipse(35,-5,2,1.6,'#352319');
    // mejilla
    ellipse(22,-3,4,2,'#e7a18a88');
    // dorsal suave
    ctx.strokeStyle='#f5d3a2';ctx.globalAlpha=.35;ctx.lineWidth=2;ctx.beginPath();ctx.arc(-2,-4,18,3.5,5.5);ctx.stroke();ctx.globalAlpha=1;
    // etiqueta legible
    ctx.font='800 9px DM Sans';ctx.textAlign='center';const tw=ctx.measureText(name).width;rr(-tw/2-7,-38,tw+14,15,6,isSelected?'#c7f36b':'#102018dd');ctx.fillStyle=isSelected?'#152414':'#f4f7ed';ctx.fillText(name,0,-27);
    if(boost>0){ctx.font='bold 12px sans-serif';ctx.fillText('⚡',-31,-14)}
    ctx.restore();
  }
  function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#173c29');bg.addColorStop(.5,'#102719');bg.addColorStop(1,'#0b1a12');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    // vegetación decorativa
    for(let i=0;i<26;i++){const x=(i*113+23)%w,y=(i*67+11)%h;ctx.globalAlpha=.55;ellipse(x,y,7+(i%4)*3,11+(i%3)*3,i%2?'#2c5937':'#244b30',i*.4)}ctx.globalAlpha=1;
    const pad=19,rows=Math.max(3,racers.length),rowH=(h-32)/rows,startX=67,finishX=w-67;
    for(let i=0;i<rows;i++){const y=pad+i*rowH;rr(9,y,w-18,rowH-5,9,i%2?'#1b3325':'#172e21');ctx.strokeStyle='#547052';ctx.globalAlpha=.4;ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(13,y+rowH-5);ctx.lineTo(w-13,y+rowH-5);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
      // líneas de carril
      ctx.fillStyle='#ffffff12';ctx.fillRect(startX,y+rowH*.75,finishX-startX,1);
    }
    // línea de salida y meta a cuadros
    ctx.fillStyle='#d9e5ce';ctx.fillRect(startX-3,8,3,h-16);
    const tile=8;for(let y=8;y<h-8;y+=tile)for(let x=finishX-8;x<finishX+8;x+=tile){ctx.fillStyle=((Math.floor((y-8)/tile)+Math.floor((x-finishX+8)/tile))%2)?'#f4f4e9':'#26362a';ctx.fillRect(x,y,tile,tile)}
    racers.forEach((r,i)=>{const laneY=pad+i*rowH;const cy=laneY+rowH*.48;const x=startX+(finishX-startX-8)*r.progress/100;ctx.fillStyle='#d5e6c51c';rr(startX,cy+15,finishX-startX,3,2,'#ffffff16');ctx.fillStyle=r.color;rr(startX,cy+15,(finishX-startX)*r.progress/100,3,2,r.color);capy(x,cy,Math.min(1.12,rowH/43),r.color,r.name,r.boost,r.phase,r===selected)});
    ctx.fillStyle='#d3e8c7';ctx.font='800 9px DM Sans';ctx.textAlign='center';ctx.fillText('SALIDA',startX,12);ctx.fillText('META',finishX,12);
    if(!racers.length){ctx.fillStyle='#a7bca9';ctx.font='600 13px DM Sans';ctx.textAlign='center';ctx.fillText('TU COMUNIDAD APARECERÁ AQUÍ',w/2,h/2)}
  }
  $('addBtn').addEventListener('click',()=>{add($('racerName').value);$('racerName').value='';$('racerName').focus()});
  $('racerName').addEventListener('keydown',e=>{if(e.key==='Enter')$('addBtn').click()});
  $('likeBtn').addEventListener('click',like);$('giftBtn').addEventListener('click',gift);$('startBtn').addEventListener('click',start);
  $('resetBtn').addEventListener('click',()=>{running=false;finished=false;cancelAnimationFrame(raf);racers=[];selected=null;elapsed=0;nextId=1;$('raceClock').textContent='00:00';update()});
  canvas.addEventListener('click',e=>{const rect=canvas.getBoundingClientRect(),y=e.clientY-rect.top,pad=19,rowH=(canvas.clientHeight-32)/Math.max(3,racers.length),i=Math.floor((y-pad)/rowH);if(racers[i]){selected=racers[i];update()}});
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);resize();update();
})();