/* ============================================================
   MUNDO DE LA TIENDA
   Simula la tienda: el mapa, el robot, la bolsa, la caja y la cola de clientes con sus pedidos.
   Define también las órdenes de Java que puede usar el alumno (mover, coger, entregar, pedido...).
   Usa el intérprete (interprete-java.js) y guarda un "fotograma" por cada orden para animar la ejecución.
   No toca la pantalla: así se puede probar sin ventana (ver test/verificar.js).
   ============================================================ */
(function (root) {
  'use strict';

  var JavaI = root.JavaI || (typeof require !== 'undefined' ? require('./interprete-java.js') : null);

  /* Direcciones: 0 = norte (arriba), 1 = este (derecha), 2 = sur (abajo), 3 = oeste (izquierda) */
  var DIRS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0]
  ];
  var LETRA_DIR = { N: 0, E: 1, S: 2, O: 3 };
  var MAX_ACCIONES = 1500;
  var MAX_BOLSA = 3;

  /* Productos (los números son los que usa el código del alumno: TOMATE = 1, PAN = 2...) */
  var PRODUCTOS = {
    1: { nombre: 'tomate', icono: '🍅', precio: 2, estante: 't' },
    2: { nombre: 'pan', icono: '🍞', precio: 1, estante: 'p' },
    3: { nombre: 'refresco', icono: '🥤', precio: 3, estante: 'r' },
    4: { nombre: 'calabaza', icono: '🎃', precio: 4, estante: 'c' }
  };
  var NOMBRES = ['Lucía', 'Marcos', 'Elena', 'Pablo', 'Carmen', 'Iván', 'Sofía', 'Diego'];
  var ESTANTE_A_PRODUCTO = { t: 1, p: 2, r: 3, c: 4 };

  /* Símbolos del mapa:
       .  suelo     #  pared      X  caja (aquí se entrega el pedido)
       t p r c  estanterías de tomate, pan, refresco y calabaza (se coge desde la casilla de delante)
       R  el robot empieza aquí (sobre suelo) */
  function crearEstado(caso) {
    var est = {
      ancho: 0,
      alto: caso.mapa.length,
      x: 0,
      y: 0,
      d: LETRA_DIR[caso.dir || 'E'],
      bolsa: [],
      clientes: (caso.clientes || []).map(function (p) {
        return p.slice();
      }),
      cli: 0,
      servidos: 0,
      dinero: 0,
      grid: []
    };
    caso.mapa.forEach(function (fila) {
      est.ancho = Math.max(est.ancho, fila.length);
      est.grid.push(fila.split(''));
    });
    est.grid.forEach(function (fila, y) {
      fila.forEach(function (c, x) {
        if (c === 'R') {
          est.x = x;
          est.y = y;
          fila[x] = '.';
        }
      });
    });
    est.totalClientes = est.clientes.length;
    return est;
  }

  function celda(est, x, y) {
    if (y < 0 || y >= est.alto || x < 0 || x >= est.grid[y].length) return '#';
    return est.grid[y][x];
  }
  function delante(est) {
    return celda(est, est.x + DIRS[est.d][0], est.y + DIRS[est.d][1]);
  }
  function codigoProducto(est) {
    var c = delante(est);
    if (c === '.') return 0;
    if (ESTANTE_A_PRODUCTO[c]) return ESTANTE_A_PRODUCTO[c];
    if (c === 'X') return 5;
    return 6;
  }
  function pedidoActual(est) {
    return est.cli < est.clientes.length ? est.clientes[est.cli] : null;
  }
  function textoPedido(p) {
    return p
      .map(function (n) {
        return PRODUCTOS[n].nombre;
      })
      .join(', ');
  }

  function foto(est, linea, evento) {
    return {
      x: est.x,
      y: est.y,
      d: est.d,
      bolsa: est.bolsa.slice(),
      cli: est.cli,
      servidos: est.servidos,
      dinero: est.dinero,
      evento: evento || '',
      linea: linea,
      grid: est.grid.map(function (f) {
        return f.join('');
      })
    };
  }

  /* Ejecuta el código del alumno sobre un caso (mapa + clientes + entrada del teclado). */
  function ejecutar(codigo, caso, opciones) {
    opciones = opciones || {};
    var est = crearEstado(caso);
    var frames = [foto(est, 0)];
    var acciones = 0;

    function accion(it, linea, evento) {
      if (++acciones > MAX_ACCIONES)
        it.halt('El robot hizo demasiadas acciones (más de ' + MAX_ACCIONES + '). ¿Hay un bucle infinito?');
      frames.push(foto(est, linea, evento));
    }
    function pasoAdelante(it, linea) {
      if (delante(est) !== '.')
        it.jthrow('IllegalStateException', '¡Choque! Delante del robot hay una pared, una estantería o la caja');
      est.x += DIRS[est.d][0];
      est.y += DIRS[est.d][1];
      accion(it, linea, 'mover');
    }

    var natives = {
      mover: function (a, it, linea, raw) {
        var n = 1;
        if (raw.length === 1) {
          var t = raw[0].t;
          if (t !== 'int' && t !== 'short' && t !== 'byte' && t !== 'char')
            it.cerr(linea, 'mover(...) necesita un int, pero le pasas un ' + t + ' (tendrás que hacer un casting)');
          n = a[0];
        }
        if (n < 0) it.jthrow('IllegalArgumentException', 'No se puede mover un número negativo de casillas');
        for (var i = 0; i < n; i++) pasoAdelante(it, linea);
      },
      girarIzquierda: function (a, it, linea) {
        est.d = (est.d + 3) % 4;
        accion(it, linea, 'girar');
      },
      girarDerecha: function (a, it, linea) {
        est.d = (est.d + 1) % 4;
        accion(it, linea, 'girar');
      },
      coger: function (a, it, linea) {
        var p = codigoProducto(est);
        if (p < 1 || p > 4)
          it.jthrow('IllegalStateException', 'Delante del robot no hay ninguna estantería de la que coger');
        if (est.bolsa.length >= MAX_BOLSA)
          it.jthrow('IllegalStateException', 'La bolsa está llena (máximo ' + MAX_BOLSA + ' productos)');
        est.bolsa.push(p);
        accion(it, linea, 'coger');
      },
      entregar: function (a, it, linea) {
        if (delante(est) !== 'X') it.jthrow('IllegalStateException', 'Delante del robot no está la caja');
        var pedido = pedidoActual(est);
        if (!pedido) it.jthrow('IllegalStateException', 'No hay ningún cliente esperando en la caja');
        var a1 = est.bolsa.slice().sort().join(','),
          a2 = pedido.slice().sort().join(',');
        if (a1 !== a2)
          it.jthrow(
            'IllegalStateException',
            'El cliente pedía [' + textoPedido(pedido) + '] y le llevas [' + (textoPedido(est.bolsa) || 'nada') + ']'
          );
        est.dinero += pedido.reduce(function (s, n) {
          return s + PRODUCTOS[n].precio;
        }, 0);
        est.servidos++;
        est.cli++;
        est.bolsa = [];
        accion(it, linea, 'entregar');
      },
      hayPared: function () {
        return delante(est) !== '.';
      },
      productoDelante: function () {
        return codigoProducto(est);
      },
      hayCliente: function () {
        return !!pedidoActual(est);
      },
      cuantosPide: function () {
        var p = pedidoActual(est);
        return p ? p.length : 0;
      },
      pedido: function (a, it) {
        var p = pedidoActual(est);
        if (!p) it.jthrow('IllegalStateException', 'No hay ningún cliente esperando en la caja');
        if (a[0] < 0 || a[0] >= p.length)
          it.jthrow('IllegalArgumentException', 'El pedido tiene ' + p.length + ' producto(s): no existe el número ' + a[0]);
        return p[a[0]];
      },
      getBolsa: function () {
        return est.bolsa.length;
      },
      getX: function () {
        return est.x;
      },
      getY: function () {
        return est.y;
      },
      getAncho: function () {
        return est.ancho;
      },
      getAlto: function () {
        return est.alto;
      },
      getDinero: function () {
        return est.dinero;
      },
      /* Solo para los niveles de objetos (Unidad 3): devuelven un String o un precio */
      nombreCliente: function (a, it) {
        if (!pedidoActual(est)) it.jthrow('IllegalStateException', 'No hay ningún cliente esperando en la caja');
        return NOMBRES[(est.cli + (caso.nombreInicial || 0)) % NOMBRES.length];
      },
      nombreProducto: function (a, it) {
        if (!PRODUCTOS[a[0]]) it.jthrow('IllegalArgumentException', 'No existe el producto número ' + a[0]);
        return PRODUCTOS[a[0]].nombre;
      },
      precio: function (a, it) {
        if (!PRODUCTOS[a[0]]) it.jthrow('IllegalArgumentException', 'No existe el producto número ' + a[0]);
        return PRODUCTOS[a[0]].precio;
      }
    };

    /* Unidades 1 y 2: órdenes sueltas (mover();). Unidad 3 en adelante (objetos): un objeto Robot (robot.mover();). */
    var modo = opciones.soloConsola ? { natives: {} } : opciones.objetos ? { clases: { Robot: { metodos: natives } } } : { natives: natives };
    var res = JavaI.run(codigo, {
      natives: modo.natives,
      clases: modo.clases,
      input: caso.entrada || '',
      ea: true,
      maxSteps: opciones.maxSteps || 400000
    });
    return {
      ok: res.ok,
      compile: res.compile,
      exception: res.exception,
      halted: res.halted,
      salida: res.out,
      est: est,
      frames: frames
    };
  }

  /* Texto con el motivo de un fallo de ejecución (o '' si el programa terminó bien). */
  function motivoFallo(r) {
    if (r.compile) return 'Error de compilación en la línea ' + r.compile.line + ': ' + r.compile.msg;
    if (r.exception) return 'Excepción sin tratar: ' + r.exception;
    if (r.halted) return r.halted;
    return '';
  }

  root.Mundo = {
    ejecutar: ejecutar,
    crearEstado: crearEstado,
    motivoFallo: motivoFallo,
    DIRS: DIRS,
    PRODUCTOS: PRODUCTOS,
    MAX_BOLSA: MAX_BOLSA
  };
  if (typeof module !== 'undefined') module.exports = root.Mundo;
})(typeof window !== 'undefined' ? window : globalThis);
