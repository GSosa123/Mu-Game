# Kit para proyecto nuevo (juego tipo Mu)

Todo lo reutilizable del proyecto de la cartera, **sin datos personales ni de finanzas**.

## Qué copiar y dónde
Copia **todo el contenido de esta carpeta** a la raíz del repositorio nuevo en GitHub
(o pídele a Claude: "Crea un repositorio nuevo llamado X con el kit de kit-nuevo-proyecto").

| Archivo / carpeta | Para qué sirve |
| --- | --- |
| `CLAUDE.md` | Mapa y reglas del proyecto. Claude lo lee primero. Incluye la regla de modelos (Opus piensa, Sonnet programa, Haiku explora). |
| `.claude/agents/` | Agentes `implementer` (programa) y `explore` (lee y busca). |
| `FORMA-DE-TRABAJO.md` | Cómo trabajar contigo: hablar simple, publicar directo, comprobar antes de afirmar, estilo visual. |
| `reglas/` | Calidad, diseño (estilo iPhone, pocos colores) y publicación. |
| `agentes/` | Tareas diarias opcionales (revisor, probador de balance, estratega). |
| `app/` | Base visual: modo día/noche, barra inferior de vidrio, instalable en el teléfono. |
| `.github/workflows/publicar.yml` | Publica sola en GitHub Pages. |
| `GUIA.md` | Pasos para arrancar una app nueva y llevarla a una empresa. |
| `JUEGO-TIPO-MU.md` | **Primeros pasos del juego.** Empieza por aquí. |

## Al crear el proyecto nuevo
1. Crear repositorio nuevo y subir esta carpeta.
2. GitHub → Settings → Pages → Source: "GitHub Actions".
3. En el proyecto nuevo de Claude, conectar ese repositorio y pegar el "primer pedido" de `JUEGO-TIPO-MU.md`.
