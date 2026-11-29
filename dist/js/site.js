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

  var ZOOM_DELAY_MS = 430;
  var zoomTimer = 0;
  var zoomStart = null;
  var suppressClickUntil = 0;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function findCardMeta(id) {
    var data = window.SGData;
    if (!data || !id) return null;
    var list = data.cards || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function isRedSuit(suit) {
    return suit === '♥' || suit === '♦';
  }

  function showCardZoom(node) {
    if (!node || document.querySelector('.card-zoom')) return;
    var id = node.getAttribute('data-card-id');
    var meta = findCardMeta(id) || {};
    var type = node.getAttribute('data-card-type') || meta.type || 'event';
    var typeName = meta.typeName ||
      (type === 'event' ? '特殊事件' : type === 'function' ? '功能牌' : type === 'equipment' ? '装备牌' : '基本牌');
    var name = node.getAttribute('data-card-name') || meta.name || '未知卡牌';
    var effect = node.getAttribute('data-card-effect') || meta.effect || '暂无效果说明。';
    var suit = node.getAttribute('data-card-suit') || meta.suit ||
      (meta.faces && meta.faces[0] ? meta.faces[0][0] : '◇');
    var rank = node.getAttribute('data-card-rank') || meta.rankLabel ||
      (meta.faces && meta.faces[0] ? meta.faces[0][1] : '');

    var root = document.createElement('div');
    root.className = 'card-zoom';
    root.innerHTML =
      '<div class="card-zoom__veil" data-zoom-close></div>' +
      '<article class="card-zoom__card card-zoom__card--' + escapeHtml(type) + '" role="dialog" ' +
        'aria-modal="true" aria-label="' + escapeHtml(name + ' 的卡牌效果') + '">' +
        '<div class="card-zoom__corner" data-suit="' + (isRedSuit(suit) ? 'red' : 'black') + '">' +
          '<b>' + escapeHtml(suit) + '</b><i>' + escapeHtml(rank) + '</i>' +
        '</div>' +
        '<div class="card-zoom__main">' +
          '<div class="card-zoom__head">' +
            '<span class="card-zoom__name">' + escapeHtml(name) + '</span>' +
            '<span class="card-zoom__type">' + escapeHtml(typeName) + '</span>' +
          '</div>' +
          '<div class="card-zoom__effect">' + escapeHtml(effect) + '</div>' +
        '</div>' +
        '<button class="card-zoom__close" type="button" data-zoom-close aria-label="关闭">×</button>' +
      '</article>';
    document.body.appendChild(root);
    document.body.classList.add('card-zoom-open');
    suppressClickUntil = Date.now() + 420;
  }

  function closeCardZoom() {
    var root = document.querySelector('.card-zoom');
    if (root) root.remove();
    document.body.classList.remove('card-zoom-open');
    suppressClickUntil = Date.now() + 180;
  }

  function clearZoomPress() {
    if (zoomTimer) {
      window.clearTimeout(zoomTimer);
      zoomTimer = 0;
    }
    zoomStart = null;
  }

  document.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    var node = event.target && event.target.closest ? event.target.closest('[data-card-id]') : null;
    if (!node || (node.closest && node.closest('.card-zoom'))) return;
    clearZoomPress();
    zoomStart = { x: event.clientX, y: event.clientY, node: node };
    zoomTimer = window.setTimeout(function () {
      zoomTimer = 0;
      var start = zoomStart;
      zoomStart = null;
      if (start) showCardZoom(start.node);
    }, ZOOM_DELAY_MS);
  }, true);

  document.addEventListener('pointermove', function (event) {
    if (!zoomStart) return;
    if (Math.abs(event.clientX - zoomStart.x) > 10 || Math.abs(event.clientY - zoomStart.y) > 10) {
      clearZoomPress();
    }
  }, true);

  document.addEventListener('pointerup', clearZoomPress, true);
  document.addEventListener('pointercancel', clearZoomPress, true);

  document.addEventListener('click', function (event) {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    var close = event.target && event.target.closest ? event.target.closest('[data-zoom-close]') : null;
    if (close) {
      event.preventDefault();
      closeCardZoom();
    }
  }, true);

  document.addEventListener('contextmenu', function (event) {
    var node = event.target && event.target.closest ? event.target.closest('[data-card-id]') : null;
    if (node) event.preventDefault();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.querySelector('.card-zoom')) closeCardZoom();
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
