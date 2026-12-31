# CAPIBARA RACE LIVE

Videojuego de carreras de capibaras pensado para transmitir desde Windows mediante OBS.

## Primera base

Esta primera entrega es un prototipo web local para visualizar la pista y probar la lógica de carrera:
- Añadir espectadores por nombre.
- Seleccionar un corredor.
- Simular likes para dar un impulso pequeño.
- Simular regalos para activar un turbo mayor.
- Ejecutar una carrera y mostrar el ganador.
- Reiniciar y comenzar otra carrera.

## Ejecutar en Windows

1. Descarga o clona este repositorio.
2. Abre `index.html` en Chrome o Edge.
3. Para OBS, agrega una fuente **Captura de ventana** del navegador o una **Fuente de navegador** apuntando a la dirección publicada del proyecto.

## Estado de integración

Los botones de likes y regalos son simulaciones de prueba. Todavía no existe conexión con TikTok LIVE. La integración real se desarrollará por separado, evitando colocar credenciales privadas en el navegador o en este repositorio público.

## Siguiente desarrollo

1. Mejorar modelos, animaciones y presentación de la pista.
2. Añadir control de rondas, cuenta regresiva y podio.
3. Implementar un servicio local para recibir eventos de TikTok LIVE mediante un conector compatible y mapearlos a los corredores.
4. Probar estabilidad y rendimiento con OBS antes de usarlo en una transmisión real.
