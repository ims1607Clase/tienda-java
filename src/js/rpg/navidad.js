/* Temporada de Navidad: del 1 de diciembre al 7 de enero.
   Para probarla fuera de fecha: localStorage.setItem('jq-navidad','1') (y '0' para apagarla). */
(function (root) {
  'use strict';
  function activa() {
    try { var f = localStorage.getItem('jq-navidad'); if (f === '1') return true; if (f === '0') return false; } catch (e) {}
    var d = new Date(), m = d.getMonth();
    return m === 11 || (m === 0 && d.getDate() <= 7);
  }
  root.Navidad = { activa: activa, anio: function () { var d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); } };
})(window);
