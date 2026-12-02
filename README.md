# Hub del proyecto de cálculo térmico

Panel para preparar el proyecto y organizar el trabajo de sus cuatro programas. La fuente técnica v0.5 sigue en elaboración. El hub documenta el producto y el trabajo necesario para construirlo.

## Ejecutar en local

Desde el repositorio, ejecuta el servidor local.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre [el panel local](http://127.0.0.1:4173). Funciona sin instalar dependencias.

## Orden de trabajo

La primera tarea es definir las condiciones técnicas y el entorno de pruebas. Después se delimita cada uno de los cuatro programas. El sistema de diseño, la definición del primer flujo de Geometría y el traspaso técnico tienen sus propias tareas en **Base del proyecto**.

**Programas** reúne alcance, requisitos funcionales, criterios de aceptación y trabajo asociado. La **Wiki** integra las secciones de producto y técnica. **Gestión** permite filtrar el Kanban o la lista por proyecto, área, prioridad y estado. Cada tarea admite varios responsables. El avance y las asignaciones se guardan en el navegador donde se editan.

## Vistas

Mandante es la vista inicial. El selector de la cabecera cambia el perfil sin salir de la sección ni borrar los filtros. La elección queda guardada en el navegador. Los enlaces `#resumen/mandante`, `#resumen/product-owner` y `#resumen/product-designer` abren directamente el resumen de cada perfil.

## Mantener

- `project.js` mantiene el equipo, las tareas base y las dependencias técnicas.
- `workspace-data.js` mantiene los requisitos, las wikis y el trabajo por programa.
- `styles.css` y `workspace.css` son los estilos del hub.

## Documentos internos

Las fichas son consultables en el panel. Para habilitar los Word en el servidor local, agrega tus copias autorizadas a `documentos-locales/` con estos nombres.

- `documento-de-trabajo-v0.5.docx`
- `especificacion-de-diseno-v0.1.docx`

La carpeta está excluida de Git. Para un hosting externo usa los archivos versionados.
