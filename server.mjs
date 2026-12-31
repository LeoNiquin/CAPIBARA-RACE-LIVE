import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PORT=21213,CREATOR='le0niquin02';
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.mp3':'audio/mpeg'};
let server=null,wss=null,connection=null,connected=false,stopping=false,retryTimer=null;
const RECONNECT_DELAY_MS=15000;
function broadcast(data){if(!wss)return;const msg=JSON.stringify(data);for(const client of wss.clients)if(client.readyState===1)client.send(msg)}
function status(label,online=false){broadcast({type:'status',label,connected:online})}
const username=e=>String(e?.user?.displayId||e?.user?.uniqueId||e?.user?.nickname||'').replace(/^@/,'').trim();
function scheduleReconnect(source,reason=''){
 if(stopping||retryTimer||(source&&connection!==source))return;
 connected=false;console.warn('[TikTok] Reconexión programada en',RECONNECT_DELAY_MS/1000,'segundos.',reason);status('RECONECTANDO TIKTOK');
 retryTimer=setTimeout(()=>{retryTimer=null;if(!stopping)connectTikTok()},RECONNECT_DELAY_MS);
}
async function connectTikTok(){
 if(stopping||retryTimer||(connection&&(connection.isConnecting||connection.isConnected)))return;
 console.log('Conectando a TikTok LIVE de @'+CREATOR+'...');status('CONECTANDO A TIKTOK');
 const current=new TikTokLiveConnection(CREATOR,{enableExtendedGiftInfo:true});connection=current;
 current.on(ControlEvent.ERROR,({info,exception}={})=>{console.error('[TikTok]',info||'',exception?.message||exception||'');if(!current.isConnected)status('ERROR DE CONEXIÓN TIKTOK')});
 current.on(ControlEvent.DISCONNECTED,({reason,code}={})=>{if(connection!==current)return;connected=false;console.log('TikTok desconectado',code||'',reason||'');scheduleReconnect(current,reason||code||'conexión perdida')});
 current.on(WebcastEvent.MEMBER,event=>{const name=username(event);broadcast({type:'member',username:name||'Nuevo espectador'});console.log('ENTRÓ AL LIVE',name||'Nuevo espectador')});
 current.on(WebcastEvent.LIKE,event=>{const name=username(event);if(!name)return;const count=Math.max(1,Math.min(10000,Math.floor(Number(event.likeCount??event.count??1)||1)));broadcast({type:'like',username:name,count});console.log('LIKE',name,'x'+count)});
 current.on(WebcastEvent.GIFT,event=>{const name=username(event);if(!name)return;const gift=event.gift||event.extendedGiftInfo||event.giftDetails||{};const giftType=Number(gift.type??event.giftType??event.giftDetails?.giftType);const streakEnded=event.repeatEnd===1||event.repeatEnd===true;if(giftType===1&&!streakEnded)return;const giftName=String(gift.name||event.giftName||event.giftDetails?.giftName||(event.giftId!=null?'Regalo '+event.giftId:'Regalo'));const count=Math.max(1,Math.min(10000,Math.floor(Number(event.repeatCount??event.groupCount??1)||1)));broadcast({type:'gift',username:name,giftName,count});console.log('REGALO',name,giftName,'x'+count)});
 try{const state=await current.connect();if(stopping||connection!==current)return;connected=true;console.log('Conectado a LIVE. Sala:',state.roomId);status('TIKTOK LIVE CONECTADO',true)}
 catch(error){if(connection!==current||stopping)return;connected=false;console.error('No se pudo conectar. ¿La cuenta está en LIVE público?',error?.message||error);scheduleReconnect(current,error?.message||'falló la conexión inicial');try{await current.disconnect()}catch{}}
}
export async function startServer(){
 if(server?.listening)return;
 stopping=false;
 server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const requested=pathname==='/'?'index.html':pathname.replace(/^\/+/, '');
  const file=path.resolve(ROOT,requested);
  if(file!==ROOT&&!file.startsWith(ROOT+path.sep)){res.writeHead(403);res.end('Forbidden');return}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(err.code==='ENOENT'?404:500);res.end('No encontrado');return}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data)});
 });
 wss=new WebSocketServer({server});
 wss.on('connection',ws=>ws.send(JSON.stringify({type:'status',label:connected?'TIKTOK LIVE CONECTADO':'ESPERANDO TIKTOK LIVE',connected})));
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(PORT,'127.0.0.1',resolve)});
 console.log(`CAPIBARA RACE LIVE listo en http://127.0.0.1:${PORT}`);
 connectTikTok();
}
export async function stopServer(){
 stopping=true;clearTimeout(retryTimer);retryTimer=null;
 try{await connection?.disconnect()}catch{}
 if(wss)await new Promise(resolve=>wss.close(()=>resolve()));
 if(server?.listening)await new Promise(resolve=>server.close(()=>resolve()));
 server=null;wss=null;connection=null;connected=false;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 startServer();
 const shutdown=async()=>{await stopServer();process.exit(0)};
 process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
}
