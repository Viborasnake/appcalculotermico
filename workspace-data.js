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
      'El documento relaciona este programa con el detalle de ductos y ventiladores. Las entradas, reglas y salidas están pendientes de definición.',
    ],
  },
};

const specifications = [
  {
    code: '1A',
    epic: 'Preparar un proyecto listo para cálculo',
    goal: 'Transformar los planos y los datos de un proyecto en un Excel confirmado por el equipo de CAD.',
    source: 'geometria',
    requirements: [
      {
        id: "cargar", code: "RF-1A-01", title: "Cargar planos por nivel", source: "geometria",
        rules: [
          "Aceptar un DXF por nivel y registrar nombre, cota y altura piso a piso.",
          "Confirmar una escala común y comprobar la orientación y el origen cuando hay varios niveles.",
          "Conservar la separación entre ubicación de elementos en el DXF y dimensiones en el Excel.",
        ],
        criterion: "Si falta el origen en un proyecto de varios niveles, se identifica el DXF que se debe corregir. Si difieren las unidades declaradas y la escala confirmada, se emite una advertencia.",
      },
      {
        id: "clima", code: "RF-1A-02", title: "Incorporar datos climáticos", source: "clima",
        rules: [
          "Importar el archivo térmico de Clima o admitir un ingreso manual de peaks, humedad relativa coincidente y oscilación diaria.",
          "Registrar en la hoja 2 del Excel la procedencia y el perfil de clima utilizado.",
        ],
        criterion: "Si falta la humedad relativa coincidente en el ingreso manual, la validación informa un error.",
      },
      {
        id: "revisar", code: "RF-1A-03", title: "Validar y registrar consultas", source: "consultas",
        rules: [
          "Identificar cada consulta con su código, severidad, estado, ayuda y el archivo que se debe revisar.",
          "Permitir una nueva pasada después de corregir el DXF o el Excel.",
        ],
        criterion: "Un error impide avanzar. Una advertencia queda visible y permite continuar. La nueva pasada conserva los códigos estables y los datos ingresados.",
      },
      {
        id: "confirmar", code: "RF-1A-04", title: "Confirmar el Excel de entrada", source: "arquitectura",
        rules: [
          "Volver a validar el Excel antes de confirmar y permitir la confirmación cuando no haya errores abiertos.",
          "Registrar usuario, fecha y versión en la hoja 0 y dejar el archivo «Listo» para Cálculo.",
        ],
        criterion: "Un Excel con errores permanece sin confirmar. Cuando el usuario confirma un Excel sin errores, queda en estado «Listo».",
      },
    ],
    stories: [
      { title: 'Preparar los datos del proyecto', need: 'Como usuario de CAD, quiero revisar que mis planos y datos sean suficientes para empezar.',
        tasks: [
          { id: 'task-1a-planos', title: 'Configurar los planos', functions: [
            ['1a-niveles', 'Cargar DXF por nivel y confirmar escala', 'cargar', 'alta', 'pendiente'],
            ['1a-alinear', 'Comprobar orientación y superposición', 'cargar', 'alta', 'pendiente'],
          ] },
          { id: 'task-1a-clima', title: 'Completar el clima', functions: [
            ['1a-clima', 'Importar clima o ingresar datos manuales', 'clima', 'media', 'pendiente'],
          ] },
        ],
      },
      { title: 'Resolver consultas y confirmar', need: 'Como usuario de CAD, quiero corregir inconsistencias y conservar mi trabajo entre pasadas.',
        tasks: [
          { id: 'task-1a-revision', title: 'Definir la revisión y nueva pasada', functions: [
            ['1a-consultas', 'Listar errores, advertencias y ayuda', 'revisar', 'alta', 'pendiente'],
            ['1a-reprocesar', 'Conservar códigos y propiedades al reprocesar', 'revisar', 'alta', 'pendiente'],
            ['1a-validar', 'Probar el flujo con planos y plantillas reales', 'revisar', 'alta', 'pendiente', 'plantillas'],
          ] },
          { id: 'task-1a-entrega', title: 'Entregar la entrada a Cálculo', functions: [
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
    source: 'inia',
    requirements: [
      {
        id: "estacion", code: "RF-1B-01", title: "Importar datos de estación", source: "inia",
        rules: [
          "Procesar archivos Excel de una misma estación y registrar su nombre, latitud, longitud y altitud.",
          "Detectar datos obligatorios faltantes y archivos duplicados para un mismo año.",
        ],
        criterion: "Si falta la altitud o hay dos archivos para el mismo año, la entrada produce un error.",
      },
      {
        id: "calidad", code: "RF-1B-02", title: "Verificar la cobertura", source: "cobertura",
        rules: [
          "Identificar los archivos útiles y los descartados, explicar los descartes y registrar los años usados por mes.",
          "Bloquear las dos salidas cuando haya menos de tres archivos útiles y emitir error cuando un mes tenga menos de tres años útiles.",
        ],
        criterion: "Con cuatro archivos cargados y dos útiles, el programa informa la causa y bloquea ambas salidas.",
      },
      {
        id: "salidas", code: "RF-1B-03", title: "Generar archivos climáticos", source: "cobertura",
        rules: [
          "Permitir generar el archivo térmico para Geometría, el energético para estudios externos o ambos.",
          "Registrar estación, años utilizados y advertencias en las salidas que correspondan.",
        ],
        criterion: "El archivo energético informa el suavizado de extremos y produce un error si el año tipo contiene un vacío superior a seis horas.",
      },
    ],
    stories: [
      { title: 'Cargar los datos de estación', need: 'Como usuario de CAD, quiero agrupar los archivos que corresponden a una sola estación.',
        tasks: [{ id: 'task-1b-importacion', title: 'Preparar la importación', functions: [
          ['1b-estacion', 'Definir el ingreso de datos de estación', 'estacion', 'alta', 'pendiente'],
          ['1b-inia', 'Implementar la lectura del formato INIA', 'estacion', 'alta', 'pendiente', 'inia'],
        ] }],
      },
      { title: 'Revisar y exportar el clima', need: 'Como usuario de CAD, quiero saber si los datos son suficientes y obtener las salidas que necesito.',
        tasks: [
          { id: 'task-1b-cobertura', title: 'Validar la cobertura', functions: [
            ['1b-cobertura', 'Exponer años útiles, cobertura y descartes', 'calidad', 'alta', 'pendiente'],
            ['1b-bloqueo', 'Impedir la generación con cobertura insuficiente', 'calidad', 'alta', 'pendiente'],
          ] },
          { id: 'task-1b-salidas', title: 'Generar las salidas', functions: [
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
    source: 'validacion',
    requirements: [
      {
        id: "cargar", code: "RF-2-01", title: "Verificar el Excel de entrada", source: "arquitectura",
        rules: [
          "Reconocer el estado, la versión y el registro de confirmación del Excel.",
          "Enviar a revisión de entradas solo un Excel confirmado y en estado «Listo».",
        ],
        criterion: "Si el Excel no está confirmado, el cálculo no inicia y se indica cómo volver a Geometría.",
      },
      {
        id: "validar", code: "RF-2-02", title: "Revisar entradas y supuestos", source: "validacion",
        rules: [
          "Identificar datos faltantes por recinto o sistema y ofrecer las opciones autorizadas para resolverlos.",
          "Guardar los supuestos y advertir cualquier cambio posterior a la confirmación.",
        ],
        criterion: "Un dato obligatorio faltante impide calcular. Si un cambio se puede aceptar, se registra en la salida.",
      },
      {
        id: "calcular", code: "RF-2-03", title: "Calcular cargas de diseño", source: "validacion",
        rules: [
          "Ejecutar el cálculo según el método habilitado y registrar la operación efectiva del día de diseño.",
          "Identificar el horario aplicado en HBM o la operación continua y la fuente usada en CLTD.",
        ],
        criterion: "Los resultados documentan el método y la operación usados. La implementación de CLTD requiere la fuente aprobada por CAD.",
      },
      {
        id: "recuperacion", code: "RF-2-04", title: "Informar aire exterior y recuperación", source: "recuperacion",
        rules: [
          "Identificar las cargas antes y después de recuperar, la carga recuperada y la efectividad real.",
          "Documentar la atribución de la carga remanente y distinguir la carga sin factor, el factor y la carga final.",
        ],
        criterion: "La salida permite comprobar qué carga se recuperó y cómo cambió el resultado con el factor de seguridad.",
      },
      {
        id: "resultados", code: "RF-2-05", title: "Entregar resultados y memoria", source: "salidas",
        rules: [
          "Entregar resultados por recinto, sistema y edificio con los gráficos, advertencias y supuestos correspondientes.",
          "Generar la memoria Word con cifras coherentes con el Excel de resultados.",
        ],
        criterion: "La memoria coincide con las cifras del Excel. Si quedan advertencias abiertas, se marca como «Borrador».",
      },
    ],
    stories: [
      { title: 'Validar antes de calcular', need: 'Como usuario de CAD, quiero resolver faltantes y conocer los cambios que afectan al cálculo.',
        tasks: [{ id: 'task-2-validacion', title: 'Revisar el Excel confirmado', functions: [
          ['2-estado', 'Verificar la confirmación del Excel', 'cargar', 'media', 'pendiente'],
          ['2-datos', 'Resolver faltantes y registrar supuestos', 'validar', 'media', 'pendiente'],
          ['2-cambios', 'Advertir cambios posteriores a la confirmación', 'validar', 'media', 'pendiente'],
        ] }],
      },
      { title: 'Ejecutar el cálculo y analizarlo', need: 'Como revisor, quiero entender el método, la operación y la procedencia de los resultados.',
        tasks: [
          { id: 'task-2-motores', title: 'Preparar los motores', functions: [
            ['2-hbm', 'Exponer el método HBM y la operación usada', 'calcular', 'media', 'pendiente'],
            ['2-cltd', 'Implementar CLTD con la fuente aprobada', 'calcular', 'media', 'pendiente', 'cltd'],
          ] },
          { id: 'task-2-resultados', title: 'Presentar y documentar resultados', functions: [
            ['2-resumen', 'Organizar resultados y gráficos G1 a G6', 'resultados', 'media', 'pendiente'],
            ['2-aire', 'Trazar recuperación, aire exterior y factores', 'recuperacion', 'media', 'pendiente'],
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
    source: 'dimensionamiento',
    requirements: [],
    stories: [
      { title: 'Acordar el módulo opcional', need: 'Como equipo de producto, necesitamos confirmar el alcance antes de especificar el módulo.',
        tasks: [{ id: 'task-3-requisitos', title: 'Levantar requisitos con CAD', functions: [
          ['3-entradas', 'Identificar entradas y resultados reutilizables', null, 'baja', 'pendiente', 'alcance'],
          ['3-salidas', 'Definir salidas y criterios de aceptación', null, 'baja', 'pendiente', 'alcance'],
        ] }],
      },
    ],
  },
];

const productWiki = {
  proposito: {
    title: 'Propósito y alcance',
    points: [
      'El producto prepara, calcula y documenta las cargas térmicas de calefacción y refrigeración de un proyecto.',
      'La primera etapa comprende Geometría y Clima. Cálculo depende de un Excel de entrada confirmado. Dimensionamiento es opcional y queda para el final.',
      'La v0.5 es la fuente técnica de trabajo. Las reglas que CAD aún debe confirmar quedan registradas como dependencias.',
    ],
    links: [['Ver programas', '#explorador'], ['Ver arquitectura técnica', '#wiki/arquitectura']],
  },
  'forma-de-trabajo': {
    title: 'Forma de trabajo',
    sections: [
      {
        title: 'Preparación',
        body: 'Cristian Pizarro levanta el proyecto, establece las bases técnicas y reúne la información en el documento de trabajo. Cuando CAD Ingeniería habilite su repositorio privado en GitHub, Cristian prepara allí la plataforma y deja las instrucciones para ejecutarla.',
      },
      {
        title: 'Entrega al equipo',
        body: 'Cristian entrega el proyecto, el documento de trabajo y el wireframe inicial. La entrega deja identificadas las definiciones pendientes para que el equipo pueda retomar el trabajo desde el repositorio.',
      },
      {
        title: 'Iteración y pruebas',
        body: 'A partir del wireframe inicial, el equipo de CAD Ingeniería incorpora funciones, completa los detalles técnicos y prueba los cambios con casos de uso reales. Las decisiones y los resultados de las pruebas se registran en el repositorio de GitHub.',
      },
    ],
    links: [['Ver tareas base', '#base'], ['Ver alcance de los programas', '#explorador']],
  },
  equipo: {
    title: 'Equipo y responsabilidades',
    points: [
      'Cristian Pizarro prepara el entorno, delimita el alcance y documenta la base del proyecto antes de entregarla al equipo.',
      'El referente técnico prueba los recorridos con casos reales y completa las definiciones. Diseño de producto revisa la experiencia y gestiona la disponibilidad del proyecto.',
      'Cada tarea puede tener varios responsables. Se asignan desde la Base del proyecto, Programas o Gestión.',
    ],
    links: [['Ver tareas base', '#base'], ['Abrir tablero', '#gestion']],
  },
  requisitos: {
    title: 'Requisitos y aceptación',
    points: [
      'Cada requisito funcional expresa qué debe hacer el programa y cómo comprobar el resultado.',
      'La página del programa enlaza el requisito con la sección de la fuente técnica y las funciones del tablero.',
      'Los criterios son una base para revisión. Las reglas pendientes de CAD se consultan en las dependencias del tablero.',
    ],
    links: [['Ver requisitos de Geometría', '#explorador/1a/cargar'], ['Ver bloqueos', '#gestion?estado=bloqueado']],
  },
  gestion: {
    title: 'Seguimiento y traspaso',
    points: [
      'El trabajo se organiza por programa, épica, historia y tarea. Las funciones se siguen en Kanban o en lista con filtros por proyecto, área, prioridad y estado.',
      'Al traspasar el proyecto, el referente técnico debe poder ejecutarlo, revisar los requisitos y registrar casos de prueba.',
      'En este hub, el avance y los responsables se guardan en el navegador donde se editan.',
    ],
    links: [['Ver plan de trabajo', '#base'], ['Abrir tablero', '#gestion']],
  },
};
