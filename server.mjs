import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PORT=21213,CREATOR='le0niquin02';
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const requested=pathname==='/'?'index.html':pathname.replace(/^\\/+/, '');
  const file=path.resolve(ROOT,requested);
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);res.end('Forbidden');return}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(err.code==='ENOENT'?404:500);res.end('No encontrado');return}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data)});
});
const wss=new WebSocketServer({server});
let connection=null,connected=false,stopping=false,retryTimer=null;
function broadcast(data){const msg=JSON.stringify(data);for(const client of wss.clients)if(client.readyState===1)client.send(msg)}
function status(label,online=false){broadcast({type:'status',label,connected:online})}
wss.on('connection',ws=>ws.send(JSON.stringify({type:'status',label:connected?'TIKTOK LIVE CONECTADO':'ESPERANDO TIKTOK LIVE',connected})));
const username=e=>String(e?.user?.displayId||e?.user?.uniqueId||e?.user?.nickname||'').replace(/^@/,'').trim();
async function connectTikTok(){
 if(stopping)return;
 console.log('Conectando a TikTok LIVE de @'+CREATOR+'...');status('CONECTANDO A TIKTOK');
 connection=new TikTokLiveConnection(CREATOR,{enableExtendedGiftInfo:true});
 connection.on(ControlEvent.ERROR,({info,exception}={})=>{console.error('[TikTok]',info||'',exception?.message||exception||'');status('ERROR DE CONEXIÓN TIKTOK')});
 connection.on(ControlEvent.DISCONNECTED,()=>{connected=false;console.log('TikTok desconectado');status('TIKTOK DESCONECTADO')});
 connection.on(WebcastEvent.LIKE,event=>{const name=username(event);if(!name)return;broadcast({type:'like',username:name,count:Number(event.count||1)});console.log('LIKE',name,event.count||1)});
 connection.on(WebcastEvent.GIFT,event=>{
  const name=username(event);if(!name||!event.gift)return;
  if(event.gift.type===1&&Number(event.repeatEnd)!==1)return;
  const giftName=String(event.gift.name||''),count=Math.max(1,Number(event.repeatCount||event.groupCount||1));
  broadcast({type:'gift',username:name,giftName,count});console.log('REGALO',name,giftName,'x'+count);
 });
 try{const state=await connection.connect();connected=true;console.log('Conectado a LIVE. Sala:',state.roomId);status('TIKTOK LIVE CONECTADO',true)}
 catch(error){connected=false;console.error('No se pudo conectar. ¿La cuenta está en LIVE público?',error?.message||error);status('ESPERANDO LIVE PÚBLICO');try{await connection.disconnect()}catch{}if(!stopping)retryTimer=setTimeout(connectTikTok,15000)}
}
server.listen(PORT,'127.0.0.1',()=>{console.log('CAPIBARA RACE LIVE: http://127.0.0.1:'+PORT);console.log('Cuenta TikTok: @'+CREATOR);connectTikTok()});
process.on('SIGINT',async()=>{stopping=true;clearTimeout(retryTimer);try{await connection?.disconnect()}catch{}wss.close(()=>server.close(()=>process.exit(0)))});
