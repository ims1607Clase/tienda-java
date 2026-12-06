/* ============================================================
   UNIDAD 02 · Estructuras de control. Calidad del software
   Niveles basados en los apartados 2.3 (selectiva), 2.4 (bucles), 2.5 (saltos), 2.7 (excepciones)
   y 2.11 (funciones/métodos) de los apuntes. Mismo formato que unidad-01.js.
   Mapas pequeños que se repiten:
     MINI  ['#t#', '.RX']   el robot está entre la estantería (arriba) y la caja (a la derecha)
   ============================================================ */

NIVELES.push({
  id: 'u2-01',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'if: decidir',
  desbloquea: 'if',
  teoria:
    '<p>La estructura <code>if</code> ejecuta unas instrucciones <b>solo si</b> se cumple una condición (una expresión <code>boolean</code>).</p>' +
    '<p>El robot tiene el sensor <code>productoDelante()</code>, que devuelve un int con lo que tiene delante: <code>0</code> nada, <code>1</code> tomate, <code>2</code> pan, <code>3</code> refresco, <code>4</code> calabaza. Las constantes <code>TOMATE</code>, <code>PAN</code>… ya están declaradas en el código.</p>' +
    '<p>Si llamas a <code>coger();</code> y delante no hay estantería, el robot lanza una excepción. Hay que mirar antes.</p>',
  objetivo: 'Coge solo si la estantería de delante es de tomate. Se prueba con una de tomate y una de pan (en esa no hay que coger nada).',
  pistas: [
    'La condición es <code>productoDelante() == TOMATE</code>.',
    'Estructura: <code>if (productoDelante() == TOMATE) { ... }</code>',
    'Dentro de las llaves va <code>coger();</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.R.'], dir: 'N', bolsa: [1] },
    { mapa: ['#p#', '.R.'], dir: 'N', bolsa: [] }
  ],
  meta: metaBolsa,
  reglas: [{ re: /\bif\s*\(/, msg: 'Usa un if.' }],
  solucion: programa(
    CONSTANTES_PRODUCTOS + '        if (productoDelante() == TOMATE) {\n            coger();\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-02',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'if / else: dos caminos',
  desbloquea: 'else',
  teoria:
    '<p><code>if (condición) { ... } else { ... }</code>: si la condición se cumple se ejecuta el primer bloque; si no, el de <code>else</code>.</p>',
  objetivo:
    'Si delante hay tomate, cógelo; si no, escribe en la consola <code>No es tomate</code>. Se prueba con una estantería de cada.',
  pistas: [
    'Condición: <code>productoDelante() == TOMATE</code>.',
    'En el <code>if</code>: <code>coger();</code>',
    'En el <code>else</code>: <code>System.out.println("No es tomate");</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.R.'], dir: 'N', bolsa: [1], salida: '' },
    { mapa: ['#p#', '.R.'], dir: 'N', bolsa: [], salida: 'No es tomate' }
  ],
  meta: metaBolsa,
  reglas: [{ re: /\belse\b/, msg: 'Usa un else.' }],
  solucion: programa(
    CONSTANTES_PRODUCTOS +
      '        if (productoDelante() == TOMATE) {\n            coger();\n        } else {\n            System.out.println("No es tomate");\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-03',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'else if: varios caminos',
  desbloquea: 'else if',
  teoria:
    '<p>Para elegir entre más de dos opciones se encadena <code>else if</code>:</p>' +
    '<pre>if (a) { ... } else if (b) { ... } else { ... }</pre>' +
    '<p>Solo se ejecuta <b>un</b> bloque: el primero cuya condición sea verdadera.</p>',
  objetivo:
    'Hoy solo vendes tomates y pan. Si delante hay tomate o pan, cógelo. Si hay cualquier otra cosa, escribe <code>Hoy no hay</code>. Se prueba con tres estanterías.',
  pistas: [
    'Primero <code>if (productoDelante() == TOMATE)</code>.',
    'Después <code>else if (productoDelante() == PAN)</code>.',
    'Y por último un <code>else</code> con <code>System.out.println("Hoy no hay");</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.R.'], dir: 'N', bolsa: [1], salida: '' },
    { mapa: ['#p#', '.R.'], dir: 'N', bolsa: [2], salida: '' },
    { mapa: ['#c#', '.R.'], dir: 'N', bolsa: [], salida: 'Hoy no hay' }
  ],
  meta: metaBolsa,
  reglas: [{ re: /else\s+if\s*\(/, msg: 'Usa else if.' }],
  solucion: programa(
    CONSTANTES_PRODUCTOS +
      '        if (productoDelante() == TOMATE) {\n            coger();\n        } else if (productoDelante() == PAN) {\n            coger();\n        } else {\n            System.out.println("Hoy no hay");\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-04',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'switch: elegir una opción',
  desbloquea: 'switch',
  teoria:
    '<p><code>switch</code> compara una variable con varios valores (<code>case</code>). Cada <code>case</code> acaba en <code>break</code> y el <code>default</code> recoge cualquier otro valor.</p>' +
    '<pre>switch (opcion) {\n    case 1:\n        ...\n        break;\n    default:\n        ...\n}</pre>',
  objetivo:
    'El teclado te da el producto que quiere el cliente (TOMATE, PAN, REFRESCO o CALABAZA). Cada estantería está a una distancia distinta: tomate a 2 casillas, pan a 5, refresco a 1 y calabaza a 4. Avanza hasta ella, gira y coge. Con cualquier otro número escribe <code>No vendemos eso</code>.',
  pistas: [
    'Lee: <code>int producto = teclado.nextInt();</code>',
    'Un <code>case</code> por producto, con su <code>mover(...)</code> y un <code>break;</code>',
    'Después del switch no hace falta nada más: dentro de cada case ya giras y coges. En <code>default:</code> escribe el mensaje.'
  ],
  inicio: PLANTILLA_SCANNER_PRODUCTOS,
  casos: [
    { mapa: ['#rt#cp#', 'R......'], entrada: '1', bolsa: [1], salida: '' },
    { mapa: ['#rt#cp#', 'R......'], entrada: '2', bolsa: [2], salida: '' },
    { mapa: ['#rt#cp#', 'R......'], entrada: '3', bolsa: [3], salida: '' },
    { mapa: ['#rt#cp#', 'R......'], entrada: '4', bolsa: [4], salida: '' },
    { mapa: ['#rt#cp#', 'R......'], entrada: '9', bolsa: [], salida: 'No vendemos eso' }
  ],
  meta: metaBolsa,
  reglas: [
    { re: /\bswitch\s*\(/, msg: 'Usa un switch.' },
    { re: /\bdefault\s*:/, msg: 'No olvides el default.' }
  ],
  solucion: programa(
    CONSTANTES_PRODUCTOS +
      '        int producto = teclado.nextInt();\n        switch (producto) {\n            case TOMATE:\n                mover(2);\n                girarIzquierda();\n                coger();\n                break;\n            case PAN:\n                mover(5);\n                girarIzquierda();\n                coger();\n                break;\n            case REFRESCO:\n                mover(1);\n                girarIzquierda();\n                coger();\n                break;\n            case CALABAZA:\n                mover(4);\n                girarIzquierda();\n                coger();\n                break;\n            default:\n                System.out.println("No vendemos eso");\n        }\n',
    '',
    true
  )
});

NIVELES.push({
  id: 'u2-05',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'while: atender a la cola',
  desbloquea: 'while',
  teoria:
    '<p><code>while (condición) { ... }</code> repite el bloque <b>mientras</b> la condición sea verdadera. Si es falsa desde el principio, no se ejecuta ni una vez.</p>' +
    '<p>El sensor <code>hayCliente()</code> es <code>true</code> mientras haya alguien esperando en la caja. Cuidado con el bucle infinito: dentro del bucle algo tiene que cambiar para que la condición acabe siendo falsa.</p>',
  objetivo:
    'Hay una cola de clientes y todos quieren un tomate, pero no sabes cuántos son. Atiéndelos a todos con un while.',
  pistas: [
    'Condición: <code>hayCliente()</code>.',
    'Cada vuelta atiende a un cliente: gira a la izquierda, coge, gira a la derecha y entrega.',
    'Al entregar, el cliente se marcha y pasa el siguiente; así la condición acaba siendo falsa.'
  ],
  inicio: PLANTILLA,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1], [1], [1]] },
    { mapa: ['#t#', '.RX'], clientes: [[1], [1], [1], [1], [1]] }
  ],
  meta: metaServirTodos,
  reglas: [{ re: /\bwhile\s*\(/, msg: 'Usa un while.' }],
  solucion: programa(
    '        while (hayCliente()) {\n            girarIzquierda();\n            coger();\n            girarDerecha();\n            entregar();\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-06',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'for: repetir n veces',
  desbloquea: 'for',
  teoria:
    '<p>El <code>for</code> se usa cuando sabes cuántas veces repetir: <code>for (int i = 0; i &lt; 3; i++) { ... }</code></p>' +
    '<p>Tiene tres partes: inicio (<code>int i = 0</code>), condición (<code>i &lt; 3</code>) y paso (<code>i++</code>). Ese bucle se repite 3 veces.</p>',
  objetivo:
    'El cliente pide varios tomates (el robot sabe cuántos con <code>cuantosPide()</code>). Cógelos con un for y entrégalos. Se prueba con pedidos de 3, 2 y 1 tomates.',
  pistas: [
    'Primero gira a la izquierda para mirar la estantería.',
    'Repite <code>coger();</code> tantas veces como diga <code>cuantosPide()</code>: <code>for (int i = 0; i &lt; cuantosPide(); i++)</code>',
    'Al acabar el for: gira a la derecha y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1, 1, 1]] },
    { mapa: ['#t#', '.RX'], clientes: [[1, 1]] },
    { mapa: ['#t#', '.RX'], clientes: [[1]] }
  ],
  meta: metaServirTodos,
  reglas: [{ re: /\bfor\s*\(/, msg: 'Usa un for.' }],
  solucion: programa(
    '        girarIzquierda();\n        for (int i = 0; i < cuantosPide(); i++) {\n            coger();\n        }\n        girarDerecha();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u2-07',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'do-while: al menos una vez',
  desbloquea: 'do-while',
  teoria:
    '<p><code>do { ... } while (condición);</code> ejecuta el bloque <b>primero</b> y comprueba la condición <b>después</b>. Por eso se ejecuta siempre al menos una vez.</p>' +
    '<p>El sensor <code>getBolsa()</code> devuelve cuántos productos lleva el robot en la bolsa.</p>',
  objetivo:
    'Igual que antes, pero con un do-while: coge tomates mientras la bolsa lleve menos productos de los que pide el cliente. Se prueba con pedidos de 1 y de 3.',
  pistas: [
    'Dentro del bloque: <code>coger();</code>',
    'Repite mientras <code>getBolsa() &lt; cuantosPide()</code>.',
    'Antes del do: gira a la izquierda. Después del while: gira a la derecha y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1]] },
    { mapa: ['#t#', '.RX'], clientes: [[1, 1, 1]] }
  ],
  meta: metaServirTodos,
  reglas: [
    { re: /\bdo\s*\{/, msg: 'Usa un do { ... }' },
    { re: /\}\s*while\s*\(/, msg: 'Cierra con } while (condición);' }
  ],
  solucion: programa(
    '        girarIzquierda();\n        do {\n            coger();\n        } while (getBolsa() < cuantosPide());\n        girarDerecha();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u2-08',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'Bucles dentro de bucles',
  desbloquea: 'Bucles anidados',
  teoria:
    '<p>Un bucle puede ir dentro de otro (<b>bucles anidados</b>). El de dentro se repite entero por cada vuelta del de fuera.</p>',
  objetivo:
    'Atiende a toda la cola: cada cliente pide un número distinto de tomates. Usa un while para los clientes y un for para los tomates de cada pedido.',
  pistas: [
    'Bucle de fuera: <code>while (hayCliente())</code>.',
    'Dentro: gira a la izquierda, un <code>for</code> con <code>cuantosPide()</code> para coger, gira a la derecha y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#t#', '.RX'], clientes: [[1, 1], [1, 1, 1], [1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /\bwhile\s*\(/, msg: 'Usa un while.' },
    { re: /\bfor\s*\(/, msg: 'Usa un for dentro del while.' }
  ],
  solucion: programa(
    '        while (hayCliente()) {\n            girarIzquierda();\n            for (int i = 0; i < cuantosPide(); i++) {\n                coger();\n            }\n            girarDerecha();\n            entregar();\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-09',
  unidad: 2,
  apartado: '2.5 Saltos',
  titulo: 'break: salir del bucle',
  desbloquea: 'break',
  teoria:
    '<p><code>break</code> sale de golpe del bucle (o del switch) en el que está. Sirve para dejar de buscar en cuanto encuentras lo que querías.</p>' +
    '<p><code>pedido(i)</code> devuelve el producto número <code>i</code> del pedido (empieza en 0).</p>',
  objetivo:
    'Recorre el pedido del cliente con un for. Si algún producto es CALABAZA, escribe <code>Hay calabaza</code> y sal del bucle con <code>break</code>. Si no hay, no escribas nada.',
  pistas: [
    '<code>for (int i = 0; i &lt; cuantosPide(); i++)</code>',
    'Dentro: <code>if (pedido(i) == CALABAZA) { ... }</code>',
    'En el if: <code>System.out.println("Hay calabaza");</code> y <code>break;</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1, 4, 2]], salida: 'Hay calabaza' },
    { mapa: ['#t#', '.RX'], clientes: [[1, 2]], salida: '' }
  ],
  meta: metaSalida,
  reglas: [{ re: /\bbreak\s*;/, msg: 'Usa break para salir.' }],
  solucion: programa(
    CONSTANTES_PRODUCTOS +
      '        for (int i = 0; i < cuantosPide(); i++) {\n            if (pedido(i) == CALABAZA) {\n                System.out.println("Hay calabaza");\n                break;\n            }\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-10',
  unidad: 2,
  apartado: '2.5 Saltos',
  titulo: 'continue: saltar una vuelta',
  desbloquea: 'continue',
  teoria:
    '<p><code>continue</code> se salta el resto de la vuelta actual y pasa a la siguiente. A diferencia de <code>break</code>, el bucle no termina.</p>',
  objetivo:
    'El cliente pide varias cosas, pero solo tienes la estantería de tomates. Recorre el pedido: si el producto no es TOMATE, sáltalo con <code>continue</code>; si lo es, cógelo. (No hace falta entregar.)',
  pistas: [
    'Gira a la izquierda para mirar la estantería.',
    'for sobre <code>cuantosPide()</code>; dentro: <code>if (pedido(i) != TOMATE) { continue; }</code>',
    'Después del if, <code>coger();</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1, 2, 1]], bolsa: [1, 1] },
    { mapa: ['#t#', '.RX'], clientes: [[2, 3]], bolsa: [] }
  ],
  meta: metaBolsa,
  reglas: [{ re: /\bcontinue\s*;/, msg: 'Usa continue.' }],
  solucion: programa(
    CONSTANTES_PRODUCTOS +
      '        girarIzquierda();\n        for (int i = 0; i < cuantosPide(); i++) {\n            if (pedido(i) != TOMATE) {\n                continue;\n            }\n            coger();\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-11',
  unidad: 2,
  apartado: '2.11 Métodos',
  titulo: 'Tu primer método',
  desbloquea: 'Métodos (void)',
  teoria:
    '<p>Un <b>método</b> agrupa instrucciones con un nombre para reutilizarlas. Se escribe dentro de la clase, fuera de <code>main</code>:</p>' +
    '<pre>public static void nombreMetodo() {\n    ...\n}</pre>' +
    '<p>Se llama escribiendo su nombre: <code>nombreMetodo();</code>. Los métodos van en lowerCamelCase.</p>',
  objetivo:
    'Crea el método <code>atender()</code>, que sirve a un cliente de un tomate (gira, coge, gira y entrega), y llámalo dentro de un while para atender a toda la cola.',
  pistas: [
    'Fuera de main: <code>public static void atender() { ... }</code>',
    'Dentro del método: <code>girarIzquierda();</code> <code>coger();</code> <code>girarDerecha();</code> <code>entregar();</code>',
    'En main: <code>while (hayCliente()) { atender(); }</code>'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#t#', '.RX'], clientes: [[1], [1], [1], [1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /public\s+static\s+void\s+atender\s*\(\s*\)/, msg: 'Crea el método public static void atender().' },
    { re: /\bwhile\s*\(/, msg: 'Llama al método dentro de un while.' }
  ],
  solucion: programa(
    '        while (hayCliente()) {\n            atender();\n        }\n',
    '    public static void atender() {\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        entregar();\n    }\n'
  )
});

NIVELES.push({
  id: 'u2-12',
  unidad: 2,
  apartado: '2.11 Métodos',
  titulo: 'Métodos que devuelven un valor',
  desbloquea: 'Métodos con parámetros y return',
  teoria:
    '<p>Un método puede <b>devolver</b> un valor con <code>return</code>. Entonces en vez de <code>void</code> lleva el tipo que devuelve, y recibe datos por sus <b>parámetros</b>:</p>' +
    '<pre>public static int sumar(int a, int b) {\n    return a + b;\n}</pre>',
  objetivo:
    'Los precios son: tomate 2, pan 1, refresco 3 y calabaza 4. Crea el método <code>precio(int producto)</code> que devuelva el precio de un producto y úsalo para escribir <code>Total: X</code> con lo que cuesta todo el pedido del cliente. Se prueba con tres pedidos.',
  pistas: [
    '<code>public static int precio(int producto)</code> con un switch (o if / else if) que haga <code>return</code> del precio.',
    'En main: <code>int total = 0;</code> y un for sobre <code>cuantosPide()</code> que haga <code>total = total + precio(pedido(i));</code>',
    'Al final: <code>System.out.println("Total: " + total);</code>'
  ],
  inicio: PLANTILLA_PRODUCTOS,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1, 2, 3]], salida: 'Total: 6' },
    { mapa: ['#t#', '.RX'], clientes: [[4, 4]], salida: 'Total: 8' },
    { mapa: ['#t#', '.RX'], clientes: [[2]], salida: 'Total: 1' }
  ],
  meta: metaSalida,
  reglas: [
    { re: /public\s+static\s+int\s+precio\s*\(\s*int\s+\w+\s*\)/, msg: 'Crea public static int precio(int producto).' },
    { re: /\breturn\b/, msg: 'El método debe devolver el precio con return.' },
    { re: /\bfor\s*\(/, msg: 'Recorre el pedido con un for.' }
  ],
  solucion: programa(
    '        int total = 0;\n        for (int i = 0; i < cuantosPide(); i++) {\n            total = total + precio(pedido(i));\n        }\n        System.out.println("Total: " + total);\n',
    '    public static int precio(int producto) {\n        switch (producto) {\n            case 1:\n                return 2;\n            case 2:\n                return 1;\n            case 3:\n                return 3;\n            default:\n                return 4;\n        }\n    }\n'
  )
});

NIVELES.push({
  id: 'u2-13',
  unidad: 2,
  apartado: '2.7 Excepciones',
  titulo: 'try / catch: controlar errores',
  desbloquea: 'Excepciones (try / catch)',
  teoria:
    '<p>Una <b>excepción</b> es un error que se produce al ejecutar. Si no se trata, el programa se para. Con <code>try { ... } catch (TipoExcepcion e) { ... }</code> se captura y el programa sigue.</p>' +
    '<p>Si intentas entregar y no hay ningún cliente en la caja, el robot lanza una <code>IllegalStateException</code>.</p>',
  objetivo:
    'El código de ejemplo atiende 10 veces, pero solo hay 2 clientes y a la tercera el programa se rompe. Captura la excepción y escribe <code>No quedan clientes</code> en la consola.',
  pistas: [
    'Mete el bucle for dentro de un <code>try { ... }</code>.',
    'Después del try: <code>catch (IllegalStateException e) { ... }</code>',
    'En el catch escribe el mensaje con println.'
  ],
  inicio: programa(
    '        for (int i = 0; i < 10; i++) {\n            girarIzquierda();\n            coger();\n            girarDerecha();\n            entregar();\n        }\n'
  ),
  casos: [{ mapa: ['#t#', '.RX'], clientes: [[1], [1]], salida: 'No quedan clientes' }],
  meta: metaServirTodos,
  reglas: [
    { re: /\btry\s*\{/, msg: 'Usa un try { ... }' },
    { re: /catch\s*\(\s*IllegalStateException\s+\w+\s*\)/, msg: 'Captura la IllegalStateException.' }
  ],
  solucion: programa(
    '        try {\n            for (int i = 0; i < 10; i++) {\n                girarIzquierda();\n                coger();\n                girarDerecha();\n                entregar();\n            }\n        } catch (IllegalStateException e) {\n            System.out.println("No quedan clientes");\n        }\n'
  )
});

NIVELES.push({
  id: 'u2-14',
  unidad: 2,
  apartado: '2.10 Integrador',
  titulo: 'Reto de la Unidad 2: la tienda completa',
  desbloquea: 'Unidad 2 completa',
  teoria: '<p>Junta todo: bucles, variables, operadores y sensores.</p>',
  objetivo:
    'La caja está al fondo a la izquierda y las estanterías (tomate, pan, refresco y calabaza) están en las casillas 1, 2, 3 y 4 de la fila de arriba. Cada cliente pide un solo producto. Atiende a toda la cola: la estantería de cada producto está justo en la casilla con su mismo número.',
  pistas: [
    'El robot empieza mirando a la izquierda, delante de la caja. Usa <code>while (hayCliente())</code>.',
    'Guarda el producto: <code>int producto = pedido(0);</code>',
    'Para ir a su estantería: gira dos veces a la derecha (mirar a la derecha) y <code>mover(producto - 1)</code>. Gira a la izquierda, coge, gira a la izquierda otra vez y <code>mover(producto - 1)</code> para volver. Entrega.'
  ],
  inicio: PLANTILLA,
  casos: [
    { mapa: ['#tprc#', 'XR....'], dir: 'O', clientes: [[1], [3], [2], [4]] },
    { mapa: ['#tprc#', 'XR....'], dir: 'O', clientes: [[4], [4], [1]] }
  ],
  meta: metaServirTodos,
  reglas: [
    { re: /\bwhile\s*\(/, msg: 'Usa un while.' },
    { re: /pedido\s*\(/, msg: 'Mira el pedido con pedido(...).' }
  ],
  solucion: programa(
    '        while (hayCliente()) {\n            int producto = pedido(0);\n            girarDerecha();\n            girarDerecha();\n            mover(producto - 1);\n            girarIzquierda();\n            coger();\n            girarIzquierda();\n            mover(producto - 1);\n            entregar();\n        }\n'
  )
});
