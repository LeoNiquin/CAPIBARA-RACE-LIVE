const { app, BrowserWindow, dialog } = require('electron');
let mainWindow;
let quitting=false;
async function boot(){
  const { startServer, stopServer } = await import('./server.mjs');
  await startServer();
  mainWindow=new BrowserWindow({
    width:1280,height:900,minWidth:900,minHeight:650,
    title:'CAPIBARA RACE LIVE',
    autoHideMenuBar:true,
    backgroundColor:'#10151d',
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  await mainWindow.loadURL('http://127.0.0.1:21213');
  mainWindow.on('closed',()=>{mainWindow=null});
  app.on('before-quit',event=>{
    if(quitting)return;
    event.preventDefault();quitting=true;
    stopServer().finally(()=>app.exit(0));
  });
}
app.whenReady().then(boot).catch(error=>{
  dialog.showErrorBox('CAPIBARA RACE LIVE','No se pudo iniciar la aplicación. '+(error?.message||error));
  app.exit(1);
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
