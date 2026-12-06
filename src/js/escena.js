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


  /* ---------- 1c. Estilo neón: paleta, brillos y texturas ---------- */
  var NEON = { cian: 0x19e6ff, magenta: 0xff2bd6, amarillo: 0xffe14d, verde: 0x3dff9b, naranja: 0xff8a3d, violeta: 0x8a5bff, rojo: 0xff4d6d };
  var NEON_LISTA = [NEON.cian, NEON.magenta, NEON.amarillo, NEON.verde, NEON.violeta, NEON.naranja];
  function emis(color, inten, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color).multiplyScalar(0.35), emissive: color, emissiveIntensity: (inten === undefined ? 2.2 : inten) * 0.62, roughness: 0.4 }, extra || {}));
  }
  /* marco de neón (solo el borde) para no tapar la superficie */
  function marcoNeon(w, d, y, color, grosor, inten) {
    var g = new THREE.Group(),
      t = grosor || 0.025,
      m = emis(color, inten || 2.6);
    [[w, t, 0, -d / 2 + t / 2], [w, t, 0, d / 2 - t / 2]].forEach(function (b) {
      var q = new THREE.Mesh(new THREE.BoxGeometry(b[0], 0.02, b[1]), m);
      q.position.set(b[2], y, b[3]);
      g.add(q);
    });
    [[-w / 2 + t / 2], [w / 2 - t / 2]].forEach(function (b) {
      var q = new THREE.Mesh(new THREE.BoxGeometry(t, 0.02, d - 2 * t), m);
      q.position.set(b[0], y, 0);
      g.add(q);
    });
    return g;
  }
  var halos = {};
  function halo(color, tam, op) {
    var k = color;
    if (!halos[k]) {
      var c = new THREE.Color(color);
      halos[k] = lienzo(
        64,
        64,
        function (cx) {
          var g = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
          var rgb = Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255);
          g.addColorStop(0, 'rgba(' + rgb + ',.95)');
          g.addColorStop(0.35, 'rgba(' + rgb + ',.35)');
          g.addColorStop(1, 'rgba(' + rgb + ',0)');
          cx.fillStyle = g;
          cx.fillRect(0, 0, 64, 64);
        },
        true
      );
    }
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halos[k], transparent: true, opacity: op === undefined ? 0.9 : op, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.set(tam, tam, 1);
    return sp;
  }
  /* mancha de luz de color en el suelo */
  function charcoLuz(color, w, d, op) {
    var m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: tx('lz' + color, function () { return halo(color, 1).material.map; }), transparent: true, opacity: op === undefined ? 0.6 : op, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.006;
    return m;
  }
  function textoNeon(texto, color, w, h, borde) {
    var c = new THREE.Color(color),
      rgb = Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255);
    var t = lienzo(256, Math.round((256 * h) / w), function (cx, ww, hh) {
      cx.clearRect(0, 0, ww, hh);
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.font = '700 ' + Math.round(hh * 0.58) + 'px "Fredoka One", "Arial Rounded MT Bold", sans-serif';
      cx.shadowColor = 'rgb(' + rgb + ')';
      cx.shadowBlur = 18;
      cx.fillStyle = 'rgba(' + rgb + ',.55)';
      cx.fillText(texto, ww / 2, hh / 2 + 3);
      cx.shadowBlur = 8;
      cx.fillStyle = '#ffffff';
      cx.fillText(texto, ww / 2, hh / 2 + 3);
      if (borde) {
        cx.shadowBlur = 12;
        cx.strokeStyle = 'rgb(' + rgb + ')';
        cx.lineWidth = 5;
        cx.strokeRect(6, 6, ww - 12, hh - 12);
      }
    });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    return m;
  }
  TEX.panelSuelo = function (variante) {
    return lienzo(256, 256, function (cx, w, h) {
      var r = azar(5 + variante);
      cx.fillStyle = variante ? '#0f1524' : '#0b101c';
      cx.fillRect(0, 0, w, h);
      motas(cx, w, h, 1400, r, '120,140,200', 0.02, 0.09, 2);
      cx.strokeStyle = 'rgba(0,0,0,.6)';
      cx.lineWidth = 6;
      cx.strokeRect(3, 3, w - 6, h - 6);
      cx.strokeStyle = 'rgba(120,150,230,.22)';
      cx.lineWidth = 2;
      cx.strokeRect(14, 14, w - 28, h - 28);
    });
  };
  TEX.lineasSuelo = function (variante) {
    return lienzo(256, 256, function (cx, w, h) {
      cx.fillStyle = '#000';
      cx.fillRect(0, 0, w, h);
      var col = variante ? '#ff2bd6' : '#19e6ff';
      cx.shadowColor = col;
      cx.shadowBlur = 10;
      cx.strokeStyle = col;
      cx.lineWidth = 4;
      cx.strokeRect(10, 10, w - 20, h - 20);
      cx.lineWidth = 3;
      [[w / 2 - 12, h / 2, w / 2 + 12, h / 2], [w / 2, h / 2 - 12, w / 2, h / 2 + 12]].forEach(function (l) {
        cx.beginPath();
        cx.moveTo(l[0], l[1]);
        cx.lineTo(l[2], l[3]);
        cx.stroke();
      });
    });
  };
  TEX.asfalto = function () {
    return lienzo(512, 512, function (cx, w, h) {
      var r = azar(77);
      cx.fillStyle = '#10131d';
      cx.fillRect(0, 0, w, h);
      motas(cx, w, h, 9000, r, '150,160,190', 0.03, 0.14, 2.4);
      cx.strokeStyle = 'rgba(80,100,160,.25)';
      cx.lineWidth = 2;
      for (var i = 0; i <= 4; i++) {
        cx.beginPath();
        cx.moveTo(i * (w / 4), 0);
        cx.lineTo(i * (w / 4), h);
        cx.moveTo(0, i * (h / 4));
        cx.lineTo(w, i * (h / 4));
        cx.stroke();
      }
    });
  };
  TEX.ventanas = function (sem, w0, h0) {
    return lienzo(w0, h0, function (cx, w, h) {
      var r = azar(sem);
      cx.fillStyle = '#05060c';
      cx.fillRect(0, 0, w, h);
      var cols = ['#ffd27a', '#19e6ff', '#ff2bd6', '#ffffff', '#ffe14d'];
      for (var y = 6; y < h - 8; y += 14)
        for (var x = 6; x < w - 8; x += 12)
          if (r() > 0.45) {
            cx.fillStyle = cols[(r() * cols.length) | 0];
            cx.globalAlpha = 0.5 + r() * 0.5;
            cx.fillRect(x, y, 6, 8);
          }
      cx.globalAlpha = 1;
    });
  };
  TEX.holo = function (txt, color) {
    return lienzo(256, 128, function (cx, w, h) {
      cx.fillStyle = 'rgba(5,20,35,.8)';
      cx.fillRect(0, 0, w, h);
      cx.strokeStyle = color;
      cx.lineWidth = 3;
      cx.strokeRect(3, 3, w - 6, h - 6);
      cx.globalAlpha = 0.18;
      cx.fillStyle = color;
      for (var y = 0; y < h; y += 4) cx.fillRect(0, y, w, 1);
      cx.globalAlpha = 1;
      cx.fillStyle = color;
      cx.shadowColor = color;
      cx.shadowBlur = 12;
      cx.font = '700 64px sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(txt, w / 2, h / 2 + 4);
    });
  };
  var MN = {
    suelo: function (i) {
      return matT('nsuelo' + i, function () {
        return new THREE.MeshStandardMaterial({
          map: tx('psuelo' + i, function () { return TEX.panelSuelo(i); }),
          emissive: 0xffffff,
          emissiveMap: tx('lsuelo' + i, function () { return TEX.lineasSuelo(i); }),
          emissiveIntensity: 1.5,
          roughness: 0.4,
          metalness: 0.4,
          envMapIntensity: 0.45
        });
      });
    },
    metal: function (c, rug) {
      return matT('nmetal' + c, function () {
        return new THREE.MeshPhysicalMaterial({ color: c, roughness: rug === undefined ? 0.4 : rug, metalness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.4, envMapIntensity: 0.4 });
      });
    },
    asfalto: function () {
      return matT('nasfalto', function () {
        return new THREE.MeshStandardMaterial({ map: tx('asf', TEX.asfalto, [10, 10]), roughness: 0.42, metalness: 0.5, envMapIntensity: 0.9 });
      });
    },
    charco: function () {
      return matT('ncharco', function () {
        return new THREE.MeshStandardMaterial({ color: 0x1b2742, roughness: 0.06, metalness: 0.9, envMapIntensity: 1.2 });
      });
    },
    cristal: function () {
      return matT('ncristal', function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x9fe8ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 2 });
      });
    }
  };

  /* ---------- 2. Modelos ---------- */
  /* Los «productos» son cristales de datos que brillan, cada uno con el color de su objeto */
  function producto(n) {
    var g = new THREE.Group(),
      m;
    if (n === 1) {
      m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), emis(0xff3b3b, 1.8, { roughness: 0.2 }));
      m.position.y = 0.1;
    } else if (n === 2) {
      m = new THREE.Mesh(geoRedonda(0.17, 0.1, 0.1, 0.03), emis(0xffb347, 1.7, { roughness: 0.25 }));
      m.position.y = 0.055;
    } else if (n === 3) {
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 16), emis(0x4dc3ff, 1.8, { roughness: 0.2 }));
      m.position.y = 0.11;
    } else {
      m = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), emis(0xff8a1f, 1.8, { roughness: 0.2 }));
      m.position.y = 0.11;
      m.scale.y = 1.15;
    }
    g.add(m);
    var peana = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.015, 16), MN.metal(0x20283a));
    peana.position.y = 0.008;
    g.add(peana);
    g.userData.nucleo = m;
    g.traverse(function (o) {
      if (o.isMesh) o.castShadow = true;
    });
    return g;
  }
  var COL_PROD = [0xff3b3b, 0xffb347, 0x4dc3ff, 0xff8a1f];

  /* Estantería: un rack metálico con tiras de neón y los cristales encima de cada balda */
  function estanteria(n, giro) {
    var g = new THREE.Group();
    var cn = COL_PROD[(n - 1) % 4];
    g.add(sombraSuelo(1.2, 1.1, 0.9));
    g.add(cajaR(0.9, 0.84, 0.05, MN.metal(0x141a28, 0.5), 0, 0.42, -0.38, 0.01));
    g.add(cajaR(0.07, 0.84, 0.82, MN.metal(0x1d2538), -0.42, 0.42, 0));
    g.add(cajaR(0.07, 0.84, 0.82, MN.metal(0x1d2538), 0.42, 0.42, 0));
    g.add(cajaR(0.95, 0.06, 0.86, MN.metal(0x232d44), 0, 0.84, 0, 0.02));
    [0.05, 0.4].forEach(function (y) {
      g.add(cajaR(0.88, 0.04, 0.8, MN.metal(0x2a3550, 0.2), 0, y, 0, 0.01));
      var tira = cajaR(0.84, 0.014, 0.014, emis(cn, 2.6), 0, y + 0.012, 0.4, 0.004);
      tira.castShadow = false;
      g.add(tira);
    });
    [-0.435, 0.435].forEach(function (x) {
      var v = cajaR(0.014, 0.8, 0.014, emis(cn, 2.4), x, 0.42, 0.405, 0.004);
      v.castShadow = false;
      g.add(v);
    });
    [0.065, 0.415].forEach(function (y, fila) {
      for (var i = 0; i < 3; i++)
        for (var j = 0; j < 2; j++) {
          var pr = producto(n);
          pr.scale.set(1.15, 1.15, 1.15);
          pr.position.set(-0.25 + i * 0.25, y, -0.14 + j * 0.28);
          pr.rotation.y = (i * 7 + j * 3 + fila * 2) % 6;
          g.add(pr);
        }
    });
    /* luz de color que escapa del rack */
    var hl = halo(cn, 1.6, 0.55);
    hl.position.set(0, 0.45, 0.2);
    g.add(hl);
    var lz = charcoLuz(cn, 1.5, 1.4, 0.55);
    lz.position.z = 0.55;
    g.add(lz);
    /* icono del producto flotando encima */
    var holo = producto(n);
    holo.scale.set(0.9, 0.9, 0.9);
    holo.position.set(0, 0.93, 0.0);
    holo.userData.flota = true;
    g.add(holo);
    g.rotation.y = giro;
    return g;
  }

  /* Terminal de entrega (la «caja»): base oscura con neón y una pantalla holográfica */
  function mostrador(giro) {
    var g = new THREE.Group();
    g.add(sombraSuelo(1.4, 1.2, 0.9));
    g.add(cajaR(0.92, 0.62, 0.7, MN.metal(0x161c2c, 0.35), 0, 0.31, 0, 0.025));
    g.add(cajaR(0.94, 0.03, 0.72, emis(NEON.cian, 2.2), 0, 0.06, 0, 0.01));
    g.add(cajaR(1.0, 0.06, 0.78, MN.metal(0x1b2236, 0.35), 0, 0.65, 0, 0.022));
    g.add(marcoNeon(0.98, 0.76, 0.686, NEON.cian, 0.03, 2.8));
    /* terminal */
    g.add(cajaR(0.34, 0.1, 0.26, MN.metal(0x0e1320, 0.3), 0.2, 0.73, -0.06, 0.02));
    var pant = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ map: tx('holoEur', function () { return TEX.holo('€', '#3dff9b'); }), transparent: true, opacity: 0.95, toneMapped: false }));
    pant.position.set(0.2, 0.9, -0.12);
    pant.rotation.x = -0.25;
    g.add(pant);
    /* lector */
    g.add(cajaR(0.14, 0.02, 0.16, emis(NEON.magenta, 1.6), -0.22, 0.7, 0.1, 0.008));
    var hl = halo(NEON.cian, 1.7, 0.5);
    hl.position.set(0, 0.5, 0.35);
    g.add(hl);
    var lz = charcoLuz(NEON.cian, 1.7, 1.6, 0.55);
    lz.position.z = 0.55;
    g.add(lz);
    g.rotation.y = giro;
    return g;
  }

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
  /* Los clientes son figuras holográficas: cuerpo de luz, visor y un anillo en el suelo */
  function cliente(i) {
    var g = new THREE.Group();
    var col = [NEON.magenta, NEON.cian, NEON.amarillo, NEON.verde, NEON.violeta, NEON.naranja][i % 6];
    var hm = function (f) {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(col).multiplyScalar(0.4),
        emissive: col,
        emissiveIntensity: f,
        transparent: true,
        opacity: 0.78,
        roughness: 0.3,
        metalness: 0.2
      });
    };
    var cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.3, 6, 14), hm(0.9));
    cuerpo.position.y = 0.66;
    cuerpo.castShadow = false;
    g.add(cuerpo);
    var pecho = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.012, 6, 24), emis(0xffffff, 1.6));
    pecho.rotation.x = Math.PI / 2;
    pecho.position.y = 0.78;
    g.add(pecho);
    var piernas = [];
    [-1, 1].forEach(function (sg) {
      var pv = new THREE.Group();
      pv.position.set(sg * 0.08, 0.4, 0);
      var pe = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), hm(0.7));
      pe.position.y = -0.17;
      pv.add(pe);
      g.add(pv);
      piernas.push(pv);
    });
    var brazos = [];
    [-1, 1].forEach(function (sg) {
      var bv = new THREE.Group();
      bv.position.set(sg * 0.24, 0.84, 0);
      var br = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), hm(0.7));
      br.position.y = -0.15;
      bv.add(br);
      g.add(bv);
      brazos.push(bv);
    });
    var cabeza = new THREE.Group();
    cabeza.position.y = 1.14;
    var cr = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), hm(0.8));
    cabeza.add(cr);
    var visor = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12, -0.9, 1.8, 1.15, 0.5), emis(0xffffff, 2.4, { transparent: true, opacity: 0.95 }));
    visor.rotation.y = Math.PI;
    visor.scale.set(1.04, 1.04, 1.04);
    cabeza.add(visor);
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), emis(col, 2));
    ant.position.set(0.08, 0.22, 0);
    ant.rotation.z = -0.3;
    cabeza.add(ant);
    g.add(cabeza);
    /* anillo de proyección */
    var ani = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 8, 36), emis(col, 2.4));
    ani.rotation.x = Math.PI / 2;
    ani.position.y = 0.02;
    g.add(ani);
    var disco = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }));
    disco.rotation.x = -Math.PI / 2;
    disco.position.y = 0.015;
    g.add(disco);
    var hl = halo(col, 1.3, 0.45);
    hl.position.y = 0.7;
    g.add(hl);
    g.userData.cabeza = cabeza;
    g.userData.piernas = piernas;
    g.userData.brazos = brazos;
    g.userData.mats = [cuerpo.material];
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
    var cuerpoMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(ASPECTO.color).multiplyScalar(0.25).lerp(new THREE.Color(0x44527a), 0.65), roughness: 0.3, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5 });
    var acento = new THREE.MeshStandardMaterial({ color: new THREE.Color(ASPECTO.color).multiplyScalar(0.3), emissive: ASPECTO.color, emissiveIntensity: 1.5, roughness: 0.4 });
    var oscuro = new THREE.MeshPhysicalMaterial({ color: 0x0d121d, roughness: 0.35, metalness: 0.9, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 1.3 });
    var luzMat = new THREE.MeshStandardMaterial({ color: ASPECTO.luz, emissive: ASPECTO.luz, emissiveIntensity: 1.1 });
    /* sombra bajo el robot */
    var sombra = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), new THREE.MeshBasicMaterial({ map: halo(ASPECTO.color, 1).material.map, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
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
    var anillo = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.02, 8, 24), acento);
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
    var bolaMat = acento;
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
      var art = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), acento);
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
      var llanta = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.11, 18), acento);
      llanta.rotation.z = Math.PI / 2;
      pivote.add(llanta);
      var marca = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.02), acento);
      marca.position.set(0, 0.0, 0.1);
      pivote.add(marca);
      g.add(pivote);
      ruedas.push(pivote);
    });
    /* flecha delantera en el suelo */
    var fl = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), acento);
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

  /* ---------- Lluvia fina de neón ---------- */
  var LL = { n: 420, pos: null, vel: null };
  function iniciarLluvia() {
    LL.pos = new Float32Array(LL.n * 6);
    LL.vel = new Float32Array(LL.n);
    for (var i = 0; i < LL.n; i++) reponerGota(i, true);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(LL.pos, 3));
    lluvia = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.28, depthWrite: false }));
    lluvia.frustumCulled = false;
    scene.add(lluvia);
  }
  function reponerGota(i, inicio) {
    var x = (Math.random() - 0.5) * 22,
      z = (Math.random() - 0.5) * 18,
      y = inicio ? Math.random() * 9 : 8 + Math.random() * 2;
    LL.pos.set([x, y, z, x - 0.02, y + 0.35, z], i * 6);
    LL.vel[i] = 9 + Math.random() * 5;
  }
  function actualizarLluvia(dt) {
    if (!lluvia) return;
    var s = dt / 1000;
    for (var i = 0; i < LL.n; i++) {
      var o = i * 6,
        d = LL.vel[i] * s;
      LL.pos[o + 1] -= d;
      LL.pos[o + 4] -= d;
      if (LL.pos[o + 1] < 0) reponerGota(i, false);
    }
    lluvia.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- 3. Escena y cámara ---------- */
  var ctn, renderer, scene, camera, luz, relleno, puntoCaja, luzMag, luzCian, lluvia, disponible = false;
  var mundo = null; /* grupo con el mapa actual */
  var R = null; /* robot */
  var bolsaG = null;
  var clientesG = [];
  var info = { cols: 1, rows: 1, cajaPos: null, cajaDir: null };
  var burbuja, flotantes;
  var camBase = new THREE.Vector3(),
    camMira = new THREE.Vector3();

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
      renderer.toneMappingExposure = 1.05;
      ctn.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0x6b7bff, 0x2a1240, 0.55));
      /* entorno nocturno: cielo oscuro con focos de neón, para que el metal y el suelo mojado reflejen colores */
      try {
        var pm = new THREE.PMREMGenerator(renderer),
          esc = new THREE.Scene(),
          sg = new THREE.SphereGeometry(20, 32, 16),
          cols = [],
          vp = sg.attributes.position,
          c1 = new THREE.Color(0x070416),
          c2 = new THREE.Color(0x3a1260),
          c3 = new THREE.Color(0x0a0818);
        for (var vi = 0; vi < vp.count; vi++) {
          var yy = vp.getY(vi) / 20,
            col = yy > 0 ? c2.clone().lerp(c1, Math.pow(yy, 0.6)) : c3;
          cols.push(col.r, col.g, col.b);
        }
        sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        esc.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
        [[-9, 6, 2, NEON.magenta, 14], [9, 5, 3, NEON.cian, 14], [0, 12, -6, NEON.violeta, 8], [4, 3, 10, NEON.amarillo, 6], [-6, 3, -10, NEON.cian, 8]].forEach(function (f) {
          var q = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(f[3]).multiplyScalar(f[4]) }));
          q.position.set(f[0], f[1], f[2]);
          q.lookAt(0, 0, 0);
          esc.add(q);
        });
        scene.environment = pm.fromScene(esc, 0.02).texture;
        pm.dispose();
      } catch (e) {}
      /* cielo: degradado de noche con resplandor de ciudad en el horizonte */
      var fondoT = lienzo(16, 256, function (cx, w, h) {
        var g = cx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#05030f');
        g.addColorStop(0.45, '#160a33');
        g.addColorStop(0.8, '#4a1259');
        g.addColorStop(1, '#a3237a');
        cx.fillStyle = g;
        cx.fillRect(0, 0, w, h);
      });
      scene.background = fondoT;
      scene.fog = new THREE.Fog(0x1a0d33, 14, 46);
      luz = new THREE.DirectionalLight(0x9db8ff, 1.2);
      luz.castShadow = true;
      luz.shadow.mapSize.set(4096, 4096);
      luz.shadow.bias = -0.0004;
      luz.shadow.normalBias = 0.025;
      luz.shadow.radius = 3;
      scene.add(luz);
      scene.add(luz.target);
      luzMag = new THREE.PointLight(NEON.magenta, 7, 14, 1.8);
      luzCian = new THREE.PointLight(NEON.cian, 7, 14, 1.8);
      scene.add(luzMag);
      scene.add(luzCian);
      relleno = new THREE.DirectionalLight(0xff5fd0, 0.25);
      relleno.position.set(-6, 5, -4);
      scene.add(relleno);
      puntoCaja = new THREE.PointLight(NEON.cian, 0.0, 6, 1.6);
      scene.add(puntoCaja);
      iniciarParticulas();
      iniciarLluvia();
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
      camBase.set(0, 1.25, 3.0);
      camMira.set(0, 0.62, 0);
      luzMag.position.set(-2.5, 2.4, 1.5);
      luzCian.position.set(2.5, 2.4, 1.5);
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
    var distV = alto / 2 / Math.tan(fovV / 2) / 0.8 / Math.sin((33 * Math.PI) / 180) * 0.8;
    var distH = ancho / 2 / (Math.tan(fovV / 2) * camera.aspect);
    var dist = Math.max(distV, distH);
    var ang = (33 * Math.PI) / 180;
    camera.position.set(cxm, Math.sin(ang) * dist, czm + Math.cos(ang) * dist);
    camera.lookAt(cxm, 0.9, czm);
    camBase.set(camera.position.x, camera.position.y, camera.position.z);
    camMira.set(cxm, 0.9, czm);
    luzMag.position.set(cxm - info.cols * 0.6 - 1.5, 3.2, czm - 1);
    luzCian.position.set(cxm + info.cols * 0.6 + 1.5, 3.2, czm + 1);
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
    /* asfalto mojado que refleja los neones */
    var ext = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), MN.asfalto());
    ext.rotation.x = -Math.PI / 2;
    ext.position.y = -0.06;
    ext.receiveShadow = true;
    mundo.add(ext);
    var rch = azar(info.cols * 7 + info.rows * 3 + 1);
    for (var ci = 0; ci < 4; ci++) {
      var ch = new THREE.Mesh(new THREE.CircleGeometry(0.4 + rch() * 0.5, 24), MN.charco());
      ch.rotation.x = -Math.PI / 2;
      ch.scale.y = 0.6 + rch() * 0.5;
      var ang0 = rch() * 6.28,
        rr = Math.max(info.cols, info.rows) * 0.5 + 1.6 + rch() * 2.5;
      ch.position.set(Math.cos(ang0) * rr * 1.2, -0.055, Math.sin(ang0) * rr * 0.9 + 1);
      mundo.add(ch);
    }
    /* suelo de la zona de juego: paneles oscuros con líneas de neón */
    var hx = info.cols / 2,
      hz = info.rows / 2;
    var base = cajaR(info.cols + 0.5, 0.1, info.rows + 0.5, MN.metal(0x0a0e18, 0.5), 0, -0.12, 0, 0.04);
    base.castShadow = false;
    mundo.add(base);
    var borde = new THREE.Mesh(new THREE.BoxGeometry(info.cols + 0.56, 0.02, info.rows + 0.56), emis(NEON.magenta, 2.2));
    borde.position.y = -0.14;
    mundo.add(borde);
    var haloBorde = charcoLuz(NEON.magenta, info.cols + 3, info.rows + 3, 0.35);
    haloBorde.position.y = -0.04;
    mundo.add(haloBorde);
    for (var y = 0; y < info.rows; y++)
      for (var x = 0; x < info.cols; x++) {
        var c = (grid[y] || '')[x];
        if (c === undefined) continue;
        var p = pos(x, y);
        var losa = cajaR(0.99, 0.12, 0.99, MN.suelo((x + y) % 2), p.x, -0.06, p.z, 0.012);
        losa.castShadow = false;
        mundo.add(losa);
        if (c === '#') {
          var sbr = sombraSuelo(1.5, 1.5, 0.5);
          sbr.position.set(p.x, 0.004, p.z);
          mundo.add(sbr);
          mundo.add(cajaR(1, 0.7, 1, MN.metal(0x141a2a, 0.4), p.x, 0.35, p.z, 0.025));
          var cw = NEON_LISTA[(x * 3 + y * 5) % 2 === 0 ? 0 : 1];
          var tw = marcoNeon(1.0, 1.0, 0.705, cw, 0.05, 2.8);
          tw.position.set(p.x, 0, p.z);
          mundo.add(tw);
          var fr = cajaR(1.01, 0.018, 1.01, emis(cw, 2.0), p.x, 0.12, p.z, 0.006);
          fr.castShadow = false;
          mundo.add(fr);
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
          var ct = textoNeon('CAJA', NEON.magenta, 0.62, 0.22, true);
          ct.position.set(p.x + f2.dx * 0.34, 1.28, p.z + f2.dy * 0.34);
          ct.rotation.y = f2.giro;
          mundo.add(ct);
          puntoCaja.position.set(p.x, 1.2, p.z);
          puntoCaja.intensity = 3;
          info.cajaPos = { x: x, y: y, dx: f2.dx, dy: f2.dy, wx: p.x, wz: p.z };
        }
      }
    /* ciudad de fondo: rascacielos con ventanas encendidas y carteles */
    var rr2 = azar(info.cols * 13 + info.rows * 5 + 3);
    var fachadas = [0, 1, 2, 3].map(function (k) {
      return new THREE.MeshStandardMaterial({ color: 0x0b0e18, emissive: 0xffffff, emissiveMap: tx('vent' + k, function () { return TEX.ventanas(40 + k * 7, 128, 256); }), emissiveIntensity: 1.1, roughness: 0.6, metalness: 0.3 });
    });
    var textos = ['JAVA', '{ }', 'int x', 'for', 'class', ';', 'main', 'Robot', '404', 'if'];
    for (var bi = 0; bi < 34; bi++) {
      var lado = bi % 3,
        w = 1.4 + rr2() * 2.2,
        hgt = 4 + rr2() * 13,
        d = 1.4 + rr2() * 2,
        bx,
        bz;
      if (lado === 0) {
        bx = (rr2() - 0.5) * (info.cols + 30);
        bz = -hz - 10 - rr2() * 18;
      } else if (lado === 1) {
        bx = -hx - 10 - rr2() * 14;
        bz = (rr2() - 0.7) * 26;
      } else {
        bx = hx + 10 + rr2() * 14;
        bz = (rr2() - 0.7) * 26;
      }
      var edi = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), fachadas[bi % 4]);
      edi.position.set(bx, hgt / 2 - 0.06, bz);
      mundo.add(edi);
      var cNeon = NEON_LISTA[(rr2() * NEON_LISTA.length) | 0];
      var tope = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.1, d + 0.05), emis(cNeon, 2.4));
      tope.position.set(bx, hgt - 0.06, bz);
      mundo.add(tope);
      if (rr2() > 0.55) {
        var car = textoNeon(textos[(rr2() * textos.length) | 0], cNeon, Math.min(w, 2.2), 0.7, true);
        car.position.set(bx, hgt * (0.35 + rr2() * 0.4), bz + d / 2 + 0.03);
        mundo.add(car);
      }
    }
    /* farolas y balizas de neón alrededor */
    [[-hx - 0.7, hz + 0.5, NEON.cian], [hx + 0.7, hz + 0.5, NEON.magenta], [-hx - 0.7, -hz - 0.4, NEON.magenta], [hx + 0.7, -hz - 0.4, NEON.cian]].forEach(function (b) {
      var po = new THREE.Group();
      po.add(cajaR(0.07, 1.3, 0.07, MN.metal(0x151b2b), 0, 0.65, 0, 0.02));
      var tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), emis(b[2], 3));
      tubo.position.y = 1.0;
      po.add(tubo);
      var hh = halo(b[2], 0.9, 0.55);
      hh.position.y = 1.0;
      po.add(hh);
      var sm = sombraSuelo(0.5, 0.5, 0.8);
      po.add(sm);
      po.position.set(b[0], 0, b[1]);
      mundo.add(po);
    });
    /* cajas apiladas y tuberías para dar vida al borde */
    [[-hx - 1.2, hz * 0.2], [hx + 1.3, -hz * 0.3]].forEach(function (b, i) {
      var cj = new THREE.Group();
      cj.add(cajaR(0.6, 0.5, 0.6, MN.metal(0x1c2336, 0.45), 0, 0.25, 0, 0.03));
      cj.add(marcoNeon(0.6, 0.6, 0.505, NEON_LISTA[i + 1], 0.04, 2.6));
      cj.add(cajaR(0.42, 0.36, 0.42, MN.metal(0x232c44, 0.4), 0.05, 0.68, 0.02, 0.025));
      cj.position.set(b[0], 0, b[1]);
      cj.rotation.y = 0.4 + i;
      mundo.add(cj);
    });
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
    nucleos = [];
    flotando = [];
    mundo.traverse(function (o) {
      if (o.userData && o.userData.nucleo) nucleos.push(o.userData.nucleo);
      if (o.userData && o.userData.flota) flotando.push(o);
    });
    bolsaG = new THREE.Group();
    R.g.add(bolsaG);
    bolsaKey = '';
    ultimoCli = 0;
    ultimoDinero = 0;
    ajustar();
  }

  /* ---------- 4. Animación ---------- */
  var nucleos = [],
    flotando = [],
    bolsaKey = '',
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
    actualizarLluvia(dt);
    nucleos.forEach(function (n) {
      n.rotation.y += dt * 0.0016;
    });
    flotando.forEach(function (n, i) {
      n.position.y = 0.95 + Math.sin(ahora / 600 + i) * 0.04;
      n.rotation.y += dt * 0.0012;
    });
    clientesG.forEach(function (c, i) {
      var op = 0.72 + Math.sin(ahora / 90 + i * 3) * 0.04 + (Math.random() > 0.985 ? -0.25 : 0);
      c.userData.mats.forEach(function (m) {
        m.opacity = op;
      });
    });
    if (!modoTaller) {
      var sw = Math.sin(ahora / 3800) * 0.35;
      camera.position.set(camBase.x + sw, camBase.y + Math.sin(ahora / 5200) * 0.08, camBase.z);
      camera.lookAt(camMira);
    }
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
