'use strict';

const wiki = {
  arquitectura: {
    title: 'Arquitectura y paso a cálculo',
    ref: '§3.1–3.4 · Figuras 1 y 2',
    points: [
      'Geometría y Clima se desarrollan primero y pueden funcionar por separado. El clima pasa al cálculo desde la hoja 2 del Excel de entrada.',
      'El Excel de entrada es el contrato versionado. Solo pasa a Cálculo con estado «Listo», sin errores y con confirmación del usuario.',
      'La hoja 0 registra quién confirmó, la fecha y la versión. Cálculo valida el Excel completo antes de iniciar.',
    ],
  },
  geometria: {
    title: 'Carga de planos y geometría',
    ref: '§4.1.1–4.1.5 · Figuras 3 y 4',
    points: [
      'Se carga un DXF por nivel y se confirma una escala común. Cada nivel tiene nombre, cota y altura piso a piso.',
      'La orientación y, si hay varios niveles, el origen permiten comprobar que los planos puedan superponerse. Los datos derivados quedan visibles.',
      'La ubicación de ventanas y puertas viene del DXF. Las dimensiones vienen del Excel y pueden definirse por tipo o por elemento.',
    ],
  },
  consultas: {
    title: 'Iteraciones, consultas y confirmación',
    ref: '§4.2, §4.3 y §4.5',
    points: [
      'El usuario corrige el DXF de trabajo o el Excel y repite el proceso. Los códigos estables y los datos ingresados se conservan.',
      'Error bloquea el avance. Advertencia pide revisión y puede quedar abierta al confirmar. Información registra supuestos o cambios.',
      'El Excel pasa de «Incompleto» a «Con observaciones» y luego a «Listo». Al confirmar, la planilla se valida otra vez.',
      'Cada consulta enlaza al instructivo. La hoja 9 incluye código, severidad, mensaje, estado y ayuda.',
    ],
  },
  clima: {
    title: 'Origen del clima en Geometría',
    ref: '§4.4',
    points: [
      'El usuario puede importar el archivo térmico o ingresar manualmente peaks, humedad relativa coincidente y oscilación diaria.',
      'La hoja 2 muestra el origen y el perfil utilizado. La humedad faltante en el ingreso manual genera un error.',
      'Al importar, se compara la altitud de estación y proyecto. Una diferencia sobre el umbral de CAD genera una advertencia.',
    ],
  },
  inia: {
    title: 'Archivos INIA y datos de estación',
    ref: '§4B.1–4B.2 · Figura 5',
    points: [
      'Cada proceso utiliza archivos de una misma estación. El usuario ingresa nombre, latitud, longitud y altitud.',
      'Los datos de estación faltantes y los años duplicados generan errores. CAD debe confirmar las columnas y el intervalo del archivo de origen.',
    ],
  },
  cobertura: {
    title: 'Cobertura y salidas climáticas',
    ref: '§4B.3–4B.5',
    points: [
      'El programa identifica años útiles y muestra archivos descartados, motivos y años usados por mes.',
      'Menos de tres archivos útiles bloquea ambas salidas. Un mes con menos de tres años útiles genera error.',
      'El archivo térmico alimenta el Excel de entrada. El energético contiene un año tipo para estudios externos y señala el suavizado de extremos.',
    ],
  },
  validacion: {
    title: 'Validación previa y modos de cálculo',
    ref: '§5.1–5.3',
    points: [
      'Ante un dato faltante, se indica el dato, el recinto o sistema y por qué se necesita. El usuario puede completarlo, usar un valor tipo disponible o volver a Geometría.',
      'Cada elección se registra en el Excel y el valor tipo se marca como supuesto.',
      'Cambios tras la confirmación se advierten y quedan registrados en las salidas. Si las entradas son válidas, el usuario puede continuar.',
      'HBM usa EnergyPlus. CLTD admite cálculos rápidos y comparación con proyectos anteriores. La operación del día de diseño debe quedar visible.',
    ],
  },
  recuperacion: {
    title: 'Aire exterior, recuperación y factores',
    ref: '§5.4–5.6 · Figuras 6 a 9',
    points: [
      'Ambos modos comparten el módulo de aire exterior y recuperación. La carga remanente se atribuye según el modo de ventilación A, B o C.',
      'Se informa la carga antes y después de recuperar, lo recuperado y la efectividad real.',
      'La salida distingue la carga sin factor de seguridad, el factor aplicado y la carga final. La incidencia por componente en HBM se indica como estimación.',
    ],
  },
  salidas: {
    title: 'Excel de resultados y memoria',
    ref: '§6.1–6.4',
    points: [
      'El Excel incluye resultados por recinto, sistema y edificio, advertencias, supuestos, trazabilidad y los gráficos G1 a G6.',
      'La memoria Word debe coincidir con las cifras del Excel y queda como «Borrador» si hay advertencias abiertas.',
      'CAD debe definir el patrón oficial de la memoria.',
    ],
  },
  dimensionamiento: {
    title: 'Alcance de Dimensionamiento',
    ref: '§1.3, §3.1 y §5.4',
    points: [
      'El Programa 3 es opcional y va al final. Su propósito es dimensionar el sistema de aire.',
      'El documento relaciona este programa con el detalle de ductos y ventiladores. Las entradas, pantallas, reglas y salidas están pendientes de definición.',
    ],
  },
};

