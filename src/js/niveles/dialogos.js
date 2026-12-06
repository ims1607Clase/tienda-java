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
      '¡Hola! Soy tu robot… bueno, <b>tú eres el robot</b> y yo soy tu voz. Hoy abrimos la tienda.',
      'Los clientes te pedirán <b>programas</b>: una lista de instrucciones que tú obedeces <b>una detrás de otra, de arriba abajo</b>.',
      'En este mundo solo usaremos lo de la Unidad 1: instrucciones, variables, operadores, la clase Math y la consola.'
    ]
  },
  2: {
    nombre: 'Decisiones y repeticiones',
    lugar: 'El supermercado',
    color: '#4dabf7',
    icono: '🛒',
    intro: [
      '¡Subimos de categoría! Ahora la tienda es un <b>supermercado</b> y hay colas de clientes.',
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
  'u1-01': { cliente: '¡Buenas! Quiero <b>un tomate</b>. Cógelo de la estantería y tráelo a la caja. Cada instrucción acaba en <code>;</code>.' },
  'u1-02': { cliente: 'Hoy me llevo <b>un pan y un tomate</b>. ¡Ojo! El robot hace las cosas en el orden en que las escribas.' },
  'u1-03': { cliente: 'Necesito que <b>cuentes</b> cuántas casillas hay hasta la estantería y las guardes en una variable.' },
  'u1-04': { cliente: 'Voy a hacer cuentas con los precios. Usa <b>constantes</b> y <b>operadores</b> para calcularlas.' },
  'u1-05': { cliente: 'Los precios tienen decimales y yo solo quiero enteros. Pasa de <code>double</code> a <code>int</code> con un <b>casting</b>.' },
  'u1-06': { cliente: 'Quiero que uses la <b>clase Math</b> para hacer una cuenta por mí.' },
  'u1-07': { cliente: 'No sé qué estás haciendo… ¡<b>cuéntamelo por la consola</b>!' },
  'u1-08': { cliente: 'Yo te digo lo que quiero <b>por teclado</b> y tú me lo preparas. Usa <code>Scanner</code>.' },
  'u1-09': { cliente: '¡Último encargo del mundo 1! Junta <b>todo lo que has aprendido</b> para atenderme.' },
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
