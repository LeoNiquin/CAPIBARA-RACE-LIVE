# CAPIBARA RACE LIVE

Carrera 3D de capibaras para TikTok LIVE y OBS.

## Inicio fácil en Windows
1. Descarga e instala **Capibara Race Live Setup.exe** desde la sección **Releases** de este repositorio.
2. Abre Capibara Race Live desde el acceso directo del escritorio.
3. La aplicación abre la carrera y conecta automáticamente con el LIVE público de **@le0niquin02**.
4. En OBS agrega una **Fuente de navegador** con la dirección `http://127.0.0.1:21213`.

No necesitas instalar Node.js ni abrir una consola. Mantén la aplicación abierta durante la transmisión. La primera conexión requiere internet.

## Compilar el instalador
En Windows con Node.js 20 o superior:
`npm install`
`npm run dist:win`

El instalador se genera en `dist/`. GitHub Actions genera también el instalador de Windows como artefacto.

## Eventos
- Likes: crean un solo corredor por espectador y hacen avanzar su capibara durante la luz verde.
- Las rosas también impulsan al corredor.
- El regalo de capibara activa turbo: duplica el avance de los siguientes 8 likes.
- Los regalos en cadena se cuentan al finalizar la cadena.
- La conexión intenta recuperarse automáticamente si se interrumpe.

## Aviso
La conexión usa `tiktok-live-connector`, un conector comunitario no oficial que depende del servicio interno Webcast de TikTok. No es una API oficial y puede dejar de funcionar si TikTok cambia su protocolo. Solo se conecta cuando la cuenta está transmitiendo en un LIVE público. La app no solicita contraseña ni códigos de TikTok.


## Créditos de audio real del público

Se incorporaron grabaciones reales para el ambiente y las reacciones del público:
- **Festival Concert People Crowd** — Stephan, dominio público (PDSounds/Wikimedia Commons): https://commons.wikimedia.org/wiki/File:Festival_concert_people_crowd.ogg
- **Ohhh Ahhh!** — starlite, dominio público (PDSounds/Wikimedia Commons): https://commons.wikimedia.org/wiki/File:Ohhh_ahhh.ogg
- **Applause II** — Thore, dominio público (PDSounds/Wikimedia Commons): https://commons.wikimedia.org/wiki/File:Applause_ii.ogg

Las grabaciones se reproducen desde Wikimedia Commons; se necesita conexión a internet y tocar o hacer clic una vez en el juego para habilitar el audio del navegador.


## Efectos de sonido adicionales

Se conectaron efectos de sonido y música desde el repositorio público [showman-sharma/red-light-green-light](https://github.com/showman-sharma/red-light-green-light), carpeta `sounds/`: `RLGLsong.mp3`, `gunShot.mp3`, `kill.mp3`, `squidSong.mp3`, `squidWin.mp3` y `win.mp3`. Se reproducen desde las URL públicas de ese repositorio; el juego requiere internet para cargarlos. **Aviso:** el repositorio declara licencia MIT para el proyecto, pero no especifica por separado la licencia o titularidad de los archivos de audio. Su uso queda bajo responsabilidad de quien publica/transmite el juego.