const specifications = [
  {
    code: '1A',
    epic: 'Preparar un proyecto listo para cálculo',
    goal: 'Transformar los planos y los datos de un proyecto en un Excel confirmado por el equipo de CAD.',
    designRef: 'Especificación v0.1 · Geometría, consultas y confirmación',
    source: 'geometria',
    screens: [
      {
        id: 'cargar', title: 'Cargar planos', action: 'Procesar planos', source: 'geometria',
        goal: 'Identificar cada nivel y comprobar que los DXF se puedan alinear.',
        fields: [['Escala del proyecto', '1 unidad = 0,001 m'], ['DXF por nivel', 'Planta-N1.dxf · N1 · 0,00 m'], ['Altura piso a piso', '3,50 m']],
        states: [
          ['Normal', 'Escala confirmada y datos de nivel completos.'],
          ['Error', 'Falta la marca de origen en un DXF de un proyecto de varios niveles. Indicar cuál corregir.', true],
          ['Advertencia', 'Las unidades declaradas por un DXF difieren de la escala confirmada. Mostrar ambos valores.'],
        ],
      },
      {
        id: 'clima', title: 'Incorporar clima', action: 'Revisar consultas', source: 'clima',
        goal: 'Registrar de dónde viene el clima y mostrar el perfil que se usará.',
        fields: [['Origen', 'Archivo térmico o ingreso manual'], ['Datos de diseño', 'Peaks y humedad coincidente'], ['Perfil resultante', 'Visible en hoja 2']],
        states: [
          ['Archivo importado', 'Mostrar estación, datos de diseño y origen.'],
          ['Ingreso manual', 'Pedir peaks, humedad coincidente y oscilación diaria.'],
          ['Error', 'Falta la humedad coincidente en el ingreso manual.', true],
        ],
      },
      {
        id: 'revisar', title: 'Revisar consultas', action: 'Ir a confirmación', source: 'consultas',
        goal: 'Encontrar el problema y el archivo que corresponde corregir.',
        fields: [['Estado del Excel', 'Con observaciones'], ['Consulta', 'Nivel 2 · Losa expuesta'], ['Ayuda', 'Instructivo y archivo de origen']],
        states: [
          ['Advertencia', 'Hay una losa expuesta que el usuario puede revisar. Permite avanzar.'],
          ['Error', 'El tipo de ventana V3 falta en la hoja 4A. Corregir el tipo o registrar el dato y reprocesar.', true, null, ['Incompleto', 'N2 · Ventana V3 sin tipo definido']],
          ['Reprocesado', 'La nueva pasada conserva los códigos y propiedades que ya se ingresaron.'],
        ],
      },
      {
        id: 'confirmar', title: 'Confirmar Excel', action: 'Ver carga en Cálculo', next: '#explorador/2/cargar', source: 'arquitectura',
        goal: 'Registrar la confirmación y dejar el archivo disponible para Cálculo.',
        fields: [['Archivo de entrada', 'Proyecto.xlsx'], ['Validación', 'Sin errores abiertos'], ['Hoja 0', 'Usuario, fecha y versión']],
        states: [
          ['Con observaciones', 'Sin errores, pendiente de confirmación del usuario.', false, { label: 'Confirmar Excel', next: 1 }, [null, 'Sin errores abiertos', 'Pendiente de confirmación']],
          ['Listo', 'Excel confirmado y disponible para el Programa 2.', false, null, [null, 'Excel confirmado', 'Usuario, fecha y versión registrados']],
          ['Error', 'La validación detectó un error abierto. Corregir antes de confirmar.', true, null, [null, 'Error abierto', 'Pendiente de confirmación']],
        ],
      },
    ],
    stories: [
      { title: 'Preparar los datos del proyecto', need: 'Como usuario de CAD, quiero revisar que mis planos y datos sean suficientes para empezar.',
        tasks: [
          { title: 'Configurar los planos', functions: [
            ['1a-niveles', 'Cargar DXF por nivel y confirmar escala', 'cargar', 'alta', 'pendiente'],
            ['1a-alinear', 'Comprobar orientación y superposición', 'cargar', 'alta', 'pendiente'],
          ] },
          { title: 'Completar el clima', functions: [
            ['1a-clima', 'Importar clima o ingresar datos manuales', 'clima', 'media', 'pendiente'],
          ] },
        ],
      },
      { title: 'Resolver consultas y confirmar', need: 'Como usuario de CAD, quiero corregir inconsistencias y conservar mi trabajo entre pasadas.',
        tasks: [
          { title: 'Diseñar la revisión y nueva pasada', functions: [
            ['1a-consultas', 'Listar errores, advertencias y ayuda', 'revisar', 'alta', 'pendiente'],
            ['1a-reprocesar', 'Conservar códigos y propiedades al reprocesar', 'revisar', 'alta', 'pendiente'],
            ['1a-validar', 'Probar el flujo con planos y plantillas reales', 'revisar', 'alta', 'pendiente', 'plantillas'],
          ] },
          { title: 'Entregar la entrada a Cálculo', functions: [
            ['1a-confirmar', 'Confirmar y registrar el estado Listo', 'confirmar', 'alta', 'pendiente'],
          ] },
        ],
      },
    ],
  },
  {
    code: '1B',
    epic: 'Preparar datos climáticos verificables',
    goal: 'Analizar archivos de una estación y generar las salidas climáticas que el usuario necesite.',
    designRef: 'Especificación v0.1 · Clima',
    source: 'inia',
    screens: [
      {
        id: 'estacion', title: 'Estación y archivos', action: 'Revisar calidad', source: 'inia',
        goal: 'Cargar archivos de una estación con los datos necesarios para procesarlos.',
        fields: [['Estación', 'Estación de ejemplo'], ['Ubicación', 'Latitud, longitud y altitud'], ['Archivos', 'Un Excel por año']],
        states: [
          ['Normal', 'Datos de estación completos y archivos de años distintos.'],
          ['Error', 'Falta un dato de estación o hay dos archivos del mismo año.', true],
        ],
      },
      {
        id: 'calidad', title: 'Calidad de datos', action: 'Elegir archivos de salida', source: 'cobertura',
        goal: 'Mostrar qué archivos y meses son útiles y por qué se descartan datos.',
        fields: [['Archivos cargados', '4'], ['Archivos útiles', '3'], ['Cobertura por mes', 'Años usados y descartes']],
        states: [
          ['Normal', 'Cobertura suficiente para seleccionar las salidas.'],
          ['Error', 'Solo 2 de 4 archivos son útiles. Mostrar el mínimo y el motivo del descarte.', true, null, [null, '2', 'Bloqueo por cobertura']],
          ['Advertencia', 'Un archivo no es útil. Mostrar el motivo y permitir corregir el Excel de origen.'],
        ],
      },
      {
        id: 'salidas', title: 'Generar archivos', action: 'Ver importación en Geometría', next: '#explorador/1a/clima', source: 'cobertura',
        goal: 'Elegir el archivo térmico, el energético o ambos.',
        fields: [['Archivo térmico', 'Para la hoja 2 del Excel de entrada'], ['Archivo energético', 'Año tipo para estudios externos'], ['Trazabilidad', 'Estación, años utilizados y advertencias']],
        states: [
          ['Generado', 'Los archivos solicitados están disponibles.'],
          ['Error en archivo energético', 'Hay un vacío superior a seis horas en el año tipo.', true],
        ],
      },
    ],
    stories: [
      { title: 'Cargar los datos de estación', need: 'Como usuario de CAD, quiero agrupar los archivos que corresponden a una sola estación.',
        tasks: [{ title: 'Preparar la importación', functions: [
          ['1b-estacion', 'Diseñar el ingreso de datos de estación', 'estacion', 'alta', 'pendiente'],
          ['1b-inia', 'Implementar la lectura del formato INIA', 'estacion', 'alta', 'pendiente', 'inia'],
        ] }],
      },
      { title: 'Revisar y exportar el clima', need: 'Como usuario de CAD, quiero saber si los datos son suficientes y obtener las salidas que necesito.',
        tasks: [
          { title: 'Validar la cobertura', functions: [
            ['1b-cobertura', 'Exponer años útiles, cobertura y descartes', 'calidad', 'alta', 'pendiente'],
            ['1b-bloqueo', 'Impedir la generación con cobertura insuficiente', 'calidad', 'alta', 'pendiente'],
          ] },
          { title: 'Generar las salidas', functions: [
            ['1b-termico', 'Generar el archivo térmico', 'salidas', 'media', 'pendiente'],
            ['1b-energetico', 'Generar y advertir el suavizado del año tipo', 'salidas', 'media', 'pendiente'],
          ] },
        ],
      },
    ],
  },
  {
    code: '2',
    epic: 'Calcular y documentar las cargas de diseño',
    goal: 'Validar las entradas, ejecutar el método de cálculo y entregar los resultados trazables.',
    designRef: 'Especificación v0.1 · Validación, cálculo y resultados',
    source: 'validacion',
    screens: [
      {
        id: 'cargar', title: 'Cargar Excel', action: 'Revisar entradas', source: 'arquitectura',
        goal: 'Reconocer el Excel confirmado y su versión.',
        fields: [['Archivo', 'Proyecto.xlsx'], ['Estado', 'Listo'], ['Confirmación', 'Responsable, fecha y versión']],
        states: [['Listo', 'Puede pasar a la revisión completa.'], ['Sin confirmar', 'Indicar cómo volver al Programa 1A.', true]],
      },
      {
        id: 'validar', title: 'Revisar entradas', action: 'Ir a calcular', source: 'validacion',
        goal: 'Resolver datos faltantes y mostrar los cambios posteriores a la confirmación.',
        fields: [['Datos obligatorios', 'Sin faltantes'], ['Supuestos', 'Valores tipo registrados'], ['Cambios detectados', 'Excel, DXF y bibliotecas']],
        states: [
          ['Válido', 'La revisión completa permite calcular.'],
          ['Dato faltante', 'Mostrar dato, recinto o sistema y opciones para resolver.', true],
          ['Archivo cambió', 'Advertir qué archivo cambió y registrar el hecho en la salida.'],
        ],
      },
      {
        id: 'calcular', title: 'Calcular cargas', action: 'Ver resultados', source: 'validacion',
        goal: 'Mostrar el método y la operación efectiva antes de ejecutar.',
        fields: [['Método', 'HBM / CLTD'], ['Operación', 'Horario por sistema o continua'], ['Período', 'Día de diseño']],
        states: [
          ['HBM', 'Mostrar el horario aplicado en cada sistema, si corresponde.'],
          ['CLTD', 'Mostrar operación continua y la edición CLTD utilizada.'],
        ],
      },
      {
        id: 'resultados', title: 'Resultados y memoria', source: 'salidas',
        goal: 'Revisar resultados y obtener Excel y memoria con cifras coincidentes.',
        fields: [['Resultados', 'Recintos, sistemas y edificio'], ['Aire exterior', 'Antes y después de recuperar'], ['Exportaciones', 'Excel y memoria Word']],
        states: [
          ['Resultado listo', 'Mostrar método, operación y los archivos disponibles.'],
          ['Memoria en borrador', 'Hay advertencias abiertas. La memoria lleva la marca «Borrador».'],
        ],
      },
    ],
    stories: [
      { title: 'Validar antes de calcular', need: 'Como usuario de CAD, quiero resolver faltantes y conocer los cambios que afectan al cálculo.',
        tasks: [{ title: 'Revisar el Excel confirmado', functions: [
          ['2-estado', 'Verificar la confirmación del Excel', 'cargar', 'media', 'pendiente'],
          ['2-datos', 'Resolver faltantes y registrar supuestos', 'validar', 'media', 'pendiente'],
          ['2-cambios', 'Advertir cambios posteriores a la confirmación', 'validar', 'media', 'pendiente'],
        ] }],
      },
      { title: 'Ejecutar el cálculo y analizarlo', need: 'Como revisor, quiero entender el método, la operación y la procedencia de los resultados.',
        tasks: [
          { title: 'Preparar los motores', functions: [
            ['2-hbm', 'Exponer el método HBM y la operación usada', 'calcular', 'media', 'pendiente'],
            ['2-cltd', 'Implementar CLTD con la fuente aprobada', 'calcular', 'media', 'pendiente', 'cltd'],
          ] },
          { title: 'Presentar y documentar resultados', functions: [
            ['2-resumen', 'Organizar resultados y gráficos G1 a G6', 'resultados', 'media', 'pendiente'],
            ['2-aire', 'Trazar recuperación, aire exterior y factores', 'resultados', 'media', 'pendiente', null, 'recuperacion'],
            ['2-word', 'Generar la memoria Word con el patrón oficial', 'resultados', 'media', 'pendiente', 'word'],
          ] },
        ],
      },
    ],
  },
  {
    code: '3',
    epic: 'Definir el alcance de Dimensionamiento',
    goal: 'Acordar con CAD qué debe resolver el módulo opcional y cómo se validará.',
    designRef: 'Especificación v0.1 · Dimensionamiento',
    source: 'dimensionamiento',
    screens: [],
    stories: [
      { title: 'Acordar el módulo opcional', need: 'Como equipo de producto, necesitamos confirmar el alcance antes de dibujar sus pantallas.',
        tasks: [{ title: 'Levantar requisitos con CAD', functions: [
          ['3-entradas', 'Identificar entradas y resultados reutilizables', null, 'baja', 'pendiente', 'alcance'],
          ['3-salidas', 'Definir salidas y criterios de aceptación', null, 'baja', 'pendiente', 'alcance'],
        ] }],
      },
    ],
  },
];
