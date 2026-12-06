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
    if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.62, metalness: 0.03, envMapIntensity: 0.55 }, extra || {}));
    return mats[k];
  }
  function caja(w, h, d, color, x, y, z, extra) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extra));
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }


  /* ---------- 1b. Texturas procedurales y materiales más realistas ---------- */
  function lienzo(w, h, fn, srgb) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  function azar(sem) {
    var s = sem || 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function motas(cx, w, h, n, r, rgb, a0, a1, tam) {
    for (var i = 0; i < n; i++) {
      cx.fillStyle = 'rgba(' + rgb + ',' + (a0 + r() * (a1 - a0)) + ')';
      var t = 0.6 + r() * tam;
      cx.fillRect(r() * w, r() * h, t, t);
    }
  }
  var TEX = {
    baldosa: function (base, rej, sem) {
      return lienzo(256, 256, function (cx, w, h) {
        var r = azar(sem);
        cx.fillStyle = rej;
        cx.fillRect(0, 0, w, h);
        var g = cx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, base[0]);
        g.addColorStop(1, base[1]);
        cx.fillStyle = g;
        cx.fillRect(7, 7, w - 14, h - 14);
        motas(cx, w, h, 900, r, '120,90,50', 0.03, 0.12, 2.2);
        motas(cx, w, h, 500, r, '255,255,255', 0.05, 0.16, 1.8);
        cx.strokeStyle = 'rgba(255,255,255,.35)';
        cx.lineWidth = 2;
        cx.beginPath();
        cx.moveTo(8, h - 8);
        cx.lineTo(8, 8);
        cx.lineTo(w - 8, 8);
        cx.stroke();
        cx.strokeStyle = 'rgba(0,0,0,.18)';
        cx.beginPath();
        cx.moveTo(w - 8, 8);
        cx.lineTo(w - 8, h - 8);
        cx.lineTo(8, h - 8);
        cx.stroke();
      });
    },
    relieveBaldosa: function () {
      return lienzo(
        128,
        128,
        function (cx, w, h) {
          cx.fillStyle = '#fff';
          cx.fillRect(0, 0, w, h);
          cx.fillStyle = '#222';
          cx.fillRect(0, 0, w, 4);
          cx.fillRect(0, 0, 4, h);
          cx.fillRect(w - 4, 0, 4, h);
          cx.fillRect(0, h - 4, w, 4);
        },
        false
      );
    },
    madera: function (c1, c2, sem, vert) {
      return lienzo(256, 256, function (cx, w, h) {
        var r = azar(sem);
        cx.fillStyle = c1;
        cx.fillRect(0, 0, w, h);
        for (var i = 0; i < 70; i++) {
          var x = r() * w,
            a = 0.05 + r() * 0.16;
          cx.strokeStyle = 'rgba(' + c2 + ',' + a + ')';
          cx.lineWidth = 0.6 + r() * 2.4;
          cx.beginPath();
          var ph = r() * 6,
            am = 1 + r() * 4;
          for (var y = 0; y <= h; y += 8) {
            var xx = x + Math.sin(y / 38 + ph) * am;
            if (y === 0) cx.moveTo(xx, y);
            else cx.lineTo(xx, y);
          }
          cx.stroke();
        }
        for (var k = 0; k < 2; k++) {
          var kx = r() * w,
            ky = r() * h;
          for (var q = 4; q > 0; q--) {
            cx.strokeStyle = 'rgba(' + c2 + ',.22)';
            cx.lineWidth = 1.2;
            cx.beginPath();
            cx.ellipse(kx, ky, q * 3, q * 6, 0, 0, 7);
            cx.stroke();
          }
        }
        cx.fillStyle = 'rgba(' + c2 + ',.35)';
        cx.fillRect(0, 0, w, 2);
        cx.fillRect(0, h - 2, w, 2);
      });
    },
    cesped: function () {
      return lienzo(512, 512, function (cx, w, h) {
        var r = azar(7);
        cx.fillStyle = '#4f9a47';
        cx.fillRect(0, 0, w, h);
        for (var i = 0; i < 90; i++) {
          cx.fillStyle = 'rgba(' + (r() > 0.5 ? '30,110,40' : '110,170,60') + ',' + (0.1 + r() * 0.15) + ')';
          cx.beginPath();
          cx.arc(r() * w, r() * h, 10 + r() * 40, 0, 7);
          cx.fill();
        }
        var cols = ['#3d8a3a', '#5fae52', '#2f7a33', '#74bd5a', '#4a9c44'];
        for (var j = 0; j < 9000; j++) {
          var x = r() * w,
            y = r() * h;
          cx.strokeStyle = cols[(r() * cols.length) | 0];
          cx.globalAlpha = 0.5 + r() * 0.5;
          cx.lineWidth = 1 + r();
          cx.beginPath();
          cx.moveTo(x, y);
          cx.lineTo(x + (r() - 0.5) * 5, y - 4 - r() * 7);
          cx.stroke();
        }
        cx.globalAlpha = 1;
      });
    },
    yeso: function (base) {
      return lienzo(256, 256, function (cx, w, h) {
        var r = azar(3);
        cx.fillStyle = base;
        cx.fillRect(0, 0, w, h);
        motas(cx, w, h, 2500, r, '255,255,255', 0.02, 0.1, 2);
        motas(cx, w, h, 2500, r, '0,0,0', 0.02, 0.08, 2);
      });
    },
    ruido: function (sem) {
      return lienzo(
        128,
        128,
        function (cx, w, h) {
          var r = azar(sem || 5);
          cx.fillStyle = '#808080';
          cx.fillRect(0, 0, w, h);
          for (var i = 0; i < 3500; i++) {
            var v = (r() * 255) | 0;
            cx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.55)';
            cx.fillRect(r() * w, r() * h, 2, 2);
          }
        },
        false
      );
    },
    hoja: function () {
      return lienzo(256, 256, function (cx, w, h) {
        var r = azar(11);
        cx.fillStyle = '#2f8a3c';
        cx.fillRect(0, 0, w, h);
        for (var i = 0; i < 420; i++) {
          var x = r() * w,
            y = r() * h,
            tono = r();
          cx.fillStyle = tono > 0.6 ? 'rgba(130,200,70,.55)' : tono > 0.25 ? 'rgba(30,110,50,.6)' : 'rgba(20,70,35,.6)';
          cx.save();
          cx.translate(x, y);
          cx.rotate(r() * 6.28);
          cx.beginPath();
          cx.ellipse(0, 0, 4 + r() * 6, 2 + r() * 3, 0, 0, 7);
          cx.fill();
          cx.restore();
        }
      });
    },
    corteza: function () {
      return lienzo(128, 256, function (cx, w, h) {
        var r = azar(13);
        cx.fillStyle = '#6a4326';
        cx.fillRect(0, 0, w, h);
        for (var i = 0; i < 60; i++) {
          cx.strokeStyle = 'rgba(' + (r() > 0.5 ? '30,15,5' : '150,105,65') + ',' + (0.2 + r() * 0.35) + ')';
          cx.lineWidth = 1 + r() * 3;
          cx.beginPath();
          var x = r() * w;
          cx.moveTo(x, 0);
          for (var y = 0; y < h; y += 16) cx.lineTo(x + (r() - 0.5) * 8, y);
          cx.stroke();
        }
      });
    },
    pan: function () {
      return lienzo(128, 128, function (cx, w, h) {
        var g = cx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#e2a251');
        g.addColorStop(0.5, '#c9803a');
        g.addColorStop(1, '#a8601f');
        cx.fillStyle = g;
        cx.fillRect(0, 0, w, h);
        var r = azar(17);
        motas(cx, w, h, 600, r, '255,235,190', 0.15, 0.5, 1.8);
        cx.strokeStyle = 'rgba(255,230,180,.75)';
        cx.lineWidth = 6;
        cx.lineCap = 'round';
        [0.22, 0.5, 0.78].forEach(function (u) {
          cx.beginPath();
          cx.moveTo(w * u - 10, h * 0.2);
          cx.lineTo(w * u + 10, h * 0.8);
          cx.stroke();
        });
      });
    },
    etiqueta: function (txt, fondo, color) {
      return lienzo(128, 64, function (cx, w, h) {
        cx.fillStyle = fondo;
        cx.fillRect(0, 0, w, h);
        cx.fillStyle = color;
        cx.font = 'bold 30px sans-serif';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(txt, w / 2, h / 2 + 2);
      });
    },
    adoquin: function () {
      return lienzo(256, 256, function (cx, w, h) {
        var r = azar(23);
        cx.fillStyle = '#8d8a84';
        cx.fillRect(0, 0, w, h);
        var bw = 64,
          bh = 32;
        for (var y = 0; y < h / bh; y++)
          for (var x = -1; x < w / bw + 1; x++) {
            var ox = (y % 2) * (bw / 2),
              v = 150 + ((r() * 40) | 0);
            cx.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 12) + ')';
            cx.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
          }
        motas(cx, w, h, 1500, r, '60,55,50', 0.05, 0.2, 2);
      });
    },
    sombra: function () {
      return lienzo(
        64,
        64,
        function (cx) {
          var g = cx.createRadialGradient(32, 32, 2, 32, 32, 32);
          g.addColorStop(0, 'rgba(0,0,0,.55)');
          g.addColorStop(0.6, 'rgba(0,0,0,.22)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          cx.fillStyle = g;
          cx.fillRect(0, 0, 64, 64);
        },
        false
      );
    }
  };
  var TC = {};
  function tx(clave, fn, rep) {
    if (!TC[clave]) {
      TC[clave] = fn();
      if (rep) TC[clave].repeat.set(rep[0], rep[1]);
    }
    return TC[clave];
  }
  var MC = {};
  function matT(clave, fn) {
    if (!MC[clave]) MC[clave] = fn();
    return MC[clave];
  }
  var M = {
    suelo: function (i) {
      return matT('suelo' + i, function () {
        return new THREE.MeshStandardMaterial({
          map: tx('bald' + i, function () {
            return i ? TEX.baldosa(['#e3cc9c', '#d4b985'], '#9c8660', 4) : TEX.baldosa(['#d6bd8a', '#c8ac76'], '#9c8660', 9);
          }),
          bumpMap: tx('baldR', TEX.relieveBaldosa),
          bumpScale: 1.5,
          roughness: 0.38,
          metalness: 0.0,
          envMapIntensity: 0.7
        });
      });
    },
    plaza: function () {
      return matT('plaza', function () {
        return new THREE.MeshStandardMaterial({ map: tx('adoq', TEX.adoquin, [1, 1]), bumpMap: tx('adoqR', TEX.adoquin, [1, 1]), bumpScale: 1.2, roughness: 0.85, envMapIntensity: 0.3 });
      });
    },
    pared: function () {
      return matT('pared', function () {
        return new THREE.MeshStandardMaterial({ map: tx('yeso', function () { return TEX.yeso('#5d79b0'); }), bumpMap: tx('ruido', TEX.ruido), bumpScale: 0.6, roughness: 0.9, envMapIntensity: 0.15 });
      });
    },
    tapaPared: function () {
      return matT('tapaPared', function () {
        return new THREE.MeshStandardMaterial({ color: 0xb4c3e0, roughness: 0.6, envMapIntensity: 0.3 });
      });
    },
    zocalo: function () {
      return matT('zocalo', function () {
        return new THREE.MeshStandardMaterial({ color: 0xf3f0e8, roughness: 0.5, envMapIntensity: 0.5 });
      });
    },
    madera: function () {
      return matT('madera', function () {
        return new THREE.MeshStandardMaterial({ map: tx('mad1', function () { return TEX.madera('#c48a52', '90,52,22', 21); }), bumpMap: tx('ruido', TEX.ruido), bumpScale: 0.4, roughness: 0.55, envMapIntensity: 0.6 });
      });
    },
    maderaOsc: function () {
      return matT('maderaOsc', function () {
        return new THREE.MeshStandardMaterial({ map: tx('mad2', function () { return TEX.madera('#8f5c31', '50,26,10', 33); }), bumpMap: tx('ruido', TEX.ruido), bumpScale: 0.4, roughness: 0.5, envMapIntensity: 0.6 });
      });
    },
    fondoEst: function () {
      return matT('fondoEst', function () {
        return new THREE.MeshStandardMaterial({ map: tx('mad3', function () { return TEX.madera('#efe0c0', '170,140,90', 44); }), roughness: 0.8, envMapIntensity: 0.3 });
      });
    },
    mostrador: function () {
      return matT('mostrador', function () {
        return new THREE.MeshStandardMaterial({ color: 0x2f8f95, roughness: 0.35, metalness: 0.1, envMapIntensity: 0.9 });
      });
    },
    encimera: function () {
      return matT('encimera', function () {
        return new THREE.MeshPhysicalMaterial({ color: 0xe9f4f4, roughness: 0.18, metalness: 0.0, clearcoat: 0.7, clearcoatRoughness: 0.15, envMapIntensity: 1.0 });
      });
    },
    cesped: function () {
      return matT('cesped', function () {
        return new THREE.MeshStandardMaterial({ map: tx('cesped', TEX.cesped, [26, 26]), bumpMap: tx('ruidoC', function () { return TEX.ruido(9); }, [30, 30]), bumpScale: 1.2, roughness: 1, envMapIntensity: 0.25 });
      });
    },
    hoja: function (tinte) {
      return matT('hoja' + tinte, function () {
        return new THREE.MeshStandardMaterial({ color: tinte, map: tx('hoja', TEX.hoja, [1.5, 1.5]), bumpMap: tx('ruidoH', function () { return TEX.ruido(2); }, [2, 2]), bumpScale: 1.4, roughness: 0.78, envMapIntensity: 0.4 });
      });
    },
    corteza: function () {
      return matT('corteza', function () {
        return new THREE.MeshStandardMaterial({ map: tx('corteza', TEX.corteza), bumpMap: tx('ruido', TEX.ruido), bumpScale: 1.5, roughness: 1 });
      });
    },
    plastico: function (color, rug) {
      return matT('pl' + color + rug, function () {
        return new THREE.MeshPhysicalMaterial({ color: color, roughness: rug === undefined ? 0.3 : rug, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
      });
    }
  };
  /* Caja con aristas redondeadas (se ven los brillos en los bordes, como en un objeto real) */
  var GEOCACHE = {};
  function geoRedonda(w, h, d, r) {
    var k = [w, h, d, r].join(',');
    if (GEOCACHE[k]) return GEOCACHE[k];
    r = Math.max(0, Math.min(r, w / 2 - 0.0005, h / 2 - 0.0005, d / 2 - 0.0005));
    var g = new THREE.BoxGeometry(w, h, d, 2, 2, 2);
    if (r > 0.001) {
      var p = g.attributes.position,
        n = g.attributes.normal,
        v = new THREE.Vector3(),
        c = new THREE.Vector3(),
        dir = new THREE.Vector3(),
        hw = w / 2 - r,
        hh = h / 2 - r,
        hd = d / 2 - r;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        c.set(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
        dir.copy(v).sub(c);
        if (dir.lengthSq() > 1e-10) {
          dir.normalize();
          n.setXYZ(i, dir.x, dir.y, dir.z);
          v.copy(c).addScaledVector(dir, r);
          p.setXYZ(i, v.x, v.y, v.z);
        }
      }
    }
    GEOCACHE[k] = g;
    return g;
  }
  function cajaR(w, h, d, material, x, y, z, r) {
    var m = new THREE.Mesh(geoRedonda(w, h, d, r === undefined ? 0.014 : r), material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  /* Sombra suave de contacto bajo un objeto */
  function sombraSuelo(w, d, op) {
    var m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: tx('sombra', TEX.sombra), transparent: true, opacity: op === undefined ? 0.8 : op, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.004;
    return m;
  }

  /* ---------- 2. Modelos ---------- */
  function producto(n) {
    var g = new THREE.Group(),
      m;
    if (n === 1) {
      /* tomate */
      m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0xd62a1c, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.18 }));
      m.scale.set(1, 0.86, 1);
      m.position.y = 0.075;
      g.add(m);
      for (var i = 0; i < 5; i++) {
        var h = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.075, 4), mat(0x3a9a40, { roughness: 0.6 }));
        h.rotation.z = Math.PI / 2 - 0.15;
        h.rotation.y = (i / 5) * Math.PI * 2;
        h.position.set(Math.cos((i / 5) * 6.283) * 0.03, 0.145, Math.sin((i / 5) * 6.283) * 0.03);
        h.rotation.order = 'YXZ';
        h.rotation.set(Math.PI / 2 - 0.5, -(i / 5) * Math.PI * 2 + Math.PI / 2, 0);
        g.add(h);
      }
      var rabo = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.035, 6), mat(0x3a7a30));
      rabo.position.y = 0.162;
      g.add(rabo);
    } else if (n === 2) {
      /* barra de pan */
      m = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.17, 8, 18), new THREE.MeshStandardMaterial({ map: tx('pan', TEX.pan), bumpMap: tx('ruido', TEX.ruido), bumpScale: 1.2, roughness: 0.75 }));
      m.rotation.z = Math.PI / 2;
      m.scale.set(1, 1, 0.86);
      m.position.y = 0.058;
      g.add(m);
    } else if (n === 3) {
      /* botella de leche */
      var perfil = [[0, 0], [0.052, 0], [0.058, 0.01], [0.058, 0.13], [0.05, 0.16], [0.028, 0.185], [0.026, 0.215], [0, 0.215]].map(function (q) {
        return new THREE.Vector2(q[0], q[1]);
      });
      m = new THREE.Mesh(new THREE.LatheGeometry(perfil, 24), new THREE.MeshPhysicalMaterial({ color: 0xf3f8ff, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, transmission: 0, envMapIntensity: 1.2 }));
      g.add(m);
      var et = new THREE.Mesh(new THREE.CylinderGeometry(0.0592, 0.0592, 0.07, 24, 1, true), new THREE.MeshStandardMaterial({ map: tx('etLeche', function () { return TEX.etiqueta('LECHE', '#2a7fd4', '#ffffff'); }), roughness: 0.5 }));
      et.position.y = 0.075;
      g.add(et);
      var t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 18), mat(0x1c6ed6, { roughness: 0.35 }));
      t.position.y = 0.228;
      g.add(t);
    } else {
      /* naranja */
      m = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 28, 20),
        new THREE.MeshStandardMaterial({ color: 0xf78a1d, roughness: 0.55, bumpMap: tx('ruidoN', function () { return TEX.ruido(31); }, [3, 2]), bumpScale: 2.5 })
      );
      m.scale.y = 0.93;
      m.position.y = 0.088;
      g.add(m);
      var bt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.012, 8), mat(0x5a8a2a));
      bt.position.y = 0.175;
      g.add(bt);
    }
    g.traverse(function (o) {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return g;
  }

  function estanteria(n, giro) {
    var g = new THREE.Group();
    g.add(sombraSuelo(1.25, 1.2, 0.85));
    g.add(cajaR(0.88, 0.8, 0.04, M.fondoEst(), 0, 0.4, -0.38, 0.008));
    g.add(cajaR(0.07, 0.8, 0.8, M.madera(), -0.41, 0.4, 0));
    g.add(cajaR(0.07, 0.8, 0.8, M.madera(), 0.41, 0.4, 0));
    g.add(cajaR(0.89, 0.07, 0.82, M.maderaOsc(), 0, 0.035, 0));
    g.add(cajaR(0.89, 0.04, 0.8, M.madera(), 0, 0.4, 0));
    g.add(cajaR(0.95, 0.05, 0.86, M.maderaOsc(), 0, 0.82, 0, 0.02));
    /* listón delantero de cada balda */
    [0.065, 0.4].forEach(function (y) {
      g.add(cajaR(0.84, 0.035, 0.02, M.maderaOsc(), 0, y + 0.0, 0.405, 0.006));
    });
    [0.07, 0.425].forEach(function (y, fila) {
      for (var i = 0; i < 3; i++)
        for (var j = 0; j < 2; j++) {
          var p = producto(n);
          p.scale.set(1.25, 1.25, 1.25);
          p.position.set(-0.25 + i * 0.25 + (((i * 7 + j * 3 + fila) % 3) - 1) * 0.012, y, -0.14 + j * 0.28);
          p.rotation.y = (i * 7 + j * 3 + fila * 2) % 6;
          g.add(p);
        }
    });
    /* cartel con el producto */
    var c = cajaR(0.52, 0.17, 0.03, M.encimera(), 0, 0.93, 0.0, 0.01);
    c.rotation.x = -0.25;
    c.position.z = 0.42;
    c.position.y = 0.93;
    g.add(c);
    var p2 = producto(n);
    p2.scale.set(0.85, 0.85, 0.85);
    p2.position.set(0, 0.86, 0.42);
    g.add(p2);
    g.rotation.y = giro;
    return g;
  }

  function mostrador(giro) {
    var g = new THREE.Group();
    g.add(sombraSuelo(1.4, 1.2, 0.85));
    g.add(cajaR(0.92, 0.62, 0.7, M.mostrador(), 0, 0.31, 0, 0.02));
    /* zócalo */
    g.add(cajaR(0.94, 0.05, 0.72, M.maderaOsc(), 0, 0.025, 0, 0.01));
    /* encimera brillante */
    g.add(cajaR(1.0, 0.06, 0.78, M.encimera(), 0, 0.65, 0, 0.022));
    /* caja registradora */
    var bas = cajaR(0.36, 0.1, 0.28, M.plastico(0x343a40, 0.45), 0.2, 0.73, -0.06, 0.02);
    g.add(bas);
    var pant = cajaR(0.3, 0.14, 0.025, new THREE.MeshStandardMaterial({ color: 0x74c0fc, emissive: 0x1c7ed6, emissiveIntensity: 0.7, roughness: 0.15 }), 0.2, 0.86, -0.15, 0.008);
    pant.rotation.x = -0.45;
    g.add(pant);
    var tec = cajaR(0.26, 0.012, 0.1, M.plastico(0x868e96, 0.5), 0.2, 0.785, 0.02, 0.005);
    g.add(tec);
    /* datáfono y bolsas */
    g.add(cajaR(0.1, 0.02, 0.15, M.plastico(0x212529, 0.4), -0.22, 0.69, 0.1, 0.008));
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

  function copaFollaje(r, tinte, sem) {
    var geo = new THREE.IcosahedronGeometry(r, 3),
      p = geo.attributes.position,
      rnd = azar(sem),
      v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var f = 1 + (Math.sin(v.x * 9 + sem) * Math.cos(v.y * 8) * Math.sin(v.z * 9 - sem) * 0.12 + (rnd() - 0.5) * 0.02);
      p.setXYZ(i, v.x * f, v.y * f * 0.88, v.z * f);
    }
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, M.hoja(tinte));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  function arbol(x, z, k) {
    var g = new THREE.Group();
    g.add(sombraSuelo(1.6 * k, 1.6 * k, 0.8));
    var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * k, 0.11 * k, 0.62 * k, 12), M.corteza());
    tr.position.y = 0.31 * k;
    tr.castShadow = true;
    g.add(tr);
    var s0 = Math.round(x * 13 + z * 7) & 15;
    [[0, 0.82, 0, 0.42, 0xffffff], [0.2, 0.68, 0.1, 0.28, 0xd8f0c8], [-0.2, 0.7, -0.05, 0.3, 0xe8ffd8], [0.02, 1.08, 0.04, 0.3, 0xf2ffe0], [0.04, 0.72, -0.2, 0.26, 0xd0ecc0]].forEach(function (c, i) {
      var cp = copaFollaje(c[3] * k, c[4], s0 + i * 5 + 1);
      cp.position.set(c[0] * k, c[1] * k, c[2] * k);
      g.add(cp);
    });
    g.position.set(x, 0, z);
    g.rotation.y = s0;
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
    var cuerpoMat = new THREE.MeshPhysicalMaterial({ color: ASPECTO.color, roughness: 0.28, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.1 });
    var oscuro = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(ASPECTO.color).multiplyScalar(0.45), roughness: 0.4, metalness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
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
    g.add(sombraSuelo(0.9 * k, 0.8 * k, 0.7));
    [[0, 0, 0, 1], [0.18, -0.04, 0.05, 0.75], [-0.17, -0.05, -0.04, 0.8], [0.02, 0.08, -0.15, 0.7]].forEach(function (b, i) {
      var m = copaFollaje(0.2 * b[3] * k, 0xf0ffe0, 40 + i * 3);
      m.position.set(b[0] * k, 0.16 * k * b[3] + 0.04, b[2] * k);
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
      renderer.toneMappingExposure = 0.92;
      ctn.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x7a9a68, 0.55));
      /* entorno: cielo degradado + un foco de sol, para que los materiales tengan reflejos reales */
      try {
        var pm = new THREE.PMREMGenerator(renderer),
          esc = new THREE.Scene(),
          sg = new THREE.SphereGeometry(20, 32, 16),
          cols = [],
          vp = sg.attributes.position,
          c1 = new THREE.Color(0x4a90d9),
          c2 = new THREE.Color(0xdaf0ff),
          c3 = new THREE.Color(0x6b8f5a);
        for (var vi = 0; vi < vp.count; vi++) {
          var yy = vp.getY(vi) / 20,
            col = yy > 0 ? c2.clone().lerp(c1, Math.pow(yy, 0.7)) : c2.clone().lerp(c3, Math.min(-yy * 2.5, 1));
          cols.push(col.r, col.g, col.b);
        }
        sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        esc.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
        var sol = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0cc).multiplyScalar(12) }));
        sol.position.set(6, 14, 6);
        sol.lookAt(0, 0, 0);
        esc.add(sol);
        scene.environment = pm.fromScene(esc, 0.03).texture;
        pm.dispose();
      } catch (e) {}
      scene.fog = new THREE.Fog(0xbfe0f4, 16, 40);
      luz = new THREE.DirectionalLight(0xfff0d2, 1.5);
      luz.castShadow = true;
      luz.shadow.mapSize.set(4096, 4096);
      luz.shadow.bias = -0.0004;
      luz.shadow.normalBias = 0.025;
      luz.shadow.radius = 3;
      scene.add(luz);
      scene.add(luz.target);
      relleno = new THREE.DirectionalLight(0xbcd4ff, 0.4);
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
    var ang = (58 * Math.PI) / 180;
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
    var ext = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M.cesped());
    ext.rotation.x = -Math.PI / 2;
    ext.position.y = -0.06;
    ext.receiveShadow = true;
    mundo.add(ext);
    /* plaza adoquinada alrededor de la tienda, con bordillo */
    var pw = info.cols + 1.2,
      ph = info.rows + 1.2;
    var plz = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), M.plaza());
    var tpl = tx('adoqPlaza' + pw + 'x' + ph, function () {
      var t = TEX.adoquin();
      t.repeat.set(pw / 1.5, ph / 1.5);
      return t;
    });
    plz.material = plz.material.clone();
    plz.material.map = tpl;
    plz.material.bumpMap = tpl;
    plz.rotation.x = -Math.PI / 2;
    plz.position.set(0, -0.055, 0);
    plz.receiveShadow = true;
    mundo.add(plz);
    [[pw + 0.12, 0.14, 0.12, 0, -ph / 2], [pw + 0.12, 0.14, 0.12, 0, ph / 2], [0.12, 0.14, ph, -pw / 2, 0], [0.12, 0.14, ph, pw / 2, 0]].forEach(function (b) {
      mundo.add(cajaR(b[0], b[1], b[2], M.zocalo(), b[3], -0.01, b[4], 0.03));
    });
    for (var y = 0; y < info.rows; y++)
      for (var x = 0; x < info.cols; x++) {
        var c = (grid[y] || '')[x];
        if (c === undefined) continue;
        var p = pos(x, y);
        var losa = cajaR(1, 0.12, 1, M.suelo((x + y) % 2), p.x, -0.06, p.z, 0.012);
        losa.castShadow = false;
        mundo.add(losa);
        if (c === '#') {
          var sbr = sombraSuelo(1.5, 1.5, 0.5);
          sbr.position.set(p.x, 0.004, p.z);
          mundo.add(sbr);
          mundo.add(cajaR(1, 0.62, 1, M.pared(), p.x, 0.31, p.z, 0.012));
          mundo.add(cajaR(1.03, 0.045, 1.03, M.zocalo(), p.x, 0.03, p.z, 0.01));
          mundo.add(cajaR(1.03, 0.05, 1.03, M.tapaPared(), p.x, 0.645, p.z, 0.018));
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
