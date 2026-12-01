# Flujo de publicación con aprobación

1. **Pedido** del dueño en lenguaje simple.
2. **Propuesta:** Claude hace el cambio en una copia aparte (rama) y abre una propuesta (PR) con:
   qué cambia, por qué, capturas antes/después (celular, día y noche) y qué cifras se contrastaron.
3. **Opciones visuales:** si es diseño, mostrar 2-3 alternativas en capturas y recomendar una.
4. **Aprobación:** por defecto el dueño autoriza publicar directo (verificando en la página y avisando). Si pide revisar antes, esperar su "ok".
5. **Publicación:** se une la propuesta a la versión principal; la app se publica sola en minutos
   y los teléfonos se recargan solos.
6. **Registro:** anotar la decisión y la fecha en `CLAUDE.md` (sección Decisiones) para no repetir discusiones.

Excepciones autorizadas por escrito (anotarlas en `CLAUDE.md`): robots que solo actualizan archivos de datos.
Los agentes diarios son de **solo lectura**: informan, no publican.
