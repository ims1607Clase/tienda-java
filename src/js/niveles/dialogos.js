/* ============================================================
   HISTORIA Y DIÁLOGOS
   El robot eres tú. Cada cliente te encarga un «programa» (lo que dice en su bocadillo).
   Cada unidad es un mundo nuevo y, dentro de cada mundo, solo salen las cosas que se han dado hasta esa unidad:
   Unidad 1 → solo lo de la Unidad 1; Unidad 2 → lo de las Unidades 1 y 2; Unidad 3 → 1, 2 y 3 (aquí salen los objetos).
   «cliente» = lo que dice el cliente (el encargo). Si un nivel no tiene frase, se usa su objetivo.
   ============================================================ */
var MUNDOS = {
  1: {
    nombre: 'Primeros pasos',
    lugar: 'La tiendita del barrio',
    color: '#2fbf9b',
    icono: '🏪',
    intro: [
      '¡Hola! Soy tu robot y hoy abrimos la tienda. <b>Tú eres el cajero</b> y yo soy tu voz.',
      'Los clientes te piden <b>programas sencillos</b> que escriben en la <b>consola</b>. Un programa es una lista de instrucciones que se ejecutan <b>una detrás de otra, de arriba abajo</b>.',
      'En este mundo solo usaremos lo de la Unidad 1: <code>main</code>, variables, tipos de datos, operadores, la clase Math y la consola. Nada de objetos todavía.'
    ]
  },
  2: {
    nombre: 'Decisiones y repeticiones',
    lugar: 'El supermercado',
    color: '#4dabf7',
    icono: '🛒',
    intro: [
      '¡Subimos de categoría! Ahora la tienda es un <b>supermercado</b> con colas de clientes y tú vas a <b>mover al robot</b>.',
      'Te doy unas <b>órdenes ya escritas</b>: <code>mover();</code> <code>girarIzquierda();</code> <code>coger();</code> <code>entregar();</code>… Son métodos que ya vienen hechos (en el nivel 11 aprenderás a crear los tuyos). Las tienes siempre en el botón «Órdenes».',
      'Aquí usarás lo de la Unidad 1 <b>y</b> lo nuevo: decidir con <code>if</code> y <code>switch</code>, repetir con bucles, crear métodos y controlar errores.'
    ]
  },
  3: {
    nombre: 'Objetos (POO)',
    lugar: 'El hipermercado',
    color: '#ffa94d',
    icono: '🏬',
    intro: [
      '¡Nuevo mundo! Desde aquí entra la <b>programación orientada a objetos</b>.',
      'Ahora <b>el robot lo programas tú</b>: escribes la clase <code>Robot</code> con sus atributos y métodos y creas objetos con <code>new</code>. Las órdenes básicas (mover, coger…) son el motor que usarás dentro de tus métodos.',
      'Y además usarás todo lo anterior: Unidad 1, Unidad 2 y Unidad 3.'
    ]
  },
  4: {
    nombre: 'Clases',
    lugar: 'El centro comercial',
    color: '#e8590c',
    icono: '🏢',
    intro: [
      '¡Abrimos un <b>centro comercial</b>! Ahora ya no basta con usar objetos: vas a <b>escribir tus propias clases</b>.',
      'Verás atributos y métodos, <code>static</code>, constructores, interfaces, herencia y polimorfismo. Hay que decidir cómo se organiza todo, como en los apuntes de la Unidad 4.',
      'Todo lo anterior (Unidades 1 a 3) sigue valiendo. Los programas ahora son varias clases en un mismo fichero.'
    ]
  },
  5: {
    nombre: 'Almacenamiento',
    lugar: 'El gran almacén',
    color: '#7048e8',
    icono: '📦',
    intro: [
      'El centro comercial necesita un <b>almacén</b> enorme. Hay que guardar miles de datos y no se puede hacer con una variable para cada uno.',
      'Aquí aprenderás <b>arrays</b>, matrices, <b>Strings</b>, expresiones regulares, <b>listas y mapas</b>, ordenar objetos, genéricos y enumerados.'
    ]
  },
  6: {
    nombre: 'Ficheros',
    lugar: 'El archivo de la tienda',
    color: '#0ca678',
    icono: '🗄️',
    intro: [
      'Cuando se apaga el ordenador, las variables desaparecen. Para <b>guardar datos de verdad</b> hay que escribirlos en <b>ficheros</b>.',
      'En este mundo: la consola (repaso), la clase <code>File</code>, leer y escribir ficheros de texto y la API moderna <code>NIO2</code>. Cuidado con las <b>excepciones</b>: un fichero puede no existir.'
    ]
  },
  7: {
    nombre: 'POO avanzada',
    lugar: 'La central de la cadena',
    color: '#d6336c',
    icono: '🏛️',
    intro: [
      '¡La tienda es ya una <b>cadena de tiendas</b>! Hay que programar con más elegancia.',
      'Aprenderás los <b>wrappers</b>, a manejar <b>excepciones</b> (¡y crear las tuyas!), clases útiles de la API, <b>expresiones lambda</b> y los comparadores <code>Comparable</code> y <code>Comparator</code>.'
    ]
  },
  8: {
    nombre: 'Bases de datos',
    lugar: 'La sala de servidores',
    color: '#1c7ed6',
    icono: '🖥️',
    intro: [
      '¡Último mundo! Los datos de la cadena viven en una <b>base de datos</b>.',
      'Con <b>JDBC</b> conectarás, crearás tablas, insertarás y consultarás filas, usarás <b>sentencias preparadas</b>, controlarás los errores SQL y organizarás el código con el <b>patrón DAO</b>.',
      'Aquí la base de datos es un simulador SQL dentro del juego (en memoria), así no necesitas instalar nada.'
    ]
  }
};

