/* ============================================================
   UNIDAD 01 · Introducción a la programación con Java
   Niveles basados en los apartados 8 (Primeros pasos), 9 (Tipos de datos, Operadores y Variables)
   y 10 (Entrada y salida por consola) de los apuntes.
   Para AÑADIR un nivel: copia uno de abajo, cambia id/título/mapa/solución y listo.
   Campos: id, unidad, apartado, titulo, desbloquea (la "tecnología" que se aprende), teoria (HTML),
           objetivo, pistas[], inicio (código inicial), casos[] (mapa + clientes + entrada del teclado),
           meta(est, salida, caso), reglas[] (el código debe cumplir), solucion (la usa test/verificar.js).
   Mapa: . suelo   # pared   X caja   t p r c estanterías (tomate, pan, refresco, calabaza)   R robot
   Clientes: lista de pedidos; cada pedido es una lista de productos (1 tomate, 2 pan, 3 refresco, 4 calabaza).
   ============================================================ */

NIVELES.push({
  id: 'u1-01',
  unidad: 1,
  apartado: '8 Primeros pasos',
  titulo: 'Tu primer cliente',
  desbloquea: 'Instrucciones y método main',
  teoria:
    '<p>Un programa en Java empieza siempre en el método <code>main</code>. Las instrucciones se ejecutan <b>una detrás de otra, de arriba abajo</b>, y cada una acaba en <code>;</code>.</p>' +
    '<p>Tu robot obedece instrucciones: <code>mover();</code> avanza una casilla, <code>girarIzquierda();</code> y <code>girarDerecha();</code> giran, <code>coger();</code> toma el producto de la estantería que tiene delante y <code>entregar();</code> deja la bolsa en la caja que tiene delante.</p>',
  objetivo:
    'El cliente quiere un tomate. El robot mira a la derecha: ve al estante del tomate, cógelo y llévalo a la caja.',
  pistas: [
    'El tomate está en la estantería de arriba, una casilla a la derecha del robot.',
    'Avanza una casilla, gira a la izquierda (para mirar la estantería) y coge.',
    'Gira a la derecha, avanza hasta quedar delante de la caja (4 casillas) y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#tprc##', 'R.....X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [{ re: /entregar\s*\(\s*\)\s*;/, msg: 'Usa la instrucción entregar();' }],
  solucion: programa(
    '        mover();\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        mover();\n        mover();\n        mover();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-02',
  unidad: 1,
  apartado: '8 Primeros pasos',
  titulo: 'El orden importa',
  desbloquea: 'Secuencia de instrucciones',
  teoria:
    '<p>El ordenador hace <b>exactamente</b> lo que escribes y en el orden en que lo escribes. Si cambias el orden, cambia el resultado.</p>' +
    '<p>La bolsa del robot admite hasta 3 productos. Si llamas a <code>coger();</code> dos veces, llevará dos productos.</p>',
  objetivo: 'El cliente pide un tomate y un pan. Recoge los dos y entrégalos juntos.',
  pistas: [
    'El tomate está en la primera estantería y el pan en la segunda.',
    'Coge el tomate, avanza una casilla (con el robot girado hacia delante) y coge el pan.',
    'Antes de entregar tienes que girar hacia la derecha y avanzar hasta la caja.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#tprc##', 'R.....X'], clientes: [[1, 2]] }],
  meta: metaServirTodos,
  reglas: [{ re: /coger\s*\(\s*\)[\s\S]*coger\s*\(\s*\)/, msg: 'Tienes que coger dos productos.' }],
  solucion: programa(
    '        mover();\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        mover();\n        mover();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-03',
  unidad: 1,
  apartado: '9 Variables',
  titulo: 'Guardar un dato: variables',
  desbloquea: 'Variables',
  teoria:
    '<p>Una <b>variable</b> guarda un dato con un nombre. Se declara con su tipo: <code>int distancia = 6;</code></p>' +
    '<p>El nombre de una variable va en <b>lowerCamelCase</b> (<code>distanciaTotal</code>). Después puedes usarla donde quieras. Aquí, <code>mover(n);</code> avanza <code>n</code> casillas.</p>',
  objetivo: 'La estantería del tomate está a 6 casillas. Guarda ese número en una variable int y úsala para moverte.',
  pistas: [
    'Declara <code>int distancia = 6;</code>',
    'Usa la variable dentro del paréntesis: <code>mover(distancia);</code>',
    'Después gira, coge, vuelve a girar, avanza una casilla y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['######t##', 'R.......X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /\bint\s+[a-z]\w*\s*=\s*\d+\s*;/, msg: 'Declara una variable int con un valor, por ejemplo int distancia = 6;' },
    { re: /mover\s*\(\s*[a-z]\w*\s*\)/, msg: 'Usa la variable dentro de mover(...).' }
  ],
  solucion: programa(
    '        int distancia = 6;\n        mover(distancia);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-04',
  unidad: 1,
  apartado: '9 Variables',
  titulo: 'Constantes y operadores',
  desbloquea: 'Constantes y operadores aritméticos',
  teoria:
    '<p>Un valor que no debe cambiar se declara con <code>final</code> y su nombre va en MAYÚSCULAS: <code>final int ANCHO = 10;</code></p>' +
    '<p>Con los <b>operadores aritméticos</b> (<code>+ - * / %</code>) se calcula: <code>ANCHO / 2</code>. Con dos <code>int</code>, la división <code>/</code> es <b>entera</b> y <code>%</code> da el resto.</p>',
  objetivo:
    'La tienda mide 10 casillas de ancho (ANCHO). El tomate está justo en la mitad y la caja en la última casilla. Calcula las distancias con operadores, sin escribir números a mano.',
  pistas: [
    'Declara <code>final int ANCHO = 10;</code> y avanza <code>ANCHO / 2</code> casillas hasta el tomate.',
    'Después de coger, estás en la casilla 5 y la caja en la 9: quedas delante de ella tras avanzar 3 casillas.',
    '¿Cómo sale el 3? <code>ANCHO - 2 - ANCHO / 2</code>'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#####t####', 'R........X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /final\s+int\s+[A-Z][A-Z_0-9]*\s*=/, msg: 'Declara la constante: final int ANCHO = 10;' },
    { re: /mover\s*\([^)]*\/[^)]*\)/, msg: 'Calcula una distancia con una división dentro de mover(...).' },
    { re: /mover\s*\([^)]*-[^)]*\)/, msg: 'Calcula una distancia con una resta dentro de mover(...).' }
  ],
  solucion: programa(
    '        final int ANCHO = 10;\n        mover(ANCHO / 2);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover(ANCHO - 2 - ANCHO / 2);\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-05',
  unidad: 1,
  apartado: '9 Tipos de datos',
  titulo: 'De double a int: casting',
  desbloquea: 'Tipos de datos y casting',
  teoria:
    '<p>Un <code>double</code> guarda decimales y un <code>int</code> no. No puedes meter un <code>double</code> donde se espera un <code>int</code> sin más: hay que hacer un <b>casting</b>.</p>' +
    '<p><code>(int) 5.7</code> da <code>5</code>: se quitan los decimales, <b>no se redondea</b>.</p>',
  objetivo:
    'La distancia al tomate llega como <code>double distancia = 5.7;</code>. Prueba <code>mover(distancia);</code> y lee el error; luego arréglalo con un casting.',
  pistas: [
    'mover(...) solo acepta números enteros (int).',
    'Convierte el valor: <code>(int) distancia</code>',
    'Escribe <code>mover((int) distancia);</code> y termina el pedido.'
  ],
  inicio: envolver(
    '        double distancia = 5.7;\n        mover(distancia);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        entregar();\n'
  ),
  casos: [{ mapa: ['#####t##', 'R......X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [{ re: /\(\s*int\s*\)/, msg: 'Usa un casting (int).' }],
  solucion: programa(
    '        double distancia = 5.7;\n        mover((int) distancia);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-06',
  unidad: 1,
  apartado: '9 Operadores',
  titulo: 'La clase Math',
  desbloquea: 'Clase Math',
  teoria:
    '<p>La clase <code>Math</code> trae operaciones matemáticas: <code>Math.sqrt(x)</code> (raíz cuadrada), <code>Math.pow(a, b)</code> (potencia), <code>Math.abs(x)</code>, <code>Math.max(a, b)</code>, <code>Math.min(a, b)</code>…</p>' +
    '<p>Cuidado: <code>Math.sqrt</code> y <code>Math.pow</code> devuelven <code>double</code>.</p>',
  objetivo: 'El tomate está a √25 casillas del robot. Calcula la distancia con Math y sirve el pedido.',
  pistas: [
    '<code>Math.sqrt(25)</code> vale 5.0 (un double).',
    'Como mover necesita un int, haz el casting: <code>(int) Math.sqrt(25)</code>',
    '<code>mover((int) Math.sqrt(25));</code> y después gira, coge, gira, avanza una casilla y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#####t##', 'R......X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [{ re: /Math\.(sqrt|pow)/, msg: 'Usa Math.sqrt (o Math.pow) para calcular la distancia.' }],
  solucion: programa(
    '        mover((int) Math.sqrt(25));\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover();\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-07',
  unidad: 1,
  apartado: '10 Consola',
  titulo: 'Hablar por la consola',
  desbloquea: 'System.out.println y concatenación',
  teoria:
    '<p><code>System.out.println(...)</code> escribe en la consola y salta de línea. Con <code>+</code> se unen textos (<b>concatenar</b>): <code>"Piden el producto " + 2</code> da <code>"Piden el producto 2"</code>.</p>' +
    '<p>El robot puede mirar el pedido del cliente de la caja: <code>pedido(0)</code> devuelve el primer producto (un int: 1 tomate, 2 pan, 3 refresco, 4 calabaza).</p>',
  objetivo:
    'Escribe en la consola exactamente <code>Piden el producto 2</code> (usa pedido(0), no escribas el 2 a mano) y sirve el pedido: el cliente quiere pan.',
  pistas: [
    '<code>System.out.println("Piden el producto " + pedido(0));</code>',
    'El pan está en la segunda estantería: avanza 2 casillas, gira a la izquierda y coge.',
    'Gira a la derecha, avanza 3 casillas y entrega.'
  ],
  inicio: PLANTILLA,
  casos: [{ mapa: ['#tprc##', 'R.....X'], clientes: [[2]], salida: 'Piden el producto 2' }],
  meta: metaServirTodos,
  reglas: [
    { re: /System\.out\.println\s*\(/, msg: 'Escribe en la consola con System.out.println.' },
    { re: /pedido\s*\(\s*0\s*\)/, msg: 'Usa pedido(0) en el mensaje, no escribas el número a mano.' }
  ],
  solucion: programa(
    '        System.out.println("Piden el producto " + pedido(0));\n        mover(2);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover(3);\n        entregar();\n'
  )
});

NIVELES.push({
  id: 'u1-08',
  unidad: 1,
  apartado: '10 Consola',
  titulo: 'Leer del teclado: Scanner',
  desbloquea: 'Scanner',
  teoria:
    '<p>Con <code>Scanner</code> el programa lee lo que escribe el usuario: <code>int n = teclado.nextInt();</code> lee un entero y <code>teclado.nextDouble()</code> un decimal.</p>' +
    '<p>El programa tiene que funcionar para <b>cualquier</b> dato, no solo para uno: por eso se prueba con varios casos.</p>',
  objetivo:
    'El teclado te da a cuántas casillas está la estantería del tomate. Léelo con <code>nextInt()</code>, avanza, coge, y entrega: la caja siempre queda 2 casillas después. Se prueba con dos tiendas.',
  pistas: [
    'Guarda el número: <code>int distancia = teclado.nextInt();</code>',
    'Después <code>mover(distancia);</code>, gira a la izquierda y coge.',
    'Gira a la derecha, avanza 2 casillas y entrega.'
  ],
  inicio: PLANTILLA_SCANNER,
  casos: [
    { mapa: ['###t###', 'R.....X'], clientes: [[1]], entrada: '3' },
    { mapa: ['####t###', 'R......X'], clientes: [[1]], entrada: '4' }
  ],
  meta: metaServirTodos,
  reglas: [{ re: /nextInt\s*\(\s*\)/, msg: 'Lee el número con nextInt().' }],
  solucion: programa(
    '        int distancia = teclado.nextInt();\n        mover(distancia);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover(2);\n        entregar();\n',
    '',
    true
  )
});

NIVELES.push({
  id: 'u1-09',
  unidad: 1,
  apartado: '10 Consola',
  titulo: 'Reto de la Unidad 1',
  desbloquea: 'Unidad 1 completa',
  teoria: '<p>Junta lo aprendido: variables, tipos, casting y lectura por teclado.</p>',
  objetivo:
    'El teclado te da la distancia con <b>decimales</b> (por ejemplo 3.9). Avanza solo las casillas enteras, coge el tomate y entrégalo (la caja queda 2 casillas después). Se prueba con dos tiendas.',
  pistas: [
    'Un decimal se lee con <code>teclado.nextDouble()</code>.',
    'Conviértelo a int con un casting: <code>int pasos = (int) distancia;</code>',
    'Después <code>mover(pasos);</code>, gira, coge, gira, <code>mover(2);</code> y entrega.'
  ],
  inicio: PLANTILLA_SCANNER,
  casos: [
    { mapa: ['###t###', 'R.....X'], clientes: [[1]], entrada: '3.9' },
    { mapa: ['####t###', 'R......X'], clientes: [[1]], entrada: '4.2' }
  ],
  meta: metaServirTodos,
  reglas: [
    { re: /nextDouble\s*\(\s*\)/, msg: 'Lee el decimal con nextDouble().' },
    { re: /\(\s*int\s*\)/, msg: 'Usa un casting (int).' }
  ],
  solucion: programa(
    '        double distancia = teclado.nextDouble();\n        int pasos = (int) distancia;\n        mover(pasos);\n        girarIzquierda();\n        coger();\n        girarDerecha();\n        mover(2);\n        entregar();\n',
    '',
    true
  )
});
