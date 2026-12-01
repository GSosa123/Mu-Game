# Guía corta: app nueva en 1 día y cómo llevarla a una empresa

## A. Empezar una app nueva (sin programar)

1. **Copiar el kit.** Pídele a Claude: _"Crea un repositorio nuevo en GitHub con la plantilla de
   `plantilla-app` y llámalo X"_. (O súbelo tú: GitHub → New repository → subir la carpeta.)
2. **Completar el mapa.** Abre `CLAUDE.md` y escribe en 3 líneas: qué pregunta responde la app,
   para quién y qué datos usa. Claude lo leerá en cada sesión.
3. **Cambiar lo básico** (Claude lo hace si se lo pides): nombre, colores (acento y aviso),
   nombres de las 4 pestañas y el indicador principal. En `app/index.html` todo está marcado "CAMBIAR".
4. **Conectar los datos.** Dile qué fuente usar y con qué contrastarla. Claude ajusta
   `scripts/actualizar.py` y el horario en `.github/workflows/actualizar.yml`.
5. **Publicar.** En GitHub: Settings → Pages → Source: "GitHub Actions". La app queda en
   `https://<usuario>.github.io/<repo>/`. En el iPhone: Safari → Compartir → "Agregar a inicio".
6. **Agentes diarios (opcional).** Pide crear tareas programadas con los textos de `agentes/`.
7. **Trabajar por pedidos.** Cada mejora llega como propuesta con capturas; tú apruebas (ver `reglas/publicacion.md`).

Tiempo típico: base funcionando el primer día; pulido de diseño en los días siguientes.

## B. Llevarlo a una empresa: qué cambiar

| Tema | En uso personal | En empresa |
| --- | --- | --- |
| Repositorio | Público y gratis | **Privado** en una organización de GitHub de la empresa |
| Publicación | GitHub Pages público | Pages privado (GitHub Enterprise) o servidor interno con inicio de sesión |
| Acceso | Cualquiera con el enlace | Inicio de sesión corporativo (Google/Microsoft) |
| Claves | Variables secretas del repositorio | Gestor de secretos de la empresa; nunca en el código |
| Datos personales | Solo en el teléfono | Revisar ley chilena de datos personales (Ley 21.719, vigente desde dic-2026) y políticas internas |
| Avisos al celular | ntfy (canal público) | Correo, Teams/Slack o push propio; nunca canales públicos |
| Aprobaciones | El dueño aprueba | Definir quién aprueba (2 personas para cambios de cifras) |
| Agentes | Informes en carpeta | Mismos informes, en carpeta compartida del área |

## C. Herramientas opcionales
- **Graphify** (mapa del código en grafo para que Claude gaste menos): solo si el proyecto pasa de
  ~50 archivos de código. En apps de un archivo ahorra poco; `CLAUDE.md` cumple la misma función.
- **APK Android** (Capacitor): para compartir una versión instalable. Pasar antes por un paso que
  borre datos personales y falle si queda alguno.
