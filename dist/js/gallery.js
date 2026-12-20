(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var data = window.SGData;
    if (!data) return;

    var SET_CLASS = {
      '基础': 'basic',
      '三国杀-标准': 'sanguo-standard',
      '三国杀-军争': 'sanguo-junzhang',
      'DeadCells': 'deadcells',
      'Minecraft': 'minecraft',
      'ProjectMoon': 'projectmoon',
      'DeltaForce': 'deltaforce',
      'Meme-前现代': 'memepre',
      'Meme-后现代': 'memepost',
      'Undertale': 'undertale',
      'Vocaloid': 'vocaloid',
      '三体': 'santi',
      'CounterStrike': 'counterstrike',
      '基础事件-良性': 'event-good',
      '基础事件-恶性': 'event-bad'
    };

    var EXPANSION_SETS = [
      'CounterStrike', 'DeadCells', 'DeltaForce', 'Meme-前现代', 'Meme-后现代', 'Minecraft',
      'ProjectMoon', 'Undertale', 'Vocaloid', '三体', '三国杀-标准', '三国杀-军争'
    ];

    var cardHost = document.getElementById('cardCatalog');
    if (cardHost) {
      cardHost.innerHTML = data.cards.map(function (card) {
        var countText = card.type === 'event'
          ? (card.durationLabel || (card.rounds + ' 轮'))
          : card.id === 'gousheng' ? '特殊获取' : (card.count ? '×' + card.count : '尚未加入');
        var setKey = SET_CLASS[card.set] || 'basic';
        var typeTag = card.type === 'basic' ? 'tag--soft' : (card.type === 'event' ? 'tag--gold' : 'tag--red');
        return (
          '<article class="catalog-card' + (card.placeholder ? ' catalog-card--soon' : '') +
            (card.type === 'event' ? ' catalog-card--event' : '') +
            '" data-type="' + card.type + '" data-set="' + card.set + '">' +
            '<div class="catalog-card__face">' +
              data.cardFace(card) +
              '<span class="catalog-card__count">' + countText + '</span>' +
            '</div>' +
            '<div class="catalog-card__body">' +
              '<div class="catalog-card__meta">' +
                '<span class="catalog-card__name">' + card.name + '</span>' +
                '<span class="catalog-card__tags">' +
                  '<span class="tag tag--set tag--set-' + setKey + '">' + card.set + '</span>' +
                  '<span class="tag ' + typeTag + '">' + card.typeName + '</span>' +
                '</span>' +
              '</div>' +
              '<p class="catalog-card__effect">' + card.effect + '</p>' +
              (card.saying ? '<p class="catalog-card__saying">“' + card.saying + '”</p>' : '') +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    var summary = document.getElementById('deckSummary');
    if (summary) {
      var basic = data.basicCards.reduce(function (sum, c) { return sum + c.count; }, 0);
      var fn = data.functionCards.reduce(function (sum, c) { return sum + c.count; }, 0);
      var equip = data.equipmentCards.reduce(function (sum, c) { return sum + c.count; }, 0);
      var pct = function (n) { return data.deckSize ? (n / data.deckSize) * 100 : 0; };
      var setCounts = EXPANSION_SETS.map(function (set) {
        var n = data.cards.filter(function (c) { return c.set === set; }).length;
        return set + ' ' + n + ' 种';
      }).join(' · ');
      summary.innerHTML =
        '<div class="deck-summary__main"><strong>牌堆 ' + data.deckSize + ' 张 · 三类独立</strong>' +
          '<span>基本牌 ' + basic + ' · 功能牌 ' + fn + ' · 装备牌 ' + equip + ' · 扩展卡组：' + setCounts + '</span></div>' +
        '<div class="deck-summary__stats">' +
          '<span>基本牌 <b>' + basic + '</b></span>' +
          '<span>功能牌 <b>' + fn + '</b></span>' +
          '<span>装备牌 <b>' + equip + '</b></span>' +
        '</div>' +
        '<span class="deck-summary__bar" aria-hidden="true">' +
          '<i class="deck-summary__seg deck-summary__seg--basic" style="width:' + pct(basic) + '%"></i>' +
          '<i class="deck-summary__seg deck-summary__seg--function" style="width:' + pct(fn) + '%"></i>' +
          '<i class="deck-summary__seg deck-summary__seg--equipment" style="width:' + pct(equip) + '%"></i>' +
        '</span>';
    }

    function fillCount(key, value) {
      var el = document.querySelector('[data-count="' + key + '"]');
      if (el) el.textContent = value;
    }

    fillCount('type-all', data.cards.length);
    ['basic', 'function', 'equipment', 'event'].forEach(function (type) {
      fillCount('type-' + type, data.cards.filter(function (c) { return c.type === type; }).length);
    });
    fillCount('set-all', data.cards.length);
    ['基础'].concat(EXPANSION_SETS, ['基础事件-良性', '基础事件-恶性']).forEach(function (set) {
      fillCount('set-' + set, data.cards.filter(function (c) { return c.set === set; }).length);
    });

    var activeType = 'all';
    var activeSet = 'all';
    var allCards = Array.prototype.slice.call(document.querySelectorAll('.catalog-card'));

    function applyFilters() {
      allCards.forEach(function (card) {
        var typeOk = activeType === 'all' || card.getAttribute('data-type') === activeType;
        var setOk = activeSet === 'all' || card.getAttribute('data-set') === activeSet;
        card.hidden = !(typeOk && setOk);
      });
    }

    function bindFilterButtons(selector, attr, onChange) {
      var buttons = Array.prototype.slice.call(document.querySelectorAll(selector));
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute(attr);
          buttons.forEach(function (other) {
            other.classList.toggle('is-active', other === btn);
            other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
          });
          onChange(key);
        });
      });
    }

    bindFilterButtons('[data-filter]', 'data-filter', function (key) {
      activeType = key;
      applyFilters();
    });
    bindFilterButtons('[data-set-filter]', 'data-set-filter', function (key) {
      activeSet = key;
      applyFilters();
    });
  });
})();
