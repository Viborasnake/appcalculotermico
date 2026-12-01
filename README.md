# Hub del proyecto de cálculo térmico

Panel para preparar el proyecto y organizar el trabajo de sus cuatro programas. La fuente técnica v0.5 sigue en elaboración. Las pantallas explorables son ejemplos de flujo para discusión, mientras la aplicación y su sistema de diseño se definen como trabajo pendiente.

## Ejecutar en local

Desde el repositorio, ejecuta el servidor local.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre [el panel local](http://127.0.0.1:4173). Funciona sin instalar dependencias.

## Orden de trabajo

La primera tarea es definir las condiciones técnicas y el entorno de pruebas. Después se delimita cada uno de los cuatro programas. El sistema de diseño, el primer flujo de Geometría y el traspaso técnico tienen sus propias tareas en **Base del proyecto**.

**Programas** reúne el alcance, las épicas, historias, tareas y funciones. Los borradores de flujo enlazan a las secciones correspondientes de la **Wiki técnica**. **Gestión** permite filtrar el Kanban o la lista por área, prioridad y estado. Los cambios de avance se guardan en el navegador donde se hacen.

## Mantener

- `project.js` mantiene la base del proyecto, sus tareas y las dependencias técnicas.
- `workspace-data.js` mantiene los ejemplos de pantalla, las referencias de la wiki y el trabajo por programa.
- `styles.css` y `workspace.css` son los estilos del hub.

## Documentos internos

Las fichas son consultables en el panel. Para habilitar los Word en el servidor local, agrega tus copias autorizadas a `documentos-locales/` con estos nombres.

- `documento-de-trabajo-v0.5.docx`
- `especificacion-de-diseno-v0.1.docx`

La carpeta está excluida de Git. Para un hosting externo usa los archivos versionados.
