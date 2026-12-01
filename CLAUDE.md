# Mapa del proyecto (Claude lo lee primero en cada sesión)

> CAMBIAR: nombre del juego, objetivo y dueño. Mantener corto y al día.

## Qué es
- Proyecto: **Mi Juego** (juego de rol de acción en el navegador, estilo "matar monstruos y subir de nivel").
- Publicado en: https://gsosa123.github.io/Mu-Game/
- El dueño NO programa: hablarle simple, sin jerga, en español, respuestas breves con el resultado primero.

## Uso de modelos
Opus piensa y resuelve lo difícil, Sonnet escribe el código, Haiku lee y explora.
- Programar: agente `implementer` (Sonnet).
- Leer o buscar: agente `explore` (Haiku, solo lectura).
- Opus solo para decisiones difíciles (diseño del juego, arquitectura, balance).

## Dónde está cada cosa
| Archivo | Qué hace |
| --- | --- |
| `app/index.html` | El juego (pantallas y lógica). Buscar "CAMBIAR" para adaptar. |
| `app/datos.json` | Datos del juego (monstruos, objetos, niveles). |
| `app/equipo.js` | Reglas de objetos, botín y forja, y las pantallas de inventario, tienda, herrero y baúl. |
| `app/mundo.js` | Escenarios, personajes de la ciudad y portales. Zonas y monstruos se ajustan en `datos.json`. |
| `app/manifest.json`, `app/sw.js`, `app/icono.svg` | Instalar en el teléfono y funcionar sin conexión. |
| `.github/workflows/publicar.yml` | Publica el juego en GitHub Pages al aprobar un cambio. |
| `reglas/` | Calidad, diseño y publicación. Obligatorias. |
| `agentes/` | Instrucciones de tareas diarias opcionales. |
| `FORMA-DE-TRABAJO.md` | Cómo trabajar con el dueño. |

## Reglas que no se rompen
1. Leer `reglas/` y `FORMA-DE-TRABAJO.md` antes de cambiar algo.
2. Probar antes de afirmar: nunca decir "funciona" sin haberlo abierto y visto.
3. Ningún dato personal, clave ni contraseña en el repositorio.
4. Avisar siempre en qué estado está el trabajo; no quedarse en silencio.
5. Juego original: nombres, personajes, mapas, arte y música propios (inspirado en el género, no copia de otro juego).

## Decisiones tomadas (no volver a discutir)
- 2026-12-01: el juego será en **3D**, con gráfica de juego de rol en línea de alrededor de 2010 (reemplaza la recomendación de 2D del kit).
- 2026-12-01: movimiento y poderes deben sentirse como el video de referencia del dueño (abanico de fuego, estela, zona roja, minimapa, suelo de piedra), con diseños, efectos y sonidos propios.
- 2026-12-01: personajes hechos por código (sin descargar modelos) con 3 sets solo visuales: Fénix, Glacial y Sombra.
- 2026-12-01: equipo de 7 piezas con mejoras +0 a +15, 6 calidades y bono de set; la forja fallida nunca destruye el objeto (decisión provisoria, ajustable). Reemplaza el menú de sets.
- 2026-12-01: lo bueno debe ser difícil de conseguir. Habrá dragones dorados que sueltan cofres +1 a +5; lo que sale depende de la suerte (nombre propio para el cofre, por la regla 5).
- 2026-12-01: construidos dragones dorados y Cofres del Abismo +1 a +5 (Excelente/Ancestral: 5,5/0,5 · 9/1 · 13,5/2,5 · 19/5 · 26/9 %). Reemplazan las 6 calidades por Normal, Excelente y Ancestral. La tecla V abre el inventario.
- 2026-12-01: dragón con modelo de LasquetiSpice (CC BY 4.0), teñido dorado. El crédito en la mochila y en app/CREDITOS.md es obligatorio: no quitarlo.
- 2026-12-01: construido el mundo: Villa Alba (segura), Bosque Sombrío y Tierras de Ceniza (nivel 8). Teclas V, C, M, G y Tab; 5 puntos por nivel; vender, forjar y guardar solo en la ciudad. G queda reservada hasta tener modo en línea.
- 2026-12-01: prioridad "full gráfica" (los otros 4 personajes quedan para después). Efectos de imagen en `app/graficos.js`: resplandor, color, relieve, luces y partículas; se apaga el resplandor si el equipo va lento. Aún sin publicar.
- 2026-12-01: joystick abajo a la izquierda y teclas de vidrio (V, C, M, Tab, G) en pantalla, en `app/controles.js`; reemplazan los botones de arriba.
