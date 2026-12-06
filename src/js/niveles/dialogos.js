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
      'Ahora el robot es un <b>objeto</b> de la clase <code>Robot</code>: lo creas con <code>new</code> y le llamas a sus métodos con un punto.',
      'Y además usarás todo lo anterior: Unidad 1, Unidad 2 y Unidad 3.'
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
  'u3-08': { cliente: '¡Reto final del hipermercado! Junta objetos, bucles, Strings y consola.' }
};

/* Frases del robot al ganar / fallar */
var ROBOT_OK = ['¡Programa perfecto! El cliente está encantado.', '¡Lo has conseguido! Así se programa.', '¡Genial! Todo ha funcionado a la primera ejecución.'];
var ROBOT_MAL = ['Mmm… algo no ha salido como esperaba el cliente.', 'No pasa nada, los programadores también se equivocan. Mira el mensaje.', 'Casi. Revisa el código y vuelve a ejecutar.'];
