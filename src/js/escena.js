/* ============================================================
   ESCENA 3D DE LA TIENDA
   Dibuja la tienda en 3D (librería Three.js, incluida en js/vendor/): suelo, estanterías con productos,
   caja, clientes, el robot con su bolsa y las animaciones entre un fotograma y el siguiente.
   Solo dibuja: la lógica del robot está en mundo.js. Si el ordenador no admite WebGL,
   juego.js usa el dibujo plano de siempre (Escena.disponible = false).
   Secciones: 1 materiales · 2 modelos (productos, estantería, caja, cliente, robot) · 3 escena y cámara · 4 animación · 5 API
   ============================================================ */
(function (root) {
  'use strict';
  var THREE = root.THREE;
  if (!THREE) {
    root.Escena = { disponible: false };
    return;
  }

  /* ---------- 1. Materiales y colores (cámbialos aquí) ---------- */
  var COL = {
    sueloA: 0xf6e8c8,
    sueloB: 0xecd9b0,
    pared: 0x7a8db3,
    paredTapa: 0xb7c6e6,
    madera: 0xb9783f,
    maderaOscura: 0x8a5a2e,
    caja: 0x2f8f95,
    cajaTapa: 0x7fe0e4,
    suelo_fuera: 0x5f9e61,
    robot: 0x4dabf7,
    robotOscuro: 0x1e5fa8,
    pantalla: 0x0e1f33,
    ojos: 0x7dffb2
  };
  var mats = {};
  function mat(color, extra) {
    var k = color + JSON.stringify(extra || {});
    if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.7, metalness: 0.05 }, extra || {}));
    return mats[k];
  }
  function caja(w, h, d, color, x, y, z, extra) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extra));
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* ---------- 2. Modelos ---------- */
  function producto(n) {
    var g = new THREE.Group(),
      m;
    if (n === 1) {
      m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), mat(0xe03131, { roughness: 0.35 }));
      m.position.y = 0.085;
      g.add(m);
      var h = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.04, 6), mat(0x2f9e44));
      h.position.y = 0.17;
      g.add(h);
    } else if (n === 2) {
      m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), mat(0xd9984a));
      m.rotation.z = Math.PI / 2;
      m.position.y = 0.06;
      g.add(m);
      var m2 = m.clone();
      m2.scale.set(1, 0.8, 0.8);
      m2.position.y = 0.06;
      m2.material = mat(0xeab36a);
      g.add(m2);
    } else if (n === 3) {
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), mat(0x1c7ed6, { roughness: 0.3 }));
      m.position.y = 0.09;
      g.add(m);
      var t = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.035, 14), mat(0xf8f9fa));
      t.position.y = 0.2;
      g.add(t);
    } else {
      m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), mat(0xf76707));
      m.scale.y = 0.8;
      m.position.y = 0.08;
      g.add(m);
      var s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.05, 6), mat(0x2b8a3e));
      s.position.y = 0.17;
      g.add(s);
    }
    g.traverse(function (o) {
      if (o.isMesh) o.castShadow = true;
    });
    return g;
  }

  function estanteria(n, giro) {
    var g = new THREE.Group();
    g.add(caja(0.88, 0.72, 0.1, 0xf1e0bf, 0, 0.36, -0.36));
    g.add(caja(0.08, 0.72, 0.8, COL.madera, -0.4, 0.36, 0));
    g.add(caja(0.08, 0.72, 0.8, COL.madera, 0.4, 0.36, 0));
    [0.04, 0.38].forEach(function (y) {
      g.add(caja(0.88, 0.05, 0.8, COL.madera, 0, y, 0));
    });
    g.add(caja(0.9, 0.05, 0.84, COL.maderaOscura, 0, 0.72, 0));
    [0.07, 0.41].forEach(function (y) {
      for (var i = 0; i < 3; i++)
        for (var j = 0; j < 2; j++) {
          var p = producto(n);
          p.scale.set(1.3, 1.3, 1.3);
          p.position.set(-0.25 + i * 0.25, y, -0.12 + j * 0.3);
          p.rotation.y = (i * 7 + j * 3 + y * 10) % 3;
          g.add(p);
        }
    });
    /* cartel con el producto */
    var c = caja(0.5, 0.16, 0.03, 0xfff3d1, 0, 0.84, 0.43);
    g.add(c);
    var p2 = producto(n);
    p2.scale.set(0.9, 0.9, 0.9);
    p2.position.set(0, 0.76, 0.46);
    g.add(p2);
    g.rotation.y = giro;
    return g;
  }

  function mostrador(giro) {
    var g = new THREE.Group();
    g.add(caja(0.92, 0.62, 0.7, COL.caja, 0, 0.31, 0));
    g.add(caja(0.98, 0.07, 0.76, COL.cajaTapa, 0, 0.65, 0));
    /* caja registradora */
    g.add(caja(0.34, 0.16, 0.26, 0x343a40, 0.2, 0.76, -0.06));
    var pant = caja(0.28, 0.12, 0.03, 0x74c0fc, 0.2, 0.9, -0.15, { emissive: 0x1c7ed6, emissiveIntensity: 0.5 });
    pant.rotation.x = -0.4;
    g.add(pant);
    g.add(caja(0.2, 0.012, 0.14, 0xffffff, -0.22, 0.69, 0.1));
    g.rotation.y = giro;
    return g;
  }

  var COLORES_ROPA = [0xe8590c, 0x7048e8, 0x2b8a3e, 0xc2255c, 0x1971c2, 0xf08c00, 0x0c8599, 0x862e9c];
  var COLORES_PIEL = [0xffdcb2, 0xf1c27d, 0xd9a066, 0xffe0bd, 0xc68642, 0xf5cba7];
  var COLORES_PELO = [0x3b2314, 0x1e1e1e, 0xb5651d, 0xe0b04a, 0x8d5524, 0xaaaaaa];
  function cliente(i) {
    var g = new THREE.Group();
    var cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.35, 6, 12), mat(COLORES_ROPA[i % COLORES_ROPA.length]));
    cuerpo.position.y = 0.5;
    cuerpo.castShadow = true;
    g.add(cuerpo);
    var cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), mat(COLORES_PIEL[i % COLORES_PIEL.length]));
    cabeza.position.y = 1.0;
    cabeza.castShadow = true;
    g.add(cabeza);
    var pelo = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mat(COLORES_PELO[(i * 5 + 1) % COLORES_PELO.length])
    );
    pelo.position.y = 1.02;
    pelo.rotation.x = -0.25;
    g.add(pelo);
    [-0.07, 0.07].forEach(function (x) {
      var o = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat(0x111111));
      o.position.set(x, 1.0, 0.175);
      g.add(o);
    });
    g.userData.cabeza = cabeza;
    return g;
  }

  function arbol(x, z, k) {
    var g = new THREE.Group();
    var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * k, 0.1 * k, 0.5 * k, 8), mat(0x7b4a2a));
    tr.position.y = 0.25 * k;
    tr.castShadow = true;
    g.add(tr);
    [0.0, 0.3].forEach(function (dy, i) {
      var c = new THREE.Mesh(new THREE.ConeGeometry((0.42 - i * 0.12) * k, 0.6 * k, 9), mat(i ? 0x37b24d : 0x2f9e44));
      c.position.y = (0.7 + dy) * k;
      c.castShadow = true;
      g.add(c);
    });
    g.position.set(x, 0, z);
    return g;
  }
  function robot() {
    var g = new THREE.Group();
    var cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.16, 6, 14), mat(COL.robot, { roughness: 0.35, metalness: 0.25 }));
    cuerpo.rotation.x = Math.PI / 2;
    cuerpo.position.y = 0.42;
    cuerpo.scale.set(1, 0.9, 1);
    cuerpo.castShadow = true;
    g.add(cuerpo);
    var cabeza = caja(0.5, 0.3, 0.4, COL.robot, 0, 0.78, 0, { roughness: 0.35, metalness: 0.25 });
    g.add(cabeza);
    var cara = caja(0.4, 0.2, 0.02, COL.pantalla, 0, 0.78, -0.205);
    g.add(cara);
    [-0.08, 0.08].forEach(function (x) {
      var o = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 10, 10),
        mat(COL.ojos, { emissive: COL.ojos, emissiveIntensity: 1 })
      );
      o.position.set(x + 0.0, 0.79, -0.215);
      g.add(o);
    });
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), mat(0xced4da));
    ant.position.set(0, 1.0, 0);
    g.add(ant);
    var bola = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      mat(0xffb454, { emissive: 0xffb454, emissiveIntensity: 0.8 })
    );
    bola.position.set(0, 1.09, 0);
    g.add(bola);
    [-1, 1].forEach(function (s) {
      var r = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 14), mat(0x343a40));
      r.rotation.z = Math.PI / 2;
      r.position.set(s * 0.3, 0.12, 0.02);
      r.castShadow = true;
      g.add(r);
      var br = caja(0.07, 0.07, 0.34, COL.robotOscuro, s * 0.34, 0.5, -0.02);
      g.add(br);
    });
    /* flecha delantera */
    var fl = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), mat(0xffb454, { emissive: 0xffb454, emissiveIntensity: 0.4 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(0, 0.2, -0.42);
    g.add(fl);
    return g;
  }

  /* ---------- 3. Escena y cámara ---------- */
  var ctn, renderer, scene, camera, luz, disponible = false;
  var mundo = null; /* grupo con el mapa actual */
  var R = null; /* robot */
  var bolsaG = null;
  var clientesG = [];
  var info = { cols: 1, rows: 1, cajaPos: null, cajaDir: null };
  var burbuja, flotantes;

  function iniciar(contenedor, burbujaEl, flotEl) {
    try {
      ctn = contenedor;
      burbuja = burbujaEl;
      flotantes = flotEl;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      ctn.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x9bb18a, 1.0));
      luz = new THREE.DirectionalLight(0xfff1d6, 1.15);
      luz.castShadow = true;
      luz.shadow.mapSize.set(2048, 2048);
      scene.add(luz);
      scene.add(luz.target);
      window.addEventListener('resize', ajustar);
      disponible = true;
      requestAnimationFrame(bucle);
    } catch (e) {
      disponible = false;
    }
    root.Escena.disponible = disponible;
    return disponible;
  }

  function ajustar() {
    if (!disponible || !ctn) return;
    var w = ctn.clientWidth,
      h = ctn.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    /* encuadre: la cámara mira al centro del mapa (y de la cola de clientes) desde delante y arriba */
    var x0 = -info.cols / 2,
      x1 = info.cols / 2,
      z0 = -info.rows / 2,
      z1 = info.rows / 2;
    if (info.cajaPos) {
      var qx = info.cajaPos.wx - info.cajaPos.dx * 2.1,
        qz = info.cajaPos.wz - info.cajaPos.dy * 2.1;
      x0 = Math.min(x0, qx - 0.5);
      x1 = Math.max(x1, qx + 0.5);
      z0 = Math.min(z0, qz - 0.5);
      z1 = Math.max(z1, qz + 0.5);
    }
    var cxm = (x0 + x1) / 2,
      czm = (z0 + z1) / 2;
    var ancho = x1 - x0 + 0.8,
      alto = z1 - z0 + 1.4;
    var fovV = (camera.fov * Math.PI) / 180;
    var distV = alto / 2 / Math.tan(fovV / 2) / 0.8;
    var distH = ancho / 2 / (Math.tan(fovV / 2) * camera.aspect);
    var dist = Math.max(distV, distH);
    var ang = (68 * Math.PI) / 180;
    camera.position.set(cxm, Math.sin(ang) * dist, czm + Math.cos(ang) * dist);
    camera.lookAt(cxm, 0.15, czm);
    camera.updateProjectionMatrix();
    luz.position.set(cxm + info.cols * 0.4, 10, czm + 4);
    luz.target.position.set(cxm, 0, czm);
    var s = Math.max(info.cols, info.rows) * 0.9 + 2;
    luz.shadow.camera.left = -s;
    luz.shadow.camera.right = s;
    luz.shadow.camera.top = s;
    luz.shadow.camera.bottom = -s;
    luz.shadow.camera.near = 1;
    luz.shadow.camera.far = 30;
    luz.shadow.camera.updateProjectionMatrix();
  }

  function pos(x, y) {
    return { x: x - info.cols / 2 + 0.5, z: y - info.rows / 2 + 0.5 };
  }
  function esSuelo(grid, x, y) {
    return y >= 0 && y < grid.length && x >= 0 && x < grid[y].length && grid[y][x] === '.';
  }
  /* giro (en y) de un objeto cuya cara delantera mira a +z, para que mire a la casilla de suelo vecina */
  function girarHaciaSuelo(grid, x, y) {
    var opciones = [
      [0, 1, 0],
      [1, 0, Math.PI / 2],
      [-1, 0, -Math.PI / 2],
      [0, -1, Math.PI]
    ];
    for (var i = 0; i < opciones.length; i++)
      if (esSuelo(grid, x + opciones[i][0], y + opciones[i][1])) return { giro: opciones[i][2], dx: opciones[i][0], dy: opciones[i][1] };
    return { giro: 0, dx: 0, dy: 1 };
  }

  /* Construye la tienda de un caso. grid: filas de texto con . # X t p r c (sin R). */
  function cargar(grid, nClientes, inicio) {
    if (!disponible) return;
    if (mundo) scene.remove(mundo);
    mundo = new THREE.Group();
    scene.add(mundo);
    info.rows = grid.length;
    info.cols = Math.max.apply(
      null,
      grid.map(function (r) {
        return r.length;
      })
    );
    info.cajaPos = null;
    /* suelo exterior */
    var ext = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(COL.suelo_fuera, { roughness: 1 }));
    ext.rotation.x = -Math.PI / 2;
    ext.position.y = -0.06;
    ext.receiveShadow = true;
    mundo.add(ext);
    for (var y = 0; y < info.rows; y++)
      for (var x = 0; x < info.cols; x++) {
        var c = (grid[y] || '')[x];
        if (c === undefined) continue;
        var p = pos(x, y);
        var losa = caja(1, 0.12, 1, (x + y) % 2 ? COL.sueloA : COL.sueloB, p.x, -0.06, p.z);
        losa.castShadow = false;
        mundo.add(losa);
        if (c === '#') {
          var pared = caja(1, 0.62, 1, COL.pared, p.x, 0.31, p.z);
          mundo.add(pared);
          mundo.add(caja(1.02, 0.07, 1.02, COL.paredTapa, p.x, 0.65, p.z));
        } else if ('tprc'.indexOf(c) >= 0) {
          var f = girarHaciaSuelo(grid, x, y);
          var e = estanteria('tprc'.indexOf(c) + 1, f.giro);
          e.position.set(p.x, 0, p.z);
          mundo.add(e);
        } else if (c === 'X') {
          var f2 = girarHaciaSuelo(grid, x, y);
          var m = mostrador(f2.giro);
          m.position.set(p.x, 0, p.z);
          mundo.add(m);
          info.cajaPos = { x: x, y: y, dx: f2.dx, dy: f2.dy, wx: p.x, wz: p.z };
        }
      }
    /* decoración: árboles alrededor de la tienda */
    var hx = info.cols / 2,
      hz = info.rows / 2;
    for (var ti = 0; ti < info.cols + 2; ti++) {
      if (ti % 2) continue;
      mundo.add(arbol(-hx - 0.4 + ti * 1.0, -hz - 0.9 - (ti % 4) * 0.15, 0.9 + (ti % 3) * 0.2));
    }
    mundo.add(arbol(hx + 1.1, hz * 0.4, 1.1));
    mundo.add(arbol(hx + 1.6, -hz * 0.6, 0.9));
    /* clientes: en fila detrás del mostrador (en el lado contrario al robot) */
    clientesG = [];
    if (info.cajaPos) {
      var cp = info.cajaPos;
      for (var i = 0; i < Math.min(nClientes, 6); i++) {
        var cl = cliente(i);
        var dist = 0.85 + i * 0.62;
        cl.position.set(cp.wx - cp.dx * dist, 0, cp.wz - cp.dy * dist);
        cl.rotation.y = Math.atan2(cp.dx, cp.dy);
        cl.userData.visible = true;
        cl.userData.indice = i;
        mundo.add(cl);
        clientesG.push(cl);
      }
    }
    /* robot */
    if (R) scene.remove(R.g);
    R = { g: robot(), x: 0, z: 0, ang: 0, y: 0, de: null, hasta: null, t0: 0, dur: 1, d: inicio.d, salto: 0, tipo: '' };
    scene.add(R.g);
    var q = pos(inicio.x, inicio.y);
    R.x = q.x;
    R.z = q.z;
    R.ang = -inicio.d * (Math.PI / 2);
    R.hasta = { x: q.x, z: q.z, ang: R.ang };
    R.g.position.set(R.x, 0, R.z);
    R.g.rotation.y = R.ang;
    bolsaG = new THREE.Group();
    R.g.add(bolsaG);
    bolsaKey = '';
    ultimoCli = 0;
    ultimoDinero = 0;
    ajustar();
  }

  /* ---------- 4. Animación ---------- */
  var bolsaKey = '',
    ultimoCli = 0,
    ultimoDinero = 0,
    ahora = 0;

  function suave(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function pintarBolsa(lista) {
    var k = lista.join(',');
    if (k === bolsaKey) return;
    bolsaKey = k;
    while (bolsaG.children.length) bolsaG.remove(bolsaG.children[0]);
    if (!lista.length) return;
    var base = caja(0.1 + lista.length * 0.17, 0.05, 0.22, 0xffffff, 0, 1.38, 0);
    bolsaG.add(base);
    lista.forEach(function (n, i) {
      var p = producto(n);
      p.scale.set(0.9, 0.9, 0.9);
      p.position.set(-((lista.length - 1) * 0.17) / 2 + i * 0.17, 1.4, 0);
      bolsaG.add(p);
    });
  }

  function flotante(txt, wx, wy, wz) {
    if (!flotantes) return;
    var v = new THREE.Vector3(wx, wy, wz).project(camera);
    var d = document.createElement('div');
    d.className = 'flota';
    d.textContent = txt;
    d.style.left = ((v.x + 1) / 2) * ctn.clientWidth + 'px';
    d.style.top = ((1 - v.y) / 2) * ctn.clientHeight + 'px';
    flotantes.appendChild(d);
    setTimeout(function () {
      if (d.parentNode) d.parentNode.removeChild(d);
    }, 1400);
  }

  /* Va al fotograma f en dur milisegundos. f: { x, y, d, bolsa, cli, dinero, evento } */
  function ir(f, dur) {
    if (!disponible || !R) return;
    var q = pos(f.x, f.y);
    /* giro por el camino corto */
    var diff = (f.d - R.d + 4) % 4;
    if (diff === 3) diff = -1;
    var angDestino = R.hasta.ang - diff * (Math.PI / 2);
    R.d = f.d;
    R.de = { x: R.x, z: R.z, ang: R.ang };
    R.hasta = { x: q.x, z: q.z, ang: angDestino };
    R.t0 = ahora;
    R.dur = Math.max(dur, 1);
    R.tipo = f.evento || '';
    if (dur <= 1) {
      R.x = q.x;
      R.z = q.z;
      R.ang = angDestino;
      R.de = null;
    }
    pintarBolsa(f.bolsa || []);
    /* clientes que ya se han ido */
    clientesG.forEach(function (c) {
      c.visible = c.userData.indice >= f.cli;
    });
    /* los que quedan avanzan hacia la caja */
    if (info.cajaPos) {
      var cp = info.cajaPos;
      clientesG.forEach(function (c) {
        var pend = c.userData.indice - f.cli;
        if (pend < 0) return;
        var dist = 0.85 + pend * 0.62;
        c.userData.dest = { x: cp.wx - cp.dx * dist, z: cp.wz - cp.dy * dist };
        if (dur <= 1) c.position.set(c.userData.dest.x, 0, c.userData.dest.z);
      });
    }
    if (f.evento === 'entregar' && f.dinero > ultimoDinero && info.cajaPos)
      flotante('+' + (f.dinero - ultimoDinero) + ' €', info.cajaPos.wx, 1.4, info.cajaPos.wz);
    ultimoDinero = f.dinero;
    ultimoCli = f.cli;
    burbujaPara(f.cli);
  }

  var pedidosActuales = [];
  function pedidos(lista) {
    pedidosActuales = lista || [];
  }
  var ICONOS = { 1: '🍅', 2: '🍞', 3: '🥤', 4: '🎃' };
  function burbujaPara(cli) {
    if (!burbuja) return;
    var p = pedidosActuales[cli];
    if (!p || !info.cajaPos) {
      burbuja.style.display = 'none';
      return;
    }
    burbuja.textContent = p
      .map(function (n) {
        return ICONOS[n];
      })
      .join(' ');
    burbuja.style.display = 'block';
  }
  function colocarBurbuja() {
    if (!burbuja || burbuja.style.display === 'none' || !info.cajaPos) return;
    var c = clientesG.filter(function (k) {
      return k.userData.indice === ultimoCli;
    })[0];
    if (!c) return;
    var v = new THREE.Vector3(c.position.x, 1.55, c.position.z).project(camera);
    burbuja.style.left = ((v.x + 1) / 2) * ctn.clientWidth + 'px';
    burbuja.style.top = ((1 - v.y) / 2) * ctn.clientHeight + 'px';
  }

  var rel = typeof performance !== 'undefined' ? performance : Date;
  function bucle() {
    requestAnimationFrame(bucle);
    if (!disponible || !R || !ctn.clientWidth) return;
    var t = rel.now();
    var dt = t - (ahora || t);
    ahora = t;
    if (R.de) {
      var u = Math.min((ahora - R.t0) / R.dur, 1),
        e = suave(u);
      R.x = R.de.x + (R.hasta.x - R.de.x) * e;
      R.z = R.de.z + (R.hasta.z - R.de.z) * e;
      R.ang = R.de.ang + (R.hasta.ang - R.de.ang) * e;
      R.salto = R.tipo === 'coger' || R.tipo === 'entregar' ? Math.sin(u * Math.PI) * 0.16 : R.tipo === 'mover' ? Math.sin(u * Math.PI) * 0.035 : 0;
      if (u >= 1) R.de = null;
    } else R.salto = 0;
    R.g.position.set(R.x, R.salto, R.z);
    R.g.rotation.y = R.ang;
    bolsaG.rotation.y = 0;
    clientesG.forEach(function (c) {
      if (c.userData.dest) {
        c.position.x += (c.userData.dest.x - c.position.x) * Math.min(dt / 220, 1);
        c.position.z += (c.userData.dest.z - c.position.z) * Math.min(dt / 220, 1);
      }
      c.children[0].scale.y = 1 + Math.sin(ahora / 500 + c.userData.indice) * 0.015;
    });
    colocarBurbuja();
    renderer.render(scene, camera);
  }

  /* ---------- 5. API ---------- */
  root.Escena = {
    disponible: false,
    iniciar: iniciar,
    cargar: cargar,
    ir: ir,
    pedidos: pedidos,
    ajustar: ajustar
  };
})(typeof window !== 'undefined' ? window : globalThis);
