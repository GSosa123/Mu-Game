# Primeros pasos: juego de rol de acción tipo Mu (en el navegador)

## Idea en una frase
Personaje que explora mapas, mata monstruos, sube de nivel, consigue objetos y mejora su equipo.
Nombres, mundo, arte y música propios (inspirarse en el género, no copiar Mu).

## Decidir antes de empezar (5 decisiones)
1. **Vista:** 2D isométrica (más fácil y rápida) o 3D (más vistosa, mucho más trabajo). Recomendado: 2D isométrica.
2. **Solo o en línea:** empezar de **un jugador**. El modo en línea (varios jugadores a la vez) necesita un servidor pagado y multiplica el trabajo: dejarlo para la etapa 3.
3. **Dispositivo:** computador primero (teclado y mouse); celular después.
4. **Arte:** paquetes gratuitos con licencia libre (ej. itch.io, OpenGameArt, Kenney) o arte generado con IA propio. Revisar licencia de cada paquete.
5. **Nombre y mundo:** nombre del juego, 3 clases de personaje y 1 mapa inicial.

## Alcance chico (versión 1, 2-4 semanas)
- 1 mapa, 1 clase de personaje, 3 tipos de monstruo, 1 jefe.
- Moverse con clic, atacar, subir de nivel, 10 objetos, inventario simple.
- Partida guardada en el navegador. Publicado en GitHub Pages (gratis).

## Etapas siguientes
- **Etapa 2:** más clases, mapas, habilidades, tienda, mejora de objetos (+1, +2…).
- **Etapa 3:** modo en línea (servidor + cuentas de usuario + protección contra trampas).

## Herramienta recomendada
- **Phaser** (motor gratuito para juegos 2D en el navegador). Alternativa 3D: Three.js o Babylon.js.
- Claude (agente `implementer`) programa; el dueño prueba y decide.

## Primer pedido sugerido a Claude en el proyecto nuevo
"Lee CLAUDE.md y FORMA-DE-TRABAJO.md. Crea la versión 1 del juego en 2D isométrico con Phaser:
1 mapa, 1 personaje, 3 monstruos, subir de nivel e inventario. Publícalo y mándame el enlace."
