/* Temporada de Navidad: del 1 de diciembre al 7 de enero.
   Para probarla fuera de fecha: localStorage.setItem('jq-navidad','1') (y '0' para apagarla). */
(function (root) {
  'use strict';
  function activa() {
    try { var f = localStorage.getItem('jq-navidad'); if (f === '1') return true; if (f === '0') return false; } catch (e) {}
    var d = new Date(), m = d.getMonth();
    return m === 11 || (m === 0 && d.getDate() <= 7);
  }
  /* Halloween: 15 oct - 2 nov. Verano: 21 jun - 15 sep. Prueba: localStorage jq-temp = 'halloween' | 'verano' */
  function temporada(t) {
    try { var f = localStorage.getItem('jq-temp'); if (f) return f === t; } catch (e) {}
    var d = new Date(), m = d.getMonth(), dia = d.getDate();
    if (t === 'halloween') return (m === 9 && dia >= 15) || (m === 10 && dia <= 2);
    if (t === 'verano') return (m === 5 && dia >= 21) || m === 6 || m === 7 || (m === 8 && dia <= 15);
    return false;
  }
  function disponible(it) { return !(it.nav || it.temp) || !!(it.nav && activa()) || !!(it.temp && temporada(it.temp)); }
  root.Navidad = { activa: activa, temporada: temporada, disponible: disponible, anio: function () { var d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); } };
})(window);
