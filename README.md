# CAPIBARA RACE LIVE

Carrera 3D de capibaras para transmitir desde Windows con OBS y recibir eventos reales de TikTok LIVE.

## Cuenta configurada
- TikTok: https://www.tiktok.com/@le0niquin02
- Identificador: `le0niquin02`

## Requisitos
- Windows 10/11
- Node.js 20 o superior
- Conexión a internet
- OBS Studio

## Instalación y ejecución
1. Instala Node.js 20 o superior desde https://nodejs.org/.
2. Descarga este repositorio en Windows.
3. Abre la carpeta del proyecto y haz doble clic en `INICIAR-CAPIBARA.bat`.
4. La primera ejecución instala las dependencias.
5. Abre http://127.0.0.1:21213 en Chrome.
6. En OBS agrega una **Fuente de navegador** con http://127.0.0.1:21213.
7. Mantén abierta la ventana del servidor mientras transmites.

Cuando @le0niquin02 esté en un LIVE público, el servidor intentará conectarse automáticamente.

## Eventos
- Likes: el espectador obtiene una sola capibara; se suma la cantidad de likes reportada por TikTok sin duplicar corredores.
- Todos los tipos de regalos recibidos avanzan la capibara de quien los envía, contando la cantidad del regalo.
- Los regalos en cadena se contabilizan al finalizar la cadena para evitar sumar repetidamente cantidades acumuladas.
- Regalo cuyo nombre incluya “Capybara” o “Capibara”: además activa turbo.
- Si TikTok pierde la conexión durante el LIVE, el servidor intenta reconectarse automáticamente cada 15 segundos.
- Los espectadores que entren durante conteo o carrera aparecen desde 0 metros.

## Aviso técnico
La conexión utiliza `tiktok-live-connector`, un proyecto comunitario no oficial que lee el servicio interno Webcast de TikTok. No es una API oficial de TikTok y puede dejar de funcionar si TikTok cambia su protocolo. Para LIVE público normalmente no requiere contraseña de TikTok. Nunca introduzcas contraseñas ni códigos en este programa.

La conexión real solo se puede verificar cuando la cuenta esté transmitiendo en LIVE público y el servidor esté ejecutándose. TikTok puede agrupar u omitir eventos de likes.

## Iniciar
Ejecuta `INICIAR-CAPIBARA.bat`.
