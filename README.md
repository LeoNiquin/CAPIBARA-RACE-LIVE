# CAPIBARA RACE LIVE

Juego web de carrera inspirado en la prueba de luz roja / luz verde, adaptado para participantes de TikTok LIVE.

## Ejecutar en Windows
1. Instala Node.js 20 o superior.
2. Ejecuta `INICIAR-CAPIBARA.bat`.
3. Espera a que el puente conecte con el LIVE público de `@le0niquin02`.
4. Abre `http://127.0.0.1:21213` en el navegador o como fuente de navegador en OBS / TikTok LIVE Studio.

## Reglas implementadas
- El primer LIKE abre 30 segundos de inscripción.
- Después hay cuenta regresiva y una carrera de 60 segundos.
- Los likes hacen avanzar a cada capibara; cada usuario crea un solo participante.
- Los regalos dan turbo.
- Luz verde permite avanzar; cualquier interacción durante luz roja elimina al participante.
- Los cambios de luz se aceleran progresivamente.
- Al terminar los 60 segundos, solo sobreviven quienes llegaron a la meta.

## Controles
El botón **INICIAR PRUEBA** permite probar el ciclo sin esperar un evento de TikTok. Los eventos reales llegan por el puente local WebSocket en el puerto 21213.

## Referencia 3D y atribución
La escena usa como referencia el proyecto web [starchy-tato/squid-game](https://github.com/starchy-tato/squid-game). El modelo de la muñeca se carga desde el recurso publicado por pannous y está basado en **“Squid Game - Giant Doll”** de Rzyas, Sketchfab, bajo licencia **CC BY 4.0**. Atribución: https://sketchfab.com/3d-models/squid-game-giant-doll-7afd49dd07714651a6afa1fc4aac8576 por Rzyas (https://sketchfab.com/rzyas), CC BY 4.0. La música y sonidos oficiales de la serie no se incluyen.

## TikTok
La conexión usa `tiktok-live-connector`, un conector comunitario no oficial. No solicita contraseña ni códigos y requiere un LIVE público.
