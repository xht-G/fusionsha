(function () {
  'use strict';

  var STATS_KEY = 'sg_stats_v1';
  var NICK_KEY = 'sg_nickname_v1';
  var toastHost;

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function getStats() {
    var stats = readJSON(STATS_KEY, null);
    if (!stats || typeof stats.games !== 'number') {
      return { games: 0, wins: 0 };
    }
    return { games: stats.games, wins: stats.wins };
  }

  function recordGame(win) {
    var stats = getStats();
    stats.games += 1;
    if (win) stats.wins += 1;
    writeJSON(STATS_KEY, stats);
    return stats;
  }

  function getNickname() {
    try {
      return localStorage.getItem(NICK_KEY) || '';
    } catch (err) {
      return '';
    }
  }

  function setNickname(name) {
    try {
      if (name) localStorage.setItem(NICK_KEY, name);
      else localStorage.removeItem(NICK_KEY);
    } catch (err) {
      /* ignore */
    }
  }

  function getToastHost() {
    if (!toastHost) {
      toastHost = document.createElement('div');
      toastHost.className = 'toast-host';
      toastHost.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastHost);
    }
    return toastHost;
  }

  function toast(message) {
    var host = getToastHost();
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    host.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('is-out');
      window.setTimeout(function () { el.remove(); }, 240);
    }, 1900);
  }

  function initStats() {
    var stats = getStats();
    var rate = stats.games ? Math.round((stats.wins / stats.games) * 100) : 0;
    var values = {
      games: String(stats.games),
      wins: String(stats.wins),
      rate: stats.games ? rate + '%' : '—'
    };
    document.querySelectorAll('[data-stat]').forEach(function (node) {
      var key = node.getAttribute('data-stat');
      if (key in values) node.textContent = values[key];
    });
  }

  function initLobby() {
    var input = document.getElementById('nickname');
    var start = document.getElementById('startBtn');
    if (!input) return;
    input.value = getNickname();
    if (start) {
      start.addEventListener('click', function () {
        setNickname(input.value.trim().slice(0, 12));
      });
    }
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });
  }

  function initBoot() {
    var boot = document.getElementById('bootLoader');
    if (!boot) return;
    var born = Date.now();
    function dismiss() {
      var wait = Math.max(0, 420 - (Date.now() - born));
      window.setTimeout(function () {
        boot.classList.add('is-done');
        window.setTimeout(function () { boot.remove(); }, 520);
      }, wait);
    }
    if (document.readyState === 'complete') dismiss();
    else window.addEventListener('load', dismiss, { once: true });
  }

  initBoot();

  var MC_SHAPES = {
    heart: {
      fill: [[1, 3, 0], [7, 9, 0], [0, 4, 1], [6, 10, 1], [0, 10, 2], [0, 10, 3], [1, 9, 4], [2, 8, 5], [3, 7, 6], [4, 6, 7], [5, 5, 8]]
    },
    drumstick: {
      meat: [[5, 8, 0], [4, 9, 1], [3, 9, 2], [3, 8, 3], [4, 7, 4]],
      bone: [[3, 5, 5], [2, 4, 6], [1, 3, 7], [0, 2, 8], [0, 1, 9]]
    }
  };

  function pixelRects(spans, pad) {
    pad = pad || 0;
    return spans.map(function (s) {
      return '<rect x="' + (s[0] - pad) + '" y="' + (s[2] - pad) + '" width="' +
        (s[1] - s[0] + 1 + pad * 2) + '" height="' + (1 + pad * 2) + '"/>';
    }).join('');
  }

  function mcIcon(kind, on) {
    var shapes = MC_SHAPES[kind];
    var body;
    if (kind === 'heart') {
      body = '<g class="mc-icon__line">' + pixelRects(shapes.fill, 1) + '</g>' +
        '<g class="mc-icon__fill">' + pixelRects(shapes.fill, 0) + '</g>';
    } else {
      body = '<g class="mc-icon__line">' + pixelRects(shapes.meat, 1) + pixelRects(shapes.bone, 1) + '</g>' +
        '<g class="mc-icon__bone">' + pixelRects(shapes.bone, 0) + '</g>' +
        '<g class="mc-icon__meat">' + pixelRects(shapes.meat, 0) + '</g>';
    }
    return '<svg class="mc-icon mc-icon--' + kind + (on ? ' is-on' : ' is-off') +
      '" viewBox="-1 -1 13 12" aria-hidden="true" shape-rendering="crispEdges">' + body + '</svg>';
  }

  function mcVitalGroup(kind, value, max, label) {
    var icons = '';
    for (var i = 0; i < max; i += 1) icons += mcIcon(kind, i < value);
    return '<span class="vital vital--' + kind + '" role="img" aria-label="' + label + ' ' +
      value + ' / ' + max + '" title="' + label + ' ' + value + ' / ' + max + '">' + icons + '</span>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    initStats();
    initLobby();
    initYear();
  });

  window.SG = {
    getStats: getStats,
    recordGame: recordGame,
    getNickname: getNickname,
    setNickname: setNickname,
    toast: toast,
    mcIcon: mcIcon,
    mcVitalGroup: mcVitalGroup
  };
})();
