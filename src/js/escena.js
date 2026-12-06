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
  function esfera(r, color, x, y, z, extra, sx, sy, sz) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, extra));
    m.position.set(x || 0, y || 0, z || 0);
    if (sx) m.scale.set(sx, sy, sz);
    m.castShadow = true;
    return m;
  }
  function capsula(r, l, color, x, y, z, extra) {
    var m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 5, 10), mat(color, extra));
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    return m;
  }
  function cliente(i) {
    var g = new THREE.Group();
    var ropa = COLORES_ROPA[i % COLORES_ROPA.length],
      piel = COLORES_PIEL[i % COLORES_PIEL.length],
      pelo = COLORES_PELO[(i * 5 + 1) % COLORES_PELO.length];
    /* cuerpo (children[0]: respira) */
    var cuerpo = capsula(0.19, 0.28, ropa, 0, 0.62, 0);
    g.add(cuerpo);
    /* cuello y cinturón */
    var cinto = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 20), mat(0x343a40));
    cinto.rotation.x = Math.PI / 2;
    cinto.position.y = 0.5;
    g.add(cinto);
    /* piernas */
    var piernas = [];
    [-1, 1].forEach(function (s) {
      var pv = new THREE.Group();
      pv.position.set(s * 0.09, 0.38, 0);
      pv.add(capsula(0.06, 0.16, 0x364fc7, 0, -0.14, 0));
      pv.add(esfera(0.075, 0x212529, 0, -0.31, 0.03, null, 1, 0.6, 1.4));
      g.add(pv);
      piernas.push(pv);
    });
    /* brazos */
    var brazos = [];
    [-1, 1].forEach(function (s) {
      var bv = new THREE.Group();
      bv.position.set(s * 0.25, 0.8, 0);
      bv.add(capsula(0.045, 0.2, ropa, 0, -0.14, 0));
      bv.add(esfera(0.05, piel, 0, -0.3, 0));
      g.add(bv);
      brazos.push(bv);
    });
    /* cabeza */
    var cabeza = esfera(0.19, piel, 0, 1.08, 0);
    g.add(cabeza);
    [-0.07, 0.07].forEach(function (x) {
      g.add(esfera(0.032, 0xffffff, x, 1.1, 0.165, null, 1, 1.15, 0.6));
      g.add(esfera(0.017, 0x111111, x, 1.1, 0.185));
    });
    var boca = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), mat(0x7a2e2e));
    boca.position.set(0, 1.03, 0.175);
    boca.rotation.z = Math.PI;
    g.add(boca);
    g.add(esfera(0.03, 0xff8787, -0.12, 1.04, 0.14, null, 1, 0.7, 0.4));
    g.add(esfera(0.03, 0xff8787, 0.12, 1.04, 0.14, null, 1, 0.7, 0.4));
    /* peinado según el cliente */
    var estilo = i % 4;
    if (estilo === 0 || estilo === 3) {
      var casco = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 14, 0, Math.PI * 2, 0, Math.PI * (estilo === 0 ? 0.55 : 0.62)), mat(pelo));
      casco.position.y = 1.1;
      casco.rotation.x = -0.25;
      casco.castShadow = true;
      g.add(casco);
      if (estilo === 3) g.add(esfera(0.1, pelo, 0, 1.18, -0.2));
    } else if (estilo === 1) {
      for (var k = 0; k < 7; k++) {
        var pico = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), mat(pelo));
        var an = (k / 7) * Math.PI * 2;
        pico.position.set(Math.cos(an) * 0.11, 1.26, Math.sin(an) * 0.11 - 0.02);
        pico.rotation.set(Math.sin(an) * 0.5, 0, -Math.cos(an) * 0.5);
        g.add(pico);
      }
      g.add(esfera(0.19, pelo, 0, 1.14, -0.02, null, 1, 0.55, 1));
    } else {
      /* gorra */
      var gorra = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0xe03131));
      gorra.position.y = 1.12;
      g.add(gorra);
      var visera = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14, 1, false, -Math.PI / 2, Math.PI), mat(0xc92a2a));
      visera.position.set(0, 1.13, 0.1);
      g.add(visera);
    }
    if (i % 5 === 1) {
      [-0.07, 0.07].forEach(function (x) {
        var gl = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 14), mat(0x212529));
        gl.position.set(x, 1.1, 0.19);
        g.add(gl);
      });
    }
    g.userData.cabeza = cabeza;
    g.userData.piernas = piernas;
    g.userData.brazos = brazos;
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
  /* Aspecto del robot (se puede cambiar desde el Taller): color del cuerpo, sombrero y gafas */
  var ASPECTO = { color: 0x4dabf7, sombrero: 'ninguno', luz: 0x7dffb2 };
  function sombreroRobot(tipo) {
    var h = new THREE.Group();
    if (tipo === 'gorra') {
      var c = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0xe03131));
      c.position.y = 0.0;
      h.add(c);
      var v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 14, 1, false, Math.PI / 2, Math.PI), mat(0xc92a2a));
      v.position.set(0, 0.0, -0.17);
      h.add(v);
    } else if (tipo === 'copa') {
      h.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 18), mat(0x212529)));
      var t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 18), mat(0x212529));
      t.position.y = 0.16;
      h.add(t);
      var cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.222, 0.06, 18), mat(0xe03131));
      cinta.position.y = 0.06;
      h.add(cinta);
    } else if (tipo === 'corona') {
      h.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.12, 12, 1, true), mat(0xffd43b, { metalness: 0.7, roughness: 0.25 })));
      for (var k = 0; k < 6; k++) {
        var p = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 5), mat(0xffd43b, { metalness: 0.7, roughness: 0.25 }));
        var an = (k / 6) * Math.PI * 2;
        p.position.set(Math.cos(an) * 0.19, 0.12, Math.sin(an) * 0.19);
        h.add(p);
        var gm = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat([0xe03131, 0x1c7ed6, 0x37b24d][k % 3], { emissive: [0xe03131, 0x1c7ed6, 0x37b24d][k % 3], emissiveIntensity: 0.5 }));
        gm.position.set(Math.cos(an) * 0.19, 0.2, Math.sin(an) * 0.19);
        h.add(gm);
      }
    } else if (tipo === 'casco') {
      var cs = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0xffd43b, { roughness: 0.3 }));
      h.add(cs);
      h.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), mat(0xf59f00)));
    } else if (tipo === 'cocinero') {
      var cb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 16), mat(0xffffff));
      cb.position.y = 0.09;
      h.add(cb);
      var nube = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), mat(0xffffff));
      nube.scale.y = 0.7;
      nube.position.y = 0.26;
      h.add(nube);
    } else if (tipo === 'fiesta') {
      var cn = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 14), mat(0xcc5de8));
      cn.position.y = 0.2;
      h.add(cn);
      var bl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), mat(0xffd43b, { emissive: 0xffd43b, emissiveIntensity: 0.5 }));
      bl.position.y = 0.42;
      h.add(bl);
    }
    h.traverse(function (o) {
      if (o.isMesh) o.castShadow = true;
    });
    return h;
  }

  function robot() {
    var g = new THREE.Group();
    var cuerpoMat = new THREE.MeshStandardMaterial({ color: ASPECTO.color, roughness: 0.3, metalness: 0.3 });
    var oscuro = new THREE.MeshStandardMaterial({ color: new THREE.Color(ASPECTO.color).multiplyScalar(0.45), roughness: 0.4, metalness: 0.3 });
    var luzMat = new THREE.MeshStandardMaterial({ color: ASPECTO.luz, emissive: ASPECTO.luz, emissiveIntensity: 1.1 });
    /* sombra bajo el robot */
    var sombra = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.y = 0.01;
    g.add(sombra);
    /* cuerpo: tronco ovalado con panel y luces */
    var tronco = new THREE.Group();
    var cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.14, 8, 18), cuerpoMat);
    cuerpo.scale.set(1.0, 1.0, 0.92);
    cuerpo.castShadow = true;
    tronco.add(cuerpo);
    var panel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.03), new THREE.MeshStandardMaterial({ color: 0x0e1f33, roughness: 0.3 }));
    panel.position.set(0, 0.02, -0.235);
    tronco.add(panel);
    [0x37b24d, 0xffd43b, 0xe03131].forEach(function (c, k) {
      var l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 }));
      l.position.set(-0.08 + k * 0.08, 0.05, -0.255);
      tronco.add(l);
    });
    var barra = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.01), luzMat);
    barra.position.set(0, -0.03, -0.252);
    tronco.add(barra);
    var anillo = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.02, 8, 24), oscuro);
    anillo.rotation.x = Math.PI / 2;
    anillo.position.y = -0.14;
    tronco.add(anillo);
    tronco.position.y = 0.46;
    g.add(tronco);
    /* cuello y cabeza redondeada */
    var cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 10), oscuro);
    cuello.position.y = 0.76;
    g.add(cuello);
    var cab = new THREE.Group();
    cab.position.y = 0.92;
    var craneo = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 16), cuerpoMat);
    craneo.scale.set(1.12, 0.84, 0.98);
    craneo.castShadow = true;
    cab.add(craneo);
    var cara = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshStandardMaterial({ color: 0x0e1f33, roughness: 0.2, metalness: 0.5 }));
    cara.scale.set(1.12, 0.74, 0.5);
    cara.position.set(0, -0.005, -0.15);
    cab.add(cara);
    var ojos = [];
    [-1, 1].forEach(function (sg) {
      var o = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.04, 4, 8), luzMat);
      o.position.set(sg * 0.085, 0.02, -0.205);
      cab.add(o);
      ojos.push(o);
      var oreja = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), oscuro);
      oreja.rotation.z = Math.PI / 2;
      oreja.position.set(sg * 0.29, 0, 0);
      cab.add(oreja);
    });
    var sonrisa = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 12, Math.PI), luzMat);
    sonrisa.rotation.z = Math.PI;
    sonrisa.position.set(0, -0.045, -0.205);
    cab.add(sonrisa);
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xced4da, metalness: 0.6, roughness: 0.3 }));
    ant.position.set(0, 0.26, 0);
    cab.add(ant);
    var bolaMat = new THREE.MeshStandardMaterial({ color: 0xffb454, emissive: 0xffb454, emissiveIntensity: 0.8 });
    var bola = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), bolaMat);
    bola.position.set(0, 0.35, 0);
    cab.add(bola);
    var sombrero = sombreroRobot(ASPECTO.sombrero);
    sombrero.position.set(0, 0.17, 0);
    if (ASPECTO.sombrero !== 'ninguno') {
      ant.visible = false;
      bola.visible = false;
      sombrero.position.y = 0.16;
    }
    cab.add(sombrero);
    g.add(cab);
    /* brazos con manos (pivotan en el hombro) */
    var brazos = [];
    [-1, 1].forEach(function (sg) {
      var hombro = new THREE.Group();
      hombro.position.set(sg * 0.34, 0.6, 0);
      var seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.16, 5, 10), oscuro);
      seg.position.y = -0.14;
      seg.castShadow = true;
      hombro.add(seg);
      var art = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), cuerpoMat);
      hombro.add(art);
      var mano = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), cuerpoMat);
      mano.position.y = -0.3;
      mano.castShadow = true;
      hombro.add(mano);
      g.add(hombro);
      brazos.push(hombro);
    });
    /* ruedas con goma y llanta */
    var ruedas = [];
    [-1, 1].forEach(function (sg) {
      var pivote = new THREE.Group();
      pivote.position.set(sg * 0.26, 0.12, 0.0);
      var rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 18), mat(0x2b2f33, { roughness: 0.9 }));
      rueda.rotation.z = Math.PI / 2;
      rueda.castShadow = true;
      pivote.add(rueda);
      var llanta = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.11, 10), mat(0xced4da, { metalness: 0.7, roughness: 0.3 }));
      llanta.rotation.z = Math.PI / 2;
      pivote.add(llanta);
      var marca = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.02), mat(0xe03131));
      marca.position.set(0, 0.0, 0.1);
      pivote.add(marca);
      g.add(pivote);
      ruedas.push(pivote);
    });
    /* flecha delantera en el suelo */
    var fl = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), new THREE.MeshStandardMaterial({ color: 0xffb454, emissive: 0xffb454, emissiveIntensity: 0.4 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(0, 0.04, -0.45);
    g.add(fl);
    g.userData = { cab: cab, brazos: brazos, ruedas: ruedas, ojos: ojos, bola: bola, bolaMat: bolaMat, tronco: tronco };
    return g;
  }

  /* ---------- Partículas (chispas, monedas, confeti, polvo) ---------- */
  var PT = { max: 500, n: 0, pts: null, pos: null, col: null, vel: [], vida: [], vmax: [], base: [], grav: [] };
  function iniciarParticulas() {
    PT.pos = new Float32Array(PT.max * 3);
    PT.col = new Float32Array(PT.max * 3);
    var cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    var cx = cv.getContext('2d'),
      gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,.8)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr;
    cx.fillRect(0, 0, 32, 32);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(PT.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(PT.col, 3));
    var m = new THREE.PointsMaterial({ size: 0.16, map: new THREE.CanvasTexture(cv), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    PT.pts = new THREE.Points(geo, m);
    PT.pts.frustumCulled = false;
    scene.add(PT.pts);
    for (var i = 0; i < PT.max; i++) PT.pos[i * 3 + 1] = -50;
  }
  /* emite n partículas en (x,y,z) con los colores dados */
  function emitir(x, y, z, n, colores, fuerza, grav, vida, dispersion) {
    for (var k = 0; k < n; k++) {
      var i = PT.n++ % PT.max,
        c = new THREE.Color(colores[k % colores.length]),
        an = Math.random() * Math.PI * 2,
        f = (0.3 + Math.random() * 0.7) * fuerza,
        dsp = dispersion || 1;
      PT.pos[i * 3] = x + (Math.random() - 0.5) * 0.1 * dsp;
      PT.pos[i * 3 + 1] = y;
      PT.pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.1 * dsp;
      PT.vel[i] = [Math.cos(an) * f * dsp, (0.4 + Math.random()) * fuerza, Math.sin(an) * f * dsp];
      PT.base[i] = [c.r, c.g, c.b];
      PT.grav[i] = grav;
      PT.vmax[i] = vida * (0.7 + Math.random() * 0.6);
      PT.vida[i] = PT.vmax[i];
    }
  }
  function actualizarParticulas(dt) {
    var s = dt / 1000;
    for (var i = 0; i < PT.max; i++) {
      if (!(PT.vida[i] > 0)) continue;
      PT.vida[i] -= s;
      var v = PT.vel[i];
      v[1] -= PT.grav[i] * s;
      PT.pos[i * 3] += v[0] * s;
      PT.pos[i * 3 + 1] += v[1] * s;
      PT.pos[i * 3 + 2] += v[2] * s;
      var a = Math.max(PT.vida[i] / PT.vmax[i], 0);
      PT.col[i * 3] = PT.base[i][0] * a;
      PT.col[i * 3 + 1] = PT.base[i][1] * a;
      PT.col[i * 3 + 2] = PT.base[i][2] * a;
      if (PT.vida[i] <= 0) PT.pos[i * 3 + 1] = -50;
    }
    PT.pts.geometry.attributes.position.needsUpdate = true;
    PT.pts.geometry.attributes.color.needsUpdate = true;
  }

  /* ---------- Decoración ---------- */
  function flor(x, z, color) {
    var g = new THREE.Group();
    var t = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5), mat(0x2f9e44));
    t.position.y = 0.06;
    g.add(t);
    var c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(color));
    c.position.y = 0.13;
    g.add(c);
    var m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), mat(0xffd43b));
    m.position.y = 0.15;
    g.add(m);
    g.position.set(x, 0, z);
    return g;
  }
  function arbusto(x, z, k) {
    var g = new THREE.Group();
    [[0, 0, 0, 1], [0.18, -0.04, 0.05, 0.75], [-0.17, -0.05, -0.04, 0.8]].forEach(function (b) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.22 * b[3] * k, 10, 8), mat(0x2f9e44));
      m.position.set(b[0] * k, 0.17 * k * b[3], b[2] * k);
      m.castShadow = true;
      g.add(m);
    });
    g.position.set(x, 0, z);
    return g;
  }
  function farola(x, z) {
    var g = new THREE.Group();
    var p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.95, 8), mat(0x343a40, { metalness: 0.5 }));
    p.position.y = 0.47;
    p.castShadow = true;
    g.add(p);
    var l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat(0xfff3bf, { emissive: 0xffe066, emissiveIntensity: 0.9 }));
    l.position.y = 1.0;
    g.add(l);
    g.position.set(x, 0, z);
    return g;
  }
  function cartel(texto, w, h, fondo, color) {
    var cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = Math.round((256 * h) / w);
    var cx = cv.getContext('2d');
    cx.fillStyle = fondo;
    cx.fillRect(0, 0, cv.width, cv.height);
    cx.strokeStyle = color;
    cx.lineWidth = 8;
    cx.strokeRect(6, 6, cv.width - 12, cv.height - 12);
    cx.fillStyle = color;
    cx.font = 'bold ' + Math.round(cv.height * 0.5) + 'px sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(texto, cv.width / 2, cv.height / 2 + 4);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
    return m;
  }
  function toldo(w) {
    var g = new THREE.Group(),
      inc = new THREE.Group();
    var n = Math.max(4, Math.round(w / 0.14));
    for (var i = 0; i < n; i++) {
      var tira = new THREE.Mesh(new THREE.BoxGeometry(w / n, 0.03, 0.42), mat(i % 2 ? 0xffffff : 0xe03131));
      tira.position.set(-w / 2 + (i + 0.5) * (w / n), 0, 0);
      tira.castShadow = true;
      inc.add(tira);
    }
    inc.rotation.x = 0.35;
    g.add(inc);
    return g;
  }

  /* ---------- 3. Escena y cámara ---------- */
  var ctn, renderer, scene, camera, luz, relleno, puntoCaja, disponible = false;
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
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      ctn.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x9bb18a, 1.0));
      luz = new THREE.DirectionalLight(0xfff1d6, 1.15);
      luz.castShadow = true;
      luz.shadow.mapSize.set(2048, 2048);
      scene.add(luz);
      scene.add(luz.target);
      relleno = new THREE.DirectionalLight(0xbcd4ff, 0.35);
      relleno.position.set(-6, 5, -4);
      scene.add(relleno);
      puntoCaja = new THREE.PointLight(0xffd8a0, 0.0, 6, 1.6);
      scene.add(puntoCaja);
      iniciarParticulas();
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
    if (modoTaller) {
      camera.position.set(0, 1.25, 3.0);
      camera.lookAt(0, 0.62, 0);
      camera.updateProjectionMatrix();
      luz.position.set(3, 6, 4);
      luz.target.position.set(0, 0, 0);
      return;
    }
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
    var ancho = x1 - x0 + 2.0,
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
          var ct = cartel('CAJA', 0.5, 0.18, '#fff3d1', '#c92a2a');
          ct.position.set(p.x + f2.dx * 0.3, 1.18, p.z + f2.dy * 0.3);
          ct.rotation.y = f2.giro;
          mundo.add(ct);
          puntoCaja.position.set(p.x, 1.2, p.z);
          puntoCaja.intensity = 0.9;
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
    /* flores, arbustos y farolas por los bordes */
    var COLF = [0xff6b6b, 0xffd43b, 0xf783ac, 0xffffff, 0xb197fc];
    for (var fi = 0; fi < info.cols * 3 + 6; fi++) {
      var fx = -hx - 0.9 + ((fi * 0.917) % (info.cols + 1.8)),
        fz = hz + 0.55 + ((fi * 0.37) % 1.4);
      mundo.add(flor(fx, fz, COLF[fi % COLF.length]));
    }
    for (var bi = 0; bi < 3; bi++) mundo.add(arbusto(-hx - 0.8 - bi * 0.05, -hz * 0.3 + bi * 0.7, 0.9 + bi * 0.12));
    mundo.add(arbusto(hx + 0.8, hz * 0.8, 1.1));
    mundo.add(farola(-hx - 0.45, hz + 0.45));
    mundo.add(farola(hx + 0.45, hz + 0.45));
    /* senda de piedras que sale de la tienda */
    for (var si = 0; si < 4; si++) {
      var pie = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 10), mat(0xced4da, { roughness: 1 }));
      pie.position.set(-hx + 0.9 + si * 0.15, -0.03, hz + 0.3 + si * 0.28);
      mundo.add(pie);
    }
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
    var base = caja(0.1 + lista.length * 0.17, 0.05, 0.22, 0xffffff, 0, 1.6, 0);
    bolsaG.add(base);
    lista.forEach(function (n, i) {
      var p = producto(n);
      p.scale.set(0.9, 0.9, 0.9);
      p.position.set(-((lista.length - 1) * 0.17) / 2 + i * 0.17, 1.62, 0);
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
    if (f.evento === 'entregar' && f.dinero > ultimoDinero && info.cajaPos) {
      flotante('+' + (f.dinero - ultimoDinero) + ' €', info.cajaPos.wx, 1.4, info.cajaPos.wz);
      var dEnt = Math.max(dur, 1);
      setTimeout(function () {
        emitir(info.cajaPos.wx, 0.9, info.cajaPos.wz, 26, [0xffd43b, 0xfff3bf, 0xffa94d], 1.6, 3.2, 1.0);
        emitir(info.cajaPos.wx, 0.9, info.cajaPos.wz, 10, [0x69db7c, 0xffffff], 1.1, 2.4, 0.9);
      }, Math.min(dEnt * 0.6, 400));
    }
    if (f.evento === 'coger') {
      var dirv = [[0, -1], [1, 0], [0, 1], [-1, 0]][f.d];
      setTimeout(function () {
        emitir(q.x + dirv[0] * 0.7, 0.6, q.z + dirv[1] * 0.7, 14, [0xffffff, 0x74c0fc, 0xffd43b], 1.0, 1.8, 0.7);
      }, Math.min(Math.max(dur, 1) * 0.5, 300));
    }
    if (f.evento === 'mover' && dur > 60) {
      var dd = [[0, -1], [1, 0], [0, 1], [-1, 0]][f.d];
      emitir(q.x - dd[0] * 0.45, 0.06, q.z - dd[1] * 0.45, 5, [0xd8c9a3, 0xb9a77b], 0.35, 0.5, 0.5, 2);
    }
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
    if (modoTaller) R.ang += dt * 0.0006;
    var ud = R.g.userData,
      mueve = !!R.de && R.tipo === 'mover',
      gira = !!R.de && R.tipo === 'girar',
      uA = R.de ? Math.min((ahora - R.t0) / R.dur, 1) : 0;
    var sacude = R.fallo && ahora - R.fallo < 700 ? Math.sin((ahora - R.fallo) / 25) * 0.06 * (1 - (ahora - R.fallo) / 700) : 0;
    R.g.position.set(R.x + sacude, R.salto + Math.sin(ahora / 420) * 0.012 + (R.alegre && ahora - R.alegre < 900 ? Math.abs(Math.sin((ahora - R.alegre) / 140)) * 0.22 : 0), R.z);
    R.g.rotation.y = R.ang;
    bolsaG.rotation.y = 0;
    ud.ruedas.forEach(function (w) {
      if (mueve || gira) w.rotation.x -= dt * 0.012 * (mueve ? 1 : 0.4);
    });
    var lev = R.de && (R.tipo === 'coger' || R.tipo === 'entregar') ? Math.sin(uA * Math.PI) * 1.35 : 0;
    var alegre = R.alegre && ahora - R.alegre < 900 ? 2.6 + Math.sin((ahora - R.alegre) / 90) * 0.4 : 0;
    ud.brazos[0].rotation.x = (R.tipo === 'entregar' ? lev : lev * 0.4) + (mueve ? Math.sin(ahora / 110) * 0.35 : Math.sin(ahora / 700) * 0.06) + alegre;
    ud.brazos[1].rotation.x = lev + (mueve ? -Math.sin(ahora / 110) * 0.35 : -Math.sin(ahora / 700) * 0.06) + alegre;
    ud.brazos[0].rotation.z = alegre ? 0.35 : 0;
    ud.brazos[1].rotation.z = alegre ? -0.35 : 0;
    ud.cab.rotation.z = gira ? Math.sin(uA * Math.PI) * 0.12 : Math.sin(ahora / 900) * 0.02;
    ud.cab.rotation.x = R.tipo === 'coger' && R.de ? Math.sin(uA * Math.PI) * 0.18 : 0;
    var parp = (ahora % 3200) < 130 || (R.fallo && ahora - R.fallo < 700);
    ud.ojos.forEach(function (o) {
      o.scale.y = parp ? 0.12 : 1;
    });
    ud.bolaMat.emissiveIntensity = 0.5 + Math.abs(Math.sin(ahora / 350)) * 0.9;
    ud.tronco.scale.y = 1 + Math.sin(ahora / 520) * 0.012;
    clientesG.forEach(function (c) {
      var cam = false;
      if (c.userData.dest) {
        var ddx = c.userData.dest.x - c.position.x,
          ddz = c.userData.dest.z - c.position.z;
        cam = Math.abs(ddx) + Math.abs(ddz) > 0.02;
        c.position.x += ddx * Math.min(dt / 220, 1);
        c.position.z += ddz * Math.min(dt / 220, 1);
      }
      var us = c.userData;
      c.children[0].scale.y = 1 + Math.sin(ahora / 500 + us.indice) * 0.015;
      var fase = ahora / 120 + us.indice;
      us.piernas[0].rotation.x = cam ? Math.sin(fase) * 0.6 : 0;
      us.piernas[1].rotation.x = cam ? -Math.sin(fase) * 0.6 : 0;
      us.brazos[0].rotation.x = cam ? -Math.sin(fase) * 0.5 : Math.sin(ahora / 800 + us.indice) * 0.05;
      us.brazos[1].rotation.x = cam ? Math.sin(fase) * 0.5 : -Math.sin(ahora / 800 + us.indice) * 0.05;
      us.cabeza.rotation.y = Math.sin(ahora / 1500 + us.indice * 2) * 0.25;
    });
    colocarBurbuja();
    actualizarParticulas(dt);
    renderer.render(scene, camera);
  }

  /* ---------- 5. API ---------- */
  /* Lluvia de confeti y saltos de alegría al superar un nivel */
  function celebrar() {
    if (!disponible || !R) return;
    R.alegre = ahora;
    var cols = [0xff6b6b, 0xffd43b, 0x69db7c, 0x4dabf7, 0xcc5de8, 0xffa94d];
    var cx = 0,
      cz = 0;
    for (var r = 0; r < 6; r++)
      setTimeout(function () {
        for (var k = 0; k < 40; k++) emitir((Math.random() - 0.5) * (info.cols + 2), 3.2 + Math.random() * 1.2, (Math.random() - 0.5) * (info.rows + 2) + cz, 1, [cols[(Math.random() * cols.length) | 0]], 0.2, 1.6, 2.4, 1.5);
      }, r * 160);
    if (info.cajaPos) clientesG.forEach(function (c) {
      if (c.visible) emitir(c.position.x, 1.4, c.position.z, 6, [0xff8787, 0xffa8a8], 0.6, 0.5, 1.2);
    });
  }
  /* Choque o error: el robot se sacude y suelta humo rojo */
  function fallo() {
    if (!disponible || !R) return;
    R.fallo = ahora;
    emitir(R.x, 0.7, R.z, 22, [0xff6b6b, 0xffa8a8, 0xffd43b], 1.0, 0.6, 0.8);
  }
  /* Cambia el aspecto del robot: { color: 0xrrggbb, sombrero: 'ninguno'|'gorra'|'copa'|'corona'|'casco'|'cocinero'|'fiesta', luz: 0xrrggbb } */
  function aspecto(a) {
    for (var k in a) ASPECTO[k] = a[k];
    if (!disponible || !R) return;
    var anterior = R.g,
      ultima = bolsaKey;
    var nuevo = robot();
    nuevo.position.copy(anterior.position);
    nuevo.rotation.copy(anterior.rotation);
    scene.remove(anterior);
    scene.add(nuevo);
    R.g = nuevo;
    bolsaG = new THREE.Group();
    nuevo.add(bolsaG);
    bolsaKey = '';
    pintarBolsa(ultima ? ultima.split(',').map(Number) : []);
  }
  /* Taller: el mismo robot, solo, girando en otro contenedor */
  var modoTaller = false,
    ctnJuego = null;
  function montarTaller(cont) {
    if (!disponible) return false;
    ctnJuego = ctnJuego || ctn;
    ctn = cont;
    cont.appendChild(renderer.domElement);
    modoTaller = true;
    cargar(['...', '...', '...'], 0, { x: 1, y: 1, d: 2 });
    ajustar();
    return true;
  }
  function salirTaller() {
    if (!modoTaller) return;
    modoTaller = false;
    ctn = ctnJuego;
    ctn.insertBefore(renderer.domElement, ctn.firstChild);
    ajustar();
  }
  function celebrarTaller() {
    if (!disponible || !R) return;
    R.alegre = ahora;
    emitir(R.x, 1.2, R.z, 40, [0xffd43b, 0xff6b6b, 0x69db7c, 0x4dabf7, 0xcc5de8], 1.4, 2.2, 1.4);
  }

  root.Escena = {
    disponible: false,
    celebrar: celebrar,
    montarTaller: montarTaller,
    salirTaller: salirTaller,
    celebrarTaller: celebrarTaller,
    fallo: fallo,
    aspecto: aspecto,
    iniciar: iniciar,
    cargar: cargar,
    ir: ir,
    pedidos: pedidos,
    ajustar: ajustar
  };
})(typeof window !== 'undefined' ? window : globalThis);
