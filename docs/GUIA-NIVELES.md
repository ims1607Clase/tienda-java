# Guía para añadir o cambiar niveles

Los niveles están en `src/js/niveles/unidad-01.js`, `unidad-02.js`… Cada nivel es un bloque `NIVELES.push({ ... })`.
No hace falta saber cómo funciona el resto del juego.

## Un nivel, campo a campo

```js
NIVELES.push({
  id: 'u2-05',                       // único; no lo repitas
  unidad: 2,
  apartado: '2.4 Bucles',            // apartado de los apuntes
  titulo: 'while: repetir mientras',
  teoria: '<p>Texto breve con <code>código</code>.</p>',   // HTML
  objetivo: 'Lo que tiene que conseguir el alumno.',
  pistas: ['Pista 1', 'Pista 2', 'Pista 3'],              // de menos a más ayuda
  desbloquea: 'while',               // la "tecnología" que se aprende en este nivel
  inicio: PLANTILLA,                 // código con el que empieza (o PLANTILLA_SCANNER, PLANTILLA_PRODUCTOS, o texto propio)
  casos: [                           // cada caso es una tienda distinta donde se prueba el código
    { mapa: ['#t#', '.RX'], clientes: [[1], [1]] },
    { mapa: ['#t#', '.RX'], clientes: [[1]], entrada: '5' } // entrada = lo que "escribe" el usuario en el teclado
  ],
  meta: metaServirTodos,             // cuándo se supera (ver abajo)
  reglas: [{ re: /\bwhile\s*\(/, msg: 'Usa un while.' }],  // cosas que el código DEBE contener
  solucion: '...'                    // código correcto (lo usa el verificador y el botón de solución)
});
```

## El mapa y los clientes

Cada texto del mapa es una fila. Símbolos:

| Símbolo | Significa |
|---|---|
| `.` | suelo |
| `#` | pared (el robot choca) |
| `X` | caja: aquí se entrega el pedido (`entregar()` con la caja delante) |
| `t` `p` `r` `c` | estanterías de tomate, pan, refresco y calabaza (`coger()` con la estantería delante) |
| `R` | el robot empieza aquí |

Los bordes del campo cuentan como pared. El robot mira a la derecha salvo que pongas `dir: 'N'`, `'S'` u `'O'` en el caso.

`clientes` es la cola: una lista de pedidos, y cada pedido una lista de productos
(`1` tomate, `2` pan, `3` refresco, `4` calabaza). Ejemplo: `clientes: [[1, 2], [3]]` = el primer cliente pide tomate y pan, el segundo un refresco.
La bolsa del robot admite hasta 3 productos. Precios: tomate 2 €, pan 1 €, refresco 3 €, calabaza 4 €.

## Cuándo se supera (`meta`)

- `metaServirTodos`: atender a todos los clientes (y, si el caso tiene `salida`, que la consola muestre ese texto).
- `metaBolsa`: la bolsa debe quedar con los productos de `bolsa` del caso (para niveles sin cliente).
- `metaSalida`: solo se comprueba el texto de la consola (`salida` del caso).
- O tu propia función: `meta: function (est, salida, caso) { return est.dinero >= 5 ? true : 'Falta dinero'; }`
  (devuelve `true` si está bien, o un texto explicando qué falla). `est` tiene `servidos`, `dinero`, `bolsa`, `x`, `y`…

## Órdenes del robot (se pueden usar en los niveles)

`mover()`, `mover(n)`, `girarIzquierda()`, `girarDerecha()`, `coger()`, `entregar()`,
`hayPared()`, `hayCliente()`, `productoDelante()`, `pedido(i)`, `cuantosPide()`, `getBolsa()`, `getX()`, `getY()`, `getAncho()`, `getAlto()`, `getDinero()`.
Se definen en `src/js/mundo.js`; para añadir otra, copia una del objeto `natives`.
Los productos se usan como números; por eso muchos niveles empiezan con `final int TOMATE = 1;` etc. (`PLANTILLA_PRODUCTOS`).

## Comprobar que todo funciona

```
node test/verificar.js
```
Prueba que la solución de cada nivel lo supera y que el código inicial no (si ya lo superase, el nivel no tendría gracia).

Si tienes un JDK instalado, `node test/java-real.js` compila cada solución con `javac` y comprueba que Java de verdad escribe lo mismo que espera el nivel (los niveles con `sinJavaReal: true`, los de bases de datos, se saltan porque el JDK no trae driver).

## Niveles de varias clases (Unidades 4 a 8)

Se escriben con `consola({...})` y `L([...líneas...])` (ver el final de `comun.js`): el programa es un fichero con varias clases y el nivel solo comprueba la consola.

## Activar una unidad nueva (9…)

1. Copia `unidad-08.js` como `unidad-09.js` y escribe sus niveles.
2. En `src/index.html` añade `<script src="js/niveles/unidad-09.js"></script>`.
3. Añade su mundo en `MUNDOS` y las frases de los clientes en `DIALOGOS` (`niveles/dialogos.js`) y quita la unidad de `pendientes.js`.
4. Si usa algo que el intérprete aún no sabe, hay que ampliar `src/js/interprete-java.js` antes y probarlo con `node test/java-real.js`.
