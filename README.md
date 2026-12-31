# CAPIBARA RACE LIVE

Base limpia del proyecto. Por ahora solo conserva el puente local de TikTok LIVE; el videojuego y sus elementos visuales anteriores se retiraron para comenzar de nuevo.

## Iniciar en Windows
1. Instala Node.js 20 o superior.
2. Ejecuta `INICIAR-CAPIBARA.bat`.
3. El puente conecta automáticamente con el LIVE público de `@le0niquin02`.
4. Abre `http://127.0.0.1:21213` para comprobar el estado y ver los likes y regalos recibidos.
5. En OBS, agrega una fuente de navegador con esa misma dirección.

Mantén abierta la ventana del puente durante la transmisión. La primera instalación descarga las dependencias con `npm install`.

## Qué se conserva
- Conexión a TikTok LIVE y reconexión automática.
- Recepción de eventos de likes y regalos.
- Servidor local y WebSocket en el puerto 21213.
- Iniciador de Windows y panel mínimo de diagnóstico.

## Aviso
La conexión usa `tiktok-live-connector`, un conector comunitario no oficial. No solicita contraseña ni códigos de TikTok y solo conecta con un LIVE público. TikTok puede cambiar su protocolo y afectar su funcionamiento.
