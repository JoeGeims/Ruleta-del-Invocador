# Rift Roulette

Generador aleatorio de campeones, roles/estilos y builds para **League of Legends**, pensado para salir de lo de siempre, probar combinaciones distintas y armar partidas con amigos o en solitario.

## Demo en vivo
Enlace de despliegue actual: https://ruleta-del-invocador.jorgedios03.workers.dev

## Qué tiene
- **Ruleta de campeones:** sorteo aleatorio para elegir campeón sin darle tantas vueltas al lobby.
- **Roles y estilos de juego:** asignación de enfoque como *Burst*, *DPS*, *Frontline*, soporte o variantes según el estilo de la partida.
- **Generación de build:** selección de ítems para experimentar composiciones y builds poco convencionales.
- **Draft y sinergia:** vista orientada a combinar picks y pensar cómo encajan en equipo.

## Cómo se hizo
El proyecto está construido como una aplicación web en **React** sobre **Vite**, usando **Oxlint** para mantener el código limpio y controlado. La lógica se divide en componentes y datos para sortear campeones, estilos y builds de forma rápida en el navegador, con control de versiones en **Git / GitHub** y despliegue continuo en **Cloudflare**.

## Mapa de cómo lo hice en dos días (bitácora de sprint)

Día 1 — Base, mecánicas y primer prototipo
- Mañana: boceto de la idea (ruleta de campeón + estilo como *Burst*, *DPS* o *Frontline* + build) y creación del proyecto con Vite y React.
- Tarde: armado de la lógica de sorteo aleatorio, carga de datos/íconos y primera versión funcional de la interfaz.
- Noche: primeros ajustes visuales, pestaña de draft/sinergia y pruebas de flujo completo en local.

Día 2 — Pulido, Git y despliegue a la nube
- Mañana: limpieza de detalles, revisión de estructura y preparación del repositorio para control de versiones.
- Tarde: inicialización de Git, primer commit y subida del código a GitHub (`JoeGeims/Ruleta-del-Invocador`).
- Noche: conexión con Cloudflare para el primer deploy en vivo y planificación de mejoras (como pulir el responsive en celulares).

## Ejecutar en local

1. Clonar el repositorio:
   git clone https://github.com/JoeGeims/Ruleta-del-Invocador.git

2. Entrar a la carpeta e instalar dependencias:
   cd Ruleta-del-Invocador
   npm install

3. Levantar el servidor de desarrollo:
   npm run dev

Para compilar la versión de producción:
npm run build

## Autor
Jorge Diosnel Cortesi (JoeGeims)