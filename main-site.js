(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    AOS.init({ duration: 600, once: true, offset: 50 });

    var toggler = document.getElementById('navbarToggler');
    var menu = document.getElementById('navbarMenu');
    if (toggler && menu) {
      toggler.addEventListener('click', function() {
        menu.classList.toggle('is-open');
      });
      document.addEventListener('click', function(e) {
        if (!menu.contains(e.target) && !toggler.contains(e.target)) {
          menu.classList.remove('is-open');
        }
      });
    }

    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    var onlineEl = document.getElementById('server-online');
    if (onlineEl) {
      loadOnlineCount(function(num) {
        onlineEl.textContent = num !== null ? formatNumber(num) : '—';
      });
    }
  });

  function formatNumber(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function loadOnlineCount(callback) {
    var url = 'https://cdn.rage.mp/master/';
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.timeout = 5000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      if (xhr.status === 200) {
        try {
          var data = JSON.parse(xhr.responseText);
          var total = 0;
          if (Array.isArray(data)) {
            data.forEach(function(server) {
              if (server && (server.hostname || '').toLowerCase().indexOf('ezrp') !== -1) {
                total += parseInt(server.players, 10) || 0;
              }
            });
          }
          if (total > 0) {
            callback(total);
            return;
          }
        } catch (e) {}
      }
      callback(null);
    };
    xhr.onerror = function() { callback(null); };
    xhr.ontimeout = function() { callback(null); };
    xhr.send();
  }
})();