var DIALOGOS = {
  'u1-01': { cliente: '¡Buenas! Soy tu primer cliente. Quiero que me recibas con un <b>mensaje en la consola</b>.' },
  'u1-02': { cliente: 'Necesito mi <b>ticket</b>, pero las líneas salen desordenadas. ¡<b>El orden importa</b>!' },
  'u1-03': { cliente: 'Apunta lo que me llevo: guarda los productos en <b>variables</b> y cuéntamelo.' },
  'u1-04': { cliente: 'Haz cuentas con los precios y con mis bolsas: usa <b>constantes</b> y <b>operadores</b>.' },
  'u1-05': { cliente: 'El queso se vende por kilos con decimales y yo quiero saber cuánto pago <b>sin céntimos</b>. ¡Un <b>casting</b>!' },
  'u1-06': { cliente: 'Soy albañil y necesito unas cuentas de matemáticas. ¿Usas la <b>clase Math</b>?' },
  'u1-07': { cliente: 'Quiero mis precios en <b>una sola línea</b>. Usa <code>print</code> y <code>println</code>.' },
  'u1-08': { cliente: 'Yo te digo por <b>teclado</b> cuántos tomates quiero y tú me cobras. Usa <code>Scanner</code>.' },
  'u1-09': { cliente: '¡Último encargo del mundo 1! Junta <b>todo lo que has aprendido</b> para cobrarme el queso.' },
  'u2-01': { cliente: 'Si hay un cliente en la caja, atiéndelo. Si no… no hagas nada. Usa un <b>if</b>.' },
  'u2-08': { cliente: 'Quiero que repitas un trabajo <b>dentro de otro</b>. ¡Bucles dentro de bucles!' },
  'u2-11': { cliente: 'Estoy harto de repetir lo mismo. <b>Crea un método</b> y llámalo cuando haga falta.' },
  'u2-14': { cliente: '¡Reto final del supermercado! Atiende a <b>toda la cola</b> usando todo lo que sabes.' },
  'u3-01': { cliente: 'Ahora eres un <b>objeto</b>. Créalo con <code>new Robot()</code> y dale órdenes con el punto.' },
  'u3-06': { cliente: 'Quiero que escribas <b>tu propia clase</b>: la clase Producto.' },
  'u3-08': { cliente: '¡Reto final del hipermercado! Junta objetos, bucles, Strings y consola.' },
  'u4-01': { cliente: 'Quiero que programes mi <b>propia clase Producto</b>, con sus atributos y su método.' },
  'u4-02': { cliente: 'Necesito saber cuántos productos se han creado en total. Eso es algo <b>de clase</b>, no de cada objeto.' },
  'u4-03': { cliente: '¿Por qué mi precio cambia dentro del método y mi número no? Averígualo: <b>valor o referencia</b>.' },
  'u4-04': { cliente: 'Quiero crear productos de dos maneras. ¡Necesito <b>dos constructores</b>!' },
  'u4-05': { cliente: 'Todo lo que se cobre debe cumplir un contrato. Escribe la <b>interfaz</b> y haz que se cumpla.' },
  'u4-06': { cliente: 'La fruta es un producto, pero con más datos. Usa la <b>herencia</b>.' },
  'u4-07': { cliente: '¡Reto del centro comercial! Cobra productos distintos con <b>un solo método</b>: polimorfismo.' },
  'u5-01': { cliente: 'Tengo los precios en una lista y no quiero 100 variables. Usa un <b>array</b>.' },
  'u5-02': { cliente: 'Las ventas de la semana vienen en una <b>tabla</b>: filas y columnas.' },
  'u5-03': { cliente: 'La compra viene toda en un texto separado por comas. ¡<b>Trocéalo</b>!' },
  'u5-04': { cliente: 'Los códigos de mis productos tienen que tener un formato. Compruébalos con una <b>expresión regular</b>.' },
  'u5-05': { cliente: 'Quiero un <b>array de productos</b> en el almacén, no de números.' },
  'u5-06': { cliente: 'Mi lista de la compra crece y encoge. Usa <b>ArrayList</b> y <b>HashMap</b>.' },
  'u5-07': { cliente: 'Ordena mis productos por precio. ¿Sabes <b>comparar objetos</b>?' },
  'u5-08': { cliente: '¡Reto del almacén! Una <b>caja genérica</b> y un <b>enumerado</b> de secciones.' },
  'u6-01': { cliente: 'Te voy a dar números por teclado, no sé cuántos. Lee <b>hasta que se acaben</b>.' },
  'u6-02': { cliente: 'Quiero saber cosas de mi fichero: si existe, cómo se llama, cuánto ocupa… <b>File</b>.' },
  'u6-03': { cliente: 'Guarda mi lista en un <b>fichero</b> y léela después.' },
  'u6-04': { cliente: 'Mi fichero de ventas crece cada día. <b>Añade al final</b> y súmalo todo.' },
  'u6-05': { cliente: '¿Y si el fichero no existe? Tu programa <b>no puede romperse</b>.' },
  'u6-06': { cliente: '¡Reto del archivo! Hazlo con la forma moderna: <b>NIO2</b>.' },
  'u7-01': { cliente: 'Mis precios llegan como <b>texto</b>. Conviértelos con los <b>wrappers</b>.' },
  'u7-02': { cliente: 'Los datos son un desastre. Controla los errores con <b>try, catch y finally</b>.' },
  'u7-03': { cliente: 'Quiero un error con mi nombre: una <b>excepción propia</b> cuando no haya stock.' },
  'u7-04': { cliente: 'La API de Java trae de todo. Prueba <b>StringBuilder</b>, <b>Random</b> y <b>Objects</b>.' },
  'u7-05': { cliente: 'Hazlo corto y moderno: <b>lambdas</b> y <b>streams</b>.' },
  'u7-06': { cliente: '¡Reto de la central! Ordena con un <b>Comparator</b> por varios criterios.' },
  'u8-01': { cliente: 'Ya no basta con ficheros. Conéctate a mi <b>base de datos</b> con JDBC.' },
  'u8-02': { cliente: 'Crea mi <b>tabla</b>, inserta mis productos y actualiza los precios.' },
  'u8-03': { cliente: 'Hazme una <b>consulta</b>: los productos caros, del más caro al más barato.' },
  'u8-04': { cliente: 'Usa <b>sentencias preparadas</b> y no dejes que un error SQL tumbe el programa.' },
  'u8-05': { cliente: '¡El último reto! Organiza todo con el <b>patrón DAO</b>.' }
};

/* Frases del robot al ganar / fallar */
var ROBOT_OK = ['¡Programa perfecto! El cliente está encantado.', '¡Lo has conseguido! Así se programa.', '¡Genial! Todo ha funcionado a la primera ejecución.'];
var ROBOT_MAL = ['Mmm… algo no ha salido como esperaba el cliente.', 'No pasa nada, los programadores también se equivocan. Mira el mensaje.', 'Casi. Revisa el código y vuelve a ejecutar.'];
