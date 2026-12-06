/* ============================================================
   Intérprete de Java
   Ejecuta un subconjunto de Java (el que se da en el curso) dentro del navegador. Se usa en el editor, los simuladores y la corrección.
   ============================================================ */
/* Intérprete de un subconjunto de Java para los temas 1 y 2 de Programación (1º DAM).
   Soporta: tipos primitivos, String, operadores, casting, if/switch/bucles, break/continue/return,
   Scanner, Math, métodos estáticos, clases sencillas, excepciones y assert. Sin arrays por ahora. */
(function (root) {
  'use strict';

  function CompileError(line, msg) {
    this.line = line;
    this.msg = msg;
  }
  function Halt(msg) {
    this.msg = msg;
  }
  function Wait() {}
  function JThrow(obj) {
    this.obj = obj;
  }
  function Exit(code) {
    this.code = code;
  }

  /* ---------------- Léxico ---------------- */
  var OPS = [
    '>>>=',
    '<<=',
    '>>=',
    '>>>',
    '...',
    '++',
    '--',
    '&&',
    '||',
    '==',
    '!=',
    '<=',
    '>=',
    '+=',
    '-=',
    '*=',
    '/=',
    '%=',
    '&=',
    '|=',
    '^=',
    '->',
    '::',
    '<<',
    '>>',
    '+',
    '-',
    '*',
    '/',
    '%',
    '<',
    '>',
    '=',
    '!',
    '~',
    '?',
    ':',
    ';',
    ',',
    '.',
    '(',
    ')',
    '{',
    '}',
    '[',
    ']',
    '&',
    '|',
    '^'
  ];
  var NUMRE =
    /0[xX][0-9a-fA-F_]+[lL]?|0[bB][01_]+[lL]?|(?:\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?|\.\d[\d_]*(?:[eE][+-]?\d+)?)[fFdDlL]?/y;

  function lex(src) {
    var toks = [],
      i = 0,
      n = src.length,
      line = 1;
    function err(m) {
      throw new CompileError(line, m);
    }
    while (i < n) {
      var c = src[i];
      if (c === '\n') {
        line++;
        i++;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        var e = src.indexOf('*/', i + 2);
        if (e < 0) err('comentario sin cerrar: falta */');
        for (var k = i; k < e; k++) if (src[k] === '\n') line++;
        i = e + 2;
        continue;
      }
      if (/[\p{L}_$]/u.test(c)) {
        var j = i + 1;
        while (j < n && /[\p{L}\p{N}_$]/u.test(src[j])) j++;
        toks.push({ t: 'id', v: src.slice(i, j), line: line });
        i = j;
        continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        NUMRE.lastIndex = i;
        var m = NUMRE.exec(src);
        var s = m[0];
        i += s.length;
        var raw = s.replace(/_/g, ''),
          tk = { t: 'num', line: line };
        var last = raw[raw.length - 1],
          hex = /^0[xXbB]/.test(raw);
        if (/[lL]$/.test(raw)) {
          tk.k = 'long';
          tk.v = BigInt(raw.slice(0, -1));
        } else if (!hex && /[fF]$/.test(raw)) {
          tk.k = 'float';
          tk.v = Math.fround(parseFloat(raw));
        } else if (!hex && (/[dD]$/.test(raw) || /[.eE]/.test(raw))) {
          tk.k = 'double';
          tk.v = parseFloat(raw);
        } else {
          var big = BigInt(raw);
          tk.k = 'int';
          if (big > 2147483648n)
            throw new CompileError(line, 'número entero demasiado grande: ' + raw + ' (usa L para long)');
          tk.v = Number(big);
          tk.big = big === 2147483648n;
        }
        toks.push(tk);
        continue;
      }
      if (c === '"') {
        var j2 = i + 1,
          str = '';
        while (true) {
          if (j2 >= n || src[j2] === '\n') err('cadena sin cerrar: falta la comilla "');
          var ch = src[j2];
          if (ch === '"') break;
          if (ch === '\\') {
            var nx = src[j2 + 1];
            j2 += 2;
            if (nx === 'n') str += '\n';
            else if (nx === 't') str += '\t';
            else if (nx === 'r') str += '\r';
            else if (nx === '0') str += '\0';
            else if (nx === 'u') {
              str += String.fromCharCode(parseInt(src.substr(j2, 4), 16));
              j2 += 4;
            } else str += nx;
            continue;
          }
          str += ch;
          j2++;
        }
        toks.push({ t: 'str', v: str, line: line });
        i = j2 + 1;
        continue;
      }
      if (c === "'") {
        var j3 = i + 1,
          cv;
        if (src[j3] === '\\') {
          var q = src[j3 + 1];
          j3 += 2;
          cv =
            q === 'n'
              ? 10
              : q === 't'
                ? 9
                : q === 'r'
                  ? 13
                  : q === '0'
                    ? 0
                    : q === 'u'
                      ? ((j3 += 4), parseInt(src.substr(j3 - 4, 4), 16))
                      : q.charCodeAt(0);
        } else {
          cv = src.charCodeAt(j3);
          j3++;
        }
        if (src[j3] !== "'")
          err("carácter mal escrito: los char van entre comillas simples y con un solo carácter, como 'a'");
        toks.push({ t: 'chr', v: cv, line: line });
        i = j3 + 1;
        continue;
      }
      var op = null;
      for (var oi = 0; oi < OPS.length; oi++)
        if (src.startsWith(OPS[oi], i)) {
          op = OPS[oi];
          break;
        }
      if (!op) err('carácter no válido: ' + c);
      toks.push({ t: 'op', v: op, line: line });
      i += op.length;
    }
    toks.push({ t: 'eof', v: '<fin>', line: line });
    return toks;
  }

  /* ---------------- Sintaxis ---------------- */
  var PRIMS = { byte: 1, short: 1, int: 1, long: 1, float: 1, double: 1, char: 1, boolean: 1 };
  var RESERVED = {
    abstract: 1,
    assert: 1,
    boolean: 1,
    break: 1,
    byte: 1,
    case: 1,
    catch: 1,
    char: 1,
    class: 1,
    continue: 1,
    default: 1,
    do: 1,
    double: 1,
    else: 1,
    extends: 1,
    final: 1,
    finally: 1,
    float: 1,
    for: 1,
    if: 1,
    implements: 1,
    import: 1,
    instanceof: 1,
    int: 1,
    interface: 1,
    long: 1,
    new: 1,
    package: 1,
    private: 1,
    protected: 1,
    public: 1,
    return: 1,
    short: 1,
    static: 1,
    super: 1,
    switch: 1,
    this: 1,
    throw: 1,
    throws: 1,
    try: 1,
    void: 1,
    while: 1,
    true: 1,
    false: 1,
    null: 1
  };
  var MODS = { public: 1, private: 1, protected: 1, static: 1, final: 1, abstract: 1 };
  RESERVED.enum = 1;
  RESERVED = Object.assign(Object.create(null), RESERVED);
  PRIMS = Object.assign(Object.create(null), PRIMS);
  MODS = Object.assign(Object.create(null), MODS);
  var TPARAMS = Object.create(null); /* nombres de parámetros de tipo (T, E, K, V…) declarados en el programa */
  var WRAP = { Integer: 'int', Double: 'double', Long: 'long', Short: 'short', Byte: 'byte', Float: 'float', Character: 'char', Boolean: 'boolean' };

  function Parser(toks) {
    this.t = toks;
    this.p = 0;
    this.extra = [];
    this.lastVarargs = false;
  }
  var P = Parser.prototype;
  P.peek = function (k) {
    return this.t[Math.min(this.p + (k || 0), this.t.length - 1)];
  };
  P.next = function () {
    return this.t[this.p++];
  };
  P.line = function () {
    return this.peek().line;
  };
  P.isOp = function (v, k) {
    var t = this.peek(k);
    return t.t === 'op' && t.v === v;
  };
  P.isId = function (v, k) {
    var t = this.peek(k);
    return t.t === 'id' && t.v === v;
  };
  P.err = function (m, tok) {
    throw new CompileError((tok || this.peek()).line, m);
  };
  P.errPrev = function (m) {
    var pt = this.t[Math.max(this.p - 1, 0)];
    throw new CompileError(pt.line, m);
  };
  P.expectOp = function (v) {
    if (this.isOp(v)) return this.next();
    if (v === ';' || v === ')' || v === '}' || v === ']' || v === '(' || v === '{')
      this.errPrev("se esperaba '" + v + "'" + (v === ';' ? ' al final de la instrucción' : ''));
    this.err("se esperaba '" + v + "'");
  };
  P.expectId = function () {
    var t = this.peek();
    if (t.t !== 'id' || RESERVED[t.v])
      this.err(
        'se esperaba un identificador' + (t.t === 'id' ? ' (' + t.v + ' es una palabra reservada)' : '')
      );
    return this.next().v;
  };
  P.acceptOp = function (v) {
    if (this.isOp(v)) {
      this.p++;
      return true;
    }
    return false;
  };

  P.parseProgram = function () {
    while (this.isId('package') || this.isId('import')) {
      while (!this.isOp(';') && this.peek().t !== 'eof') this.p++;
      this.expectOp(';');
    }
    var k = 0;
    while (this.peek(k).t === 'id' && MODS[this.peek(k).v]) k++;
    if (this.isId('class', k) || this.isId('interface', k) || this.isId('enum', k)) {
      var classes = [];
      while (this.peek().t !== 'eof') classes.push(this.parseClass());
      return { mode: 'class', classes: classes.concat(this.extra) };
    }
    var stmts = [];
    while (this.peek().t !== 'eof') {
      if (this.isOp('}')) this.err("sobra una llave '}'");
      stmts.push(this.parseStatement());
    }
    return { mode: 'body', stmts: stmts };
  };

  P.parseMods = function () {
    var m = {};
    while (this.peek().t === 'id' && MODS[this.peek().v]) m[this.next().v] = true;
    return m;
  };

  P.skipGenerics = function (collect) {
    var depth = 0,
      prev = null;
    do {
      var t = this.next();
      if (t.t === 'eof') this.errPrev("falta cerrar '>' de los genéricos");
      if (t.t === 'op') {
        if (t.v === '<') depth++;
        else if (t.v === '>') depth--;
        else if (t.v === '>>') depth -= 2;
        else if (t.v === '>>>') depth -= 3;
      } else if (collect && t.t === 'id' && depth === 1 && prev && prev.t === 'op' && (prev.v === '<' || prev.v === ','))
        TPARAMS[t.v] = 1;
      prev = t;
    } while (depth > 0);
  };
  /* Lee un tipo desde la posición k sin consumir; devuelve la posición siguiente o -1 */
  P.scanType = function (k) {
    var t = this.peek(k);
    if (t.t !== 'id' || (RESERVED[t.v] && !PRIMS[t.v])) return -1;
    k++;
    while (this.isOp('.', k) && this.peek(k + 1).t === 'id') k += 2;
    if (this.isOp('<', k)) {
      var d = 0;
      do {
        var u = this.peek(k);
        if (u.t === 'eof') return -1;
        if (u.t === 'op') {
          if (u.v === '<') d++;
          else if (u.v === '>') d--;
          else if (u.v === '>>') d -= 2;
          else if (u.v === '>>>') d -= 3;
          else if (u.v !== ',' && u.v !== '.' && u.v !== '?' && u.v !== '[' && u.v !== ']' && u.v !== '&') return -1;
        } else if (u.t !== 'id') return -1;
        k++;
      } while (d > 0);
      if (d < 0) return -1;
    }
    while (this.isOp('[', k) && this.isOp(']', k + 1)) k += 2;
    return k;
  };
  P.parseType = function () {
    var t = this.peek();
    if (t.t !== 'id') this.err('se esperaba un tipo');
    if (t.v === 'void') {
      this.p++;
      return 'void';
    }
    if (RESERVED[t.v] && !PRIMS[t.v]) this.err('se esperaba un tipo, y ' + t.v + ' no lo es');
    this.p++;
    var name = t.v;
    while (this.isOp('.') && this.peek(1).t === 'id') {
      this.p++;
      name = this.next().v;
    }
    if (this.isOp('<')) this.skipGenerics();
    while (this.isOp('[') && this.isOp(']', 1)) {
      this.p += 2;
      name += '[]';
    }
    return name;
  };
  P.parseArrayLit = function (ty) {
    var line = this.line(),
      et = ty.slice(0, -2),
      items = [];
    this.expectOp('{');
    while (!this.isOp('}')) {
      items.push(this.isOp('{') ? this.parseArrayLit(et) : this.parseExpr());
      if (!this.acceptOp(',')) break;
    }
    this.expectOp('}');
    return { k: 'arrlit', et: et, items: items, line: line };
  };

  P.parseClass = function () {
    var mods = this.parseMods();
    var kind = this.peek().v;
    if (!(this.isId('class') || this.isId('interface') || this.isId('enum')))
      this.err("se esperaba 'class', 'interface' o 'enum'");
    this.p++;
    var name = this.expectId(),
      parent = null,
      ifaces = [];
    if (this.isOp('<')) this.skipGenerics(true);
    if (this.isId('extends')) {
      this.p++;
      if (kind === 'interface') {
        do {
          ifaces.push(this.parseType());
        } while (this.acceptOp(','));
      } else parent = this.parseType();
    }
    if (this.isId('implements')) {
      this.p++;
      do {
        ifaces.push(this.parseType());
      } while (this.acceptOp(','));
    }
    this.expectOp('{');
    var cls = {
      name: name,
      parent: parent,
      ifaces: ifaces,
      fields: [],
      methods: [],
      ctors: [],
      line: this.line(),
      mods: mods,
      isInterface: kind === 'interface',
      isEnum: kind === 'enum',
      consts: []
    };
    if (kind === 'enum') {
      while (this.peek().t === 'id' && !RESERVED[this.peek().v]) {
        var cnm = this.expectId(),
          cl = this.line(),
          cargs = [];
        if (this.isOp('(')) cargs = this.parseArgs();
        cls.consts.push({ name: cnm, args: cargs, line: cl });
        if (!this.acceptOp(',')) break;
      }
      this.acceptOp(';');
    }
    while (!this.isOp('}')) {
      if (this.peek().t === 'eof') this.errPrev("falta la llave '}' que cierra la clase " + name);
      var kk = 0;
      while (this.peek(kk).t === 'id' && MODS[this.peek(kk).v]) kk++;
      if (this.isId('class', kk) || this.isId('interface', kk) || this.isId('enum', kk)) {
        var nc = this.parseClass();
        nc.nested = true;
        this.extra.push(nc);
        continue;
      }
      var mm = this.parseMods();
      if (this.isId('default') && !this.isOp(':', 1)) {
        this.p++;
        mm.default = true;
      }
      if (this.isOp('<')) this.skipGenerics(true);
      if (this.peek().t === 'id' && this.peek().v === name && this.isOp('(', 1)) {
        this.p++;
        var params = this.parseParams();
        this.parseThrows();
        cls.ctors.push({ params: params, body: this.parseBlock(), mods: mm });
        continue;
      }
      var ty = this.parseType(),
        nm = this.expectId();
      if (this.isOp('(')) {
        var ps = this.parseParams(),
          th = this.parseThrows(),
          body = null;
        if (this.isOp('{')) body = this.parseBlock();
        else this.expectOp(';');
        cls.methods.push({
          name: nm,
          ret: ty,
          params: ps,
          body: body,
          mods: mm,
          throwsList: th,
          line: this.line()
        });
      } else {
        if (cls.isInterface) {
          mm.static = true;
          mm.final = true;
        }
        var decls = [{ name: nm, init: null }];
        if (this.acceptOp('=')) decls[0].init = this.isOp('{') ? this.parseArrayLit(ty) : this.parseExpr();
        while (this.acceptOp(',')) {
          var n2 = this.expectId(),
            i2 = null;
          if (this.acceptOp('=')) i2 = this.isOp('{') ? this.parseArrayLit(ty) : this.parseExpr();
          decls.push({ name: n2, init: i2 });
        }
        this.expectOp(';');
        decls.forEach(function (d) {
          cls.fields.push({ name: d.name, type: ty, init: d.init, mods: mm });
        });
      }
    }
    this.expectOp('}');
    return cls;
  };
  P.parseParams = function () {
    this.expectOp('(');
    var ps = [];
    if (!this.isOp(')')) {
      do {
        if (this.isId('final')) this.p++;
        this.lastVarargs = false;
        var ty = this.parseTypeParam(),
          nm = this.expectId();
        ps.push({ type: ty, name: nm, varargs: this.lastVarargs });
      } while (this.acceptOp(','));
    }
    this.expectOp(')');
    return ps;
  };
  P.parseTypeParam = function () {
    var t = this.peek();
    if (t.t !== 'id') this.err('se esperaba un tipo');
    if (t.v === 'String' && this.isOp('[', 1) && this.isOp(']', 2)) {
      this.p += 3;
      return 'String[]';
    }
    var pt = this.parseType();
    if (this.isOp('...')) {
      this.p++;
      this.lastVarargs = true;
      pt += '[]';
    }
    return pt;
  };
  P.parseThrows = function () {
    var l = [];
    if (this.isId('throws')) {
      this.p++;
      do {
        l.push(this.expectId());
      } while (this.acceptOp(','));
    }
    return l;
  };

  P.parseBlock = function () {
    this.expectOp('{');
    var line = this.line(),
      stmts = [];
    while (!this.isOp('}')) {
      if (this.peek().t === 'eof') this.errPrev("falta la llave '}' que cierra el bloque");
      stmts.push(this.parseStatement());
    }
    this.expectOp('}');
    return { k: 'block', stmts: stmts, line: line };
  };

  P.isDeclStart = function () {
    var t = this.peek();
    if (t.t !== 'id') return false;
    if (t.v === 'final') return true;
    if (PRIMS[t.v]) return true;
    if (t.v === 'var' && this.peek(1).t === 'id') return true;
    if (RESERVED[t.v]) return false;
    // Tipo (con genéricos, arrays o paquetes) seguido de un nombre
    var j = this.scanType(0);
    if (j > 0) {
      var a = this.peek(j);
      if (a.t === 'id' && !RESERVED[a.v] && a.v !== 'instanceof') return true;
    }
    return false;
  };

  P.parseDecl = function (needSemi) {
    var line = this.line(),
      fin = false;
    if (this.isId('final')) {
      this.p++;
      fin = true;
    }
    var ty;
    if (this.isId('var') && this.peek(1).t === 'id') {
      this.p++;
      ty = 'var';
    } else ty = this.parseType();
    var ds = [];
    do {
      var nm = this.expectId(),
        init = null;
      if (this.acceptOp('=')) init = this.isOp('{') ? this.parseArrayLit(ty) : this.parseExpr();
      if (ty === 'var' && !init)
        this.err(
          "'var' necesita inicializar la variable en la misma línea (Java no puede deducir el tipo sin un valor)"
        );
      ds.push({ name: nm, init: init });
    } while (this.acceptOp(','));
    if (needSemi) this.expectOp(';');
    return { k: 'decl', type: ty, fin: fin, decls: ds, line: line };
  };

  P.parseStatement = function () {
    var t = this.peek(),
      line = t.line;
    if (t.t === 'op') {
      if (t.v === '{') return this.parseBlock();
      if (t.v === ';') {
        this.p++;
        return { k: 'empty', line: line };
      }
    }
    if (t.t === 'id') {
      switch (t.v) {
        case 'if': {
          this.p++;
          this.expectOp('(');
          var c = this.parseExpr();
          this.expectOp(')');
          var th = this.parseStatement(),
            el = null;
          if (this.isId('else')) {
            this.p++;
            el = this.parseStatement();
          }
          return { k: 'if', cond: c, then: th, els: el, line: line };
        }
        case 'else':
          this.err("'else' sin su 'if' correspondiente");
          break;
        case 'while': {
          this.p++;
          this.expectOp('(');
          var wc = this.parseExpr();
          this.expectOp(')');
          return { k: 'while', cond: wc, body: this.parseStatement(), line: line };
        }
        case 'do': {
          this.p++;
          var body = this.parseStatement();
          if (!this.isId('while')) this.err("se esperaba 'while' después del cuerpo del do");
          this.p++;
          this.expectOp('(');
          var dc = this.parseExpr();
          this.expectOp(')');
          this.expectOp(';');
          return { k: 'dowhile', cond: dc, body: body, line: line };
        }
        case 'for':
          return this.parseFor();
        case 'switch': {
          var sw = this.parseSwitch(false);
          return sw;
        }
        case 'return': {
          this.p++;
          var rv = null;
          if (!this.isOp(';')) rv = this.parseExpr();
          this.expectOp(';');
          return { k: 'return', expr: rv, line: line };
        }
        case 'break':
          this.p++;
          this.expectOp(';');
          return { k: 'break', line: line };
        case 'continue':
          this.p++;
          this.expectOp(';');
          return { k: 'continue', line: line };
        case 'throw': {
          this.p++;
          var te = this.parseExpr();
          this.expectOp(';');
          return { k: 'throw', expr: te, line: line };
        }
        case 'try':
          return this.parseTry();
        case 'assert': {
          this.p++;
          var ac = this.parseExpr(),
            am = null;
          if (this.acceptOp(':')) am = this.parseExpr();
          this.expectOp(';');
          return { k: 'assert', cond: ac, msg: am, line: line };
        }
        case 'this':
          if (this.isOp('(', 1)) {
            this.p++;
            var ta = this.parseArgs();
            this.expectOp(';');
            return { k: 'thisctor', args: ta, line: line };
          }
          break;
        case 'super':
          if (this.isOp('(', 1)) {
            this.p++;
            var sa = this.parseArgs();
            this.expectOp(';');
            return { k: 'superctor', args: sa, line: line };
          }
          break;
        case 'class':
          this.err('no se pueden declarar clases dentro de un método');
          break;
      }
      if (this.isDeclStart()) return this.parseDecl(true);
    }
    var e = this.parseExpr();
    if (!(e.k === 'assign' || e.k === 'call' || e.k === 'mcall' || e.k === 'incdec' || e.k === 'new')) {
      throw new CompileError(
        line,
        'esto no es una instrucción válida (una expresión suelta como esta no hace nada): ¿falta una asignación o una llamada?'
      );
    }
    this.expectOp(';');
    return { k: 'expr', expr: e, line: line };
  };

  P.parseFor = function () {
    var line = this.line();
    this.p++;
    this.expectOp('(');
    var init = [],
      cond = null,
      upd = [];
    if (!this.isOp(';')) {
      if (this.isDeclStart()) {
        var save = this.p;
        var d = this.parseDecl(false);
        if (this.isOp(':')) {
          this.p++;
          var itx = this.parseExpr();
          this.expectOp(')');
          return { k: 'foreach', type: d.type, name: d.decls[0].name, iter: itx, body: this.parseStatement(), line: line };
        }
        init.push(d);
      } else {
        do {
          init.push({ k: 'expr', expr: this.parseExpr(), line: line });
        } while (this.acceptOp(','));
      }
    }
    this.expectOp(';');
    if (!this.isOp(';')) cond = this.parseExpr();
    this.expectOp(';');
    if (!this.isOp(')')) {
      do {
        upd.push(this.parseExpr());
      } while (this.acceptOp(','));
    }
    this.expectOp(')');
    return { k: 'for', init: init, cond: cond, upd: upd, body: this.parseStatement(), line: line };
  };

  P.parseSwitch = function (isExpr) {
    var line = this.line();
    this.p++;
    this.expectOp('(');
    var e = this.parseExpr();
    this.expectOp(')');
    this.expectOp('{');
    var cases = [],
      arrow = null;
    while (!this.isOp('}')) {
      if (this.peek().t === 'eof') this.errPrev("falta la llave '}' del switch");
      var labels = null,
        lt = this.peek();
      if (this.isId('case')) {
        this.p++;
        labels = [];
        do {
          labels.push(this.parseTernary());
        } while (this.acceptOp(','));
      } else if (this.isId('default')) {
        this.p++;
      } else this.err("dentro de un switch se esperaba 'case' o 'default'");
      var isArrow;
      if (this.acceptOp('->')) isArrow = true;
      else if (this.acceptOp(':')) isArrow = false;
      else this.err("se esperaba ':' o '->' después del case");
      if (arrow !== null && arrow !== isArrow)
        this.err("no se pueden mezclar 'case ... :' y 'case ... ->' en el mismo switch", lt);
      arrow = isArrow;
      var body;
      if (isArrow) {
        if (this.isOp('{')) body = this.parseBlock();
        else if (this.isId('throw')) body = this.parseStatement();
        else {
          var ex = this.parseExpr();
          this.expectOp(';');
          body = { k: 'expr', expr: ex, line: lt.line, val: true };
        }
      } else {
        body = [];
        while (!this.isOp('}') && !this.isId('case') && !this.isId('default')) {
          if (this.peek().t === 'eof') this.errPrev("falta la llave '}' del switch");
          body.push(this.parseStatement());
        }
      }
      cases.push({ labels: labels, body: body, line: lt.line });
    }
    this.expectOp('}');
    return { k: 'switch', expr: e, cases: cases, arrow: !!arrow, isExpr: isExpr, line: line };
  };

  P.parseTry = function () {
    var line = this.line();
    this.p++;
    var res = null;
    if (this.isOp('(')) {
      this.p++;
      res = [];
      while (!this.isOp(')')) {
        res.push(this.parseDecl(false));
        if (!this.acceptOp(';')) break;
      }
      this.expectOp(')');
    }
    var block = this.parseBlock(),
      catches = [],
      fin = null;
    while (this.isId('catch')) {
      this.p++;
      this.expectOp('(');
      if (this.isId('final')) this.p++;
      var types = [this.expectId()];
      while (this.acceptOp('|')) types.push(this.expectId());
      var nm = this.expectId();
      this.expectOp(')');
      catches.push({ types: types, name: nm, body: this.parseBlock() });
    }
    if (this.isId('finally')) {
      this.p++;
      fin = this.parseBlock();
    }
    if (!catches.length && !fin && !res) this.err("un 'try' necesita al menos un 'catch' o un 'finally'");
    return { k: 'try', res: res, block: block, catches: catches, fin: fin, line: line };
  };

  P.parseArgs = function () {
    this.expectOp('(');
    var a = [];
    if (!this.isOp(')')) {
      do {
        a.push(this.parseExpr());
      } while (this.acceptOp(','));
    }
    this.expectOp(')');
    return a;
  };

  var ASSIGN = {
    '=': 1,
    '+=': 1,
    '-=': 1,
    '*=': 1,
    '/=': 1,
    '%=': 1,
    '&=': 1,
    '|=': 1,
    '^=': 1,
    '<<=': 1,
    '>>=': 1,
    '>>>=': 1
  };
  P.parseExpr = function () {
    var left = this.parseTernary(),
      t = this.peek();
    if (t.t === 'op' && ASSIGN[t.v]) {
      if (left.k !== 'id' && left.k !== 'field' && left.k !== 'index')
        this.err('a la izquierda de una asignación debe haber una variable', t);
      this.p++;
      var right = this.parseExpr();
      return { k: 'assign', op: t.v, target: left, expr: right, line: t.line };
    }
    return left;
  };
  P.parseTernary = function () {
    var c = this.parseBin(0);
    if (this.isOp('?')) {
      var line = this.line();
      this.p++;
      var a = this.parseExpr();
      this.expectOp(':');
      var b = this.parseTernary();
      return { k: 'cond', cond: c, a: a, b: b, line: line };
    }
    return c;
  };
  var BINPREC = [
    ['||'],
    ['&&'],
    ['|'],
    ['^'],
    ['&'],
    ['==', '!='],
    ['<', '>', '<=', '>=', 'instanceof'],
    ['<<', '>>', '>>>'],
    ['+', '-'],
    ['*', '/', '%']
  ];
  P.parseBin = function (lvl) {
    if (lvl >= BINPREC.length) return this.parseUnary();
    var left = this.parseBin(lvl + 1);
    while (true) {
      var t = this.peek(),
        ops = BINPREC[lvl];
      var isOpTok =
        (t.t === 'op' && ops.indexOf(t.v) >= 0) ||
        (t.t === 'id' && t.v === 'instanceof' && ops.indexOf('instanceof') >= 0);
      if (!isOpTok) break;
      this.p++;
      if (t.v === 'instanceof') {
        var tn = this.parseType(),
          bind = null;
        if (this.peek().t === 'id' && !RESERVED[this.peek().v]) bind = this.next().v;
        left = { k: 'instanceof', expr: left, type: tn, bind: bind, line: t.line };
        continue;
      }
      var right = this.parseBin(lvl + 1);
      if (t.v === '&&' || t.v === '||') left = { k: 'logic', op: t.v, a: left, b: right, line: t.line };
      else left = { k: 'bin', op: t.v, a: left, b: right, line: t.line };
    }
    return left;
  };
  P.parseUnary = function () {
    var t = this.peek();
    if (t.t === 'op') {
      if (t.v === '-') {
        this.p++;
        var nt = this.peek();
        if (nt.t === 'num' && nt.k === 'int' && nt.big) {
          this.p++;
          return this.parsePostfixOps({ k: 'lit', val: { t: 'int', v: -2147483648 }, line: t.line });
        }
        return { k: 'unary', op: '-', expr: this.parseUnary(), line: t.line };
      }
      if (t.v === '+' || t.v === '!' || t.v === '~') {
        this.p++;
        return { k: 'unary', op: t.v, expr: this.parseUnary(), line: t.line };
      }
      if (t.v === '++' || t.v === '--') {
        this.p++;
        var e = this.parseUnary();
        if (e.k !== 'id' && e.k !== 'field' && e.k !== 'index') this.err('++ y -- se aplican a una variable', t);
        return { k: 'incdec', op: t.v, prefix: true, target: e, line: t.line };
      }
      if (t.v === '(' && this.peek(1).t === 'id' && PRIMS[this.peek(1).v] && this.isOp(')', 2)) {
        var ty = this.peek(1).v;
        this.p += 3;
        return { k: 'cast', type: ty, expr: this.parseUnary(), line: t.line };
      }
      if (t.v === '(' && this.peek(1).t === 'id' && /^[A-Z]/.test(this.peek(1).v)) {
        var cj = this.scanType(1);
        if (cj > 0 && this.isOp(')', cj)) {
          var nx = this.peek(cj + 1);
          if (
            (nx.t === 'id' && nx.v !== 'instanceof') ||
            nx.t === 'str' ||
            nx.t === 'num' ||
            nx.t === 'chr' ||
            (nx.t === 'op' && (nx.v === '(' || nx.v === '!'))
          ) {
            this.p++;
            var cty = this.parseType();
            this.expectOp(')');
            return { k: 'cast', type: cty, expr: this.parseUnary(), line: t.line };
          }
        }
      }
    }
    return this.parsePostfix();
  };
  P.parsePostfix = function () {
    return this.parsePostfixOps(this.parsePrimary());
  };
  P.parsePostfixOps = function (e) {
    while (true) {
      var t = this.peek();
      if (t.t === 'op' && t.v === '.') {
        this.p++;
        var nm = this.expectId();
        if (this.isOp('(')) e = { k: 'mcall', obj: e, name: nm, args: this.parseArgs(), line: t.line };
        else e = { k: 'field', obj: e, name: nm, line: t.line };
      } else if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
        if (e.k !== 'id' && e.k !== 'field' && e.k !== 'index') this.err('++ y -- se aplican a una variable', t);
        this.p++;
        e = { k: 'incdec', op: t.v, prefix: false, target: e, line: t.line };
      } else if (t.t === 'op' && t.v === '[') {
        this.p++;
        var ix = this.parseExpr();
        this.expectOp(']');
        e = { k: 'index', arr: e, idx: ix, line: t.line };
      } else if (t.t === 'op' && t.v === '::') {
        this.p++;
        var mn = this.isId('new') ? this.next().v : this.expectId();
        e = { k: 'mref', obj: e, name: mn, line: t.line };
      } else break;
    }
    return e;
  };
  P.tryLambdaParams = function () {
    var k = 0,
      names = [];
    if (this.isOp(')', k)) {
      if (this.isOp('->', k + 1)) {
        this.p += 2;
        return [];
      }
      return null;
    }
    while (true) {
      var t0 = this.peek(k);
      if (t0.t !== 'id' || (RESERVED[t0.v] && !PRIMS[t0.v])) return null;
      var j = this.scanType(k);
      if (j > 0 && this.peek(j).t === 'id' && !RESERVED[this.peek(j).v]) {
        names.push(this.peek(j).v);
        k = j + 1;
      } else {
        names.push(t0.v);
        k++;
      }
      if (this.isOp(',', k)) {
        k++;
        continue;
      }
      if (this.isOp(')', k) && this.isOp('->', k + 1)) {
        this.p += k + 2;
        return names;
      }
      return null;
    }
  };
  P.parseLambdaBody = function (params, line) {
    if (this.isOp('{')) return { k: 'lambda', params: params, block: this.parseBlock(), line: line };
    return { k: 'lambda', params: params, expr: this.parseExpr(), line: line };
  };
  P.parsePrimary = function () {
    var t = this.next(),
      line = t.line;
    switch (t.t) {
      case 'num': {
        if (t.k === 'int' && t.big) this.err('número entero demasiado grande: 2147483648', t);
        var v = t.k === 'long' ? BigInt.asIntN(64, t.v) : t.v;
        return { k: 'lit', val: { t: t.k, v: v }, line: line };
      }
      case 'str':
        return { k: 'lit', val: { t: 'String', v: t.v }, line: line };
      case 'chr':
        return { k: 'lit', val: { t: 'char', v: t.v }, line: line };
      case 'op':
        if (t.v === '(') {
          var lp = this.tryLambdaParams();
          if (lp) return this.parseLambdaBody(lp, line);
          var e = this.parseExpr();
          this.expectOp(')');
          return { k: 'paren', expr: e, line: line };
        }
        this.p--;
        this.err("no se esperaba '" + t.v + "' aquí");
        break;
      case 'id':
        if (t.v === 'true') return { k: 'lit', val: { t: 'boolean', v: true }, line: line };
        if (t.v === 'false') return { k: 'lit', val: { t: 'boolean', v: false }, line: line };
        if (t.v === 'null') return { k: 'lit', val: { t: 'null', v: null }, line: line };
        if (t.v === 'this') return { k: 'this', line: line };
        if (t.v === 'super') return { k: 'super', line: line };
        if (t.v === 'new') {
          var cn;
          if (PRIMS[this.peek().v]) cn = this.next().v;
          else {
            cn = this.expectId();
            while (this.isOp('.')) {
              this.p++;
              cn = this.expectId();
            }
            if (this.isOp('<')) this.skipGenerics();
          }
          if (this.isOp('[')) {
            var dims = [],
              extra = 0;
            while (this.isOp('[')) {
              this.p++;
              if (this.isOp(']')) {
                this.p++;
                extra++;
              } else {
                if (extra) this.err('no se pueden poner tamaños después de unos corchetes vacíos []');
                dims.push(this.parseExpr());
                this.expectOp(']');
              }
            }
            if (this.isOp('{')) return this.parseArrayLit(cn + '[]'.repeat(extra));
            if (!dims.length) this.err('al crear un array hay que indicar su tamaño: new int[5]');
            return { k: 'newarr', et: cn, dims: dims, extra: extra, line: line };
          }
          return { k: 'new', cls: cn, args: this.parseArgs(), line: line };
        }
        if (t.v === 'switch') {
          this.p--;
          return this.parseSwitch(true);
        }
        if (RESERVED[t.v]) {
          this.p--;
          this.err("no se esperaba la palabra reservada '" + t.v + "' aquí");
        }
        if (this.isOp('->')) {
          this.p++;
          return this.parseLambdaBody([t.v], line, true);
        }
        if (this.isOp('(')) return { k: 'call', name: t.v, args: this.parseArgs(), line: line };
        return { k: 'id', name: t.v, line: line };
      case 'eof':
        this.p--;
        this.errPrev('la expresión está incompleta');
    }
    this.err('expresión no válida');
  };

  /* ---------------- Valores ---------------- */
  var NULL = { t: 'null', v: null };
  function Iv(n) {
    return { t: 'int', v: n | 0 };
  }
  function Bv(b) {
    return { t: 'boolean', v: !!b };
  }
  function Sv(s) {
    return { t: 'String', v: s };
  }
  var NUMT = { byte: 1, short: 1, int: 1, long: 1, float: 1, double: 1, char: 1 };
  function isNum(t) {
    return NUMT[t] === 1;
  }
  var WIDEN = {
    byte: ['short', 'int', 'long', 'float', 'double'],
    short: ['int', 'long', 'float', 'double'],
    char: ['int', 'long', 'float', 'double'],
    int: ['long', 'float', 'double'],
    long: ['float', 'double'],
    float: ['double']
  };

  function d2i(x) {
    if (x !== x) return 0;
    if (x >= 2147483647) return 2147483647;
    if (x <= -2147483648) return -2147483648;
    return Math.trunc(x);
  }
  function toInt32(v) {
    if (v.t === 'long') return Number(BigInt.asIntN(32, v.v));
    if (v.t === 'float' || v.t === 'double') return d2i(v.v);
    return v.v | 0;
  }
  function toLong(v) {
    if (v.t === 'long') return v.v;
    if (v.t === 'float' || v.t === 'double') {
      var x = v.v;
      if (x !== x) return 0n;
      if (x >= 9223372036854775807) return 9223372036854775807n;
      if (x <= -9223372036854775808) return -9223372036854775808n;
      return BigInt(Math.trunc(x));
    }
    return BigInt(v.v);
  }
  function toNumber(v) {
    return v.t === 'long' ? Number(v.v) : v.v;
  }
  function castNum(v, type) {
    switch (type) {
      case 'byte':
        return { t: 'byte', v: (toInt32(v) << 24) >> 24 };
      case 'short':
        return { t: 'short', v: (toInt32(v) << 16) >> 16 };
      case 'char':
        return { t: 'char', v: toInt32(v) & 65535 };
      case 'int':
        return { t: 'int', v: toInt32(v) };
      case 'long':
        return { t: 'long', v: toLong(v) };
      case 'float':
        return { t: 'float', v: Math.fround(toNumber(v)) };
      case 'double':
        return { t: 'double', v: toNumber(v) };
    }
  }
  function promote(a, b) {
    if (a === 'double' || b === 'double') return 'double';
    if (a === 'float' || b === 'float') return 'float';
    if (a === 'long' || b === 'long') return 'long';
    return 'int';
  }

  /* ---- formato Java de números ---- */
  function jd(x) {
    if (x !== x) return 'NaN';
    if (x === Infinity) return 'Infinity';
    if (x === -Infinity) return '-Infinity';
    if (x === 0) return 1 / x < 0 ? '-0.0' : '0.0';
    var a = Math.abs(x);
    if (a >= 1e-3 && a < 1e7) {
      var s = String(x);
      if (s.indexOf('.') < 0) s += '.0';
      return s;
    }
    var e = x.toExponential(),
      parts = e.split('e'),
      m = parts[0],
      ex = parts[1];
    if (m.indexOf('.') < 0) m += '.0';
    return m + 'E' + (ex[0] === '+' ? ex.slice(1) : ex);
  }
  function jf(x) {
    if (x !== x || x === Infinity || x === -Infinity || x === 0) return jd(x);
    for (var p = 1; p <= 9; p++) {
      var s = x.toPrecision(p);
      if (Math.fround(parseFloat(s)) === x) return jd(parseFloat(s));
    }
    return jd(x);
  }

  /* ---------------- Clases predefinidas ---------------- */
  var BUILTIN = {};
  function defB(name, parent, pkg) {
    BUILTIN[name] = {
      name: name,
      parent: parent,
      pkg: pkg,
      builtin: true,
      fields: [],
      methods: [],
      ctors: []
    };
  }
  defB('Object', null, 'java.lang');
  defB('Throwable', 'Object', 'java.lang');
  defB('Exception', 'Throwable', 'java.lang');
  defB('Error', 'Throwable', 'java.lang');
  defB('AssertionError', 'Error', 'java.lang');
  defB('StackOverflowError', 'Error', 'java.lang');
  defB('RuntimeException', 'Exception', 'java.lang');
  defB('IOException', 'Exception', 'java.io');
  defB('ArithmeticException', 'RuntimeException', 'java.lang');
  defB('IllegalArgumentException', 'RuntimeException', 'java.lang');
  defB('IllegalStateException', 'RuntimeException', 'java.lang');
  defB('NullPointerException', 'RuntimeException', 'java.lang');
  defB('NumberFormatException', 'IllegalArgumentException', 'java.lang');
  defB('ClassCastException', 'RuntimeException', 'java.lang');
  defB('UnsupportedOperationException', 'RuntimeException', 'java.lang');
  defB('NoSuchElementException', 'RuntimeException', 'java.util');
  defB('InputMismatchException', 'NoSuchElementException', 'java.util');
  defB('StringIndexOutOfBoundsException', 'RuntimeException', 'java.lang');
  defB('IndexOutOfBoundsException', 'RuntimeException', 'java.lang');
  defB('ArrayIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'java.lang');
  defB('NegativeArraySizeException', 'RuntimeException', 'java.lang');
  defB('ConcurrentModificationException', 'RuntimeException', 'java.util');
  defB('FileNotFoundException', 'IOException', 'java.io');
  defB('EOFException', 'IOException', 'java.io');
  defB('UncheckedIOException', 'RuntimeException', 'java.io');
  defB('NoSuchFileException', 'IOException', 'java.nio.file');
  defB('SQLException', 'Exception', 'java.sql');
  defB('UnsupportedOperationException', 'RuntimeException', 'java.lang');
  defB('EmptyStackException', 'RuntimeException', 'java.util');
  defB('FileAlreadyExistsException', 'IOException', 'java.nio.file');
  defB('CloneNotSupportedException', 'Exception', 'java.lang');
  defB('InterruptedException', 'Exception', 'java.lang');
  defB('DateTimeException', 'RuntimeException', 'java.time');
  defB('PatternSyntaxException', 'IllegalArgumentException', 'java.util.regex');
  [['Comparable', 'compareTo', 1], ['Comparator', 'compare', 2], ['Runnable', 'run', 0], ['Iterable', 'iterator', 0], ['AutoCloseable', 'close', 0], ['Closeable', 'close', 0], ['Serializable'], ['Cloneable'], ['Iterator']].forEach(function (d) {
    defB(d[0], null, 'java.lang');
    BUILTIN[d[0]].isInterface = true;
    BUILTIN[d[0]].ifaces = [];
    if (d[1]) {
      var ps = [];
      for (var q = 0; q < d[2]; q++) ps.push({ type: 'Object', name: 'p' + q });
      BUILTIN[d[0]].methods.push({ name: d[1], params: ps, body: null, mods: {}, ret: 'Object' });
    }
  });

  /* ---------------- Intérprete ---------------- */
  function Interp(opts) {
    this.opts = opts || {};
    this.out = [];
    this.err = [];
    this.outLen = 0;
    this.steps = 0;
    this.maxSteps = this.opts.maxSteps || 1500000;
    this.classes = {};
    this.depth = 0;
    this.scanner = { s: String(this.opts.input == null ? '' : this.opts.input), p: 0 };
    this.ea = !!this.opts.ea;
    this.idc = 0;
    this.fs = Object.assign({}, this.opts.fs || {});
    this.dbs = {};
    this.echoAt = {};
  }
  var I = Interp.prototype;

  I.cerr = function (line, msg) {
    throw new CompileError(line, msg);
  };
  I.tick = function () {
    if (++this.steps > this.maxSteps)
      throw new Halt(
        'El programa tardó demasiado (más de ' +
          this.maxSteps +
          ' pasos). ¿Hay un bucle infinito? Revisa que la variable de la condición cambie dentro del bucle.'
      );
  };
  I.write = function (s, isErr) {
    if (isErr) {
      this.err.push(s);
      return;
    }
    this.out.push(s);
    this.outLen += s.length;
    if (this.outLen > 60000) throw new Halt('El programa escribió demasiado texto: posible bucle infinito.');
  };

  I.getClass = function (name) {
    var c = this.classes[name] || BUILTIN[name] || null;
    if (!c && this.opts.clases && this.opts.clases[name])
      c = this.classes[name] = { name: name, parent: null, fields: [], methods: [], ctors: [], line: 0, nativa: true };
    return c;
  };
  I.isSub = function (cn, target) {
    if (!cn) return false;
    if (cn === target) return true;
    var c = this.getClass(cn);
    if (!c) return false;
    if (c.parent && this.isSub(c.parent, target)) return true;
    if (c.ifaces) for (var i = 0; i < c.ifaces.length; i++) if (this.isSub(c.ifaces[i], target)) return true;
    return false;
  };
  I.fullName = function (cn) {
    var c = this.getClass(cn);
    return c && c.builtin ? c.pkg + '.' + cn : cn;
  };

  I.mkThrowable = function (cn, msg) {
    return { t: 'obj', cls: cn, f: { message: msg == null ? NULL : Sv(msg) } };
  };
  I.jthrow = function (cn, msg) {
    throw new JThrow(this.mkThrowable(cn, msg));
  };

  /* conversión de tipos */
  I.typeName = function (v) {
    return v.t === 'obj' ? v.cls : v.t === 'null' ? 'null' : v.t;
  };
  I.isConst = function (n) {
    if (!n) return false;
    if (n.k === 'lit') return true;
    if (n.k === 'paren') return this.isConst(n.expr);
    if (n.k === 'unary') return this.isConst(n.expr);
    if (n.k === 'bin') return this.isConst(n.a) && this.isConst(n.b);
    if (n.k === 'cast') return this.isConst(n.expr);
    return false;
  };
  function fits(v, type) {
    if (type === 'byte') return v >= -128 && v <= 127;
    if (type === 'short') return v >= -32768 && v <= 32767;
    if (type === 'char') return v >= 0 && v <= 65535;
    return true;
  }
  var NONOBJ = { list: 1, map: 1, set: 1, sb: 1, iter: 1, entry: 1, file: 1, wr: 1, rd: 1, path: 1, conn: 1, stmt: 1, rs: 1, rnd: 1, stream: 1, opt: 1, class: 1, scanner: 1, out: 1, pat: 1, mat: 1, collector: 1, rsmd: 1 };
  I.convert = function (val, type, node, line) {
    var vt = val.t;
    if (vt === type) return val;
    if (type === 'var') return val;
    if (type.charAt(type.length - 1) === ']') {
      if (vt === 'null' || vt === 'arr') return val;
      this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a ' + type);
    }
    if (TPARAMS[type]) return val;
    if (WRAP[type]) {
      if (vt === 'null') return val;
      if (vt === 'obj' || vt === 'String' || vt === 'arr' || NONOBJ[vt])
        this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a ' + type);
      return this.convert(val, WRAP[type], node, line);
    }
    if (type === 'Number' && isNum(vt)) return val;
    if (vt === 'lambda' && !isNum(type) && type !== 'boolean' && type !== 'String') return val;
    if (NONOBJ[vt] && type !== 'String' && !isNum(type) && type !== 'boolean' && type !== 'Scanner') return val;
    if (isNum(type)) {
      if (!isNum(vt))
        this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a ' + type);
      if (WIDEN[vt] && WIDEN[vt].indexOf(type) >= 0) return castNum(val, type);
      if (
        (vt === 'int' || vt === 'short' || vt === 'char' || vt === 'byte') &&
        (type === 'byte' || type === 'short' || type === 'char') &&
        this.isConst(node) &&
        fits(val.v, type)
      )
        return castNum(val, type);
      this.cerr(
        line,
        'tipos incompatibles: posible pérdida de precisión al convertir ' +
          vt +
          ' a ' +
          type +
          (this.isConst(node) && vt === 'int'
            ? ''
            : ' (hace falta un casting explícito, por ejemplo (' + type + ')) ')
      );
    }
    if (type === 'boolean')
      this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a boolean');
    if (type === 'String') {
      if (vt === 'null') return val;
      this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a String');
    }
    if (vt === 'null') return val;
    if (type === 'Object') return val;
    if (vt === 'obj') {
      if (this.isSub(val.cls, type)) return val;
      this.cerr(line, 'tipos incompatibles: ' + val.cls + ' no se puede convertir a ' + type);
    }
    if (type === 'Scanner' && vt === 'scanner') return val;
    this.cerr(line, 'tipos incompatibles: ' + this.typeName(val) + ' no se puede convertir a ' + type);
  };
  I.defaultVal = function (type) {
    switch (type) {
      case 'int':
      case 'byte':
      case 'short':
        return { t: type, v: 0 };
      case 'long':
        return { t: 'long', v: 0n };
      case 'float':
      case 'double':
        return { t: type, v: 0 };
      case 'char':
        return { t: 'char', v: 0 };
      case 'boolean':
        return Bv(false);
    }
    return NULL;
  };

  I.toStr = function (v) {
    switch (v.t) {
      case 'String':
        return v.v;
      case 'char':
        return String.fromCharCode(v.v);
      case 'boolean':
        return v.v ? 'true' : 'false';
      case 'null':
        return 'null';
      case 'long':
        return v.v.toString();
      case 'double':
        return jd(v.v);
      case 'float':
        return jf(v.v);
      case 'obj': {
        var m = this.findMethod(v.cls, 'toString', 0);
        if (m) {
          var r = this.callMethod(m.cls.name, m.m, v, [], 0);
          return this.toStr(r);
        }
        if (v.en) return v.en.name;
        if (this.isSub(v.cls, 'Throwable')) {
          var msg = v.f.message;
          return this.fullName(v.cls) + (msg && msg.t !== 'null' ? ': ' + msg.v : '');
        }
        return v.cls + '@1b6d3586';
      }
      case 'scanner':
        return 'java.util.Scanner';
      case 'arr':
        return (ARRCODE[v.et] || '[L' + v.et + ';') + '@1b6d3586';
      case 'list':
        return '[' + v.a.map(this.toStr, this).join(', ') + ']';
      case 'set':
        return '[' + this.mapEntries(v.mp).map(function (e) { return this.toStr(e.k); }, this).join(', ') + ']';
      case 'map':
        return '{' + this.mapEntries(v).map(function (e) { return this.toStr(e.k) + '=' + this.toStr(e.v); }, this).join(', ') + '}';
      case 'entry':
        return this.toStr(v.k) + '=' + this.toStr(v.v);
      case 'sb':
        return v.s;
      case 'file':
      case 'path':
        return v.path;
      case 'opt':
        return v.v ? 'Optional[' + this.toStr(v.v) + ']' : 'Optional.empty';
      case 'lambda':
        return 'Main$$Lambda@1b6d3586';
      case 'class':
        return 'class ' + v.name;
    }
    return String(v.v);
  };

  /* aritmética */
  I.arith = function (op, a, b, line) {
    var t = promote(a.t, b.t);
    if (t === 'int') {
      var x = a.v,
        y = b.v;
      switch (op) {
        case '+':
          return Iv(x + y);
        case '-':
          return Iv(x - y);
        case '*':
          return Iv(Math.imul(x, y));
        case '/':
          if (y === 0) this.jthrow('ArithmeticException', '/ by zero');
          return Iv(Math.trunc(x / y));
        case '%':
          if (y === 0) this.jthrow('ArithmeticException', '/ by zero');
          return Iv(x % y);
        case '&':
          return Iv(x & y);
        case '|':
          return Iv(x | y);
        case '^':
          return Iv(x ^ y);
      }
    } else if (t === 'long') {
      var X = a.t === 'long' ? a.v : BigInt(a.v),
        Y = b.t === 'long' ? b.v : BigInt(b.v);
      var r;
      switch (op) {
        case '+':
          r = X + Y;
          break;
        case '-':
          r = X - Y;
          break;
        case '*':
          r = X * Y;
          break;
        case '/':
          if (Y === 0n) this.jthrow('ArithmeticException', '/ by zero');
          r = X / Y;
          break;
        case '%':
          if (Y === 0n) this.jthrow('ArithmeticException', '/ by zero');
          r = X % Y;
          break;
        case '&':
          r = X & Y;
          break;
        case '|':
          r = X | Y;
          break;
        case '^':
          r = X ^ Y;
          break;
      }
      return { t: 'long', v: BigInt.asIntN(64, r) };
    } else {
      var p = toNumber(a),
        q = toNumber(b),
        z;
      switch (op) {
        case '+':
          z = p + q;
          break;
        case '-':
          z = p - q;
          break;
        case '*':
          z = p * q;
          break;
        case '/':
          z = p / q;
          break;
        case '%':
          z = p % q;
          break;
        default:
          this.cerr(line, "el operador '" + op + "' no se puede usar con números decimales");
      }
      return t === 'float' ? { t: 'float', v: Math.fround(z) } : { t: 'double', v: z };
    }
  };
  I.compare = function (op, a, b) {
    var x, y;
    if (a.t === 'long' && b.t !== 'float' && b.t !== 'double') {
      x = a.v;
      y = b.t === 'long' ? b.v : BigInt(b.v);
    } else if (b.t === 'long' && a.t !== 'float' && a.t !== 'double') {
      x = BigInt(a.v);
      y = b.v;
    } else {
      x = toNumber(a);
      y = toNumber(b);
    }
    switch (op) {
      case '<':
        return x < y;
      case '>':
        return x > y;
      case '<=':
        return x <= y;
      case '>=':
        return x >= y;
    }
  };
  I.equals = function (a, b) {
    if (isNum(a.t) && isNum(b.t)) {
      if (a.t === 'long' || b.t === 'long') {
        if (a.t !== 'float' && a.t !== 'double' && b.t !== 'float' && b.t !== 'double')
          return BigInt(a.v) === BigInt(b.v);
      }
      return toNumber(a) === toNumber(b);
    }
    if (a.t === 'boolean' && b.t === 'boolean') return a.v === b.v;
    if (a.t === 'null' || b.t === 'null') return a.t === b.t;
    if (a.t === 'String' && b.t === 'String') return a.nw || b.nw ? a === b : a.v === b.v;
    if (a.t === 'obj' && b.t === 'obj') return a === b;
    if (!isNum(a.t) && a.t !== 'boolean' && a.t === b.t) return a === b;
    if (a.t === 'scanner' && b.t === 'scanner') return a === b;
    return false;
  };
  I.binop = function (op, a, b, line) {
    if (op === '+' && (a.t === 'String' || b.t === 'String')) return Sv(this.toStr(a) + this.toStr(b));
    if (op === '==' || op === '!=') {
      var okTypes =
        (isNum(a.t) && isNum(b.t)) ||
        (a.t === 'boolean' && b.t === 'boolean') ||
        (!isNum(a.t) && a.t !== 'boolean' && !isNum(b.t) && b.t !== 'boolean');
      if (!okTypes) this.cerr(line, 'tipos incomparables: ' + this.typeName(a) + ' y ' + this.typeName(b));
      var eq = this.equals(a, b);
      return Bv(op === '==' ? eq : !eq);
    }
    if (op === '<' || op === '>' || op === '<=' || op === '>=') {
      if (!isNum(a.t) || !isNum(b.t))
        this.cerr(
          line,
          "el operador '" + op + "' no se puede aplicar a " + this.typeName(a) + ' y ' + this.typeName(b)
        );
      return Bv(this.compare(op, a, b));
    }
    if ((op === '&' || op === '|' || op === '^') && a.t === 'boolean' && b.t === 'boolean') {
      return Bv(op === '&' ? a.v && b.v : op === '|' ? a.v || b.v : a.v !== b.v);
    }
    if (!isNum(a.t) || !isNum(b.t))
      this.cerr(
        line,
        "el operador '" + op + "' no se puede aplicar a " + this.typeName(a) + ' y ' + this.typeName(b)
      );
    if (op === '<<' || op === '>>' || op === '>>>') {
      if (a.t === 'double' || a.t === 'float' || b.t === 'double' || b.t === 'float')
        this.cerr(line, "el operador '" + op + "' solo se puede usar con números enteros");
      var sh = Number(BigInt(b.v) & (a.t === 'long' ? 63n : 31n));
      if (a.t === 'long') {
        var L = a.v;
        return {
          t: 'long',
          v: BigInt.asIntN(
            64,
            op === '<<'
              ? L << BigInt(sh)
              : op === '>>'
                ? L >> BigInt(sh)
                : BigInt.asUintN(64, L) >> BigInt(sh)
          )
        };
      }
      var xv = a.v | 0;
      return Iv(op === '<<' ? xv << sh : op === '>>' ? xv >> sh : xv >>> sh);
    }
    return this.arith(op, a, b, line);
  };

  /* ---- entorno ---- */
  I.newFrame = function (cls, thisObj, retType) {
    return { scopes: [new Map()], cls: cls, thisObj: thisObj, retType: retType };
  };
  I.lookup = function (fr, name) {
    for (var i = fr.scopes.length - 1; i >= 0; i--) {
      var e = fr.scopes[i].get(name);
      if (e) return e;
    }
    return null;
  };
  I.declare = function (fr, name, type, val, fin, line) {
    if (this.lookup(fr, name)) this.cerr(line, 'la variable ' + name + ' ya está definida en este método');
    fr.scopes[fr.scopes.length - 1].set(name, { type: type, val: val, fin: fin });
  };
  I.findField = function (cn, name) {
    var c = this.getClass(cn);
    if (!c) return null;
    for (var i = 0; i < c.fields.length; i++) if (c.fields[i].name === name) return { cls: c, f: c.fields[i] };
    var r = c.parent ? this.findField(c.parent, name) : null;
    if (r) return r;
    if (c.ifaces) for (var j = 0; j < c.ifaces.length; j++) if ((r = this.findField(c.ifaces[j], name))) return r;
    return null;
  };
  function arityOk(m, n) {
    var np = m.params.length;
    if (np === n) return true;
    return np > 0 && m.params[np - 1].varargs && n >= np - 1;
  }
  /* Todas las versiones de un método visibles desde una clase (la más derivada primero; sin duplicar sobrescritas) */
  I.collectMethods = function (cn, name, nargs, out, seen) {
    out = out || [];
    seen = seen || {};
    var c = this.getClass(cn);
    if (!c) return out;
    for (var i = 0; i < c.methods.length; i++) {
      var m = c.methods[i];
      if (m.name !== name || !arityOk(m, nargs)) continue;
      var sig = m.params.map(function (p) { return p.type; }).join(',');
      if (seen[sig] && (seen[sig].m.body || !m.body)) continue;
      if (seen[sig]) out.splice(out.indexOf(seen[sig]), 1);
      seen[sig] = { cls: c, m: m };
      out.push(seen[sig]);
    }
    if (c.parent) this.collectMethods(c.parent, name, nargs, out, seen);
    if (c.ifaces) for (var j = 0; j < c.ifaces.length; j++) this.collectMethods(c.ifaces[j], name, nargs, out, seen);
    return out;
  };
  I.findMethod = function (cn, name, nargs) {
    var cs = this.collectMethods(cn, name, nargs < 0 ? -1 : nargs);
    if (nargs < 0) {
      var c = this.getClass(cn);
      while (c) {
        for (var i = 0; i < c.methods.length; i++) if (c.methods[i].name === name) return { cls: c, m: c.methods[i] };
        c = c.parent ? this.getClass(c.parent) : null;
      }
      return null;
    }
    for (var k = 0; k < cs.length; k++) if (cs[k].m.body) return cs[k];
    return cs[0] || null;
  };
  /* Elige la versión más específica según los tipos de los argumentos */
  I.pick = function (cands, args, line) {
    var best = null,
      bestScore = -1;
    for (var k = 0; k < cands.length; k++) {
      var m = cands[k].m || cands[k],
        sc = 0,
        ok = true;
      for (var j = 0; j < args.length && ok; j++) {
        var pt = m.params[Math.min(j, m.params.length - 1)].type,
          v = args[j];
        if (m.params[m.params.length - 1].varargs && j >= m.params.length - 1 && v.t !== 'arr') pt = pt.slice(0, -2);
        if (v.t === pt || (v.t === 'obj' && v.cls === pt) || (WRAP[pt] === v.t)) sc += 3;
        else {
          try {
            this.convert(v, pt, null, line);
            sc += 1;
          } catch (e) {
            if (e instanceof CompileError) ok = false;
            else throw e;
          }
        }
      }
      if (ok && sc > bestScore) {
        best = cands[k];
        bestScore = sc;
      }
    }
    return best;
  };

  I.evalArgs = function (args, fr) {
    var r = [];
    for (var i = 0; i < args.length; i++) r.push(this.ev(args[i], fr));
    return r;
  };

  I.callMethod = function (cls, m, thisObj, args, line) {
    if (!m.body) this.cerr(line, 'el método ' + m.name + ' no tiene cuerpo (es abstracto)');
    var np = m.params.length;
    if (np && m.params[np - 1].varargs && !(args.length === np && (args[np - 1].t === 'arr' || args[np - 1].t === 'null'))) {
      var vt0 = m.params[np - 1].type.slice(0, -2),
        selfv = this;
      args = args.slice(0, np - 1).concat([
        { t: 'arr', et: vt0, a: args.slice(np - 1).map(function (x) { return selfv.convert(x, vt0, null, line); }) }
      ]);
    }
    if (m.params.length !== args.length)
      this.cerr(
        line,
        'el método ' + m.name + ' espera ' + m.params.length + ' argumento(s) y recibe ' + args.length
      );
    if (++this.depth > 600) {
      this.depth = 0;
      this.jthrow('StackOverflowError', null);
    }
    var fr = this.newFrame(cls, thisObj, m.ret);
    for (var i = 0; i < m.params.length; i++) {
      var v = args[i],
        pt = m.params[i].type;
      if (pt !== 'String[]') v = this.convert(v, pt, null, line);
      fr.scopes[0].set(m.params[i].name, { type: pt, val: v, fin: false });
    }
    var c = this.execBlock(m.body, fr, true);
    this.depth--;
    if (c && c.c === 'return') return c.v || NULL;
    if (m.ret !== 'void')
      this.cerr(
        m.line || line,
        'el método ' + m.name + ' debe devolver un valor de tipo ' + m.ret + ' (falta un return)'
      );
    return NULL;
  };

  I.instantiate = function (cn, args, line) {
    var cls = this.getClass(cn);
    if (!cls) this.cerr(line, 'no se encuentra la clase ' + cn);
    if (cls.isInterface) this.cerr(line, cn + ' es una interfaz: no se puede crear un objeto con new');
    if (cls.isEnum) this.cerr(line, cn + ' es un enum: no se puede crear con new');
    if (cls.mods && cls.mods.abstract) this.cerr(line, cn + ' es abstracta: no se puede crear un objeto con new');
    var obj = { t: 'obj', cls: cn, f: {} };
    this.initFields(cn, obj);
    this.construct(cn, obj, args, line);
    return obj;
  };
  I.initFields = function (cn, obj) {
    var chain = [];
    var c = cn;
    while (c) {
      chain.unshift(c);
      var k = this.getClass(c);
      c = k ? k.parent : null;
    }
    for (var i = 0; i < chain.length; i++) {
      var cl = this.getClass(chain[i]);
      if (cl.builtin) {
        if (this.isSub(chain[i], 'Throwable') && chain[i] === 'Throwable') obj.f.message = NULL;
        continue;
      }
      for (var j = 0; j < cl.fields.length; j++) {
        var f = cl.fields[j];
        if (f.mods.static) continue;
        obj.f[f.name] = this.defaultVal(f.type);
      }
    }
  };
  I.construct = function (cn, obj, args, line) {
    var cls = this.getClass(cn);
    if (cls.builtin) {
      if (cn === 'Object') return;
      if (this.isSub(cn, 'Throwable')) {
        if (args.length >= 1 && args[0].t === 'String') obj.f.message = args[0];
        else if (args.length >= 1 && args[0].t === 'null') obj.f.message = NULL;
        else if (args.length === 0) obj.f.message = NULL;
        else obj.f.message = Sv(this.toStr(args[0]));
      }
      return;
    }
    var ctor = this.pick(
      cls.ctors.filter(function (c) {
        return arityOk(c, args.length);
      }),
      args,
      line
    );
    if (!ctor) {
      if (cls.ctors.length === 0 && args.length === 0) {
        this.construct(cls.parent || 'Object', obj, [], line);
        this.runFieldInits(cls, obj);
        return;
      }
      this.cerr(line, 'no existe un constructor de ' + cn + ' con ' + args.length + ' argumento(s)');
    }
    var fr = this.newFrame(cn, obj, 'void');
    for (var p = 0; p < ctor.params.length; p++)
      fr.scopes[0].set(ctor.params[p].name, {
        type: ctor.params[p].type,
        val: this.convert(args[p], ctor.params[p].type, null, line),
        fin: false
      });
    var stmts = ctor.body.stmts,
      start = 0,
      yaInit = false;
    if (stmts.length && stmts[0].k === 'thisctor') {
      this.construct(cn, obj, this.evalArgs(stmts[0].args, fr), line);
      start = 1;
      yaInit = true;
    } else if (stmts.length && stmts[0].k === 'superctor') {
      this.construct(cls.parent || 'Object', obj, this.evalArgs(stmts[0].args, fr), line);
      start = 1;
    } else this.construct(cls.parent || 'Object', obj, [], line);
    if (!yaInit) this.runFieldInits(cls, obj);
    fr.scopes.push(new Map());
    for (var s = start; s < stmts.length; s++) {
      var c = this.exec(stmts[s], fr);
      if (c && c.c === 'return') break;
    }
  };
  I.runFieldInits = function (cls, obj) {
    var fr = this.newFrame(cls.name, obj, 'void');
    for (var j = 0; j < cls.fields.length; j++) {
      var f = cls.fields[j];
      if (f.mods.static || !f.init) continue;
      obj.f[f.name] = this.convert(this.ev(f.init, fr), f.type, f.init, cls.line);
    }
  };

  /* ---- expresiones ---- */
  I.className = function (n, fr) {
    if (n.k === 'id' && !this.lookup(fr, n.name) && !this.findFieldFor(fr, n.name)) {
      if (STATIC[n.name] || this.classes[n.name] || n.name === 'System') return n.name;
    }
    return null;
  };
  I.findFieldFor = function (fr, name) {
    if (fr.thisObj && fr.thisObj.f && name in fr.thisObj.f) return true;
    return !!this.findStaticField(fr.cls, name);
  };
  I.findStaticField = function (cn, name) {
    var r = this.findField(cn, name);
    return r && r.f.mods.static ? r : null;
  };
  I.staticStore = function (c) {
    return c.statics || (c.statics = {});
  };

  I.ev = function (n, fr) {
    switch (n.k) {
      case 'lit':
        return n.val;
      case 'paren':
        return this.ev(n.expr, fr);
      case 'id': {
        var e = this.lookup(fr, n.name);
        if (e) {
          if (e.val === undefined)
            this.cerr(
              n.line,
              'la variable ' + n.name + ' puede no haber sido inicializada (dale un valor antes de usarla)'
            );
          return e.val;
        }
        if (fr.thisObj && fr.thisObj.f && n.name in fr.thisObj.f) return fr.thisObj.f[n.name];
        var sf = this.findStaticField(fr.cls, n.name);
        if (sf) return this.getStatic(sf, n.line);
        this.cerr(
          n.line,
          'no se encuentra el símbolo: ' +
            n.name +
            ' (¿está declarada la variable y bien escrita? Java distingue mayúsculas)'
        );
        break;
      }
      case 'this':
        return fr.thisObj || this.cerr(n.line, "no se puede usar 'this' en un contexto estático");
      case 'unary': {
        var v = this.ev(n.expr, fr);
        if (n.op === '!') {
          if (v.t !== 'boolean') this.cerr(n.line, "el operador '!' solo se aplica a boolean");
          return Bv(!v.v);
        }
        if (!isNum(v.t))
          this.cerr(n.line, "el operador '" + n.op + "' no se puede aplicar a " + this.typeName(v));
        if (n.op === '+') return v.t === 'byte' || v.t === 'short' || v.t === 'char' ? Iv(v.v) : v;
        if (n.op === '~') {
          if (v.t === 'long') return { t: 'long', v: BigInt.asIntN(64, ~v.v) };
          if (v.t === 'float' || v.t === 'double') this.cerr(n.line, "'~' no se aplica a decimales");
          return Iv(~v.v);
        }
        if (v.t === 'long') return { t: 'long', v: BigInt.asIntN(64, -v.v) };
        if (v.t === 'double' || v.t === 'float') return { t: v.t, v: -v.v };
        return Iv(-v.v);
      }
      case 'bin': {
        var a = this.ev(n.a, fr),
          b = this.ev(n.b, fr);
        return this.binop(n.op, a, b, n.line);
      }
      case 'logic': {
        var l = this.ev(n.a, fr);
        if (l.t !== 'boolean') this.cerr(n.line, "el operador '" + n.op + "' necesita valores boolean");
        if (n.op === '&&' && !l.v) return Bv(false);
        if (n.op === '||' && l.v) return Bv(true);
        var r = this.ev(n.b, fr);
        if (r.t !== 'boolean') this.cerr(n.line, "el operador '" + n.op + "' necesita valores boolean");
        return Bv(r.v);
      }
      case 'cond': {
        var c = this.ev(n.cond, fr);
        if (c.t !== 'boolean') this.cerr(n.line, 'la condición del ? : debe ser boolean');
        var x = this.ev(c.v ? n.a : n.b, fr);
        return x;
      }
      case 'index':
        return this.arrGet(this.ev(n.arr, fr), this.ev(n.idx, fr), n.line);
      case 'newarr':
        return this.mkArray(n, fr);
      case 'arrlit':
        return this.mkLit(n, fr);
      case 'lambda':
        return { t: 'lambda', params: n.params, expr: n.expr, block: n.block, fr: fr };
      case 'mref':
        return this.mkMref(n, fr);
      case 'super':
        this.cerr(n.line, "'super' solo se usa como super(...) o como super.metodo(...)");
        break;
      case 'cast': {
        if (!PRIMS[n.type]) return this.castObj(n, this.ev(n.expr, fr));
        var cv = this.ev(n.expr, fr);
        if (n.type === 'boolean') {
          if (cv.t !== 'boolean') this.cerr(n.line, 'no se puede convertir ' + cv.t + ' a boolean');
          return cv;
        }
        if (!isNum(cv.t)) this.cerr(n.line, 'no se puede convertir ' + this.typeName(cv) + ' a ' + n.type);
        return castNum(cv, n.type);
      }
      case 'assign':
        return this.evAssign(n, fr);
      case 'incdec':
        return this.evIncDec(n, fr);
      case 'field':
        return this.evField(n, fr);
      case 'call':
        return this.evCall(n, fr);
      case 'mcall':
        return this.evMcall(n, fr);
      case 'new':
        return this.evNew(n, fr);
      case 'instanceof': {
        var iv = this.ev(n.expr, fr),
          ir = this.isInst(iv, n.type);
        if (ir && n.bind) fr.scopes[fr.scopes.length - 1].set(n.bind, { type: n.type, val: iv, fin: false });
        return Bv(ir);
      }
      case 'switch':
        return this.evSwitch(n, fr);
    }
    this.cerr(n.line, 'expresión no soportada: ' + n.k);
  };

  I.getStatic = function (sf, line) {
    var st = this.staticStore(sf.cls);
    if (!(sf.f.name in st)) {
      st[sf.f.name] = sf.f.init
        ? this.convert(
            this.ev(sf.f.init, this.newFrame(sf.cls.name, null, 'void')),
            sf.f.type,
            sf.f.init,
            line
          )
        : this.defaultVal(sf.f.type);
    }
    return st[sf.f.name];
  };

  I.ref = function (t, fr) {
    var self = this;
    if (t.k === 'id') {
      var e = this.lookup(fr, t.name);
      if (e)
        return {
          type: e.type,
          fin: e.fin,
          get: function () {
            if (e.val === undefined)
              self.cerr(t.line, 'la variable ' + t.name + ' puede no haber sido inicializada');
            return e.val;
          },
          set: function (v) {
            e.val = v;
          },
          init: e.val === undefined,
          local: true
        };
      if (fr.thisObj && fr.thisObj.f && t.name in fr.thisObj.f) {
        var ff = this.findField(fr.thisObj.cls, t.name),
          o = fr.thisObj;
        return {
          type: ff ? ff.f.type : 'var',
          fin: false,
          get: function () {
            return o.f[t.name];
          },
          set: function (v) {
            o.f[t.name] = v;
          }
        };
      }
      var sf = this.findStaticField(fr.cls, t.name);
      if (sf) {
        var st = this.staticStore(sf.cls);
        this.getStatic(sf, t.line);
        return {
          type: sf.f.type,
          fin: sf.f.mods.final,
          get: function () {
            return st[t.name];
          },
          set: function (v) {
            st[t.name] = v;
          }
        };
      }
      this.cerr(
        t.line,
        'no se encuentra el símbolo: ' +
          t.name +
          ' (¿está declarada la variable y bien escrita? Java distingue mayúsculas)'
      );
    }
    if (t.k === 'index') {
      var av = this.ev(t.arr, fr),
        ix = this.ev(t.idx, fr);
      this.arrGet(av, ix, t.line);
      return {
        type: av.et,
        fin: false,
        get: function () {
          return av.a[ix.v];
        },
        set: function (v) {
          av.a[ix.v] = v;
        }
      };
    }
    if (t.k === 'field') {
      var cn = this.className(t.obj, fr);
      if (cn && this.classes[cn]) {
        var sf2 = this.findStaticField(cn, t.name);
        if (!sf2) this.cerr(t.line, 'no existe el campo estático ' + cn + '.' + t.name);
        var st2 = this.staticStore(sf2.cls);
        this.getStatic(sf2, t.line);
        return {
          type: sf2.f.type,
          fin: sf2.f.mods.final,
          get: function () {
            return st2[t.name];
          },
          set: function (v) {
            st2[t.name] = v;
          }
        };
      }
      var ov = this.ev(t.obj, fr);
      if (ov.t !== 'obj') this.cerr(t.line, 'no se puede acceder al campo ' + t.name);
      var ff2 = this.findField(ov.cls, t.name);
      if (!ff2) this.cerr(t.line, 'no existe el campo ' + t.name + ' en ' + ov.cls);
      return {
        type: ff2.f.type,
        fin: false,
        get: function () {
          return ov.f[t.name];
        },
        set: function (v) {
          ov.f[t.name] = v;
        }
      };
    }
    this.cerr(t.line, 'asignación no válida');
  };

  I.evAssign = function (n, fr) {
    var r = this.ref(n.target, fr);
    if (r.fin && !(r.local && r.init))
      this.cerr(
        n.line,
        'no se puede cambiar el valor de la constante/variable final ' + (n.target.name || '')
      );
    var rhs = this.ev(n.expr, fr),
      val;
    if (n.op === '=') val = this.convert(rhs, r.type === 'var' ? rhs.t : r.type, n.expr, n.line);
    else {
      var cur = r.get(),
        op = n.op.slice(0, -1),
        res = this.binop(op, cur, rhs, n.line);
      if (r.type === 'String') val = res;
      else if (r.type === 'boolean') val = res;
      else if (isNum(r.type) && isNum(res.t)) val = castNum(res, r.type);
      else val = this.convert(res, r.type, null, n.line);
    }
    if (r.local && r.init) r.init = false;
    r.set(val);
    return val;
  };
  I.evIncDec = function (n, fr) {
    var r = this.ref(n.target, fr);
    if (r.fin) this.cerr(n.line, 'no se puede cambiar el valor de una constante (final)');
    var old = r.get();
    if (!isNum(old.t)) this.cerr(n.line, "'" + n.op + "' solo se puede usar con números");
    var one = { t: 'int', v: 1 };
    var res = this.arith(n.op === '++' ? '+' : '-', old, one, n.line);
    var nv = castNum(res, old.t);
    r.set(nv);
    return n.prefix ? nv : old;
  };

  var STATIC = {
    Math: 1,
    Integer: 1,
    Double: 1,
    Long: 1,
    Byte: 1,
    Short: 1,
    Float: 1,
    Character: 1,
    String: 1,
    Boolean: 1,
    System: 1,
    LocalTime: 1
  };
  Object.assign(STATIC, { Arrays: 1, Collections: 1, Objects: 1, Files: 1, Paths: 1, Path: 1, DriverManager: 1, Comparator: 1, Collectors: 1, IntStream: 1, Stream: 1, List: 1, Set: 1, Map: 1, Pattern: 1, StandardOpenOption: 1, Thread: 1, Optional: 1, DoubleStream: 1 });
  STATIC = Object.assign(Object.create(null), STATIC);
  I.evField = function (n, fr) {
    var cn = this.className(n.obj, fr);
    if (cn) {
      var c = this.classes[cn];
      if (c) {
        if (c.isEnum && c.constVals && c.constVals[n.name]) return c.constVals[n.name];
        var sf = this.findStaticField(cn, n.name);
        if (sf) return this.getStatic(sf, n.line);
        this.cerr(n.line, 'no existe el campo estático ' + cn + '.' + n.name);
      }
      if (cn === 'System') {
        if (n.name === 'out') return { t: 'out' };
        if (n.name === 'in') return { t: 'in' };
        if (n.name === 'err') return { t: 'err' };
      }
      if (cn === 'Math') {
        if (n.name === 'PI') return { t: 'double', v: Math.PI };
        if (n.name === 'E') return { t: 'double', v: Math.E };
      }
      var K = {
        Integer: { MAX_VALUE: { t: 'int', v: 2147483647 }, MIN_VALUE: { t: 'int', v: -2147483648 } },
        Long: {
          MAX_VALUE: { t: 'long', v: 9223372036854775807n },
          MIN_VALUE: { t: 'long', v: -9223372036854775808n }
        },
        Byte: { MAX_VALUE: { t: 'byte', v: 127 }, MIN_VALUE: { t: 'byte', v: -128 } },
        Short: { MAX_VALUE: { t: 'short', v: 32767 }, MIN_VALUE: { t: 'short', v: -32768 } },
        Double: { MAX_VALUE: { t: 'double', v: Number.MAX_VALUE }, MIN_VALUE: { t: 'double', v: 5e-324 } },
        Float: {
          MAX_VALUE: { t: 'float', v: 3.4028234663852886e38 },
          MIN_VALUE: { t: 'float', v: 1.401298464324817e-45 }
        }
      };
      K.StandardOpenOption = { APPEND: Sv('APPEND'), CREATE: Sv('CREATE'), TRUNCATE_EXISTING: Sv('TRUNCATE_EXISTING'), WRITE: Sv('WRITE') };
      K.Pattern = { CASE_INSENSITIVE: Iv(2) };
      if (K[cn] && K[cn][n.name]) return K[cn][n.name];
      this.cerr(n.line, 'no se encuentra el símbolo: ' + cn + '.' + n.name);
    }
    var o = this.ev(n.obj, fr);
    if (o.t === 'arr' && n.name === 'length') return Iv(o.a.length);
    if (o.t === 'null') this.jthrow('NullPointerException', 'no se puede leer el campo ' + n.name + ' porque el valor es null');
    if (o.t === 'obj' && n.name in o.f) return o.f[n.name];
    this.cerr(
      n.line,
      'no se encuentra el símbolo: ' +
        n.name +
        (o.t === 'String' ? ' (para la longitud de un String se usa length())' : '')
    );
  };

  I.evNew = function (n, fr) {
    var args = this.evalArgs(n.args, fr);
    if (!this.classes[n.cls]) {
      var ext = this.newExt(n.cls, args, n.line);
      if (ext) return ext;
    }
    if (n.cls === 'Scanner') return { t: 'scanner', s: this.scanner };
    if (n.cls === 'String') return Sv(args.length ? this.toStr(args[0]) : '');
    if (n.cls === 'Object') return { t: 'obj', cls: 'Object', f: {} };
    /* Clases propias de un juego o simulador (p. ej. Robot): opts.clases = { Robot: { metodos: { mover: function (args, it, linea, valores) {...} } } } */
    if (this.opts.clases && this.opts.clases[n.cls] && (this.getClass(n.cls) || {}).nativa)
      return { t: 'obj', cls: n.cls, f: {}, nat: true };
    return this.instantiate(n.cls, args, n.line);
  };

  I.evCall = function (n, fr) {
    var args = this.evalArgs(n.args, fr);
    var cands = this.collectMethods(fr.cls, n.name, args.length);
    if (!cands.length && this.opts.natives && this.opts.natives[n.name]) {
      /* Órdenes propias de un juego o simulador (p. ej. mover(), hayPared()):
         opts.natives = { nombre: function (args, it, linea, valores) { ... } }. */
      var rv = this.opts.natives[n.name](
        args.map(function (a) {
          return a.v;
        }),
        this,
        n.line,
        args
      );
      if (typeof rv === 'boolean') return Bv(rv);
      if (typeof rv === 'number') return Iv(rv);
      if (typeof rv === 'string') return Sv(rv);
      return NULL;
    }
    if (!cands.length) {
      var ec = this.getClass(fr.cls);
      if (ec && ec.isEnum && (n.name === 'values' || n.name === 'valueOf')) return this.evMcall({ k: 'mcall', obj: { k: 'id', name: fr.cls, line: n.line }, name: n.name, args: n.args, line: n.line }, fr);
      if (fr.thisObj && fr.thisObj.t === 'obj' && ['ordinal', 'name', 'getClass', 'hashCode', 'compareTo', 'getMessage', 'getCause', 'toString', 'equals'].indexOf(n.name) >= 0) return this.callObj(fr.thisObj, n.name, args, n.line);
    }
    if (!cands.length) {
      var any = this.findMethod(fr.cls, n.name, -1);
      if (any)
        this.cerr(
          n.line,
          'el método ' + n.name + ' espera ' + any.m.params.length + ' argumento(s), pero le pasas ' + args.length
        );
      this.cerr(n.line, 'no se encuentra el método ' + n.name + '(...)');
    }
    var found = this.pick(cands, args, n.line) || cands[0];
    if (!found.m.mods.static && !fr.thisObj)
      this.cerr(
        n.line,
        'el método ' + n.name + ' no es static y se llama desde un contexto estático (añade static o usa un objeto)'
      );
    var tobj = found.m.mods.static ? null : fr.thisObj;
    if (tobj && tobj.t === 'obj' && !found.m.mods.static) {
      var ov = this.collectMethods(tobj.cls, n.name, args.length);
      var f2 = this.pick(ov, args, n.line);
      if (f2 && f2.m.body) found = f2;
    }
    return this.callMethod(found.cls.name, found.m, tobj, args, n.line);
  };

  I.halt = function (msg) {
    throw new Halt(msg);
  };

  I.evMcall = function (n, fr) {
    if (n.obj.k === 'super') {
      var sargs = this.evalArgs(n.args, fr),
        here = this.getClass(fr.cls),
        sc = [];
      if (here && here.parent) sc = this.collectMethods(here.parent, n.name, sargs.length);
      if (!sc.length && here && here.ifaces) here.ifaces.forEach(function (i) { sc = sc.concat(this.collectMethods(i, n.name, sargs.length)); }, this);
      var sm = this.pick(sc.filter(function (x) { return x.m.body; }), sargs, n.line);
      if (sm) return this.callMethod(sm.cls.name, sm.m, fr.thisObj, sargs, n.line);
      if (n.name === 'toString') return Sv(fr.thisObj.cls + '@1b6d3586');
      if (n.name === 'equals') return Bv(fr.thisObj === sargs[0]);
      if (n.name === 'hashCode') return Iv(this.hashOf(fr.thisObj));
      this.cerr(n.line, 'la superclase no tiene el método ' + n.name + '(...)');
    }
    var cn = this.className(n.obj, fr);
    if (cn) {
      var args0 = this.evalArgs(n.args, fr);
      var uc = this.classes[cn];
      if (uc) {
        var cs = this.collectMethods(cn, n.name, args0.length);
        var mm = this.pick(cs, args0, n.line);
        if (!mm) {
          if (uc.isEnum && n.name === 'values') return { t: 'arr', et: cn, a: uc.constList.slice() };
          if (uc.isEnum && n.name === 'valueOf') {
            var hit = uc.constVals[this.toStr(args0[0])];
            if (!hit) this.jthrow('IllegalArgumentException', 'No enum constant ' + cn + '.' + this.toStr(args0[0]));
            return hit;
          }
          this.cerr(n.line, 'no se encuentra el método ' + cn + '.' + n.name);
        }
        return this.callMethod(mm.cls.name, mm.m, null, args0, n.line);
      }
      return this.callBuiltinStatic(cn, n.name, args0, n.line);
    }
    var o = this.ev(n.obj, fr),
      args = this.evalArgs(n.args, fr);
    return this.dispatch(o, n.name, args, n.line);
  };
  I.dispatch = function (o, name, args, line) {
    switch (o.t) {
      case 'out':
      case 'err':
        return this.callOut(o, name, args, line);
      case 'scanner':
        return this.callScanner(o, name, args, line);
      case 'String':
        return this.callString(o, name, args, line);
      case 'obj':
        return this.callObj(o, name, args, line);
      case 'null':
        this.jthrow('NullPointerException', 'no se puede llamar a ' + name + '() porque el valor es null');
    }
    return this.callExt(o, name, args, line);
  };

  I.callOut = function (o, name, args, line) {
    var isErr = o.t === 'err';
    if (name === 'println') {
      this.write((args.length ? this.toStr(args[0]) : '') + '\n', isErr);
      return NULL;
    }
    if (name === 'print') {
      if (!args.length) this.cerr(line, 'print necesita un argumento');
      this.write(this.toStr(args[0]), isErr);
      return NULL;
    }
    if (name === 'printf' || name === 'format') {
      this.write(this.jformat(args, line), isErr);
      return NULL;
    }
    this.cerr(line, 'System.out no tiene el método ' + name);
  };

  var WS = /\s/;
  I.callScanner = function (o, name, args, line) {
    var sc = o.s;
    function skipWs() {
      while (sc.p < sc.s.length && WS.test(sc.s[sc.p])) sc.p++;
    }
    function peekTok() {
      var p = sc.p;
      while (p < sc.s.length && WS.test(sc.s[p])) p++;
      if (p >= sc.s.length) return null;
      var e = p;
      while (e < sc.s.length && !WS.test(sc.s[e])) e++;
      return { tok: sc.s.slice(p, e), end: e };
    }
    var self = this;
    function touch(p) {
      if (!self.opts.interactive) return;
      var L = 0,
        i = -1;
      while ((i = sc.s.indexOf('\n', i + 1)) >= 0 && i < p) L++;
      if (self.echoAt[L] === undefined) self.echoAt[L] = self.outLen;
    }
    function wait() {
      if (self.opts.interactive) throw new Wait();
    }
    function need() {
      var t = peekTok();
      if (!t) {
        wait();
        self.jthrow('NoSuchElementException', null);
      }
      touch(t.end - t.tok.length);
      return t;
    }
    switch (name) {
      case 'nextLine': {
        if (sc.p >= sc.s.length) {
          wait();
          this.jthrow('NoSuchElementException', 'No line found');
        }
        touch(sc.p);
        var idx = sc.s.indexOf('\n', sc.p),
          line_;
        if (idx < 0) {
          line_ = sc.s.slice(sc.p);
          sc.p = sc.s.length;
        } else {
          line_ = sc.s.slice(sc.p, idx);
          sc.p = idx + 1;
        }
        return Sv(line_.replace(/\r$/, ''));
      }
      case 'next': {
        var t = need();
        sc.p = t.end;
        return Sv(t.tok);
      }
      case 'nextInt':
      case 'nextLong':
      case 'nextShort':
      case 'nextByte': {
        var t2 = need();
        if (!/^[+-]?\d+$/.test(t2.tok))
          this.jthrow('InputMismatchException', 'For input string: "' + t2.tok + '"');
        var big = BigInt(t2.tok);
        if (name === 'nextInt' && (big > 2147483647n || big < -2147483648n))
          this.jthrow('InputMismatchException', 'For input string: "' + t2.tok + '"');
        sc.p = t2.end;
        return name === 'nextLong' ? { t: 'long', v: big } : Iv(Number(big));
      }
      case 'nextDouble':
      case 'nextFloat': {
        var t3 = need();
        if (!/^[+-]?(\d+([.,]\d*)?|[.,]\d+)([eE][+-]?\d+)?$/.test(t3.tok))
          this.jthrow('InputMismatchException', 'For input string: "' + t3.tok + '"');
        sc.p = t3.end;
        var dv = parseFloat(t3.tok.replace(',', '.'));
        return name === 'nextFloat' ? { t: 'float', v: Math.fround(dv) } : { t: 'double', v: dv };
      }
      case 'nextBoolean': {
        var t4 = need();
        if (!/^(true|false)$/i.test(t4.tok))
          this.jthrow('InputMismatchException', 'For input string: "' + t4.tok + '"');
        sc.p = t4.end;
        return Bv(/^true$/i.test(t4.tok));
      }
      case 'hasNext': {
        var hn = peekTok();
        if (!hn) wait();
        else touch(hn.end - hn.tok.length);
        return Bv(!!hn);
      }
      case 'hasNextInt': {
        var h = peekTok();
        if (!h) wait();
        else touch(h.end - h.tok.length);
        return Bv(!!h && /^[+-]?\d+$/.test(h.tok) && Math.abs(Number(h.tok)) <= 2147483648);
      }
      case 'hasNextDouble': {
        var h2 = peekTok();
        if (!h2) wait();
        else touch(h2.end - h2.tok.length);
        return Bv(!!h2 && /^[+-]?(\d+([.,]\d*)?|[.,]\d+)([eE][+-]?\d+)?$/.test(h2.tok));
      }
      case 'hasNextLine':
        if (sc.p >= sc.s.length) wait();
        else touch(sc.p);
        return Bv(sc.p < sc.s.length);
      case 'close':
        return NULL;
    }
    this.cerr(line, 'Scanner no tiene el método ' + name);
  };

  I.callString = function (o, name, args, line) {
    var s = o.v;
    function idx(v) {
      return v.v;
    }
    switch (name) {
      case 'length':
        return Iv(s.length);
      case 'charAt': {
        var i = args[0].v;
        if (i < 0 || i >= s.length)
          this.jthrow(
            'StringIndexOutOfBoundsException',
            'Index ' + i + ' out of bounds for length ' + s.length
          );
        return { t: 'char', v: s.charCodeAt(i) };
      }
      case 'isEmpty':
        return Bv(s.length === 0);
      case 'toUpperCase':
        return Sv(s.toUpperCase());
      case 'toLowerCase':
        return Sv(s.toLowerCase());
      case 'trim':
        return Sv(s.trim());
      case 'equals':
        return Bv(args[0].t === 'String' && args[0].v === s);
      case 'equalsIgnoreCase':
        return Bv(args[0].t === 'String' && args[0].v.toLowerCase() === s.toLowerCase());
      case 'contains':
        return Bv(s.indexOf(this.toStr(args[0])) >= 0);
      case 'indexOf':
        return Iv(s.indexOf(args[0].t === 'char' ? String.fromCharCode(args[0].v) : this.toStr(args[0])));
      case 'startsWith':
        return Bv(s.startsWith(this.toStr(args[0])));
      case 'endsWith':
        return Bv(s.endsWith(this.toStr(args[0])));
      case 'concat':
        return Sv(s + this.toStr(args[0]));
      case 'replace':
        return Sv(s.split(this.toStr(args[0])).join(this.toStr(args[1])));
      case 'compareTo': {
        var t = args[0].v;
        var n = Math.min(s.length, t.length);
        for (var i2 = 0; i2 < n; i2++) if (s[i2] !== t[i2]) return Iv(s.charCodeAt(i2) - t.charCodeAt(i2));
        return Iv(s.length - t.length);
      }
      case 'substring': {
        var a = args[0].v,
          b = args.length > 1 ? args[1].v : s.length;
        if (a < 0 || b > s.length || a > b)
          this.jthrow(
            'StringIndexOutOfBoundsException',
            'begin ' + a + ', end ' + b + ', length ' + s.length
          );
        return Sv(s.substring(a, b));
      }
      case 'toString':
        return o;
    }
    this.cerr(line, 'String no tiene el método ' + name + ' (en este laboratorio)');
  };

  I.callObj = function (o, name, args, line) {
    if (o.nat) {
      var met = this.opts.clases[o.cls].metodos[name];
      if (!met) this.cerr(line, 'la clase ' + o.cls + ' no tiene el método ' + name + '(...)');
      var rv = met(
        args.map(function (a) {
          return a.v;
        }),
        this,
        line,
        args
      );
      if (typeof rv === 'boolean') return Bv(rv);
      if (typeof rv === 'number') return Iv(rv);
      if (typeof rv === 'string') return Sv(rv);
      return NULL;
    }
    var ms = this.collectMethods(o.cls, name, args.length);
    var m = this.pick(
      ms.filter(function (x) {
        return x.m.body;
      }),
      args,
      line
    );
    if (m) return this.callMethod(m.cls.name, m.m, o, args, line);
    if (ms.length && !ms[0].m.body) this.cerr(line, 'el método ' + name + ' es abstracto y no está implementado en ' + o.cls);
    if (o.en) {
      if (name === 'name') return Sv(o.en.name);
      if (name === 'ordinal') return Iv(o.en.ord);
      if (name === 'compareTo') return Iv(o.en.ord - args[0].en.ord);
      if (name === 'getDeclaringClass') return { t: 'class', name: o.cls };
    }
    if (name === 'getClass') return { t: 'class', name: o.cls };
    if (name === 'hashCode') return Iv(this.hashOf(o));
    if (this.isSub(o.cls, 'Throwable')) {
      if (name === 'getMessage' || name === 'getLocalizedMessage') return o.f.message || NULL;
      if (name === 'getCause') return o.f.cause || NULL;
      if (name === 'toString') return Sv(this.toStr(o));
      if (name === 'printStackTrace') {
        this.write(this.toStr(o) + '\n\tat Main.main(Main.java)\n', true);
        return NULL;
      }
    }
    if (name === 'toString') return Sv(this.toStr(o));
    if (name === 'equals') return Bv(o === args[0]);
    this.cerr(line, 'no se encuentra el método ' + name + ' en la clase ' + o.cls);
  };

  /* String.format / printf (idioma español: coma decimal) */
  I.jformat = function (args, line) {
    var self = this;
    if (!args.length || args[0].t !== 'String')
      this.cerr(line, 'printf / String.format necesita primero el texto de formato');
    var fm = args[0].v,
      ai = 1;
    return fm.replace(/%([-0+ ,]*)(\d+)?(?:\.(\d+))?([a-zA-Z%])/g, function (all, fl, w, pr, c) {
      if (c === 'n') return '\n';
      if (c === '%') return '%';
      if (ai >= args.length) self.jthrow('MissingFormatArgumentException', "Format specifier '" + all + "'");
      var a = args[ai++],
        out;
      if (c === 'd') {
        if (!(a.t === 'int' || a.t === 'long'))
          self.jthrow(
            'IllegalFormatConversionException',
            'd != ' + (a.t === 'double' ? 'java.lang.Double' : a.t)
          );
        out = String(a.v);
        var neg = out[0] === '-';
        if (neg) out = out.slice(1);
        if (fl.indexOf(',') >= 0) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        out = (neg ? '-' : fl.indexOf('+') >= 0 ? '+' : '') + out;
      } else if (c === 'f') {
        if (!(a.t === 'double' || a.t === 'float'))
          self.jthrow(
            'IllegalFormatConversionException',
            'f != ' + (a.t === 'int' ? 'java.lang.Integer' : a.t)
          );
        var p = pr == null ? 6 : +pr;
        var v = Number(a.v);
        out = (Math.round(Math.abs(v) * Math.pow(10, p) + 1e-9 * 0) / Math.pow(10, p)).toFixed(p);
        var neg2 = v < 0 && Number(out) !== 0;
        var parts = out.split('.');
        if (fl.indexOf(',') >= 0) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        out = (neg2 ? '-' : fl.indexOf('+') >= 0 ? '+' : '') + parts.join(',');
      } else if (c === 's' || c === 'S') {
        out = self.toStr(a);
        if (c === 'S') out = out.toUpperCase();
      } else if (c === 'c')
        out = a.t === 'char' ? String.fromCharCode(a.v) : String.fromCharCode(Number(a.v));
      else if (c === 'b') out = String(a.t === 'boolean' ? a.v : a.t !== 'null');
      else self.jthrow('UnknownFormatConversionException', "Conversion = '" + c + "'");
      if (w) {
        var W = +w;
        if (out.length < W)
          out =
            fl.indexOf('-') >= 0
              ? out + ' '.repeat(W - out.length)
              : fl.indexOf('0') >= 0 && /^[+-]?\d/.test(out)
                ? /^[+-]/.test(out)
                  ? out[0] + '0'.repeat(W - out.length) + out.slice(1)
                  : '0'.repeat(W - out.length) + out
                : ' '.repeat(W - out.length) + out;
      }
      return out;
    });
  };

  I.callBuiltinStatic = function (cn, name, args, line) {
    var self = this;
    function num(i) {
      if (!args[i] || !isNum(args[i].t)) self.cerr(line, cn + '.' + name + ' necesita un número');
      return args[i];
    }
    if (cn === 'Math') {
      switch (name) {
        case 'abs': {
          var a = num(0);
          if (a.t === 'long') return { t: 'long', v: a.v < 0n ? BigInt.asIntN(64, -a.v) : a.v };
          if (a.t === 'double' || a.t === 'float') return { t: a.t, v: Math.abs(a.v) };
          return Iv(Math.abs(a.v));
        }
        case 'sqrt':
          return { t: 'double', v: Math.sqrt(toNumber(num(0))) };
        case 'cbrt':
          return { t: 'double', v: Math.cbrt(toNumber(num(0))) };
        case 'pow':
          return { t: 'double', v: Math.pow(toNumber(num(0)), toNumber(num(1))) };
        case 'sin':
          return { t: 'double', v: Math.sin(toNumber(num(0))) };
        case 'cos':
          return { t: 'double', v: Math.cos(toNumber(num(0))) };
        case 'tan':
          return { t: 'double', v: Math.tan(toNumber(num(0))) };
        case 'exp':
          return { t: 'double', v: Math.exp(toNumber(num(0))) };
        case 'log':
          return { t: 'double', v: Math.log(toNumber(num(0))) };
        case 'log10':
          return { t: 'double', v: Math.log10(toNumber(num(0))) };
        case 'floor':
          return { t: 'double', v: Math.floor(toNumber(num(0))) };
        case 'ceil':
          return { t: 'double', v: Math.ceil(toNumber(num(0))) };
        case 'random':
          return { t: 'double', v: this.opts.random ? this.opts.random() : Math.random() };
        case 'round': {
          var r = num(0);
          if (r.t === 'float') return Iv(d2i(Math.floor(r.v + 0.5)));
          if (r.t === 'double') return { t: 'long', v: toLong({ t: 'double', v: Math.floor(r.v + 0.5) }) };
          return r;
        }
        case 'max':
        case 'min': {
          var x = num(0),
            y = num(1),
            t = promote(x.t, y.t),
            res;
          var cx = castNum(x, t),
            cy = castNum(y, t);
          if (t === 'long') res = (name === 'max' ? cx.v > cy.v : cx.v < cy.v) ? cx : cy;
          else res = (name === 'max' ? cx.v > cy.v : cx.v < cy.v) ? cx : cy;
          return res;
        }
      }
    }
    if (cn === 'Integer') {
      if (name === 'parseInt' || name === 'valueOf') {
        var sv = args[0];
        if (sv.t === 'int') return sv;
        if (sv.t !== 'String') this.cerr(line, 'Integer.parseInt necesita un String');
        if (!/^[+-]?\d+$/.test(sv.v.trim() === sv.v ? sv.v : '#') || Math.abs(Number(sv.v)) > 2147483648)
          this.jthrow('NumberFormatException', 'For input string: "' + sv.v + '"');
        var pv = Number(sv.v);
        if (pv > 2147483647 || pv < -2147483648)
          this.jthrow('NumberFormatException', 'For input string: "' + sv.v + '"');
        return Iv(pv);
      }
      if (name === 'toString') return Sv(this.toStr(args[0]));
    }
    if (cn === 'Double' && (name === 'parseDouble' || name === 'valueOf')) {
      var ds = args[0];
      if (isNum(ds.t)) return { t: 'double', v: toNumber(ds) };
      if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(ds.v.trim()))
        this.jthrow('NumberFormatException', 'For input string: "' + ds.v + '"');
      return { t: 'double', v: parseFloat(ds.v) };
    }
    if (cn === 'String' && name === 'valueOf') return Sv(this.toStr(args[0]));
    if (cn === 'String' && name === 'format') return Sv(this.jformat(args, line));
    if ((cn === 'LocalTime' || cn === 'java.time.LocalTime') && name === 'now') {
      var dt = new Date();
      var pz = function (x, n) {
        return String(x).padStart(n || 2, '0');
      };
      return Sv(
        pz(dt.getHours()) +
          ':' +
          pz(dt.getMinutes()) +
          ':' +
          pz(dt.getSeconds()) +
          '.' +
          pz(dt.getMilliseconds(), 3)
      );
    }
    if (cn === 'Character') {
      var ch = args[0],
        code = ch.v;
      if (name === 'isDigit') return Bv(code >= 48 && code <= 57);
      if (name === 'isLetter') return Bv(/\p{L}/u.test(String.fromCharCode(code)));
      if (name === 'isUpperCase') return Bv(code >= 65 && code <= 90);
      if (name === 'isLowerCase') return Bv(code >= 97 && code <= 122);
      if (name === 'toUpperCase')
        return { t: 'char', v: String.fromCharCode(code).toUpperCase().charCodeAt(0) };
      if (name === 'toLowerCase')
        return { t: 'char', v: String.fromCharCode(code).toLowerCase().charCodeAt(0) };
    }
    if (cn === 'System' && name === 'exit') throw new Exit(args.length ? args[0].v : 0);
    if (cn === 'System' && name === 'currentTimeMillis') return { t: 'long', v: BigInt(Date.now()) };
    this.cerr(line, 'no se encuentra el método ' + cn + '.' + name + ' (en este laboratorio)');
  };

  /* ============================================================
     BIBLIOTECA AMPLIADA: arrays, colecciones, lambdas, streams, regex, ficheros virtuales y SQL
     ============================================================ */
  var ARRCODE = { int: '[I', double: '[D', char: '[C', boolean: '[Z', long: '[J', byte: '[B', short: '[S', float: '[F' };

  /* ---- arrays ---- */
  I.mkArray = function (n, fr) {
    var self = this,
      total = 1;
    var dims = n.dims.map(function (d) {
      var v = self.ev(d, fr);
      if (!isNum(v.t) || v.t === 'long' || v.t === 'float' || v.t === 'double')
        self.cerr(n.line, 'el tamaño de un array debe ser un int');
      if (v.v < 0) self.jthrow('NegativeArraySizeException', String(v.v));
      total *= Math.max(v.v, 1);
      return v.v;
    });
    if (total > 4000000) this.halt('Array demasiado grande para este laboratorio.');
    function mk(level) {
      var remaining = dims.length - level - 1 + n.extra,
        et = n.et + '[]'.repeat(remaining),
        a = [];
      for (var i = 0; i < dims[level]; i++)
        a.push(level === dims.length - 1 ? (n.extra ? NULL : self.defaultVal(n.et)) : mk(level + 1));
      return { t: 'arr', et: et, a: a };
    }
    return mk(0);
  };
  I.mkLit = function (n, fr) {
    var self = this;
    return {
      t: 'arr',
      et: n.et,
      a: n.items.map(function (it) {
        return it.k === 'arrlit' ? self.mkLit(it, fr) : self.convert(self.ev(it, fr), n.et, it, n.line);
      })
    };
  };
  I.arrGet = function (av, iv, line) {
    if (av.t === 'null') this.jthrow('NullPointerException', 'no se puede usar [] porque el array es null');
    if (av.t !== 'arr') this.cerr(line, 'los corchetes [] solo se pueden usar con arrays (aquí hay un ' + this.typeName(av) + ')');
    if (!isNum(iv.t) || iv.t === 'long' || iv.t === 'float' || iv.t === 'double')
      this.cerr(line, 'el índice de un array debe ser un int');
    if (iv.v < 0 || iv.v >= av.a.length)
      this.jthrow('ArrayIndexOutOfBoundsException', 'Index ' + iv.v + ' out of bounds for length ' + av.a.length);
    return av.a[iv.v];
  };
  I.castObj = function (n, v) {
    var t = n.type;
    if (v.t === 'null' || TPARAMS[t]) return v;
    if (WRAP[t]) {
      if (v.t === WRAP[t]) return v;
      this.jthrow('ClassCastException', 'class ' + this.javaName(v) + ' cannot be cast to class java.lang.' + t);
    }
    if (this.isInst(v, t) || (v.t === 'obj' && !this.getClass(t))) return v;
    this.jthrow('ClassCastException', 'class ' + this.javaName(v) + ' cannot be cast to class ' + t);
    return v;
  };
  I.javaName = function (v) {
    var m = { String: 'java.lang.String', int: 'java.lang.Integer', double: 'java.lang.Double', char: 'java.lang.Character', boolean: 'java.lang.Boolean', long: 'java.lang.Long', list: 'java.util.ArrayList', map: 'java.util.HashMap', set: 'java.util.HashSet' };
    return v.t === 'obj' ? v.cls : m[v.t] || v.t;
  };
  I.isInst = function (v, t) {
    if (v.t === 'null') return false;
    if (t === 'Object') return true;
    switch (v.t) {
      case 'obj':
        return this.isSub(v.cls, t);
      case 'String':
        return t === 'String' || t === 'CharSequence' || t === 'Comparable';
      case 'int':
        return t === 'Integer' || t === 'Number' || t === 'Comparable';
      case 'double':
        return t === 'Double' || t === 'Number' || t === 'Comparable';
      case 'long':
        return t === 'Long' || t === 'Number';
      case 'char':
        return t === 'Character';
      case 'boolean':
        return t === 'Boolean';
      case 'list':
        return /^(List|ArrayList|LinkedList|Collection|Iterable|Stack|Deque|Queue|ArrayDeque|PriorityQueue)$/.test(t);
      case 'map':
        return /^(Map|HashMap|LinkedHashMap|TreeMap)$/.test(t);
      case 'set':
        return /^(Set|HashSet|LinkedHashSet|TreeSet|Collection|Iterable)$/.test(t);
      case 'arr':
        return t.charAt(t.length - 1) === ']';
      case 'sb':
        return /^(StringBuilder|StringBuffer|CharSequence)$/.test(t);
      case 'lambda':
        return true;
    }
    return false;
  };
  I.iterate = function (v, line) {
    if (v.t === 'arr' || v.t === 'list' || v.t === 'stream') return v.a.slice();
    if (v.t === 'set')
      return this.mapEntries(v.mp).map(function (e) {
        return e.k;
      });
    if (v.t === 'null') this.jthrow('NullPointerException', 'no se puede recorrer un valor null');
    if (v.t === 'obj') {
      var itv = this.callObj(v, 'iterator', [], line),
        out = [];
      if (itv.t === 'iter') return itv.a.slice(itv.i);
      for (var g = 0; g < 100000 && this.dispatch(itv, 'hasNext', [], line).v; g++) out.push(this.dispatch(itv, 'next', [], line));
      return out;
    }
    this.cerr(line, 'el for-each solo se puede usar con arrays y colecciones (no con ' + this.typeName(v) + ')');
  };

  /* ---- hashCode, equals, compareTo al estilo Java ---- */
  I.hashOf = function (v) {
    switch (v.t) {
      case 'String': {
        var h = 0;
        for (var i = 0; i < v.v.length; i++) h = (Math.imul(31, h) + v.v.charCodeAt(i)) | 0;
        return h;
      }
      case 'int':
      case 'short':
      case 'byte':
        return v.v | 0;
      case 'char':
        return v.v;
      case 'boolean':
        return v.v ? 1231 : 1237;
      case 'long':
        return Number(BigInt.asIntN(32, v.v >> 32n)) ^ Number(BigInt.asIntN(32, v.v));
      case 'double': {
        var dv = new DataView(new ArrayBuffer(8));
        dv.setFloat64(0, v.v);
        return dv.getInt32(0) ^ dv.getInt32(4);
      }
      case 'null':
        return 0;
      case 'list': {
        var r = 1;
        for (var k = 0; k < v.a.length; k++) r = (Math.imul(31, r) + this.hashOf(v.a[k])) | 0;
        return r;
      }
      case 'obj': {
        var m = this.findMethod(v.cls, 'hashCode', 0);
        if (m && m.m.body) return this.callMethod(m.cls.name, m.m, v, [], 0).v | 0;
        if (v.en) return 0x1b6d3586 + v.en.ord * 31;
        if (!v.id) v.id = ++this.idc;
        return (Math.imul(v.id, 0x9e3779b1) >>> 1) | 0;
      }
    }
    if (!v.id) v.id = ++this.idc;
    return (Math.imul(v.id, 0x9e3779b1) >>> 1) | 0;
  };
  I.keyOf = function (v) {
    switch (v.t) {
      case 'String':
        return 's' + v.v;
      case 'null':
        return 'n';
      case 'long':
        return 'l' + v.v;
      case 'obj': {
        var m = this.findMethod(v.cls, 'equals', 1);
        if (m && m.m.body) {
          var hm = this.findMethod(v.cls, 'hashCode', 0);
          if (hm && hm.m.body) return 'o' + v.cls + ':' + this.hashOf(v);
        }
        if (!v.id) v.id = ++this.idc;
        return 'O' + v.id;
      }
      case 'list':
        return 'L' + v.a.map(this.keyOf, this).join('|');
    }
    if (v.t === 'int' || v.t === 'short' || v.t === 'byte') return 'i' + v.v;
    return v.t + v.v;
  };
  I.jequals = function (a, b) {
    if (a.t === 'null' || b.t === 'null') return a.t === b.t;
    if (a.t === 'obj') {
      var m = this.findMethod(a.cls, 'equals', 1);
      if (m && m.m.body) return this.callMethod(m.cls.name, m.m, a, [b], 0).v;
      return a === b;
    }
    if (a.t !== b.t) return false;
    switch (a.t) {
      case 'list':
        if (a.a.length !== b.a.length) return false;
        for (var i = 0; i < a.a.length; i++) if (!this.jequals(a.a[i], b.a[i])) return false;
        return true;
      case 'set':
        return (
          a.mp.m.size === b.mp.m.size &&
          Array.from(a.mp.m.keys()).every(function (k) {
            return b.mp.m.has(k);
          })
        );
      case 'map': {
        if (a.m.size !== b.m.size) return false;
        var self = this,
          ok = true;
        a.m.forEach(function (e, k) {
          var o = b.m.get(k);
          if (!o || !self.jequals(e.v, o.v)) ok = false;
        });
        return ok;
      }
      case 'arr':
      case 'sb':
      case 'lambda':
        return a === b;
    }
    return a.v === b.v;
  };
  I.cmpVals = function (a, b, line) {
    if (a.t === 'null' || b.t === 'null') this.jthrow('NullPointerException', 'no se puede comparar con null');
    if (isNum(a.t) && isNum(b.t)) {
      if (a.t === 'long' && b.t === 'long') return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
      var x = toNumber(a),
        y = toNumber(b);
      return x < y ? -1 : x > y ? 1 : 0;
    }
    if (a.t === 'String' && b.t === 'String') {
      var n = Math.min(a.v.length, b.v.length);
      for (var i = 0; i < n; i++) if (a.v.charCodeAt(i) !== b.v.charCodeAt(i)) return a.v.charCodeAt(i) - b.v.charCodeAt(i);
      return a.v.length - b.v.length;
    }
    if (a.t === 'boolean' && b.t === 'boolean') return (a.v ? 1 : 0) - (b.v ? 1 : 0);
    if (a.t === 'obj') {
      var m = this.findMethod(a.cls, 'compareTo', 1);
      if (m && m.m.body) return this.callMethod(m.cls.name, m.m, a, [b], line || 0).v;
      if (a.en && b.en) return a.en.ord - b.en.ord;
      this.jthrow('ClassCastException', 'class ' + a.cls + ' cannot be cast to class java.lang.Comparable');
    }
    this.jthrow('ClassCastException', 'no se pueden comparar ' + this.typeName(a) + ' y ' + this.typeName(b));
  };
  I.cmpWith = function (cmp, a, b) {
    if (!cmp || cmp.t === 'null') return this.cmpVals(a, b, 0);
    return this.callFn(cmp, [a, b], 0).v;
  };
  I.sortList = function (arr, cmp) {
    var self = this;
    arr.sort(function (x, y) {
      return self.cmpWith(cmp, x, y);
    });
  };

  /* ---- funciones (lambdas y referencias a métodos) ---- */
  I.callFn = function (f, args, line) {
    if (f.t === 'null') this.jthrow('NullPointerException', 'la función es null');
    if (f.t === 'obj') {
      var nm = ['compare', 'apply', 'accept', 'test', 'run', 'get', 'applyAsInt', 'applyAsDouble', 'call'];
      for (var i = 0; i < nm.length; i++) {
        var m = this.findMethod(f.cls, nm[i], args.length);
        if (m && m.m.body) return this.callMethod(m.cls.name, m.m, f, args, line);
      }
      this.cerr(line, 'el objeto de tipo ' + f.cls + ' no se puede usar como función');
    }
    if (f.t !== 'lambda') this.cerr(line, 'se esperaba una función (lambda) y hay un ' + this.typeName(f));
    if (f.nat) return f.nat(args);
    if (f.params.length !== args.length) this.cerr(line, 'la lambda espera ' + f.params.length + ' argumento(s) y recibe ' + args.length);
    if (++this.depth > 600) {
      this.depth = 0;
      this.jthrow('StackOverflowError', null);
    }
    var fr0 = f.fr,
      fr = { scopes: fr0.scopes.concat([new Map()]), cls: fr0.cls, thisObj: fr0.thisObj, retType: null };
    for (var j = 0; j < f.params.length; j++) fr.scopes[fr.scopes.length - 1].set(f.params[j], { type: 'var', val: args[j], fin: false });
    var res = NULL;
    if (f.expr) res = this.ev(f.expr, fr);
    else {
      var c = this.execBlock(f.block, fr, false);
      if (c && c.c === 'return') res = c.v || NULL;
    }
    this.depth--;
    return res;
  };
  function natFn(fn, ar) {
    return { t: 'lambda', nat: fn, ar: ar };
  }
  I.mkMref = function (n, fr) {
    var self = this,
      name = n.name,
      line = n.line,
      cn = this.className(n.obj, fr);
    if (cn) {
      return natFn(function (args) {
        if (name === 'new') return self.newExt(cn, args, line) || self.instantiate(cn, args, line);
        var uc = self.classes[cn];
        if (uc) {
          var st = self.collectMethods(cn, name, args.length);
          if (st.length && st[0].m.mods.static) return self.callMethod(st[0].cls.name, st[0].m, null, args, line);
          return self.dispatch(args[0], name, args.slice(1), line);
        }
        try {
          return self.callBuiltinStatic(cn, name, args, line);
        } catch (e) {
          if (!(e instanceof CompileError) || !args.length) throw e;
          return self.dispatch(args[0], name, args.slice(1), line);
        }
      });
    }
    var recv = this.ev(n.obj, fr);
    return natFn(function (args) {
      return self.dispatch(recv, name, args, line);
    });
  };
  I.comparing = function (key, cmp2) {
    var self = this;
    return natFn(function (a) {
      var x = self.callFn(key, [a[0]], 0),
        y = self.callFn(key, [a[1]], 0);
      return Iv(cmp2 ? self.cmpWith(cmp2, x, y) : self.cmpVals(x, y, 0));
    }, 2);
  };
  I.callLambda = function (o, name, args, line) {
    var self = this;
    switch (name) {
      case 'reversed':
        return natFn(function (a) {
          return self.callFn(o, [a[1], a[0]], line);
        }, 2);
      case 'thenComparing':
      case 'thenComparingInt':
      case 'thenComparingDouble': {
        var nx = args[0],
          isKey = name !== 'thenComparing' || (nx.t === 'lambda' && (nx.ar === 1 || (nx.params && nx.params.length === 1) || (nx.nat && nx.ar === undefined)));
        var second = isKey ? this.comparing(nx) : nx;
        return natFn(function (a) {
          var r = self.callFn(o, a, line).v;
          return r !== 0 ? Iv(r) : self.callFn(second, a, line);
        }, 2);
      }
      case 'negate':
        return natFn(function (a) {
          return Bv(!self.callFn(o, a, line).v);
        });
      case 'and':
        return natFn(function (a) {
          return Bv(self.callFn(o, a, line).v && self.callFn(args[0], a, line).v);
        });
      case 'or':
        return natFn(function (a) {
          return Bv(self.callFn(o, a, line).v || self.callFn(args[0], a, line).v);
        });
      case 'andThen':
        return natFn(function (a) {
          var r = self.callFn(o, a, line);
          return self.callFn(args[0], r.t === 'null' ? a : [r], line);
        });
      case 'compose':
        return natFn(function (a) {
          return self.callFn(o, [self.callFn(args[0], a, line)], line);
        });
      case 'equals':
        return Bv(o === args[0]);
    }
    return this.callFn(o, args, line);
  };

  /* ---- enums ---- */
  I.initEnums = function () {
    var self = this;
    Object.keys(this.classes).forEach(function (cn) {
      var c = self.classes[cn];
      if (!c.isEnum) return;
      c.constVals = {};
      c.constList = [];
      c.consts.forEach(function (k, i) {
        var obj = { t: 'obj', cls: cn, f: {}, en: { name: k.name, ord: i } };
        c.constVals[k.name] = obj;
        c.constList.push(obj);
      });
      c.consts.forEach(function (k) {
        var obj = c.constVals[k.name];
        self.initFields(cn, obj);
        self.construct(cn, obj, self.evalArgs(k.args, self.newFrame(cn, null, 'void')), k.line);
      });
    });
  };
  I.closeRes = function (v) {
    if (v.t === 'obj') {
      var m = this.findMethod(v.cls, 'close', 0);
      if (m && m.m.body) this.callMethod(m.cls.name, m.m, v, [], 0);
    } else this.callExt(v, 'close', [], 0);
  };

  /* ---- mapas y conjuntos (orden de iteración como en Java) ---- */
  function newMap(kind, cmp) {
    return { t: 'map', kind: kind, m: new Map(), cap: 16, seq: 0, fseq: 0, cmp: cmp || null };
  }
  function newSet(kind, cmp) {
    var mk = kind === 'TreeSet' ? 'TreeMap' : kind === 'LinkedHashSet' ? 'LinkedHashMap' : 'HashMap';
    return { t: 'set', kind: kind, mp: newMap(mk, cmp) };
  }
  function newList(a, kind) {
    return { t: 'list', kind: kind || 'ArrayList', a: a || [] };
  }
  I.mapPut = function (m, k, v, front) {
    var key = this.keyOf(k),
      ex = m.m.get(key);
    if (ex) {
      var old = ex.v;
      ex.v = v;
      return old;
    }
    if (m.kind === 'TreeMap' && k.t === 'null') this.jthrow('NullPointerException', null);
    m.m.set(key, { t: 'entry', k: k, v: v, seq: front ? --m.fseq : ++m.seq });
    if (m.m.size > m.cap * 0.75) m.cap *= 2;
    return NULL;
  };
  I.mapEntries = function (m) {
    var arr = Array.from(m.m.values()),
      self = this;
    if (m.kind === 'LinkedHashMap') return arr;
    if (m.kind === 'TreeMap')
      return arr.sort(function (x, y) {
        return self.cmpWith(m.cmp, x.k, y.k);
      });
    var mask = m.cap - 1;
    arr.forEach(function (e) {
      var h = self.hashOf(e.k);
      e._b = (h ^ (h >>> 16)) & mask;
    });
    return arr.sort(function (x, y) {
      return x._b - y._b || x.seq - y.seq;
    });
  };
  I.elems = function (c, line) {
    if (c.t === 'list' || c.t === 'arr' || c.t === 'stream') return c.a;
    if (c.t === 'set')
      return this.mapEntries(c.mp).map(function (e) {
        return e.k;
      });
    if (c.t === 'null') this.jthrow('NullPointerException', null);
    this.cerr(line || 0, 'se esperaba una colección y hay un ' + this.typeName(c));
  };
  function mkIter(a, src) {
    return { t: 'iter', a: a, i: 0, src: src || null };
  }

  /* ---- lista ---- */
  function touch(l) {
    l.mod = (l.mod || 0) + 1;
  }
  I.immut = function (c) {
    if (c.imm) this.jthrow('UnsupportedOperationException', null);
  };
  I.idxChk = function (i, len, ins) {
    if (i < 0 || i > (ins ? len : len - 1)) this.jthrow('IndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + len);
  };
  I.heapUp = function (l, k) {
    var x = l.a[k];
    while (k > 0) {
      var p = (k - 1) >>> 1;
      if (this.cmpWith(l.cmp, x, l.a[p]) >= 0) break;
      l.a[k] = l.a[p];
      k = p;
    }
    l.a[k] = x;
  };
  I.heapDown = function (l, k) {
    var n = l.a.length,
      x = l.a[k],
      half = n >>> 1;
    while (k < half) {
      var c = 2 * k + 1,
        r = c + 1;
      if (r < n && this.cmpWith(l.cmp, l.a[c], l.a[r]) > 0) c = r;
      if (this.cmpWith(l.cmp, x, l.a[c]) <= 0) break;
      l.a[k] = l.a[c];
      k = c;
    }
    l.a[k] = x;
  };
  I.callList = function (l, name, args, line) {
    var self = this,
      a = l.a,
      pq = l.kind === 'PriorityQueue',
      stack = l.kind === 'Stack',
      mut = { add: 1, addAll: 1, remove: 1, removeIf: 1, clear: 1, set: 1, sort: 1, push: 1, pop: 1, poll: 1, offer: 1, addFirst: 1, addLast: 1, removeFirst: 1, removeLast: 1, replaceAll: 1, removeAll: 1, retainAll: 1, pollFirst: 1, pollLast: 1, offerFirst: 1, offerLast: 1 };
    if (l.imm && mut[name]) this.immut(l);
    function empty() {
      self.jthrow('NoSuchElementException', null);
    }
    function find(x) {
      for (var i = 0; i < a.length; i++) if (self.jequals(x, a[i])) return i;
      return -1;
    }
    switch (name) {
      case 'size':
        return Iv(a.length);
      case 'isEmpty':
      case 'empty':
        return Bv(a.length === 0);
      case 'get':
      case 'elementAt':
        this.idxChk(args[0].v, a.length);
        return a[args[0].v];
      case 'set': {
        this.idxChk(args[0].v, a.length);
        var old = a[args[0].v];
        a[args[0].v] = args[1];
        return old;
      }
      case 'add':
      case 'offer':
      case 'addLast':
      case 'offerLast':
        touch(l);
        if (args.length === 2) {
          this.idxChk(args[0].v, a.length, true);
          a.splice(args[0].v, 0, args[1]);
          return NULL;
        }
        a.push(args[0]);
        if (pq) this.heapUp(l, a.length - 1);
        return name === 'addLast' ? NULL : Bv(true);
      case 'push':
        touch(l);
        if (stack) a.push(args[0]);
        else a.unshift(args[0]);
        return args[0];
      case 'addFirst':
      case 'offerFirst':
        touch(l);
        a.unshift(args[0]);
        return NULL;
      case 'addElement':
        a.push(args[0]);
        return NULL;
      case 'addAll': {
        touch(l);
        var src = this.elems(args[args.length - 1], line).slice();
        if (args.length === 2) a.splice.apply(a, [args[0].v, 0].concat(src));
        else
          src.forEach(function (x) {
            a.push(x);
            if (pq) self.heapUp(l, a.length - 1);
          });
        return Bv(src.length > 0);
      }
      case 'pop':
        if (!a.length) (stack ? this.jthrow('EmptyStackException', null) : empty());
        touch(l);
        return stack ? a.pop() : a.shift();
      case 'peek':
        if (!a.length) {
          if (stack) this.jthrow('EmptyStackException', null);
          return NULL;
        }
        return stack ? a[a.length - 1] : a[0];
      case 'poll':
      case 'pollFirst':
      case 'removeFirst':
      case 'remove':
        if (name === 'remove' && args.length) {
          touch(l);
          if (args[0].t === 'int' && !args[0].box && l.kind !== 'PriorityQueue' && l.kind !== 'ArrayDeque') {
            this.idxChk(args[0].v, a.length);
            return a.splice(args[0].v, 1)[0];
          }
          var ix = find(args[0]);
          if (ix < 0) return Bv(false);
          if (pq) {
            var last = a.pop();
            if (ix < a.length) {
              a[ix] = last;
              this.heapDown(l, ix);
              if (a[ix] === last) this.heapUp(l, ix);
            }
          } else a.splice(ix, 1);
          return Bv(true);
        }
        if (!a.length) {
          if (name === 'poll' || name === 'pollFirst') return NULL;
          empty();
        }
        touch(l);
        if (pq) {
          var top = a[0],
            lst = a.pop();
          if (a.length) {
            a[0] = lst;
            this.heapDown(l, 0);
          }
          return top;
        }
        return a.shift();
      case 'removeLast':
      case 'pollLast':
        if (!a.length) {
          if (name === 'pollLast') return NULL;
          empty();
        }
        touch(l);
        return a.pop();
      case 'peekFirst':
      case 'element':
      case 'getFirst':
      case 'firstElement':
        if (!a.length) {
          if (name === 'peekFirst') return NULL;
          empty();
        }
        return a[0];
      case 'peekLast':
      case 'getLast':
      case 'lastElement':
        if (!a.length) {
          if (name === 'peekLast') return NULL;
          empty();
        }
        return a[a.length - 1];
      case 'contains':
        return Bv(find(args[0]) >= 0);
      case 'indexOf':
        return Iv(find(args[0]));
      case 'lastIndexOf':
        for (var j = a.length - 1; j >= 0; j--) if (this.jequals(args[0], a[j])) return Iv(j);
        return Iv(-1);
      case 'search': {
        for (var q = a.length - 1; q >= 0; q--) if (this.jequals(args[0], a[q])) return Iv(a.length - q);
        return Iv(-1);
      }
      case 'clear':
        touch(l);
        a.length = 0;
        return NULL;
      case 'sort':
        touch(l);
        this.sortList(a, args[0]);
        return NULL;
      case 'forEach':
        a.slice().forEach(function (x) {
          self.callFn(args[0], [x], line);
        });
        return NULL;
      case 'removeIf': {
        var before = a.length,
          keep = a.filter(function (x) {
            return !self.callFn(args[0], [x], line).v;
          });
        a.length = 0;
        keep.forEach(function (x) {
          a.push(x);
        });
        if (before !== a.length) touch(l);
        return Bv(before !== a.length);
      }
      case 'replaceAll':
        for (var r = 0; r < a.length; r++) a[r] = this.callFn(args[0], [a[r]], line);
        return NULL;
      case 'removeAll':
      case 'retainAll': {
        var other = this.elems(args[0], line),
          keepIn = name === 'retainAll',
          b4 = a.length,
          kept = a.filter(function (x) {
            return other.some(function (y) { return self.jequals(x, y); }) === keepIn;
          });
        a.length = 0;
        kept.forEach(function (x) { a.push(x); });
        touch(l);
        return Bv(b4 !== a.length);
      }
      case 'containsAll': {
        var oth = this.elems(args[0], line);
        return Bv(oth.every(function (y) { return find(y) >= 0; }));
      }
      case 'iterator':
      case 'listIterator': {
        var it0 = mkIter(a.slice(), l);
        it0.exp = l.mod || 0;
        return it0;
      }
      case 'stream':
        return { t: 'stream', a: a.slice() };
      case 'toArray':
        return { t: 'arr', et: 'Object', a: a.slice() };
      case 'subList':
        if (args[0].v < 0 || args[1].v > a.length || args[0].v > args[1].v)
          this.jthrow('IndexOutOfBoundsException', 'fromIndex: ' + args[0].v + ', toIndex: ' + args[1].v + ', size: ' + a.length);
        return newList(a.slice(args[0].v, args[1].v));
      case 'reversed':
        return newList(a.slice().reverse());
      case 'equals':
        return Bv(this.jequals(l, args[0]));
      case 'hashCode':
        return Iv(this.hashOf(l));
      case 'toString':
        return Sv(this.toStr(l));
      case 'ensureCapacity':
      case 'trimToSize':
        return NULL;
      case 'getClass':
        return { t: 'class', name: l.kind };
    }
    this.cerr(line, l.kind + ' no tiene el método ' + name + '(...)');
  };

  /* ---- mapa ---- */
  I.callMap = function (m, name, args, line) {
    var self = this;
    if (m.imm && { put: 1, remove: 1, clear: 1, putAll: 1, merge: 1, computeIfAbsent: 1, putIfAbsent: 1, compute: 1 }[name]) this.immut(m);
    function ent() {
      return self.mapEntries(m);
    }
    function nullChk(k) {
      if (m.kind === 'TreeMap' && k.t === 'null') self.jthrow('NullPointerException', null);
    }
    switch (name) {
      case 'put':
        nullChk(args[0]);
        var had = m.m.has(this.keyOf(args[0]));
        if (!had) m.mod = (m.mod || 0) + 1;
        return this.mapPut(m, args[0], args[1], args.length === 3);
      case 'get': {
        var e = m.m.get(this.keyOf(args[0]));
        return e ? e.v : NULL;
      }
      case 'getOrDefault': {
        var e2 = m.m.get(this.keyOf(args[0]));
        return e2 ? e2.v : args[1];
      }
      case 'containsKey':
        return Bv(m.m.has(this.keyOf(args[0])));
      case 'containsValue':
        return Bv(ent().some(function (x) { return self.jequals(x.v, args[0]); }));
      case 'remove': {
        var k = this.keyOf(args[0]),
          e3 = m.m.get(k);
        if (!e3) return NULL;
        m.m.delete(k);
        m.mod = (m.mod || 0) + 1;
        return e3.v;
      }
      case 'size':
        return Iv(m.m.size);
      case 'isEmpty':
        return Bv(m.m.size === 0);
      case 'clear':
        m.m.clear();
        m.mod = (m.mod || 0) + 1;
        return NULL;
      case 'putAll':
        ent.call(null);
        this.mapEntries(args[0]).forEach(function (x) { self.callMap(m, 'put', [x.k, x.v], line); });
        return NULL;
      case 'putIfAbsent': {
        var e4 = m.m.get(this.keyOf(args[0]));
        if (e4 && e4.v.t !== 'null') return e4.v;
        this.callMap(m, 'put', args, line);
        return NULL;
      }
      case 'computeIfAbsent': {
        var e5 = m.m.get(this.keyOf(args[0]));
        if (e5 && e5.v.t !== 'null') return e5.v;
        var nv = this.callFn(args[1], [args[0]], line);
        if (nv.t !== 'null') this.callMap(m, 'put', [args[0], nv, 1], line);
        return nv;
      }
      case 'computeIfPresent':
      case 'compute': {
        var e6 = m.m.get(this.keyOf(args[0]));
        if (name === 'computeIfPresent' && !e6) return NULL;
        var nv2 = this.callFn(args[1], [args[0], e6 ? e6.v : NULL], line);
        if (nv2.t === 'null') this.callMap(m, 'remove', [args[0]], line);
        else this.callMap(m, 'put', [args[0], nv2, 1], line);
        return nv2;
      }
      case 'merge': {
        var e7 = m.m.get(this.keyOf(args[0])),
          nv3 = e7 && e7.v.t !== 'null' ? this.callFn(args[2], [e7.v, args[1]], line) : args[1];
        if (nv3.t === 'null') this.callMap(m, 'remove', [args[0]], line);
        else this.callMap(m, 'put', [args[0], nv3, 1], line);
        return nv3;
      }
      case 'keySet':
      case 'navigableKeySet': {
        var ks = newSet(m.kind === 'TreeMap' ? 'TreeSet' : 'LinkedHashSet', m.cmp);
        ent().forEach(function (x) { self.mapPut(ks.mp, x.k, Bv(true)); });
        ks.srcmap = m;
        return ks;
      }
      case 'values': {
        var vl = newList(ent().map(function (x) { return x.v; }));
        vl.srcmap = m;
        return vl;
      }
      case 'entrySet': {
        var el = newList(ent());
        el.srcmap = m;
        el.kind = 'EntrySet';
        return el;
      }
      case 'forEach':
        ent().forEach(function (x) { self.callFn(args[0], [x.k, x.v], line); });
        return NULL;
      case 'replaceAll':
        ent().forEach(function (x) { x.v = self.callFn(args[0], [x.k, x.v], line); });
        return NULL;
      case 'replace': {
        var e8 = m.m.get(this.keyOf(args[0]));
        if (!e8) return NULL;
        var o8 = e8.v;
        e8.v = args[1];
        return o8;
      }
      case 'equals':
        return Bv(this.jequals(m, args[0]));
      case 'hashCode': {
        var h = 0;
        ent().forEach(function (x) { h = (h + (self.hashOf(x.k) ^ self.hashOf(x.v))) | 0; });
        return Iv(h);
      }
      case 'toString':
        return Sv(this.toStr(m));
      case 'firstKey':
      case 'lastKey':
      case 'firstEntry':
      case 'lastEntry':
      case 'pollFirstEntry':
      case 'pollLastEntry': {
        var es = ent();
        if (!es.length) {
          if (/Entry$/.test(name)) return NULL;
          this.jthrow('NoSuchElementException', null);
        }
        var pe = /first/i.test(name) ? es[0] : es[es.length - 1];
        if (/^poll/.test(name)) m.m.delete(this.keyOf(pe.k));
        return /Key$/.test(name) ? pe.k : pe;
      }
      case 'floorKey':
      case 'ceilingKey':
      case 'lowerKey':
      case 'higherKey': {
        var es2 = ent(),
          res = NULL;
        es2.forEach(function (x) {
          var c = self.cmpWith(m.cmp, x.k, args[0]);
          if (name === 'floorKey' && c <= 0) res = x.k;
          if (name === 'lowerKey' && c < 0) res = x.k;
          if (name === 'ceilingKey' && c >= 0 && res.t === 'null') res = x.k;
          if (name === 'higherKey' && c > 0 && res.t === 'null') res = x.k;
        });
        return res;
      }
      case 'headMap':
      case 'tailMap': {
        var nm = newMap('TreeMap', m.cmp);
        ent().forEach(function (x) {
          var c = self.cmpWith(m.cmp, x.k, args[0]);
          if (name === 'headMap' ? c < 0 || (args[1] && args[1].v && c === 0) : c > 0 || c === 0 && (!args[1] || args[1].v))
            self.mapPut(nm, x.k, x.v);
        });
        return nm;
      }
      case 'descendingMap': {
        var dm = newMap('LinkedHashMap');
        ent().reverse().forEach(function (x) { self.mapPut(dm, x.k, x.v); });
        return dm;
      }
    }
    this.cerr(line, m.kind + ' no tiene el método ' + name + '(...)');
  };

  /* ---- conjunto ---- */
  I.callSet = function (s, name, args, line) {
    var self = this,
      m = s.mp;
    if (s.imm && { add: 1, remove: 1, clear: 1, addAll: 1, removeIf: 1 }[name]) this.immut(s);
    function keys() {
      return self.mapEntries(m).map(function (e) { return e.k; });
    }
    switch (name) {
      case 'add': {
        if (m.kind === 'TreeMap' && args[0].t === 'null') this.jthrow('NullPointerException', null);
        if (m.kind === 'TreeMap' && !m.m.size) this.cmpWith(m.cmp, args[0], args[0]);
        var had = m.m.has(this.keyOf(args[0]));
        if (!had) {
          this.mapPut(m, args[0], Bv(true));
          m.mod = (m.mod || 0) + 1;
        }
        return Bv(!had);
      }
      case 'contains':
        return Bv(m.m.has(this.keyOf(args[0])));
      case 'remove': {
        var k = this.keyOf(args[0]),
          h = m.m.has(k);
        m.m.delete(k);
        if (h) m.mod = (m.mod || 0) + 1;
        return Bv(h);
      }
      case 'size':
        return Iv(m.m.size);
      case 'isEmpty':
        return Bv(!m.m.size);
      case 'clear':
        m.m.clear();
        m.mod = (m.mod || 0) + 1;
        return NULL;
      case 'addAll': {
        var ch = false;
        this.elems(args[0], line).slice().forEach(function (x) {
          if (self.callSet(s, 'add', [x], line).v) ch = true;
        });
        return Bv(ch);
      }
      case 'removeAll': {
        var ch2 = false;
        this.elems(args[0], line).forEach(function (x) {
          if (self.callSet(s, 'remove', [x], line).v) ch2 = true;
        });
        return Bv(ch2);
      }
      case 'retainAll': {
        var keep = this.elems(args[0], line),
          ch3 = false;
        keys().forEach(function (x) {
          if (!keep.some(function (y) { return self.jequals(x, y); })) {
            self.callSet(s, 'remove', [x], line);
            ch3 = true;
          }
        });
        return Bv(ch3);
      }
      case 'containsAll':
        return Bv(this.elems(args[0], line).every(function (x) { return m.m.has(self.keyOf(x)); }));
      case 'removeIf': {
        var ch4 = false;
        keys().forEach(function (x) {
          if (self.callFn(args[0], [x], line).v) {
            self.callSet(s, 'remove', [x], line);
            ch4 = true;
          }
        });
        return Bv(ch4);
      }
      case 'iterator': {
        var it = mkIter(keys(), s);
        it.exp = m.mod || 0;
        return it;
      }
      case 'forEach':
        keys().forEach(function (x) { self.callFn(args[0], [x], line); });
        return NULL;
      case 'stream':
        return { t: 'stream', a: keys() };
      case 'toArray':
        return { t: 'arr', et: 'Object', a: keys() };
      case 'equals':
        return Bv(this.jequals(s, args[0]));
      case 'hashCode': {
        var hh = 0;
        keys().forEach(function (x) { hh = (hh + self.hashOf(x)) | 0; });
        return Iv(hh);
      }
      case 'toString':
        return Sv(this.toStr(s));
      case 'first':
      case 'last': {
        var ks = keys();
        if (!ks.length) this.jthrow('NoSuchElementException', null);
        return name === 'first' ? ks[0] : ks[ks.length - 1];
      }
      case 'pollFirst':
      case 'pollLast': {
        var ks2 = keys();
        if (!ks2.length) return NULL;
        var pk = name === 'pollFirst' ? ks2[0] : ks2[ks2.length - 1];
        m.m.delete(this.keyOf(pk));
        return pk;
      }
      case 'floor':
      case 'ceiling':
      case 'lower':
      case 'higher': {
        var res = NULL;
        keys().forEach(function (x) {
          var c = self.cmpWith(m.cmp, x, args[0]);
          if (name === 'floor' && c <= 0) res = x;
          if (name === 'lower' && c < 0) res = x;
          if (name === 'ceiling' && c >= 0 && res.t === 'null') res = x;
          if (name === 'higher' && c > 0 && res.t === 'null') res = x;
        });
        return res;
      }
      case 'headSet':
      case 'tailSet':
      case 'descendingSet': {
        var ns = newSet(name === 'descendingSet' ? 'LinkedHashSet' : 'TreeSet', m.cmp),
          ks3 = keys();
        if (name === 'descendingSet') ks3.reverse();
        ks3.forEach(function (x) {
          var c = name === 'descendingSet' ? -1 : self.cmpWith(m.cmp, x, args[0]);
          if (name === 'descendingSet' || (name === 'headSet' ? c < 0 || (args[1] && args[1].v && c === 0) : c > 0 || (c === 0 && (!args[1] || args[1].v))))
            self.mapPut(ns.mp, x, Bv(true));
        });
        return ns;
      }
    }
    this.cerr(line, s.kind + ' no tiene el método ' + name + '(...)');
  };

  /* ---- StringBuilder ---- */
  I.callSb = function (sb, name, args, line) {
    var self = this;
    function ck(i, len) {
      if (i < 0 || i > len) self.jthrow('StringIndexOutOfBoundsException', 'index ' + i + ',length ' + len);
    }
    switch (name) {
      case 'append':
        sb.s += args[0].t === 'arr' ? args[0].a.map(function (c) { return String.fromCharCode(c.v); }).join('') : this.toStr(args[0]);
        return sb;
      case 'toString':
        return Sv(sb.s);
      case 'length':
        return Iv(sb.s.length);
      case 'charAt':
        if (args[0].v < 0 || args[0].v >= sb.s.length) this.jthrow('StringIndexOutOfBoundsException', 'index ' + args[0].v + ',length ' + sb.s.length);
        return { t: 'char', v: sb.s.charCodeAt(args[0].v) };
      case 'reverse':
        sb.s = Array.from(sb.s).reverse().join('');
        return sb;
      case 'insert':
        ck(args[0].v, sb.s.length);
        sb.s = sb.s.slice(0, args[0].v) + this.toStr(args[1]) + sb.s.slice(args[0].v);
        return sb;
      case 'deleteCharAt':
        if (args[0].v < 0 || args[0].v >= sb.s.length) this.jthrow('StringIndexOutOfBoundsException', 'index ' + args[0].v + ',length ' + sb.s.length);
        sb.s = sb.s.slice(0, args[0].v) + sb.s.slice(args[0].v + 1);
        return sb;
      case 'delete': {
        var e = Math.min(args[1].v, sb.s.length);
        if (args[0].v < 0 || args[0].v > e) this.jthrow('StringIndexOutOfBoundsException', 'start ' + args[0].v + ', end ' + args[1].v + ', length ' + sb.s.length);
        sb.s = sb.s.slice(0, args[0].v) + sb.s.slice(e);
        return sb;
      }
      case 'replace':
        sb.s = sb.s.slice(0, args[0].v) + this.toStr(args[2]) + sb.s.slice(Math.min(args[1].v, sb.s.length));
        return sb;
      case 'setCharAt':
        if (args[0].v < 0 || args[0].v >= sb.s.length) this.jthrow('StringIndexOutOfBoundsException', 'index ' + args[0].v + ',length ' + sb.s.length);
        sb.s = sb.s.slice(0, args[0].v) + String.fromCharCode(args[1].v) + sb.s.slice(args[0].v + 1);
        return NULL;
      case 'setLength':
        sb.s = args[0].v <= sb.s.length ? sb.s.slice(0, args[0].v) : sb.s + '\0'.repeat(args[0].v - sb.s.length);
        return NULL;
      case 'isEmpty':
        return Bv(!sb.s.length);
      case 'capacity':
        return Iv(Math.max(16, sb.s.length));
      case 'equals':
        return Bv(sb === args[0]);
      case 'hashCode':
        return Iv(this.hashOf(sb));
    }
    return this.callString(Sv(sb.s), name, args, line);
  };

  /* ---- Random de Java (LCG real) ---- */
  var RM = (1n << 48n) - 1n,
    RMUL = 0x5deece66dn;
  function rndNew(seed) {
    var s = seed == null ? BigInt(Math.floor(Math.random() * 2 ** 48)) : BigInt.asIntN(64, seed);
    return { t: 'rnd', s: (s ^ RMUL) & RM };
  }
  function rndNext(r, bits) {
    r.s = (r.s * RMUL + 0xbn) & RM;
    return Number(BigInt.asIntN(32, r.s >> BigInt(48 - bits)));
  }
  I.callRnd = function (r, name, args, line) {
    function nextInt(bound) {
      if (bound <= 0) throw 'bound';
      var x = rndNext(r, 31),
        m = bound - 1;
      if ((bound & m) === 0) return Number((BigInt(bound) * BigInt(x)) >> 31n);
      for (var u = x; u - (x = u % bound) + m > 2147483647 || u - x + m < 0; u = rndNext(r, 31));
      return x;
    }
    try {
      switch (name) {
        case 'nextInt':
          if (!args.length) return Iv(rndNext(r, 32));
          if (args.length === 2) return Iv(args[0].v + nextInt(args[1].v - args[0].v));
          return Iv(nextInt(args[0].v));
        case 'nextDouble':
          return { t: 'double', v: (rndNext(r, 26) * 134217728 + rndNext(r, 27)) / 9007199254740992 };
        case 'nextBoolean':
          return Bv(rndNext(r, 1) !== 0);
        case 'nextLong':
          return { t: 'long', v: BigInt.asIntN(64, (BigInt(rndNext(r, 32)) << 32n) + BigInt(rndNext(r, 32))) };
        case 'setSeed':
          r.s = (BigInt.asIntN(64, args[0].v) ^ RMUL) & RM;
          return NULL;
      }
    } catch (e) {
      if (e === 'bound') this.jthrow('IllegalArgumentException', 'bound must be positive');
      throw e;
    }
    this.cerr(line, 'Random no tiene el método ' + name + '(...)');
  };

  /* ---- Optional ---- */
  function optOf(v, kind) {
    return { t: 'opt', v: v && v.t !== 'null' ? v : null, kind: kind || 'Optional' };
  }
  I.callOpt = function (o, name, args, line) {
    var self = this;
    switch (name) {
      case 'isPresent':
        return Bv(!!o.v);
      case 'isEmpty':
        return Bv(!o.v);
      case 'get':
      case 'getAsInt':
      case 'getAsDouble':
      case 'orElseThrow':
        if (!o.v) {
          if (args.length) throw new JThrow(this.callFn(args[0], [], line));
          this.jthrow('NoSuchElementException', 'No value present');
        }
        return o.v;
      case 'orElse':
        return o.v || args[0];
      case 'orElseGet':
        return o.v || this.callFn(args[0], [], line);
      case 'ifPresent':
        if (o.v) this.callFn(args[0], [o.v], line);
        return NULL;
      case 'ifPresentOrElse':
        if (o.v) this.callFn(args[0], [o.v], line);
        else this.callFn(args[1], [], line);
        return NULL;
      case 'map':
        return o.v ? optOf(this.callFn(args[0], [o.v], line)) : o;
      case 'filter':
        return o.v && this.callFn(args[0], [o.v], line).v ? o : optOf(null);
      case 'toString':
        return Sv(this.toStr(o));
      case 'equals':
        return Bv(args[0].t === 'opt' && (o.v ? args[0].v && this.jequals(o.v, args[0].v) : !args[0].v));
    }
    this.cerr(line, 'Optional no tiene el método ' + name + '(...)');
  };

  /* ---- streams ---- */
  function dnum(x) {
    return { t: 'double', v: x };
  }
  I.callStream = function (st, name, args, line) {
    var self = this,
      a = st.a,
      P = st.prim;
    function mk(arr, prim) {
      return { t: 'stream', a: arr, prim: prim === undefined ? P : prim };
    }
    function numv(x) {
      return P === 'double' ? dnum(x) : P === 'long' ? { t: 'long', v: BigInt(x) } : Iv(x);
    }
    switch (name) {
      case 'filter':
        return mk(a.filter(function (x) { return self.callFn(args[0], [x], line).v; }));
      case 'map':
        return mk(a.map(function (x) { return self.callFn(args[0], [x], line); }));
      case 'mapToInt':
        return mk(a.map(function (x) { return self.callFn(args[0], [x], line); }), 'int');
      case 'mapToDouble':
        return mk(a.map(function (x) { return self.convert(self.callFn(args[0], [x], line), 'double', null, line); }), 'double');
      case 'mapToObj':
      case 'boxed':
        return mk(name === 'boxed' ? a : a.map(function (x) { return self.callFn(args[0], [x], line); }), null);
      case 'asDoubleStream':
        return mk(a.map(function (x) { return dnum(toNumber(x)); }), 'double');
      case 'flatMap':
        return mk([].concat.apply([], a.map(function (x) { return self.callFn(args[0], [x], line).a; })), null);
      case 'peek':
        a.forEach(function (x) { self.callFn(args[0], [x], line); });
        return st;
      case 'sorted': {
        var c = a.slice();
        this.sortList(c, args[0]);
        return mk(c);
      }
      case 'distinct': {
        var seen = {};
        return mk(a.filter(function (x) {
          var k = self.keyOf(x);
          if (seen[k]) return false;
          return (seen[k] = true);
        }));
      }
      case 'limit':
        return mk(a.slice(0, Number(args[0].v)));
      case 'skip':
        return mk(a.slice(Number(args[0].v)));
      case 'forEach':
      case 'forEachOrdered':
        a.forEach(function (x) { self.callFn(args[0], [x], line); });
        return NULL;
      case 'count':
        return { t: 'long', v: BigInt(a.length) };
      case 'sum': {
        if (P === 'double') return dnum(a.reduce(function (s, x) { return s + x.v; }, 0));
        if (P === 'long') return { t: 'long', v: a.reduce(function (s, x) { return BigInt.asIntN(64, s + BigInt(x.v)); }, 0n) };
        return Iv(a.reduce(function (s, x) { return (s + x.v) | 0; }, 0));
      }
      case 'average':
        return a.length ? optOf(dnum(a.reduce(function (s, x) { return s + toNumber(x); }, 0) / a.length), 'OptionalDouble') : optOf(null, 'OptionalDouble');
      case 'min':
      case 'max': {
        if (!a.length) return optOf(null, P === 'double' ? 'OptionalDouble' : P === 'int' ? 'OptionalInt' : 'Optional');
        var best = a[0];
        for (var i = 1; i < a.length; i++) {
          var r = args.length ? this.callFn(args[0], [a[i], best], line).v : this.cmpVals(a[i], best, line);
          if (name === 'min' ? r < 0 : r > 0) best = a[i];
        }
        return optOf(best, P === 'double' ? 'OptionalDouble' : P === 'int' ? 'OptionalInt' : 'Optional');
      }
      case 'reduce': {
        if (args.length === 1) {
          if (!a.length) return optOf(null, P === 'int' ? 'OptionalInt' : 'Optional');
          var acc = a[0];
          for (var j = 1; j < a.length; j++) acc = this.callFn(args[0], [acc, a[j]], line);
          return optOf(acc, P === 'int' ? 'OptionalInt' : P === 'double' ? 'OptionalDouble' : 'Optional');
        }
        var acc2 = args[0];
        a.forEach(function (x) { acc2 = self.callFn(args[1], [acc2, x], line); });
        return acc2;
      }
      case 'anyMatch':
        return Bv(a.some(function (x) { return self.callFn(args[0], [x], line).v; }));
      case 'allMatch':
        return Bv(a.every(function (x) { return self.callFn(args[0], [x], line).v; }));
      case 'noneMatch':
        return Bv(!a.some(function (x) { return self.callFn(args[0], [x], line).v; }));
      case 'findFirst':
      case 'findAny':
        return optOf(a[0], P === 'int' ? 'OptionalInt' : 'Optional');
      case 'toList': {
        var l = newList(a.slice());
        l.imm = true;
        return l;
      }
      case 'toArray':
        return { t: 'arr', et: P || 'Object', a: a.slice() };
      case 'collect':
        return args[0].fn(a);
      case 'summaryStatistics':
        return { t: 'stats', a: a, P: P };
      case 'iterator':
        return mkIter(a.slice());
    }
    this.cerr(line, 'Stream no tiene el método ' + name + '(...)');
  };
  function collector(fn) {
    return { t: 'collector', fn: fn };
  }
  I.collectors = function (name, args, line) {
    var self = this;
    switch (name) {
      case 'toList':
        return collector(function (a) { return newList(a.slice()); });
      case 'toSet':
        return collector(function (a) {
          var s = newSet('HashSet');
          a.forEach(function (x) { self.mapPut(s.mp, x, Bv(true)); });
          return s;
        });
      case 'joining':
        return collector(function (a) {
          return Sv((args[1] ? self.toStr(args[1]) : '') + a.map(function (x) { return self.toStr(x); }).join(args.length ? self.toStr(args[0]) : '') + (args[2] ? self.toStr(args[2]) : ''));
        });
      case 'counting':
        return collector(function (a) { return { t: 'long', v: BigInt(a.length) }; });
      case 'summingInt':
        return collector(function (a) { return Iv(a.reduce(function (s, x) { return (s + self.callFn(args[0], [x], line).v) | 0; }, 0)); });
      case 'summingDouble':
        return collector(function (a) { return dnum(a.reduce(function (s, x) { return s + toNumber(self.callFn(args[0], [x], line)); }, 0)); });
      case 'averagingInt':
      case 'averagingDouble':
        return collector(function (a) { return dnum(a.length ? a.reduce(function (s, x) { return s + toNumber(self.callFn(args[0], [x], line)); }, 0) / a.length : 0); });
      case 'mapping':
        return collector(function (a) { return args[1].fn(a.map(function (x) { return self.callFn(args[0], [x], line); })); });
      case 'groupingBy':
      case 'partitioningBy': {
        var down = args[args.length - 1].t === 'collector' ? args[args.length - 1] : null;
        var mapKind = args.length === 3 ? null : name === 'partitioningBy' ? 'LinkedHashMap' : 'HashMap';
        return collector(function (a) {
          var m = newMap(args.length === 3 ? 'TreeMap' : mapKind),
            groups = [];
          if (name === 'partitioningBy') {
            m = newMap('LinkedHashMap');
            groups.push([Bv(false), []], [Bv(true), []]);
          }
          a.forEach(function (x) {
            var k = self.callFn(args[0], [x], line),
              g = groups.filter(function (q) { return self.jequals(q[0], k); })[0];
            if (!g) groups.push((g = [k, []]));
            g[1].push(x);
          });
          groups.forEach(function (g) { self.mapPut(m, g[0], down ? down.fn(g[1]) : newList(g[1])); });
          return m;
        });
      }
      case 'toMap':
        return collector(function (a) {
          var m = newMap('HashMap');
          a.forEach(function (x) {
            var k = self.callFn(args[0], [x], line),
              v = self.callFn(args[1], [x], line),
              ex = m.m.get(self.keyOf(k));
            if (ex) {
              if (!args[2]) self.jthrow('IllegalStateException', 'Duplicate key ' + self.toStr(k) + ' (attempted merging values ' + self.toStr(ex.v) + ' and ' + self.toStr(v) + ')');
              v = self.callFn(args[2], [ex.v, v], line);
            }
            self.mapPut(m, k, v);
          });
          return m;
        });
    }
    this.cerr(line, 'Collectors.' + name + ' no existe en este laboratorio');
  };

  /* ---- ficheros virtuales ---- */
  I.fsPath = function (v) {
    return v.t === 'String' || v.t === 'file' || v.t === 'path' ? (v.t === 'String' ? v.v : v.path) : this.toStr(v);
  };
  I.fsRead = function (p, line, nio) {
    if (!(p in this.fs)) {
      if (nio) this.jthrow('NoSuchFileException', p);
      this.jthrow('FileNotFoundException', p + ' (No such file or directory)');
    }
    if (this.fs[p] === null) this.jthrow('IOException', 'Is a directory');
    return this.fs[p];
  };
  I.callFile = function (f, name, args, line) {
    var p = f.path,
      self = this;
    switch (name) {
      case 'exists':
        return Bv(p in this.fs);
      case 'isFile':
        return Bv(p in this.fs && this.fs[p] !== null);
      case 'isDirectory':
        return Bv(this.fs[p] === null);
      case 'getName':
        return Sv(p.split('/').pop());
      case 'getPath':
      case 'toString':
      case 'getAbsolutePath':
        return Sv(name === 'getAbsolutePath' ? '/home/alumno/' + p : p);
      case 'length':
        return { t: 'long', v: BigInt(p in this.fs && this.fs[p] ? this.fs[p].length : 0) };
      case 'delete':
        if (p in this.fs) {
          delete this.fs[p];
          return Bv(true);
        }
        return Bv(false);
      case 'createNewFile':
        if (p in this.fs) return Bv(false);
        this.fs[p] = '';
        return Bv(true);
      case 'mkdir':
      case 'mkdirs':
        if (p in this.fs) return Bv(false);
        this.fs[p] = null;
        return Bv(true);
      case 'canRead':
        return Bv(p in this.fs);
      case 'list':
      case 'listFiles': {
        var pre = p.replace(/\/$/, '') + '/',
          names = Object.keys(this.fs).filter(function (k) { return k.indexOf(pre) === 0 && k.slice(pre.length).indexOf('/') < 0; });
        return { t: 'arr', et: name === 'list' ? 'String' : 'File', a: names.map(function (k) { return name === 'list' ? Sv(k.slice(pre.length)) : { t: 'file', path: k }; }) };
      }
      case 'getParent': {
        var i = p.lastIndexOf('/');
        return i < 0 ? NULL : Sv(p.slice(0, i));
      }
      case 'toPath':
        return { t: 'path', path: p };
      case 'equals':
        return Bv(args[0].t === 'file' && args[0].path === p);
    }
    this.cerr(line, 'File no tiene el método ' + name + '(...)');
  };
  I.callPath = function (f, name, args, line) {
    var p = f.path;
    switch (name) {
      case 'toString':
        return Sv(p);
      case 'getFileName':
        return { t: 'path', path: p.split('/').pop() };
      case 'getParent': {
        var i = p.lastIndexOf('/');
        return i < 0 ? NULL : { t: 'path', path: p.slice(0, i) };
      }
      case 'resolve':
        return { t: 'path', path: p.replace(/\/$/, '') + '/' + this.fsPath(args[0]) };
      case 'toFile':
        return { t: 'file', path: p };
      case 'toAbsolutePath':
        return { t: 'path', path: '/home/alumno/' + p };
      case 'startsWith':
        return Bv(p.indexOf(this.fsPath(args[0])) === 0);
      case 'equals':
        return Bv(args[0].t === 'path' && args[0].path === p);
    }
    this.cerr(line, 'Path no tiene el método ' + name + '(...)');
  };
  I.splitLines = function (txt) {
    if (txt === '') return [];
    var ls = txt.split(/\r?\n/);
    if (ls[ls.length - 1] === '') ls.pop();
    return ls;
  };
  I.callWr = function (w, name, args, line) {
    var self = this;
    function put(s) {
      if (w.closed) self.jthrow('IOException', 'Stream closed');
      if (w.out) self.write(s, w.err);
      else if (w.inner) self.callWr(w.inner, 'write', [Sv(s)], line);
      else w.buf += s;
    }
    switch (name) {
      case 'write':
      case 'append':
        put(args[0].t === 'int' || args[0].t === 'char' ? String.fromCharCode(args[0].v) : this.toStr(args[0]));
        return name === 'append' ? w : NULL;
      case 'newLine':
        put('\n');
        return NULL;
      case 'print':
        put(this.toStr(args[0]));
        return NULL;
      case 'println':
        put((args.length ? this.toStr(args[0]) : '') + '\n');
        return NULL;
      case 'printf':
      case 'format':
        put(this.jformat(args, line));
        return w;
      case 'flush':
        this.wrCommit(w);
        return NULL;
      case 'close':
        if (!w.closed) {
          this.wrCommit(w);
          w.closed = true;
        }
        return NULL;
      case 'checkError':
        return Bv(false);
    }
    this.cerr(line, 'el escritor no tiene el método ' + name + '(...)');
  };
  I.wrCommit = function (w) {
    if (w.inner) return this.wrCommit(w.inner);
    if (w.out) return;
    if (w.buf) {
      this.fs[w.path] = (w.fresh ? '' : this.fs[w.path] || '') + w.buf;
      w.fresh = false;
      w.buf = '';
    }
  };
  I.callRd = function (r, name, args, line) {
    switch (name) {
      case 'readLine':
        if (r.closed) this.jthrow('IOException', 'Stream closed');
        if (r.p >= r.s.length) return NULL;
        var e = r.s.indexOf('\n', r.p),
          ln;
        if (e < 0) {
          ln = r.s.slice(r.p);
          r.p = r.s.length;
        } else {
          ln = r.s.slice(r.p, e);
          r.p = e + 1;
        }
        return Sv(ln.replace(/\r$/, ''));
      case 'read':
        return Iv(r.p < r.s.length ? r.s.charCodeAt(r.p++) : -1);
      case 'ready':
        return Bv(r.p < r.s.length);
      case 'lines': {
        var rest = this.splitLines(r.s.slice(r.p));
        r.p = r.s.length;
        return { t: 'stream', a: rest.map(Sv) };
      }
      case 'close':
        r.closed = true;
        return NULL;
    }
    this.cerr(line, 'el lector no tiene el método ' + name + '(...)');
  };

  /* ---- expresiones regulares ---- */
  I.jre = function (src, flags) {
    var s = String(src).replace(/\\p\{Alpha\}/g, 'a-zA-Z').replace(/\\p\{Punct\}/g, '!-\\/:-@\\[-`{-~').replace(/\\p\{Upper\}/g, 'A-Z').replace(/\\p\{Lower\}/g, 'a-z');
    try {
      return new RegExp(s, flags || '');
    } catch (e) {
      this.jthrow('PatternSyntaxException', 'regex no válida: ' + src);
    }
  };
  I.callPat = function (p, name, args, line) {
    if (name === 'matcher') return { t: 'mat', re: this.jre(p.src, 'g' + (p.flags & 2 ? 'i' : '')), s: this.toStr(args[0]), m: null, full: new RegExp('^(?:' + this.jre(p.src).source + ')$', p.flags & 2 ? 'i' : ''), pos: 0 };
    if (name === 'pattern' || name === 'toString') return Sv(p.src);
    this.cerr(line, 'Pattern no tiene el método ' + name + '(...)');
  };
  I.callMat = function (m, name, args, line) {
    switch (name) {
      case 'matches': {
        m.m = m.full.exec(m.s);
        return Bv(!!m.m);
      }
      case 'find':
        m.re.lastIndex = m.pos;
        m.m = m.re.exec(m.s);
        if (m.m) m.pos = m.m[0].length ? m.re.lastIndex : m.re.lastIndex + 1;
        return Bv(!!m.m);
      case 'group':
        if (!m.m) this.jthrow('IllegalStateException', 'No match found');
        var g = m.m[args.length ? args[0].v : 0];
        return g === undefined ? NULL : Sv(g);
      case 'start':
        return Iv(m.m.index);
      case 'end':
        return Iv(m.m.index + m.m[0].length);
      case 'groupCount':
        return Iv(new RegExp(m.re.source + '|').exec('').length - 1);
    }
    this.cerr(line, 'Matcher no tiene el método ' + name + '(...)');
  };

  /* ---- SQL en miniatura (JDBC) ---- */
  I.sqlTok = function (sql) {
    var re = /\s*(?:('(?:[^']|'')*')|(-?\d+(?:\.\d+)?)|([A-Za-z_][\w.]*)|(<=|>=|<>|!=|[=<>(),*?;]))/g,
      out = [],
      m;
    while ((m = re.exec(sql)) && m[0].length) out.push(m[1] !== undefined ? { s: m[1].slice(1, -1).replace(/''/g, "'") } : m[2] !== undefined ? { n: parseFloat(m[2]) } : m[3] !== undefined ? { w: m[3] } : { p: m[4] });
    return out;
  };
  I.sqlRun = function (db, sql, params, line) {
    var self = this,
      t = this.sqlTok(sql.replace(/;\s*$/, '')),
      i = 0,
      pi = 0;
    function err(msg) {
      self.jthrow('SQLException', msg);
    }
    function W() {
      return t[i] && t[i].w ? t[i].w.toUpperCase() : null;
    }
    function eatW(w) {
      if (W() === w) {
        i++;
        return true;
      }
      return false;
    }
    function needW(w) {
      if (!eatW(w)) err('Error de sintaxis SQL: se esperaba ' + w + ' en "' + sql + '"');
    }
    function eatP(p) {
      if (t[i] && t[i].p === p) {
        i++;
        return true;
      }
      return false;
    }
    function needP(p) {
      if (!eatP(p)) err('Error de sintaxis SQL: se esperaba ' + p + ' en "' + sql + '"');
    }
    function ident() {
      if (!t[i] || !t[i].w) err('Error de sintaxis SQL: se esperaba un nombre en "' + sql + '"');
      return t[i++].w;
    }
    function val() {
      var x = t[i++];
      if (!x) err('Error de sintaxis SQL');
      if (x.p === '?') {
        if (pi >= params.length || params[pi] === undefined) err('Falta asignar el parámetro ' + (pi + 1));
        return params[pi++];
      }
      if (x.s !== undefined) return x.s;
      if (x.n !== undefined) return x.n;
      if (x.w && x.w.toUpperCase() === 'NULL') return null;
      i--;
      return { col: ident() };
    }
    function table(n) {
      var tb = db.t[n.toLowerCase()];
      if (!tb) err('Table "' + n.toUpperCase() + '" not found');
      return tb;
    }
    function colIdx(tb, c) {
      var k = tb.cols.findIndex(function (x) { return x.n.toLowerCase() === c.toLowerCase().split('.').pop(); });
      if (k < 0) err('Column "' + c.toUpperCase() + '" not found');
      return k;
    }
    function cmp(a, b) {
      if (a === null || b === null) return null;
      return a < b ? -1 : a > b ? 1 : 0;
    }
    function cond(tb) {
      function atom() {
        if (eatP('(')) {
          var r0 = orE();
          needP(')');
          return r0;
        }
        var c = ident(),
          ci = colIdx(tb, c),
          op;
        if (eatW('LIKE')) {
          var pat = val();
          var re = new RegExp('^' + String(pat).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
          return function (r) { return r[ci] !== null && re.test(String(r[ci])); };
        }
        if (eatW('IS')) {
          var neg = eatW('NOT');
          needW('NULL');
          return function (r) { return (r[ci] === null) !== neg; };
        }
        op = t[i++] && t[i - 1].p;
        var v = val();
        return function (r) {
          var cc = cmp(r[ci], v);
          if (cc === null) return false;
          return op === '=' ? cc === 0 : op === '<' ? cc < 0 : op === '>' ? cc > 0 : op === '<=' ? cc <= 0 : op === '>=' ? cc >= 0 : cc !== 0;
        };
      }
      function andE() {
        var l = atom();
        while (eatW('AND')) {
          var r = atom(),
            l0 = l;
          l = function (row) { return l0(row) && r(row); };
        }
        return l;
      }
      function orE() {
        var l = andE();
        while (eatW('OR')) {
          var r = andE(),
            l0 = l;
          l = function (row) { return l0(row) || r(row); };
        }
        return l;
      }
      return orE();
    }
    var cmd = W();
    i++;
    if (cmd === 'CREATE') {
      needW('TABLE');
      if (eatW('IF')) {
        needW('NOT');
        needW('EXISTS');
        if (db.t[(t[i].w || '').toLowerCase()]) return { upd: 0 };
      }
      var tn = ident();
      if (db.t[tn.toLowerCase()]) err('Table "' + tn.toUpperCase() + '" already exists');
      needP('(');
      var cols = [];
      do {
        var cn = ident(),
          ty = ident().toUpperCase(),
          pk = false,
          ai = false;
        if (eatP('(')) {
          while (!eatP(')')) i++;
        }
        while (W() && W() !== null && !(t[i].p)) {
          var w = W();
          i++;
          if (w === 'PRIMARY') {
            needW('KEY');
            pk = true;
          }
          if (w === 'AUTO_INCREMENT') ai = true;
        }
        cols.push({ n: cn, ty: ty, pk: pk, ai: ai });
      } while (eatP(','));
      needP(')');
      db.t[tn.toLowerCase()] = { name: tn, cols: cols, rows: [], seq: 0 };
      return { upd: 0 };
    }
    if (cmd === 'DROP') {
      needW('TABLE');
      eatW('IF') && needW('EXISTS');
      var dn = ident().toLowerCase();
      if (!db.t[dn]) return { upd: 0 };
      delete db.t[dn];
      return { upd: 0 };
    }
    if (cmd === 'INSERT') {
      needW('INTO');
      var tb = table(ident()),
        names = null;
      if (eatP('(')) {
        names = [];
        do names.push(ident());
        while (eatP(','));
        needP(')');
      }
      needW('VALUES');
      var n = 0;
      do {
        needP('(');
        var vals = [];
        do vals.push(val());
        while (eatP(','));
        needP(')');
        var row = tb.cols.map(function () { return null; }),
          ks = names || tb.cols.map(function (c) { return c.n; });
        if (ks.length !== vals.length) err('Column count does not match value count');
        ks.forEach(function (k, j) { row[colIdx(tb, k)] = vals[j]; });
        tb.cols.forEach(function (c, j) {
          if (c.ai && row[j] === null) row[j] = ++tb.seq;
          else if (c.ai && row[j] > tb.seq) tb.seq = row[j];
          if (/INT|DOUBLE|DECIMAL|FLOAT/.test(c.ty) && typeof row[j] === 'string') err('Data conversion error converting "' + row[j] + '"');
          if (c.pk && tb.rows.some(function (r) { return r[j] === row[j]; })) err('Unique index or primary key violation: "PRIMARY KEY ON ' + tb.name.toUpperCase() + '(' + c.n.toUpperCase() + ')"');
        });
        tb.rows.push(row);
        n++;
      } while (eatP(','));
      return { upd: n };
    }
    if (cmd === 'UPDATE') {
      var tu = table(ident());
      needW('SET');
      var sets = [];
      do {
        var c = ident();
        needP('=');
        sets.push([colIdx(tu, c), val()]);
      } while (eatP(','));
      var f = eatW('WHERE') ? cond(tu) : function () { return true; },
        cnt = 0;
      tu.rows.forEach(function (r) {
        if (f(r)) {
          sets.forEach(function (s) { r[s[0]] = s[1]; });
          cnt++;
        }
      });
      return { upd: cnt };
    }
    if (cmd === 'DELETE') {
      needW('FROM');
      var td = table(ident()),
        fd = eatW('WHERE') ? cond(td) : function () { return true; },
        before = td.rows.length;
      td.rows = td.rows.filter(function (r) { return !fd(r); });
      return { upd: before - td.rows.length };
    }
    if (cmd === 'SELECT') {
      var sel = [],
        star = false;
      if (eatP('*')) star = true;
      else
        do {
          var fn = ident(),
            agg = null;
          if (eatP('(')) {
            agg = fn.toUpperCase();
            fn = eatP('*') ? '*' : ident();
            needP(')');
          }
          sel.push({ c: fn, agg: agg });
        } while (eatP(','));
      needW('FROM');
      var ts = table(ident()),
        fs = eatW('WHERE') ? cond(ts) : function () { return true; },
        rows = ts.rows.filter(fs),
        ord = null,
        lim = null;
      if (eatW('ORDER')) {
        needW('BY');
        ord = [];
        do {
          var oc = colIdx(ts, ident()),
            desc = eatW('DESC');
          eatW('ASC');
          ord.push([oc, desc]);
        } while (eatP(','));
      }
      if (eatW('LIMIT')) lim = t[i++].n;
      if (ord)
        rows = rows.slice().sort(function (x, y) {
          for (var k = 0; k < ord.length; k++) {
            var c2 = cmp(x[ord[k][0]], y[ord[k][0]]) || 0;
            if (c2) return ord[k][1] ? -c2 : c2;
          }
          return 0;
        });
      if (lim !== null) rows = rows.slice(0, lim);
      var names2, out;
      if (star) {
        names2 = ts.cols.map(function (c) { return c.n.toUpperCase(); });
        out = rows.map(function (r) { return r.slice(); });
      } else if (sel.some(function (s) { return s.agg; })) {
        names2 = sel.map(function (s) { return (s.agg ? s.agg + '(' + s.c.toUpperCase() + ')' : s.c).toUpperCase(); });
        out = [sel.map(function (s) {
          if (!s.agg) return null;
          var vs = s.c === '*' ? rows.map(function () { return 1; }) : rows.map(function (r) { return r[colIdx(ts, s.c)]; }).filter(function (v) { return v !== null; });
          if (s.agg === 'COUNT') return vs.length;
          if (!vs.length) return null;
          if (s.agg === 'SUM') return vs.reduce(function (a, b) { return a + b; }, 0);
          if (s.agg === 'AVG') return vs.reduce(function (a, b) { return a + b; }, 0) / vs.length;
          if (s.agg === 'MAX') return vs.reduce(function (a, b) { return b > a ? b : a; });
          return vs.reduce(function (a, b) { return b < a ? b : a; });
        })];
      } else {
        var idxs = sel.map(function (s) { return colIdx(ts, s.c); });
        names2 = sel.map(function (s) { return s.c.toUpperCase(); });
        out = rows.map(function (r) { return idxs.map(function (k) { return r[k]; }); });
      }
      return { rs: { t: 'rs', names: names2, rows: out, pos: -1, types: ts.cols } };
    }
    err('Sentencia SQL no soportada en este laboratorio: ' + sql);
  };
  I.callConn = function (c, name, args, line) {
    switch (name) {
      case 'createStatement':
        return { t: 'stmt', db: c.db };
      case 'prepareStatement':
        return { t: 'stmt', db: c.db, sql: this.toStr(args[0]), params: [] };
      case 'close':
        c.closed = true;
        return NULL;
      case 'isClosed':
        return Bv(!!c.closed);
      case 'setAutoCommit':
      case 'commit':
      case 'rollback':
        return NULL;
    }
    this.cerr(line, 'Connection no tiene el método ' + name + '(...)');
  };
  I.callStmt = function (s, name, args, line) {
    var self = this;
    if (/^set/.test(name) && s.params) {
      s.params[args[0].v - 1] = args[1].t === 'null' ? null : args[1].t === 'String' ? args[1].v : toNumber(args[1]);
      return NULL;
    }
    switch (name) {
      case 'executeUpdate':
      case 'execute':
      case 'executeQuery': {
        if (s.closed) this.jthrow('SQLException', 'Statement is closed');
        var sql = s.sql || this.toStr(args[0]),
          r = this.sqlRun(s.db, sql, s.params || [], line);
        if (name === 'executeQuery') {
          if (!r.rs) this.jthrow('SQLException', 'executeQuery solo vale para SELECT');
          return r.rs;
        }
        if (name === 'execute') return Bv(!!r.rs);
        if (r.rs) this.jthrow('SQLException', 'executeUpdate no vale para SELECT');
        return Iv(r.upd);
      }
      case 'close':
        s.closed = true;
        return NULL;
    }
    this.cerr(line, 'Statement no tiene el método ' + name + '(...)');
  };
  I.callRs = function (r, name, args, line) {
    var self = this;
    if (name === 'next') return Bv(++r.pos < r.rows.length);
    if (name === 'close') return NULL;
    if (/^get/.test(name)) {
      if (r.pos < 0 || r.pos >= r.rows.length) this.jthrow('SQLException', 'No hay fila actual: llama antes a next()');
      var k = args[0].t === 'String' ? r.names.indexOf(args[0].v.toUpperCase()) : args[0].v - 1;
      if (k < 0 || k >= r.names.length) this.jthrow('SQLException', 'Column ' + this.toStr(args[0]) + ' not found');
      var v = r.rows[r.pos][k];
      if (name === 'getString') return v === null ? NULL : Sv(typeof v === 'number' && r.types && /DOUBLE|DECIMAL/.test((r.types[k] || {}).ty || '') && v % 1 === 0 ? v.toFixed(1) : String(v));
      if (name === 'getInt') return Iv(v === null ? 0 : Math.trunc(Number(v)));
      if (name === 'getDouble') return dnum(v === null ? 0 : Number(v));
      if (name === 'getLong') return { t: 'long', v: BigInt(v === null ? 0 : Math.trunc(Number(v))) };
      if (name === 'getBoolean') return Bv(!!v);
      if (name === 'getObject') return v === null ? NULL : typeof v === 'number' ? (v % 1 ? dnum(v) : Iv(v)) : Sv(v);
    }
    this.cerr(line, 'ResultSet no tiene el método ' + name + '(...)');
  };

  /* ---- despacho de objetos de la biblioteca ---- */
  I.callExt = function (o, name, args, line) {
    var self = this;
    switch (o.t) {
      case 'list':
        return this.callList(o, name, args, line);
      case 'map':
        return this.callMap(o, name, args, line);
      case 'set':
        return this.callSet(o, name, args, line);
      case 'sb':
        return this.callSb(o, name, args, line);
      case 'rnd':
        return this.callRnd(o, name, args, line);
      case 'opt':
        return this.callOpt(o, name, args, line);
      case 'stream':
        return this.callStream(o, name, args, line);
      case 'file':
        return this.callFile(o, name, args, line);
      case 'path':
        return this.callPath(o, name, args, line);
      case 'wr':
        return this.callWr(o, name, args, line);
      case 'rd':
        return this.callRd(o, name, args, line);
      case 'pat':
        return this.callPat(o, name, args, line);
      case 'mat':
        return this.callMat(o, name, args, line);
      case 'conn':
        return this.callConn(o, name, args, line);
      case 'stmt':
        return this.callStmt(o, name, args, line);
      case 'rs':
        return this.callRs(o, name, args, line);
      case 'lambda':
        return this.callLambda(o, name, args, line);
      case 'entry':
        if (name === 'getKey') return o.k;
        if (name === 'getValue') return o.v;
        if (name === 'setValue') {
          var old = o.v;
          o.v = args[0];
          return old;
        }
        if (name === 'toString') return Sv(this.toStr(o));
        if (name === 'equals') return Bv(args[0].t === 'entry' && this.jequals(o.k, args[0].k) && this.jequals(o.v, args[0].v));
        if (name === 'hashCode') return Iv(this.hashOf(o.k) ^ this.hashOf(o.v));
        break;
      case 'iter':
        if (name === 'hasNext') return Bv(o.i < o.a.length);
        if (name === 'next') {
          if (o.src && (o.src.mod || 0) !== (o.exp || 0)) this.jthrow('ConcurrentModificationException', null);
          if (o.i >= o.a.length) this.jthrow('NoSuchElementException', null);
          return o.a[o.i++];
        }
        if (name === 'remove') {
          if (o.i === 0 || o.rem === o.i) this.jthrow('IllegalStateException', null);
          var el = o.a[o.i - 1];
          o.rem = o.i;
          if (o.src.t === 'list') {
            var li = o.src.a.indexOf(el);
            if (o.src.srcmap) this.callMap(o.src.srcmap, 'remove', [el.t === 'entry' ? el.k : el], line);
            else o.src.a.splice(li, 1);
            touch(o.src);
          } else if (o.src.t === 'set') {
            this.callSet(o.src, 'remove', [el], line);
            if (o.src.srcmap) this.callMap(o.src.srcmap, 'remove', [el], line);
          }
          o.exp = (o.src.mod || 0) + (o.src.srcmap ? 0 : 0);
          return NULL;
        }
        break;
      case 'arr':
        if (name === 'clone') return { t: 'arr', et: o.et, a: o.a.slice() };
        if (name === 'length') this.cerr(line, 'en un array length es un campo: usa length sin paréntesis');
        if (name === 'equals') return Bv(o === args[0]);
        if (name === 'hashCode') return Iv(this.hashOf(o));
        if (name === 'getClass') return { t: 'class', name: o.et + '[]' };
        break;
      case 'class':
        if (name === 'getSimpleName' || name === 'getName') return Sv(o.name);
        break;
      case 'stats': {
        var A = o.a,
          P = o.P;
        if (name === 'getCount') return { t: 'long', v: BigInt(A.length) };
        if (name === 'getSum') return P === 'double' ? dnum(A.reduce(function (s, x) { return s + x.v; }, 0)) : { t: 'long', v: BigInt(A.reduce(function (s, x) { return s + x.v; }, 0)) };
        if (name === 'getAverage') return dnum(A.length ? A.reduce(function (s, x) { return s + toNumber(x); }, 0) / A.length : 0);
        if (name === 'getMin') return P === 'double' ? dnum(Math.min.apply(null, A.map(function (x) { return x.v; }))) : Iv(A.length ? Math.min.apply(null, A.map(function (x) { return x.v; })) : 2147483647);
        if (name === 'getMax') return P === 'double' ? dnum(Math.max.apply(null, A.map(function (x) { return x.v; }))) : Iv(A.length ? Math.max.apply(null, A.map(function (x) { return x.v; })) : -2147483648);
        break;
      }
      case 'scanner':
        return this.callScanner(o, name, args, line);
    }
    /* valores primitivos "en caja" (Integer, Double, Character, Boolean) */
    if (isNum(o.t) || o.t === 'boolean') {
      switch (name) {
        case 'intValue':
          return Iv(toInt32(o));
        case 'doubleValue':
          return dnum(toNumber(o));
        case 'longValue':
          return { t: 'long', v: toLong(o) };
        case 'charValue':
        case 'booleanValue':
          return o;
        case 'equals':
          return Bv(args[0].t === o.t && args[0].v === o.v);
        case 'compareTo':
        case 'compare':
          return Iv(this.cmpVals(o, args[0], line));
        case 'hashCode':
          return Iv(this.hashOf(o));
        case 'toString':
          return Sv(this.toStr(o));
        case 'isNaN':
          return Bv(o.v !== o.v);
        case 'getClass':
          return { t: 'class', name: this.javaName(o).replace('java.lang.', '') };
      }
    }
    this.cerr(line, 'un ' + this.typeName(o) + ' no tiene el método ' + name + '(...)');
  };

  /* ---- new de clases de la biblioteca ---- */
  var LISTK = { ArrayList: 1, LinkedList: 1, ArrayDeque: 1, Stack: 1, Vector: 1, PriorityQueue: 1 };
  I.newExt = function (cn, args, line) {
    var self = this;
    if (LISTK[cn]) {
      var l = newList([], cn);
      var src = args.filter(function (x) { return x.t === 'list' || x.t === 'set'; })[0];
      var cm = args.filter(function (x) { return x.t === 'lambda' || x.t === 'obj'; })[0];
      if (args[0] && args[0].t === 'int' && args[0].v < 0) this.jthrow('IllegalArgumentException', 'Illegal Capacity: ' + args[0].v);
      if (cm) l.cmp = cm;
      if (src) this.elems(src, line).forEach(function (x) { self.callList(l, 'add', [x], line); });
      return l;
    }
    if (/^(HashMap|LinkedHashMap|TreeMap)$/.test(cn)) {
      var m = newMap(cn, args[0] && (args[0].t === 'lambda' || args[0].t === 'obj') ? args[0] : null);
      if (args[0] && args[0].t === 'map') this.mapEntries(args[0]).forEach(function (e) { self.mapPut(m, e.k, e.v); });
      if (args[0] && args[0].t === 'int') {
        var c = 1;
        while (c < args[0].v) c *= 2;
        m.cap = Math.max(c, 1);
      }
      return m;
    }
    if (/^(HashSet|LinkedHashSet|TreeSet)$/.test(cn)) {
      var s = newSet(cn, args[0] && (args[0].t === 'lambda' || args[0].t === 'obj') ? args[0] : null);
      if (args[0] && (args[0].t === 'list' || args[0].t === 'set'))
        this.elems(args[0], line).forEach(function (x) { self.mapPut(s.mp, x, Bv(true)); });
      if (cn === 'HashSet' && args[0] && args[0].t === 'list') {
        var c2 = 16;
        while (c2 * 0.75 < Math.max(args[0].a.length, 12)) c2 *= 2;
        s.mp.cap = Math.max(16, Math.min(c2, 1 << 30));
      }
      return s;
    }
    switch (cn) {
      case 'StringBuilder':
      case 'StringBuffer':
        return { t: 'sb', s: args.length && args[0].t !== 'int' ? this.toStr(args[0]) : '' };
      case 'Random':
        return rndNew(args.length ? BigInt(args[0].v) : null);
      case 'String':
        return { t: 'String', v: args.length ? (args[0].t === 'arr' ? args[0].a.map(function (c) { return String.fromCharCode(c.v); }).join('') : this.toStr(args[0])) : '', nw: true };
      case 'File':
        return { t: 'file', path: args.length > 1 ? this.fsPath(args[0]) + '/' + this.fsPath(args[1]) : this.fsPath(args[0]) };
      case 'FileWriter':
      case 'FileOutputStream': {
        var p = this.fsPath(args[0]),
          app = !!(args[1] && args[1].t === 'boolean' && args[1].v);
        if (this.fs[p] === null) this.jthrow('FileNotFoundException', p + ' (Is a directory)');
        if (!app || !(p in this.fs)) this.fs[p] = app ? this.fs[p] || '' : '';
        return { t: 'wr', path: p, buf: '', fresh: false };
      }
      case 'BufferedWriter':
      case 'BufferedOutputStream':
        return { t: 'wr', inner: args[0], buf: '' };
      case 'PrintWriter':
      case 'PrintStream': {
        if (args[0].t === 'out' || args[0].t === 'err') return { t: 'wr', out: true, err: args[0].t === 'err', buf: '' };
        if (args[0].t === 'wr') return { t: 'wr', inner: args[0], buf: '' };
        var pp = this.fsPath(args[0]);
        this.fs[pp] = '';
        return { t: 'wr', path: pp, buf: '', fresh: false };
      }
      case 'FileReader':
        return { t: 'rd', s: this.fsRead(this.fsPath(args[0]), line), p: 0 };
      case 'BufferedReader':
      case 'InputStreamReader':
        if (args[0].t === 'rd') return args[0];
        return { t: 'rd', s: this.scanner.s.slice(this.scanner.p), p: 0, stdin: true };
      case 'Scanner':
        if (args[0] && (args[0].t === 'file' || args[0].t === 'path')) {
          var pth = args[0].path;
          return { t: 'scanner', s: { s: this.fsRead(pth, line), p: 0 } };
        }
        if (args[0] && args[0].t === 'String') return { t: 'scanner', s: { s: args[0].v, p: 0 } };
        return null;
      case 'Object':
        return null;
      case 'Thread':
        return null;
    }
    return null;
  };

  /* ---- métodos static de la biblioteca ---- */
  I.callStaticX = function (cn, name, args, line) {
    var self = this;
    function ints(a, et) {
      return { t: 'arr', et: et, a: a };
    }
    function chkIdx(a, from, to) {
      if (from > to) self.jthrow('IllegalArgumentException', 'fromIndex(' + from + ') > toIndex(' + to + ')');
      if (from < 0 || to > a.length) self.jthrow('ArrayIndexOutOfBoundsException', 'Array index out of range: ' + (from < 0 ? from : to));
    }
    switch (cn) {
      case 'Arrays': {
        var A = args[0];
        switch (name) {
          case 'toString':
            return A.t === 'null' ? Sv('null') : Sv('[' + A.a.map(function (x) { return self.toStr(x); }).join(', ') + ']');
          case 'deepToString': {
            var f = function (v) { return v.t === 'arr' ? '[' + v.a.map(f).join(', ') + ']' : self.toStr(v); };
            return Sv(f(A));
          }
          case 'sort': {
            var from = 0,
              to = A.a.length,
              cmp = null;
            if (args.length >= 3 && args[1].t === 'int') {
              from = args[1].v;
              to = args[2].v;
              chkIdx(A.a, from, to);
              cmp = args[3];
            } else cmp = args[1];
            var part = A.a.slice(from, to);
            this.sortList(part, cmp);
            for (var i = 0; i < part.length; i++) A.a[from + i] = part[i];
            return NULL;
          }
          case 'fill': {
            var v = args[args.length - 1],
              fr0 = args.length === 4 ? args[1].v : 0,
              to0 = args.length === 4 ? args[2].v : A.a.length;
            for (var j = fr0; j < to0; j++) A.a[j] = this.convert(v, A.et, null, line);
            return NULL;
          }
          case 'copyOf': {
            var n = args[1].v;
            if (n < 0) this.jthrow('NegativeArraySizeException', String(n));
            var res = A.a.slice(0, n);
            while (res.length < n) res.push(this.defaultVal(A.et));
            return ints(res, A.et);
          }
          case 'copyOfRange': {
            var r = A.a.slice(args[1].v, args[2].v);
            while (r.length < args[2].v - args[1].v) r.push(this.defaultVal(A.et));
            return ints(r, A.et);
          }
          case 'asList': {
            var items = args.length === 1 && args[0].t === 'arr' ? args[0].a : args;
            var al = newList(items.slice(), 'ArrayList');
            return al;
          }
          case 'equals':
            if (A.t === 'null' || args[1].t === 'null') return Bv(A.t === args[1].t);
            return Bv(A.a.length === args[1].a.length && A.a.every(function (x, k) { return self.jequals(x, args[1].a[k]); }));
          case 'deepEquals': {
            var de = function (x, y) { return x.t === 'arr' && y.t === 'arr' ? x.a.length === y.a.length && x.a.every(function (e, k) { return de(e, y.a[k]); }) : self.jequals(x, y); };
            return Bv(de(A, args[1]));
          }
          case 'hashCode': {
            var hc = 1;
            A.a.forEach(function (x) { hc = (Math.imul(31, hc) + self.hashOf(x)) | 0; });
            return Iv(hc);
          }
          case 'stream': {
            var sp = A.et === 'int' ? 'int' : A.et === 'double' ? 'double' : A.et === 'long' ? 'long' : null;
            return { t: 'stream', a: args.length === 3 ? A.a.slice(args[1].v, args[2].v) : A.a.slice(), prim: sp };
          }
          case 'binarySearch': {
            var lo = 0,
              hi = A.a.length - 1;
            while (lo <= hi) {
              var mid = (lo + hi) >>> 1,
                c = this.cmpVals(A.a[mid], args[1], line);
              if (c < 0) lo = mid + 1;
              else if (c > 0) hi = mid - 1;
              else return Iv(mid);
            }
            return Iv(-(lo + 1));
          }
        }
        break;
      }
      case 'Collections': {
        var L = args[0];
        switch (name) {
          case 'sort':
            if (L.imm) this.immut(L);
            touch(L);
            this.sortList(L.a, args[1]);
            return NULL;
          case 'reverse':
            L.a.reverse();
            return NULL;
          case 'shuffle': {
            var rnd = args[1] || rndNew(null);
            for (var q = L.a.length; q > 1; q--) {
              var jx = rnd.t === 'rnd' ? this.callRnd(rnd, 'nextInt', [Iv(q)], line).v : 0,
                tmp = L.a[q - 1];
              L.a[q - 1] = L.a[jx];
              L.a[jx] = tmp;
            }
            return NULL;
          }
          case 'max':
          case 'min': {
            var es = this.elems(L, line);
            if (!es.length) this.jthrow('NoSuchElementException', null);
            var b = es[0];
            es.forEach(function (x) {
              var c = self.cmpWith(args[1], x, b);
              if (name === 'max' ? c > 0 : c < 0) b = x;
            });
            return b;
          }
          case 'swap': {
            this.idxChk(args[1].v, L.a.length);
            this.idxChk(args[2].v, L.a.length);
            var t0 = L.a[args[1].v];
            L.a[args[1].v] = L.a[args[2].v];
            L.a[args[2].v] = t0;
            return NULL;
          }
          case 'frequency':
            return Iv(this.elems(L, line).filter(function (x) { return self.jequals(x, args[1]); }).length);
          case 'unmodifiableList':
          case 'unmodifiableSet':
          case 'unmodifiableMap':
          case 'unmodifiableCollection': {
            var cp = Object.assign({}, L);
            cp.imm = true;
            return cp;
          }
          case 'emptyList':
            return Object.assign(newList([]), { imm: true });
          case 'singletonList':
            return Object.assign(newList([L]), { imm: true });
          case 'nCopies': {
            var nc = [];
            for (var z = 0; z < L.v; z++) nc.push(args[1]);
            return Object.assign(newList(nc), { imm: true });
          }
          case 'addAll':
            args.slice(1).forEach(function (x) { self.callExt(L, 'add', [x], line); });
            return Bv(true);
          case 'reverseOrder':
            return args.length ? natFn(function (a) { return self.callFn(args[0], [a[1], a[0]], line); }, 2) : natFn(function (a) { return Iv(self.cmpVals(a[1], a[0], line)); }, 2);
          case 'binarySearch':
            return this.callStaticX('Arrays', 'binarySearch', [{ t: 'arr', a: L.a }, args[1]], line);
        }
        break;
      }
      case 'List':
      case 'Set':
      case 'Map':
        if (name === 'of' || name === 'copyOf') {
          if (cn === 'Map') {
            var mm = newMap('HashMap');
            if (name === 'copyOf') this.mapEntries(args[0]).forEach(function (e) { self.mapPut(mm, e.k, e.v); });
            else for (var w = 0; w < args.length; w += 2) {
              if (mm.m.has(this.keyOf(args[w]))) this.jthrow('IllegalArgumentException', 'duplicate key: ' + this.toStr(args[w]));
              this.mapPut(mm, args[w], args[w + 1]);
            }
            mm.imm = true;
            return mm;
          }
          var its = name === 'copyOf' ? this.elems(args[0], line) : args.length === 1 && args[0].t === 'arr' ? args[0].a : args;
          its.forEach(function (x) { if (x.t === 'null') self.jthrow('NullPointerException', null); });
          if (cn === 'List') return Object.assign(newList(its.slice()), { imm: true });
          var st = newSet('HashSet');
          its.forEach(function (x) {
            if (st.mp.m.has(self.keyOf(x))) self.jthrow('IllegalArgumentException', 'duplicate element: ' + self.toStr(x));
            self.mapPut(st.mp, x, Bv(true));
          });
          st.imm = true;
          return st;
        }
        if (cn === 'Map' && name === 'entry') return { t: 'entry', k: args[0], v: args[1] };
        break;
      case 'Objects':
        switch (name) {
          case 'equals':
            return Bv(this.jequals(args[0], args[1]));
          case 'hash': {
            var hh = 1;
            (args.length === 1 && args[0].t === 'arr' ? args[0].a : args).forEach(function (x) { hh = (Math.imul(31, hh) + self.hashOf(x)) | 0; });
            return Iv(hh);
          }
          case 'hashCode':
            return Iv(args[0].t === 'null' ? 0 : this.hashOf(args[0]));
          case 'toString':
            return Sv(args[0].t === 'null' && args[1] ? this.toStr(args[1]) : this.toStr(args[0]));
          case 'isNull':
            return Bv(args[0].t === 'null');
          case 'nonNull':
            return Bv(args[0].t !== 'null');
          case 'requireNonNull':
            if (args[0].t === 'null') this.jthrow('NullPointerException', args[1] ? this.toStr(args[1]) : null);
            return args[0];
          case 'requireNonNullElse':
            return args[0].t === 'null' ? args[1] : args[0];
        }
        break;
      case 'Comparator':
        switch (name) {
          case 'comparing':
          case 'comparingInt':
          case 'comparingDouble':
          case 'comparingLong':
            return this.comparing(args[0], args[1]);
          case 'naturalOrder':
            return natFn(function (a) { return Iv(self.cmpVals(a[0], a[1], line)); }, 2);
          case 'reverseOrder':
            return natFn(function (a) { return Iv(self.cmpVals(a[1], a[0], line)); }, 2);
        }
        break;
      case 'Collectors':
        return this.collectors(name, args, line);
      case 'IntStream':
      case 'Stream':
      case 'DoubleStream':
        if (name === 'range' || name === 'rangeClosed') {
          var rr = [];
          for (var k = args[0].v; name === 'range' ? k < args[1].v : k <= args[1].v; k++) rr.push(Iv(k));
          return { t: 'stream', a: rr, prim: 'int' };
        }
        if (name === 'of')
          return { t: 'stream', a: args.length === 1 && args[0].t === 'arr' ? args[0].a.slice() : args.slice(), prim: cn === 'IntStream' ? 'int' : cn === 'DoubleStream' ? 'double' : null };
        if (name === 'iterate' && args.length === 3) {
          var itr = [],
            cur = args[0];
          while (this.callFn(args[1], [cur], line).v) {
            itr.push(cur);
            cur = this.callFn(args[2], [cur], line);
          }
          return { t: 'stream', a: itr, prim: cn === 'IntStream' ? 'int' : null };
        }
        if (name === 'empty') return { t: 'stream', a: [], prim: null };
        break;
      case 'Optional':
        if (name === 'of') {
          if (args[0].t === 'null') this.jthrow('NullPointerException', null);
          return optOf(args[0]);
        }
        if (name === 'ofNullable') return optOf(args[0]);
        if (name === 'empty') return optOf(null);
        break;
      case 'Paths':
      case 'Path':
        if (name === 'get' || name === 'of') return { t: 'path', path: args.map(function (a) { return self.fsPath(a); }).join('/') };
        break;
      case 'Files': {
        var P = args[0] ? this.fsPath(args[0]) : '';
        switch (name) {
          case 'exists':
            return Bv(P in this.fs);
          case 'notExists':
            return Bv(!(P in this.fs));
          case 'isDirectory':
            return Bv(this.fs[P] === null);
          case 'readAllLines':
            return newList(this.splitLines(this.fsRead(P, line, true)).map(Sv));
          case 'readString':
            return Sv(this.fsRead(P, line, true));
          case 'lines':
            return { t: 'stream', a: this.splitLines(this.fsRead(P, line, true)).map(Sv), prim: null };
          case 'size':
            return { t: 'long', v: BigInt(this.fsRead(P, line, true).length) };
          case 'writeString':
          case 'write': {
            var txt = name === 'writeString' ? this.toStr(args[1]) : this.elems(args[1], line).map(function (x) { return self.toStr(x) + '\n'; }).join('');
            var app = args.slice(2).some(function (o) { return o.v === 'APPEND'; });
            this.fs[P] = (app ? this.fs[P] || '' : '') + txt;
            return args[0];
          }
          case 'createFile':
            if (P in this.fs) this.jthrow('FileAlreadyExistsException', P);
            this.fs[P] = '';
            return args[0];
          case 'createDirectory':
          case 'createDirectories':
            this.fs[P] = null;
            return args[0];
          case 'delete':
            if (!(P in this.fs)) this.jthrow('NoSuchFileException', P);
            delete this.fs[P];
            return NULL;
          case 'deleteIfExists': {
            var ex = P in this.fs;
            delete this.fs[P];
            return Bv(ex);
          }
          case 'copy':
          case 'move': {
            var Q = this.fsPath(args[1]);
            this.fsRead(P, line, true);
            if (Q in this.fs && !args.slice(2).some(function (o) { return o.v === 'REPLACE_EXISTING'; })) this.jthrow('FileAlreadyExistsException', Q);
            this.fs[Q] = this.fs[P];
            if (name === 'move') delete this.fs[P];
            return args[1];
          }
          case 'newBufferedReader':
            return { t: 'rd', s: this.fsRead(P, line, true), p: 0 };
          case 'newBufferedWriter': {
            var app2 = args.slice(1).some(function (o) { return o.v === 'APPEND'; });
            this.fs[P] = app2 ? this.fs[P] || '' : '';
            return { t: 'wr', path: P, buf: '', fresh: false };
          }
        }
        break;
      }
      case 'DriverManager':
        if (name === 'getConnection') {
          var url = this.toStr(args[0]);
          if (!/^jdbc:[a-z0-9]+:/i.test(url)) this.jthrow('SQLException', 'No suitable driver found for ' + url);
          return { t: 'conn', db: this.dbs[url] || (this.dbs[url] = { t: {} }) };
        }
        break;
      case 'Pattern':
        if (name === 'compile') return { t: 'pat', src: this.toStr(args[0]), flags: args[1] ? args[1].v : 0 };
        if (name === 'matches') return Bv(new RegExp('^(?:' + this.jre(this.toStr(args[0])).source + ')$').test(this.toStr(args[1])));
        break;
      case 'Thread':
        if (name === 'sleep') return NULL;
        break;
      case 'System':
        if (name === 'arraycopy') {
          var sa = args[0],
            da = args[2];
          if (sa.t === 'null' || da.t === 'null') this.jthrow('NullPointerException', null);
          if (args[1].v < 0 || args[3].v < 0 || args[4].v < 0 || args[1].v + args[4].v > sa.a.length || args[3].v + args[4].v > da.a.length)
            this.jthrow('ArrayIndexOutOfBoundsException', 'arraycopy: last source index ' + (args[1].v + args[4].v) + ' out of bounds for length ' + sa.a.length);
          var tmpc = sa.a.slice(args[1].v, args[1].v + args[4].v);
          for (var u = 0; u < tmpc.length; u++) da.a[args[3].v + u] = tmpc[u];
          return NULL;
        }
        if (name === 'nanoTime') return { t: 'long', v: BigInt(Math.floor(Date.now() * 1e6)) };
        if (name === 'lineSeparator') return Sv('\n');
        if (name === 'identityHashCode') return Iv(this.hashOf(args[0]));
        if (name === 'getProperty') return Sv(args[0].v === 'line.separator' ? '\n' : args[0].v === 'user.dir' ? '/home/alumno' : '');
        break;
      case 'String':
        if (name === 'valueOf' || name === 'copyValueOf')
          return Sv(args[0].t === 'arr' ? args[0].a.map(function (c) { return String.fromCharCode(c.v); }).join('') : this.toStr(args[0]));
        if (name === 'join')
          return Sv((args.length === 2 && (args[1].t === 'list' || args[1].t === 'set' || args[1].t === 'arr') ? this.elems(args[1], line) : args.slice(1)).map(function (x) { return self.toStr(x); }).join(this.toStr(args[0])));
        if (name === 'format') return Sv(this.jformat(args, line));
        break;
      case 'Integer':
      case 'Long':
      case 'Short':
      case 'Byte':
        switch (name) {
          case 'valueOf': {
            var vv = args[0].t === 'String' ? this.callBuiltinStatic0(cn, 'parseInt' + (cn === 'Long' ? '' : ''), args, line) : args[0];
            return Object.assign({}, cn === 'Long' ? this.convert(vv, 'long', null, line) : vv, { box: true });
          }
          case 'toString':
            return Sv(args.length === 2 ? Number(args[0].v).toString(args[1].v) : this.toStr(args[0]));
          case 'toBinaryString':
            return Sv((args[0].v >>> 0).toString(2));
          case 'toHexString':
            return Sv((args[0].v >>> 0).toString(16));
          case 'toOctalString':
            return Sv((args[0].v >>> 0).toString(8));
          case 'compare':
            return Iv(this.cmpVals(args[0], args[1], line));
          case 'max':
            return this.cmpVals(args[0], args[1]) >= 0 ? args[0] : args[1];
          case 'min':
            return this.cmpVals(args[0], args[1]) <= 0 ? args[0] : args[1];
          case 'sum':
            return this.arith('+', args[0], args[1], line);
          case 'signum':
            return Iv(Math.sign(Number(args[0].v)));
          case 'bitCount':
            return Iv((args[0].v >>> 0).toString(2).replace(/0/g, '').length);
          case 'hashCode':
            return Iv(this.hashOf(args[0]));
        }
        break;
      case 'Double':
        if (name === 'valueOf') return Object.assign({}, args[0].t === 'String' ? this.callBuiltinStatic0('Double', 'parseDouble', args, line) : this.convert(args[0], 'double', null, line), { box: true });
        if (name === 'compare') return Iv(this.cmpVals(args[0], args[1], line));
        if (name === 'isNaN') return Bv(args[0].v !== args[0].v);
        if (name === 'toString') return Sv(this.toStr(this.convert(args[0], 'double', null, line)));
        if (name === 'max') return dnum(Math.max(toNumber(args[0]), toNumber(args[1])));
        if (name === 'min') return dnum(Math.min(toNumber(args[0]), toNumber(args[1])));
        if (name === 'sum') return dnum(toNumber(args[0]) + toNumber(args[1]));
        break;
      case 'Boolean':
        if (name === 'valueOf' || name === 'parseBoolean') return Bv(args[0].t === 'String' ? args[0].v.toLowerCase() === 'true' : args[0].v);
        if (name === 'toString') return Sv(String(args[0].v));
        break;
      case 'Character':
        if (name === 'isLetterOrDigit') return Bv(/[\p{L}\p{N}]/u.test(String.fromCharCode(args[0].v)));
        if (name === 'isWhitespace' || name === 'isSpaceChar') return Bv(/\s/.test(String.fromCharCode(args[0].v)));
        if (name === 'isAlphabetic') return Bv(/\p{L}/u.test(String.fromCharCode(args[0].v)));
        if (name === 'getNumericValue') return Iv(/[0-9]/.test(String.fromCharCode(args[0].v)) ? args[0].v - 48 : /[a-zA-Z]/.test(String.fromCharCode(args[0].v)) ? parseInt(String.fromCharCode(args[0].v), 36) : -1);
        if (name === 'valueOf') return args[0];
        if (name === 'toString') return Sv(String.fromCharCode(args[0].v));
        if (name === 'compare') return Iv(args[0].v - args[1].v);
        break;
    }
    return undefined;
  };
  I.callBuiltinStatic0 = I.callBuiltinStatic;
  I.callBuiltinStatic = function (cn, name, args, line) {
    var r = this.callStaticX(cn, name, args, line);
    return r !== undefined ? r : this.callBuiltinStatic0(cn, name, args, line);
  };

  /* ---- más métodos de String ---- */
  I.callString0 = I.callString;
  I.callString = function (o, name, args, line) {
    var s = o.v,
      self = this;
    function sidx(v) {
      return v.t === 'char' ? String.fromCharCode(v.v) : self.toStr(v);
    }
    switch (name) {
      case 'equals':
        return Bv(args[0].t === 'String' && args[0].v === s);
      case 'indexOf':
        return Iv(s.indexOf(sidx(args[0]), args[1] ? args[1].v : 0));
      case 'lastIndexOf':
        return Iv(s.lastIndexOf(sidx(args[0])));
      case 'contains':
        return Bv(s.indexOf(this.toStr(args[0])) >= 0);
      case 'replace':
        return Sv(s.split(sidx(args[0])).join(sidx(args[1])));
      case 'replaceAll':
        return Sv(s.replace(this.jre(this.toStr(args[0]), 'g'), this.toStr(args[1]).replace(/\$/g, '$$$$').replace(/\$\$(\d)/g, '$$$1')));
      case 'replaceFirst':
        return Sv(s.replace(this.jre(this.toStr(args[0])), this.toStr(args[1])));
      case 'matches':
        return Bv(new RegExp('^(?:' + this.jre(this.toStr(args[0])).source + ')$').test(s));
      case 'split': {
        var re = this.jre(this.toStr(args[0])),
          lim = args[1] ? args[1].v : 0,
          parts;
        if (s === '') return { t: 'arr', et: 'String', a: [Sv('')] };
        if (lim > 0) {
          parts = [];
          var rest = s,
            g = new RegExp(re.source, 'g'),
            m,
            last = 0;
          while (parts.length < lim - 1 && (m = g.exec(rest))) {
            if (m[0] === '') {
              g.lastIndex++;
              if (m.index === 0 || m.index >= rest.length) continue;
            }
            if (m.index === 0 && m[0].length && last === 0 && false) continue;
            parts.push(rest.slice(last, m.index));
            last = m.index + m[0].length;
          }
          parts.push(rest.slice(last));
        } else {
          parts = s.split(new RegExp(re.source.length ? re.source : '(?:)'));
          if (re.source === '(?:)' || re.source === '') parts = s.split('');
          if (parts.length > 1 && parts[0] === '' && new RegExp('^(?:' + re.source + ')').exec(s) && new RegExp('^(?:' + re.source + ')').exec(s)[0] === '') parts.shift();
          if (lim === 0) while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
          if (lim === 0 && parts.length === 1 && parts[0] === '' && s !== '') parts = [];
        }
        return { t: 'arr', et: 'String', a: parts.map(Sv) };
      }
      case 'toCharArray':
        return { t: 'arr', et: 'char', a: s.split('').map(function (c) { return { t: 'char', v: c.charCodeAt(0) }; }) };
      case 'chars':
        return { t: 'stream', prim: 'int', a: s.split('').map(function (c) { return Iv(c.charCodeAt(0)); }) };
      case 'repeat':
        if (args[0].v < 0) this.jthrow('IllegalArgumentException', 'count is negative: ' + args[0].v);
        return Sv(s.repeat(args[0].v));
      case 'strip':
        return Sv(s.trim());
      case 'stripLeading':
        return Sv(s.replace(/^\s+/, ''));
      case 'stripTrailing':
        return Sv(s.replace(/\s+$/, ''));
      case 'isBlank':
        return Bv(s.trim() === '');
      case 'compareToIgnoreCase':
        return Iv(this.cmpVals(Sv(s.toLowerCase()), Sv(this.toStr(args[0]).toLowerCase())));
      case 'compareTo':
        if (args[0].t === 'null') this.jthrow('NullPointerException', null);
        return Iv(this.cmpVals(o, args[0]));
      case 'hashCode':
        return Iv(this.hashOf(o));
      case 'lines':
        return { t: 'stream', prim: null, a: this.splitLines(s).map(Sv) };
      case 'intern':
        return Sv(s);
      case 'formatted':
        return Sv(this.jformat([o].concat(args), line));
      case 'codePointAt':
        return Iv(s.charCodeAt(args[0].v));
      case 'contentEquals':
        return Bv(s === this.toStr(args[0]));
      case 'getBytes':
        return { t: 'arr', et: 'byte', a: Array.from(Buffer.from(s, 'utf8')).map(function (b) { return { t: 'byte', v: b > 127 ? b - 256 : b }; }) };
      case 'getClass':
        return { t: 'class', name: 'String' };
    }
    return this.callString0(o, name, args, line);
  };

  /* ---- switch ---- */
  I.evSwitch = function (n, fr) {
    var sv = this.ev(n.expr, fr);
    if (!(isNum(sv.t) && sv.t !== 'long' && sv.t !== 'float' && sv.t !== 'double') && sv.t !== 'String' && !(sv.t === 'obj' && sv.en))
      this.cerr(
        n.line,
        'el switch solo admite int, char, byte, short o String (no ' + this.typeName(sv) + ')'
      );
    var start = -1,
      def = -1;
    for (var i = 0; i < n.cases.length && start < 0; i++) {
      var cs = n.cases[i];
      if (!cs.labels) {
        def = i;
        continue;
      }
      for (var j = 0; j < cs.labels.length; j++) {
        if (sv.t === 'obj' && cs.labels[j].k === 'id') {
          if (cs.labels[j].name === sv.en.name) {
            start = i;
            break;
          }
          continue;
        }
        var lv = this.ev(cs.labels[j], fr);
        if (sv.t === 'obj') {
          if (lv === sv) {
            start = i;
            break;
          }
          continue;
        }
        if (sv.t === 'String' ? lv.t === 'String' && lv.v === sv.v : isNum(lv.t) && lv.v === sv.v) {
          start = i;
          break;
        }
      }
    }
    if (start < 0) start = def;
    var result = NULL;
    if (start < 0) {
      if (n.isExpr) this.cerr(n.line, 'el switch como expresión debe cubrir todos los casos (añade default)');
      return NULL;
    }
    if (n.arrow) {
      var body = n.cases[start].body;
      fr.scopes.push(new Map());
      try {
        if (body.k === 'expr') {
          var v = this.ev(body.expr, fr);
          result = v;
        } else {
          var c = this.exec(body, fr);
          if (c && !n.isExpr) {
            if (c.c === 'break') c = null;
            else {
              fr.scopes.pop();
              fr.__sig = c;
              return NULL;
            }
          }
        }
      } finally {
        if (fr.scopes.length) {
          /* se limpia abajo */
        }
      }
      fr.scopes.pop();
      return result;
    }
    fr.scopes.push(new Map());
    var sig = null;
    for (var k = start; k < n.cases.length && !sig; k++) {
      var stmts = n.cases[k].body;
      for (var s = 0; s < stmts.length; s++) {
        var cc = this.exec(stmts[s], fr);
        if (cc) {
          sig = cc;
          break;
        }
      }
    }
    fr.scopes.pop();
    if (sig && sig.c !== 'break') fr.__sig = sig;
    return NULL;
  };

  /* ---- sentencias ---- */
  I.cond = function (n, fr) {
    var c = this.ev(n, fr);
    if (c.t !== 'boolean')
      this.cerr(n.line, 'la condición debe ser boolean (aquí es ' + this.typeName(c) + ')');
    return c.v;
  };
  I.execBlock = function (b, fr, noScope) {
    if (!noScope) fr.scopes.push(new Map());
    var c = null;
    try {
      for (var i = 0; i < b.stmts.length; i++) {
        c = this.exec(b.stmts[i], fr);
        if (c) break;
      }
    } finally {
      if (!noScope) fr.scopes.pop();
    }
    return c;
  };
  I.exec = function (s, fr) {
    this.tick();
    if (this.opts.onStmt && s.line && s.k !== 'block' && s.k !== 'empty') this.opts.onStmt(s.line, fr, this);
    switch (s.k) {
      case 'block':
        return this.execBlock(s, fr);
      case 'empty':
        return null;
      case 'decl': {
        for (var i = 0; i < s.decls.length; i++) {
          var d = s.decls[i],
            val = undefined;
          if (d.init) {
            var iv = this.ev(d.init, fr);
            if (s.type === 'var') val = iv;
            else val = this.convert(iv, s.type, d.init, s.line);
          }
          this.declare(fr, d.name, s.type === 'var' ? val.t : s.type, val, s.fin, s.line);
        }
        return null;
      }
      case 'expr': {
        this.ev(s.expr, fr);
        if (fr.__sig) {
          var sg = fr.__sig;
          fr.__sig = null;
          return sg;
        }
        return null;
      }
      case 'if': {
        var r = this.cond(s.cond, fr);
        if (r) return this.exec(s.then, fr);
        if (s.els) return this.exec(s.els, fr);
        return null;
      }
      case 'while': {
        while (this.cond(s.cond, fr)) {
          this.tick();
          var c = this.exec(s.body, fr);
          if (c) {
            if (c.c === 'break') break;
            if (c.c === 'continue') continue;
            return c;
          }
        }
        return null;
      }
      case 'dowhile': {
        do {
          this.tick();
          var c2 = this.exec(s.body, fr);
          if (c2) {
            if (c2.c === 'break') break;
            if (c2.c === 'continue') {
              if (!this.cond(s.cond, fr)) break;
              continue;
            }
            return c2;
          }
        } while (this.cond(s.cond, fr));
        return null;
      }
      case 'for': {
        fr.scopes.push(new Map());
        try {
          for (var k = 0; k < s.init.length; k++) this.exec(s.init[k], fr);
          while (s.cond ? this.cond(s.cond, fr) : true) {
            this.tick();
            var c3 = this.exec(s.body, fr);
            if (c3) {
              if (c3.c === 'break') break;
              if (c3.c !== 'continue') return c3;
            }
            for (var u = 0; u < s.upd.length; u++) this.ev(s.upd[u], fr);
          }
        } finally {
          fr.scopes.pop();
        }
        return null;
      }
      case 'switch': {
        this.evSwitch(s, fr);
        if (fr.__sig) {
          var sg2 = fr.__sig;
          fr.__sig = null;
          return sg2;
        }
        return null;
      }
      case 'foreach': {
        var itv = this.ev(s.iter, fr),
          items = itv.t === 'list' ? itv.a : this.iterate(itv, s.line),
          srcm = itv.t === 'list' ? itv : itv.t === 'set' ? itv.mp : null,
          srcM = itv.srcmap || (itv.t === 'set' ? itv.mp : null),
          expm = srcm ? srcm.mod || 0 : 0,
          expM = srcM ? srcM.mod || 0 : 0;
        fr.scopes.push(new Map());
        try {
          for (var fi = 0; itv.t === 'list' ? fi !== items.length : fi < items.length; fi++) {
            this.tick();
            if (itv.t === 'list' && (itv.mod || 0) !== expm) this.jthrow('ConcurrentModificationException', null);
            if (itv.t !== 'list' && srcM && fi > 0 && (srcM.mod || 0) !== expM) this.jthrow('ConcurrentModificationException', null);
            var ev0 = items[fi];
            if (ev0 === undefined) this.jthrow('ConcurrentModificationException', null);
            fr.scopes[fr.scopes.length - 1].set(s.name, {
              type: s.type === 'var' ? ev0.t : s.type,
              val: s.type === 'var' ? ev0 : this.convert(ev0, s.type, null, s.line),
              fin: false
            });
            var cf = this.exec(s.body, fr);
            if (cf) {
              if (cf.c === 'break') break;
              if (cf.c !== 'continue') return cf;
            }
          }
        } finally {
          fr.scopes.pop();
        }
        return null;
      }
      case 'return': {
        if (s.expr) {
          if (fr.retType === 'void') this.cerr(s.line, 'un método void no puede devolver un valor');
          var rv = this.ev(s.expr, fr);
          return {
            c: 'return',
            v: fr.retType && fr.retType !== 'void' ? this.convert(rv, fr.retType, s.expr, s.line) : rv
          };
        }
        if (fr.retType && fr.retType !== 'void')
          this.cerr(s.line, 'este método debe devolver un valor de tipo ' + fr.retType);
        return { c: 'return', v: null };
      }
      case 'break':
        return { c: 'break' };
      case 'continue':
        return { c: 'continue' };
      case 'throw': {
        var tv = this.ev(s.expr, fr);
        if (tv.t === 'null') this.jthrow('NullPointerException', null);
        if (tv.t !== 'obj' || !this.isSub(tv.cls, 'Throwable'))
          this.cerr(
            s.line,
            'solo se pueden lanzar objetos de tipo Throwable (Exception, RuntimeException...)'
          );
        throw new JThrow(tv);
      }
      case 'assert': {
        if (this.ea) {
          if (!this.cond(s.cond, fr)) {
            var m = s.msg ? this.toStr(this.ev(s.msg, fr)) : null;
            throw new JThrow(this.mkThrowable('AssertionError', m));
          }
        }
        return null;
      }
      case 'try':
        return this.execTry(s, fr);
      case 'superctor':
        this.cerr(s.line, 'super(...) solo puede ir en la primera línea de un constructor');
        break;
      case 'thisctor':
        this.cerr(s.line, 'this(...) solo puede ir en la primera línea de un constructor');
    }
    this.cerr(s.line, 'instrucción no soportada: ' + s.k);
  };
  I.execTry = function (s, fr) {
    var result = null,
      pending = null;
    var depthSave = this.depth,
      scopeLen = fr.scopes.length;
    try {
      if (s.res) {
        fr.scopes.push(new Map());
        var self0 = this;
        try {
          s.res.forEach(function (d) {
            self0.exec(d, fr);
          });
          result = this.exec(s.block, fr);
        } finally {
          for (var ri = s.res.length - 1; ri >= 0; ri--) {
            var rv0 = this.lookup(fr, s.res[ri].decls[0].name);
            if (rv0 && rv0.val && rv0.val.t !== 'null') this.closeRes(rv0.val);
          }
          fr.scopes.pop();
        }
      } else result = this.exec(s.block, fr);
    } catch (e) {
      if (e instanceof JThrow) {
        fr.scopes.length = scopeLen;
        this.depth = depthSave;
        var handled = false;
        for (var i = 0; i < s.catches.length && !handled; i++) {
          var ct = s.catches[i];
          for (var j = 0; j < ct.types.length; j++) {
            if (!this.getClass(ct.types[j]))
              this.cerr(s.line, 'no se encuentra la clase de excepción ' + ct.types[j]);
            if (this.isSub(e.obj.cls, ct.types[j])) {
              handled = true;
              fr.scopes.push(new Map());
              fr.scopes[fr.scopes.length - 1].set(ct.name, { type: ct.types[0], val: e.obj, fin: false });
              try {
                result = this.exec(ct.body, fr);
              } catch (e2) {
                if (e2 instanceof JThrow) {
                  pending = e2;
                  fr.scopes.length = scopeLen;
                } else {
                  fr.scopes.length = scopeLen;
                  throw e2;
                }
              }
              fr.scopes.length = scopeLen;
              break;
            }
          }
        }
        if (!handled) pending = e;
      } else throw e;
    }
    if (s.fin) {
      var fc = this.exec(s.fin, fr);
      if (fc) return fc;
    }
    if (pending) throw pending;
    return result;
  };

  /* ---------------- API ---------------- */
  function build(it, prog) {
    if (prog.mode === 'body') {
      var main = { name: 'Main', parent: null, fields: [], methods: [], ctors: [], line: 1 };
      it.classes.Main = main;
      return { main: main, body: prog.stmts };
    }
    var mainCls = null;
    prog.classes.forEach(function (c) {
      if (it.classes[c.name])
        throw new CompileError(c.line, 'la clase ' + c.name + ' está definida dos veces');
      it.classes[c.name] = c;
    });
    prog.classes.forEach(function (c) {
      if (c.parent && !it.getClass(c.parent))
        throw new CompileError(c.line, 'no se encuentra la clase padre ' + c.parent);
      (c.ifaces || []).forEach(function (i) {
        if (!it.getClass(i)) throw new CompileError(c.line, 'no se encuentra la interfaz ' + i);
      });
      if (c.parent && it.getClass(c.parent).isInterface)
        throw new CompileError(c.line, c.name + ' extiende una interfaz: usa implements en lugar de extends');
      if (c.parent && it.getClass(c.parent).mods && it.getClass(c.parent).mods.final)
        throw new CompileError(c.line, 'no se puede heredar de ' + c.parent + ' porque es final');
      c.methods.forEach(function (m) {
        if (m.name === 'main' && m.mods.static) mainCls = mainCls || c;
      });
    });
    prog.classes.forEach(function (c) {
      if (c.isInterface || c.isEnum || (c.mods && c.mods.abstract)) return;
      var pend = [];
      (function walk(cn) {
        var k = it.getClass(cn);
        if (!k) return;
        k.methods.forEach(function (m) {
          if (!m.body && !(m.mods && m.mods.static)) pend.push({ m: m, from: cn });
        });
        if (k.parent) walk(k.parent);
        (k.ifaces || []).forEach(walk);
      })(c.name);
      pend.forEach(function (x) {
        var r = it.findMethod(c.name, x.m.name, x.m.params.length);
        if (!r || !r.m.body)
          throw new CompileError(
            c.line,
            'la clase ' + c.name + ' no es abstracta y no implementa el método ' + x.m.name + '(...) de ' + x.from
          );
      });
    });
    if (!mainCls)
      throw new CompileError(1, 'no hay ningún método main: public static void main(String[] args)');
    return { main: mainCls, body: null };
  }

  function run(src, opts) {
    opts = opts || {};
    var it = new Interp(opts),
      res = { ok: false, out: '', err: '', compile: null, exception: null, halted: null, steps: 0 };
    try {
      for (var tk in TPARAMS) delete TPARAMS[tk];
      src = src.replace(/@\w+(\([^()]*\))?/g, function (m0) {
        return m0.replace(/[^\n]/g, ' ');
      });
      src = src
        .split('\n')
        .map(function (ln) {
          return /^\s*(import|package)\b/.test(ln) ? ln : ln.replace(/\bjava(?:x)?(?:\.[a-z]+)+\.(?=[A-Z])/g, '');
        })
        .join('\n');
      var toks = lex(src.replace(/\bjava\.time\.LocalTime\b/g, 'LocalTime')),
        prog = new Parser(toks).parseProgram();
      var b = build(it, prog);
      it.initEnums();
      var fr = it.newFrame(b.main.name, null, 'void');
      try {
        if (b.body) {
          fr.scopes.push(new Map());
          for (var i = 0; i < b.body.length; i++) {
            var c = it.exec(b.body[i], fr);
            if (c && c.c === 'return') break;
          }
        } else {
          var m = null;
          b.main.methods.forEach(function (mm) {
            if (mm.name === 'main' && mm.mods.static) m = mm;
          });
          it.callMethod(b.main.name, m, null, m.params.length ? [NULL] : [], m.line);
        }
        res.ok = true;
      } catch (e) {
        if (e instanceof Wait) {
          res.waiting = true;
        } else if (e instanceof JThrow) {
          res.exception =
            it.fullName(e.obj.cls) +
            (e.obj.f.message && e.obj.f.message.t !== 'null' ? ': ' + e.obj.f.message.v : '');
        } else if (e instanceof Exit) {
          res.ok = true;
        } else throw e;
      }
    } catch (e) {
      if (e instanceof CompileError) {
        res.compile = { line: e.line, msg: e.msg };
      } else if (e instanceof Halt) {
        res.halted = e.msg;
      } else if (e instanceof Wait) {
        res.waiting = true;
      } else if (e instanceof RangeError) {
        res.halted = 'Desbordamiento de pila: demasiadas llamadas anidadas (recursión infinita).';
      } else throw e;
    }
    res.out = res.compile ? '' : it.out.join('');
    if (opts.interactive && !res.compile) {
      var lines = it.scanner.s.split('\n'),
        segs = [],
        pos = 0,
        keys = Object.keys(it.echoAt)
          .map(Number)
          .sort(function (a, b) {
            return a - b;
          });
      keys.forEach(function (L) {
        var at = it.echoAt[L];
        if (at > pos) {
          segs.push({ t: 'out', s: res.out.slice(pos, at) });
          pos = at;
        }
        segs.push({ t: 'in', s: (lines[L] || '') + '\n' });
      });
      if (pos < res.out.length) segs.push({ t: 'out', s: res.out.slice(pos) });
      res.segs = segs;
    }
    res.err = it.err.join('');
    res.fs = it.fs;
    res.steps = it.steps;
    return res;
  }

  function evalExpr(src) {
    var it = new Interp({}),
      toks = lex(src);
    var p = new Parser(toks),
      e = p.parseExpr();
    if (p.peek().t !== 'eof') p.err('sobra texto después de la expresión');
    var v = it.ev(e, it.newFrame('Main', null, 'void'));
    var ty = v.t === 'obj' ? v.cls : v.t;
    return {
      type: ty,
      text: it.toStr(v),
      quoted:
        v.t === 'String'
          ? '"' + v.v + '"'
          : v.t === 'char'
            ? "'" + String.fromCharCode(v.v) + "'"
            : it.toStr(v)
    };
  }
  function safeEval(src) {
    try {
      return evalExpr(src);
    } catch (e) {
      if (e instanceof CompileError) return { error: e.msg };
      if (e instanceof JThrow)
        return {
          error:
            'Excepción: ' +
            new Interp({}).fullName(e.obj.cls) +
            (e.obj.f.message.t !== 'null' ? ': ' + e.obj.f.message.v : '')
        };
      if (e instanceof Halt) return { error: e.msg };
      return { error: 'No se pudo evaluar' };
    }
  }

  root.JavaI = { run: run, evalExpr: safeEval, jd: jd, jf: jf };
  if (typeof module !== 'undefined') module.exports = root.JavaI;
})(typeof window !== 'undefined' ? window : globalThis);
