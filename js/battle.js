(function () {
  'use strict';

  var D = window.SGData;
  var SG = window.SG;

  if (!D || !SG) return;

  var AI_NAMES = ['人机1', '人机2', '人机3', '人机4', '人机5', '人机6', '人机7', '人机8'];
  var COUNT_TEXT = { 2: '双人', 3: '三人', 4: '四人', 5: '五人', 6: '六人', 7: '七人', 8: '八人' };
  var PHASE_TEXT = {
    idle: '待入局',
    prepare: '开始阶段',
    draw: '开始阶段',
    play: '行动阶段',
    discard: '弃牌阶段',
    end: '结束阶段',
    over: '对局结束'
  };

  var els = {
    seats: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return document.getElementById('seat-' + i); }),
    table: document.getElementById('table'),
    seatStrip: document.getElementById('seatStrip'),
    boardTurn: document.getElementById('boardTurn'),
    boardPhase: document.getElementById('boardPhase'),
    boardHint: document.getElementById('boardHint'),
    duelInfo: document.getElementById('duelInfo'),
    duelLead: document.getElementById('duelLead'),
    duelFollow: document.getElementById('duelFollow'),
    duelCard: document.getElementById('duelCard'),
    duelReply: document.getElementById('duelReply'),
    duelArrow: document.getElementById('duelArrow'),
    duelDamage: document.getElementById('duelDamage'),
    duelState: document.getElementById('duelState'),
    basicLabel: document.getElementById('basicLabel'),
    functionLabel: document.getElementById('functionLabel'),
    equipmentLabel: document.getElementById('equipmentLabel'),
    discardTop: document.getElementById('discardTop'),
    phasePill: document.getElementById('phasePill'),
    roundChip: document.getElementById('roundChip'),
    deckChip: document.getElementById('deckChip'),
    aliveChip: document.getElementById('aliveChip'),
    logState: document.getElementById('logState'),
    logList: document.getElementById('logList'),
    hand: document.getElementById('hand'),
    handPrompt: document.getElementById('handPrompt'),
    handInfo: document.getElementById('handInfo'),
    handBar: document.querySelector('.hand-bar'),
    cancelBtn: document.getElementById('cancelBtn'),
    confirmBtn: document.getElementById('confirmBtn'),
    endBtn: document.getElementById('endBtn'),
    satLabel: document.getElementById('satLabel'),
    healBtn: document.getElementById('healBtn'),
    drawBasicBtn: document.getElementById('drawBasicBtn'),
    setupOverlay: document.getElementById('setupOverlay'),
    setupEyebrow: document.getElementById('setupEyebrow'),
    setupTitle: document.getElementById('setupTitle'),
    setupPreview: document.getElementById('setupPreview'),
    countBtns: Array.prototype.slice.call(document.querySelectorAll('.count-opt')),
    nameInput: document.getElementById('battleName'),
    startBtn: document.getElementById('startBattleBtn'),
    setupHint: document.getElementById('setupHint'),
    resultOverlay: document.getElementById('resultOverlay'),
    resultCard: document.getElementById('resultCard'),
    resultSeal: document.getElementById('resultSeal'),
    resultEyebrow: document.getElementById('resultEyebrow'),
    resultTitle: document.getElementById('resultTitle'),
    resultSub: document.getElementById('resultSub'),
    resultStats: document.getElementById('resultStats'),
    againBtn: document.getElementById('againBtn'),
    pickPanel: document.getElementById('pickPanel'),
    pickEyebrow: document.getElementById('pickEyebrow'),
    pickTitle: document.getElementById('pickTitle'),
    pickSub: document.getElementById('pickSub'),
    pickCards: document.getElementById('pickCards'),
    pickCount: document.getElementById('pickCount'),
    pickConfirm: document.getElementById('pickConfirm'),
    pickCancel: document.getElementById('pickCancel'),
    inlineActions: document.getElementById('inlineActions'),
    eventStrip: document.getElementById('eventStrip'),
    aiLoader: document.getElementById('aiLoader'),
    aiLoaderText: document.getElementById('aiLoaderText'),
    optEvents: document.getElementById('optEvents'),
    optEventChance: document.getElementById('optEventChance'),
    optTruce: document.getElementById('optTruce'),
    optTruceRounds: document.getElementById('optTruceRounds')
  };

  var state = {
    players: [],
    playerCount: 3,
    seatEls: [],
    decks: { basic: [], function: [], equipment: [] },
    discard: [],
    log: [],
    turn: 0,
    round: 1,
    turnSeq: 0,
    phase: 'idle',
    started: false,
    over: false,
    busy: false,
    mode: 'idle',
    selectedUid: null,
    playPicks: [],
    targetSet: new Set(),
    discardPick: new Set(),
    discardNeed: 0,
    discardLimit: 0,
    discardResolve: null,
    craftOffer: null,
    functionPlay: null,
    pick: null,
    dyingResolve: null,
    pending: null,
    duel: null,
    kills: 0,
    duels: 0,
    hint: '',
    aiActAt: 0,
    frenzyOwner: null,
    events: [],
    settings: {
      naturalEvents: false,
      eventChance: 0.03,
      truce: false,
      truceRounds: 1
    }
  };

  var EVENT_META = {};
  (D.eventCards || []).forEach(function (meta) { EVENT_META[meta.id] = meta; });

  var EVENT_ROUND_LABEL = { 1: '1 轮', 2: '2 轮', 3: '3 轮', 4: '4 轮' };

  var SUIT_TO_BASIC = { '♠': 'sha', '♣': 'sha', '♥': 'shan', '♦': 'fang' };

  var AVATAR_TONES = ['red', 'blue', 'green', 'amber'];

  /* ---------------- 像素图标（与联机页共用） ---------------- */

  var mcIcon = SG.mcIcon;
  var mcVitalGroup = SG.mcVitalGroup;

  /* ---------------- 基础工具 ---------------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function motionFactor() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0.2;
    var raw = getComputedStyle(document.documentElement).getPropertyValue('--site-motion');
    var val = parseFloat(raw);
    return isNaN(val) ? 1 : val;
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms * motionFactor());
    });
  }

  var AI_RESPONSE_GAP = 2000;

  function aiResponsePause(gap) {
    var g = gap || AI_RESPONSE_GAP;
    var waitMs = Math.max(g, (state.aiActAt || 0) + g - Date.now());
    return new Promise(function (resolve) {
      window.setTimeout(resolve, waitMs);
    });
  }

  function markAIAction() {
    state.aiActAt = Date.now();
  }

  function aiPace() {
    return aiResponsePause().then(function () { markAIAction(); });
  }

  function setHint(text) { state.hint = text || ''; }

  function human() { return state.players[0]; }

  function isHumanTurn() {
    return state.started && !state.over && state.players[state.turn] === human();
  }

  function selectedCard() {
    var p = human();
    if (!p) return null;
    return p.hand.find(function (card) { return card.uid === state.selectedUid; }) || null;
  }

  function cardDamage(card) {
    return card.damage || D.damageForPoint(card.point || 0);
  }

  function cardLabel(card) {
    return '【' + card.name + '·' + card.rankLabel + '】';
  }

  function duelAttackPoint(d) {
    if (!d || !d.attack) return 0;
    if (d.weapon === 'zuolian' && d.weaponOwner === d.lead && d.attack.id === 'sha') {
      return Math.max(d.attack.point, 11);
    }
    return d.attack.point;
  }

  function duelAttackLabel(d) {
    if (!d || !d.attack) return '【杀】';
    var label = cardLabel(d.attack);
    var point = duelAttackPoint(d);
    if (point !== d.attack.point) {
      label += '（视为 ' + (point >= 13 ? 'K' : point >= 12 ? 'Q' : 'J') + '）';
    }
    return label;
  }

  function duelPlayedCount(d, player) {
    if (!d || !d.played || !player) return 0;
    return d.played[player.index] || 0;
  }

  function zhongchuiBonus(d) {
    if (!d || !d.attack) return 0;
    var attacker = state.players[d.lead];
    var defender = state.players[d.follow];
    if (!attacker || !defender) return 0;
    if (!equipmentActive(attacker, defender, 'zhongchui')) return 0;
    return Math.max(0, duelPlayedCount(d, attacker) - 1);
  }

  function markDuelPlayed(player) {
    var d = state.duel;
    if (!d || !player) return;
    if (!d.played) d.played = {};
    d.played[player.index] = (d.played[player.index] || 0) + 1;
  }

  function duelAttackDamage(d) {
    if (!d || !d.attack) return 0;
    var attacker = state.players[d.lead];
    var defender = state.players[d.follow];
    if (!attacker) return cardDamage(d.attack);
    var amount = D.damageForPoint(duelAttackPoint(d));
    if (d.antimatter && d.antimatter[attacker.index] &&
        effIdOf(attacker, d.attack) === 'sha' && effSuitOf(attacker, d.attack) === '♠') {
      amount = 3;
    }
    if (d.weapon === 'youlian' && d.weaponOwner === attacker.index) {
      amount += 1;
      if (attacker.usedLeftThisTurn) amount += 1;
    }
    amount += attacker.duelDamageBonus || 0;
    if (attacker.frenzy) amount += 2;
    amount += zhongchuiBonus(d);
    if (equipmentActive(attacker, defender, 'zuzhou')) amount = 5;
    return amount;
  }

  function duelDamageOutcome(d) {
    var base = duelAttackDamage(d);
    var notes = [];
    var defender = d ? state.players[d.follow] : null;
    if (!defender) return { base: base, amount: base, notes: notes };
    var zhong = zhongchuiBonus(d);
    if (zhong > 0) notes.push('【重锤】+' + zhong);
    if (d.iceShield && d.iceShield[defender.index]) {
      notes.push('【冰铠甲】免伤');
      return { base: base, amount: 0, notes: notes };
    }
    var amount = base;
    if (hasEquipped(defender, 'shile')) {
      if (amount <= 2) {
        notes.push('【失乐园】吸收');
        return { base: base, amount: 0, notes: notes };
      }
      amount -= 1;
      notes.push('【失乐园】−1');
    }
    if (hasEquipped(defender, 'liutao')) {
      amount -= 1;
      notes.push('【六套】−1');
    }
    return { base: base, amount: Math.max(0, amount), notes: notes };
  }

  function duelDamageText(d) {
    var info = duelDamageOutcome(d);
    var noteText = info.notes.length ? '（' + info.notes.join('、') + '）' : '';
    if (info.amount === info.base) return '不接将受 ' + info.base + ' 点伤害' + noteText;
    if (info.amount <= 0) {
      return '不接本应受 ' + info.base + ' 点伤害，但会被' + info.notes.join('、') + '抵消';
    }
    return '不接将受 ' + info.amount + ' 点伤害（基础 ' + info.base + '，' + info.notes.join('、') + '）';
  }

  function nextAliveIndex(from) {
    for (var step = 1; step <= state.players.length; step += 1) {
      var idx = (from + step) % state.players.length;
      if (state.players[idx].alive) return idx;
    }
    return from;
  }

  function nextTurnIndex(from) {
    var pending = state.players.find(function (q) { return q.alive && q.pendingExtraTurn; });
    if (pending) {
      pending.pendingExtraTurn = false;
      addLog('<b>' + esc(pending.name) + '</b> 的【T公司协议】生效，插入一个额外回合。', 'system');
      return pending.index;
    }
    return nextAliveIndex(from);
  }

  /* ---------------- 日志 ---------------- */

  function addLog(html, type) {
    state.log.push({ html: html, type: type || 'play' });
    if (state.log.length > 180) state.log.shift();
    renderLog();
  }

  function renderLog() {
    if (!els.logList) return;
    els.logList.innerHTML = state.log.map(function (entry) {
      return '<li class="log-item log-item--' + entry.type + '">' + entry.html + '</li>';
    }).join('');
    els.logList.scrollTop = els.logList.scrollHeight;
  }

  function showBoardFx(html, tone) {
    if (!state.started) return;
    var host = document.getElementById('board');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'board-fx board-fx--' + (tone || 'play');
    el.innerHTML = html;
    host.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1400 * Math.max(0.3, motionFactor()));
  }

  /* ---------------- 特殊事件 ---------------- */

  function eventActive(id) {
    return state.events.find(function (e) { return e.id === id; }) || null;
  }

  function truceRoundsLeft() {
    if (!state.settings.truce) return 0;
    return Math.max(0, state.settings.truceRounds - state.round + 1);
  }

  function eventRemaining(e) {
    return Math.max(0, e.endRound - state.round);
  }

  function duelBlockReason(player) {
    if (eventActive('zhian')) return '【治安】期间不能进行拼点';
    if (truceRoundsLeft() > 0) {
      return '开局休战：前 ' + state.settings.truceRounds + ' 轮不能进行需要选定目标的行动';
    }
    if (player && player.blackDomain) return '【黑域】生效中：直到你的下个回合开始前不能进行拼点';
    return '';
  }

  function targetActionBlocked() {
    return truceRoundsLeft() > 0;
  }

  function canBeDuelTarget(q) {
    if (!q || !q.alive || q.blackDomain) return false;
    if (eventActive('zhian')) return false;
    if (truceRoundsLeft() > 0) return false;
    return true;
  }

  function spawnEvent(id, sourceLabel) {
    var meta = EVENT_META[id];
    if (!meta) return false;
    var existing = eventActive(id);
    if (existing) {
      existing.startRound = state.round;
      existing.endRound = state.round + meta.rounds;
      addLog('特殊事件 <b>【' + meta.name + '】</b> 的持续时间被刷新（' + meta.durationLabel + '）。', 'event');
      renderAll();
      return true;
    }
    state.events.push({
      id: id,
      name: meta.name,
      rounds: meta.rounds,
      startRound: state.round,
      endRound: state.round + meta.rounds
    });
    addLog((sourceLabel ? sourceLabel + '，' : '') + '场上出现特殊事件 <b>【' + meta.name + '】</b>：' +
      meta.effect, 'event');
    setHint('特殊事件【' + meta.name + '】生效：' + meta.effect);
    showBoardFx('特殊事件 · ' + meta.name, 'event');
    renderAll();
    return true;
  }

  function spawnRandomEvent(sourceLabel) {
    var pool = (D.eventCards || []).filter(function (meta) { return !eventActive(meta.id); });
    if (!pool.length) pool = (D.eventCards || []).slice();
    if (!pool.length) return null;
    var meta = pool[Math.floor(Math.random() * pool.length)];
    spawnEvent(meta.id, sourceLabel);
    return meta;
  }

  async function erosionTrigger(player, what) {
    if (!player || !player.alive || !eventActive('qinshi')) return;
    player.maxHp -= 1;
    player.erosionLoss = (player.erosionLoss || 0) + 1;
    if (player.hp > player.maxHp) player.hp = player.maxHp;
    addLog('<b>' + esc(player.name) + '</b> 因' + what + '触发【侵蚀】，扣除 1 点血量上限（上限 ' +
      Math.max(0, player.maxHp) + '，血量 ' + Math.max(0, player.hp) + '）。', 'event');
    renderAll();
    await wait(320);
    if (state.over) return;
    if (player.maxHp <= 0) {
      addLog('<b>' + esc(player.name) + '</b> 的血量上限归零，被【侵蚀】直接抹除。', 'damage');
      await killPlayer(player, null);
      return;
    }
    if (player.hp <= 0) {
      var survived = await resolveDying(player, null);
      if (!survived) await killPlayer(player, null);
    }
  }

  function expireEvents() {
    if (!state.events.length) return;
    var kept = [];
    state.events.forEach(function (e) {
      if (state.round < e.endRound) { kept.push(e); return; }
      if (e.id === 'qinshi') {
        state.players.forEach(function (q) {
          if (!q.erosionLoss) return;
          q.maxHp += q.erosionLoss;
          q.erosionLoss = 0;
          addLog('<b>' + esc(q.name) + '</b> 的血量上限随【侵蚀】结束而恢复（' + q.maxHp + '）。', 'heal');
        });
      }
      addLog('特殊事件【' + e.name + '】结束。', 'event');
    });
    state.events = kept;
  }

  function renderEvents() {
    if (!els.eventStrip) return;
    var chips = state.events.map(function (e) {
      var meta = EVENT_META[e.id];
      return '<span class="event-chip event-chip--' + e.id + '"' +
        ' data-card-id="' + e.id + '" data-card-type="event" data-card-name="' + esc(e.name) + '"' +
        ' data-card-effect="' + esc(meta ? meta.effect : '') + '"' +
        ' title="' + esc(meta ? meta.effect : '') + '">' +
        '<b>' + esc(e.name) + '</b><i>余 ' + eventRemaining(e) + ' 轮</i></span>';
    });
    var truce = truceRoundsLeft();
    if (truce > 0) {
      chips.push('<span class="event-chip event-chip--truce" title="开局休战：前 ' + state.settings.truceRounds +
        ' 轮无法进行需要选定目标的行动"><b>休战</b><i>余 ' + truce + ' 轮</i></span>');
    }
    els.eventStrip.hidden = !chips.length;
    els.eventStrip.innerHTML = chips.length
      ? '<span class="board__events-label">生效事件</span>' + chips.join('')
      : '';
  }

  /* ---------------- 花色映射 ---------------- */

  function effSuitOf(player, card) {
    if (player && player.suitMap && card.type === 'basic' && card.suit === player.suitMap.from) {
      return player.suitMap.to;
    }
    return card.suit;
  }

  function effIdOf(player, card) {
    if (player && player.suitMap && card.type === 'basic' && card.suit === player.suitMap.from) {
      return SUIT_TO_BASIC[player.suitMap.to] || card.id;
    }
    return card.id;
  }

  function applySuitMark(target, pair, owner) {
    if (!target || !pair) return;
    target.suitMap = { from: pair[0], to: pair[1] };
    addLog('<b>' + esc(owner.name) + '</b> 对 <b>' + esc(target.name) + '</b> 使用【思想钢印】：本回合其手牌中的 ' +
      pair[0] + ' 均视为 ' + pair[1] + '。', 'play');
  }

  function seatCast(index) {
    var seat = els.seats[index];
    if (!seat) return;
    seat.classList.remove('is-cast');
    void seat.offsetWidth;
    seat.classList.add('is-cast');
  }

  /* ---------------- 牌堆与玩家 ---------------- */

  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }

  function buildBasicDeck() {
    var deck = [];
    D.SUITS.forEach(function (suit) {
      D.RANKS.forEach(function (rank) {
        var point = rank.point;
        var effect;
        if (suit.id === 'sha') {
          effect = '杀：先手打出。' + D.damageForPoint(point) + ' 点伤害，需要更大的牌接。';
        } else if (suit.id === 'shan') {
          effect = '闪：接牌后免除伤害，先手可继续出杀。';
        } else {
          effect = '防：接牌后免除伤害并获得先手，对方可出闪夺回。';
        }
        deck.push({
          uid: uid(),
          id: suit.id,
          name: suit.name,
          type: 'basic',
          typeName: '基本牌',
          suit: suit.suit,
          rankLabel: rank.label,
          point: point,
          damage: D.damageForPoint(point),
          effect: effect
        });
      });
    });
    return shuffle(deck);
  }

  function buildSpecialDeck(type) {
    var metas = type === 'function' ? D.functionCards : D.equipmentCards;
    var deck = [];
    metas.forEach(function (meta) {
      meta.faces.forEach(function (face) {
        deck.push({
          uid: uid(),
          id: meta.id,
          name: meta.name,
          type: meta.type,
          typeName: meta.typeName,
          set: meta.set,
          suit: face[0],
          rankLabel: face[1],
          point: D.pointForRank(face[1]),
          effect: meta.effect
        });
      });
    });
    return shuffle(deck);
  }

  function buildDecks() {
    return {
      basic: buildBasicDeck(),
      function: buildSpecialDeck('function'),
      equipment: buildSpecialDeck('equipment')
    };
  }

  function makeTokenCard(id) {
    var metas = D.functionCards.concat(D.equipmentCards);
    var meta = null;
    for (var i = 0; i < metas.length; i += 1) {
      if (metas[i].id === id) { meta = metas[i]; break; }
    }
    if (!meta) return null;
    var face = meta.faces && meta.faces[0] ? meta.faces[0] : null;
    var suit = meta.suit || (face ? face[0] : '◇');
    var rankLabel = meta.rankLabel || (face ? face[1] : '—');
    return {
      uid: uid(),
      id: meta.id,
      name: meta.name,
      type: meta.type,
      typeName: meta.typeName,
      set: meta.set,
      suit: suit,
      rankLabel: rankLabel,
      point: D.pointForRank(rankLabel),
      effect: meta.effect,
      token: true
    };
  }

  function makePlayer(index, name) {
    return {
      index: index,
      name: name,
      hp: D.maxHp,
      maxHp: D.maxHp,
      satiety: D.maxSatiety,
      maxSatiety: D.maxSatiety,
      basicDrawsUsed: 0,
      hand: [],
      equipment: null,
      offhand: null,
      duelDamageBonus: 0,
      usedLeftThisTurn: false,
      skipNextPlay: false,
      frenzy: false,
      frenzyDeaths: 0,
      pebbleTurns: 0,
      sweetCurse: false,
      timiTurn: -1,
      blackDomain: false,
      suitMap: null,
      erosionLoss: 0,
      pendingExtraTurn: false,
      skipWholeTurn: false,
      noCraftNoSatDraw: false,
      revealHandTurn: false,
      jelly: false,
      alive: true,
      isHuman: index === 0,
      rank: 0,
      dueledTargets: new Set()
    };
  }

  function recycleDeck(type) {
    var pool = state.discard.filter(function (card) {
      return card.type === type && card.id !== 'gousheng' && !card.token;
    });
    if (!pool.length) return false;
    state.discard = state.discard.filter(function (card) { return card.type !== type; });
    state.decks[type] = shuffle(state.decks[type].concat(pool));
    addLog(D.TYPE_LABEL[type] + '弃牌已洗回对应牌堆。', 'system');
    return true;
  }

  function drawCards(player, type, count) {
    var drawn = 0;
    for (var i = 0; i < count; i += 1) {
      if (!state.decks[type].length && !recycleDeck(type)) break;
      player.hand.push(state.decks[type].pop());
      drawn += 1;
    }
    return drawn;
  }

  function removeCard(player, card) {
    var idx = player.hand.indexOf(card);
    if (idx >= 0) player.hand.splice(idx, 1);
  }

  function handCountOfType(player, type) {
    return player.hand.filter(function (card) { return card.type === type; }).length;
  }

  function cardWeight(card) {
    if (card.type === 'equipment') return 4;
    if (card.type === 'function') return 2;
    return 1;
  }

  function handWeight(hand) {
    return hand.reduce(function (sum, card) { return sum + cardWeight(card); }, 0);
  }

  function discardWeightLimit(player) {
    return Math.max(0, player.hp) + 6;
  }

  function discardObligation(player) {
    var capacity = Math.max(0, handWeight(player.hand) - discardWeightLimit(player));
    var disposable = handWeight(player.hand.filter(function (card) { return card.id !== 'gousheng'; }));
    return Math.min(capacity, disposable);
  }

  function cardCountOf(player) {
    return player.hand.length + (player.equipment ? 1 : 0) + (player.offhand ? 1 : 0);
  }

  function equipmentList(player) {
    var list = [];
    if (player.equipment) list.push({ card: player.equipment, slot: 'equipment' });
    if (player.offhand) list.push({ card: player.offhand, slot: 'offhand' });
    return list;
  }

  function pushEquipmentEntries(owner, entries) {
    equipmentList(owner).forEach(function (entry) {
      entries.push({ card: entry.card, equipment: true, slot: entry.slot });
    });
  }

  function hasEquipped(player, id) {
    if (eventActive('cibao')) return false;
    return !!player && equipmentList(player).some(function (entry) { return entry.card.id === id; });
  }

  function canHealHp(player) {
    return !hasEquipped(player, 'shile');
  }

  function isPreDuelOnly(card) {
    if (!card || card.type !== 'function') return false;
    return card.id === 'bingkai' || card.id === 'dunpai' || card.id === 'lianlian' || card.id === 'fanwuzi';
  }

  function isClaw(card) {
    return !!card && (card.id === 'zuolian' || card.id === 'youlian');
  }

  function duelLabel(card) {
    return card ? '【' + card.name + '·' + card.rankLabel + '】' : '【杀】';
  }

  function discardCard(card) {
    state.discard.push(card);
  }

  function deckAvailable(type) {
    if (state.decks[type] && state.decks[type].length) return true;
    return state.discard.some(function (card) { return card.type === type; });
  }

  function canActNow() {
    return state.started && !state.over && !state.busy && isHumanTurn() &&
      state.phase === 'play' && !state.duel && state.mode === 'play';
  }

  /* ---------------- 渲染 ---------------- */

  function renderAll() {
    renderTop();
    renderSeats();
    renderBoard();
    renderHand();
    renderInlineActions();
    updateControls();
    syncTimer();
  }

  function renderTop() {
    if (!state.started) {
      els.phasePill.innerHTML = '<span class="phase-pill__dot"></span>等待开局';
      els.phasePill.classList.remove('is-ai');
      els.roundChip.textContent = '第 1 轮';
      els.deckChip.textContent = '基本 ' + D.basicDeckSize + ' · 功能 ' + D.functionDeckSize + ' · 装备 ' + D.equipmentDeckSize;
      els.aliveChip.textContent = '存活 ' + (state.playerCount || 3);
      els.logState.textContent = '未开局';
      return;
    }
    var p = state.players[state.turn];
    var alive = state.players.filter(function (q) { return q.alive; }).length;
    els.phasePill.innerHTML = '<span class="phase-pill__dot"></span>' + (PHASE_TEXT[state.phase] || '对局中');
    els.phasePill.classList.toggle('is-ai', !!p && !p.isHuman && !state.over);
    els.roundChip.textContent = state.over ? '对局结束' : '第 ' + state.round + ' 轮';
    els.deckChip.textContent = '基本 ' + state.decks.basic.length + ' · 功能 ' + state.decks.function.length +
      ' · 装备 ' + state.decks.equipment.length;
    els.aliveChip.textContent = '存活 ' + alive;
    els.logState.textContent = state.over ? '已结束' : (p && p.isHuman ? '你的回合' : (p ? p.name + ' 行动' : '对局中'));
  }

  function seatHandBacks(count) {
    if (!count) return '';
    var shown = Math.min(count, 8);
    var html = '';
    for (var i = 0; i < shown; i += 1) html += '<i class="seat-mini-back"></i>';
    if (count > shown) html += '<em class="seat-mini-more">+' + (count - shown) + '</em>';
    return '<div class="seat__backs" aria-label="手牌 ' + count + ' 张">' + html + '</div>';
  }

  function renderSeats() {
    state.seatEls.forEach(function (seat, idx) {
      if (!seat) return;
      var p = state.players[idx];
      if (!p) {
        seat.innerHTML = '';
        return;
      }
      var targetable = (state.mode === 'target' || state.mode === 'functionTarget') && state.targetSet.has(idx) && p.alive;
      var actionLabel = state.mode === 'functionTarget' ? '选择目标' : '发起拼点';
      var isLead = !!(state.duel && state.duel.lead === idx && p.alive);
      var isFollow = !!(state.duel && state.duel.follow === idx && p.alive);
      seat.classList.toggle('is-active', state.started && !state.over && state.turn === idx && p.alive);
      seat.classList.toggle('is-targetable', targetable);
      seat.classList.toggle('is-dead', !p.alive);
      if (targetable) {
        seat.setAttribute('role', 'button');
        seat.setAttribute('tabindex', '0');
        seat.setAttribute('aria-label', '选择 ' + p.name + ' ' + actionLabel);
      } else {
        seat.setAttribute('role', 'group');
        seat.removeAttribute('tabindex');
        seat.removeAttribute('aria-label');
      }

      var hpDots = mcVitalGroup('heart', Math.max(0, p.hp), p.maxHp, '血量') +
        mcVitalGroup('drumstick', p.satiety, p.maxSatiety, '饱食度');

      var flag = '';
      if (isLead) flag = '<span class="seat__flag">先手</span>';
      else if (isFollow) flag = '<span class="seat__flag seat__flag--muted">后手</span>';
      else if (state.started && !state.over && state.turn === idx && p.alive) flag = '<span class="seat__flag">回合中</span>';

      var equipEntries = equipmentList(p);
      var statusText = [];
      if (p.blackDomain) statusText.push('黑域 · 免战');
      if (p.suitMap) statusText.push(p.suitMap.from + ' 视为 ' + p.suitMap.to);
      if (eventActive('cibao') && equipEntries.length) statusText.push('装备失效');
      if (p.skipNextPlay) statusText.push('将跳行动');
      if (p.noCraftNoSatDraw) statusText.push('脑蚀 · 禁整备摸牌');
      if (p.jelly) statusText.push('水母病 · 不受限');
      if (p.revealHandTurn) {
        statusText.push('明牌 · ' + (p.hand.length
          ? p.hand.map(function (c) { return (c.suit || '◇') + (c.rankLabel || '?'); }).join(' ')
          : '无手牌'));
      }
      var statusLine = statusText.length ? statusText.join(' · ') : '';
      var equipHtml;
      if (equipEntries.length) {
        equipHtml = '<div class="seat__equip">' +
          equipEntries.map(function (entry) {
            return '<div class="seat__equip-item" data-card-id="' + entry.card.id + '" data-card-type="' + entry.card.type + '"' +
                ' data-card-suit="' + (entry.card.suit || '◇') + '" data-card-rank="' + (entry.card.rankLabel || '') + '"' +
                ' data-card-name="' + esc(entry.card.name) + '">' +
              '<span class="seat__equip-name">' + esc(entry.card.name) +
                (entry.slot === 'offhand' ? '<i>副手</i>' : '') + '</span>' +
              '<span class="seat__equip-fx">' + esc(entry.card.effect) + '</span>' +
            '</div>';
          }).join('') +
          (statusLine ? '<div class="seat__equip-status">' + esc(statusLine) + '</div>' : '') +
        '</div>';
      } else {
        equipHtml = '<div class="seat__equip seat__equip--empty">装备 空' +
          (statusLine ? ' · ' + esc(statusLine) : '') + '</div>';
      }

      seat.innerHTML =
        '<div class="seat__avatar seat__avatar--' + AVATAR_TONES[idx % AVATAR_TONES.length] + '">' +
          '<span>' + (p.isHuman ? '你' : String(idx)) + '</span>' +
        '</div>' +
        '<div class="seat__body">' +
          '<div class="seat__name-row">' +
            '<span class="seat__name">' + esc(p.name) + (p.isHuman ? '<span class="seat__you">你</span>' : '') + '</span>' +
            '<span class="seat__tag">' + (p.isHuman ? '本机' : '电脑') + '</span>' +
          '</div>' +
          '<div class="seat__sub">' +
            '<span class="seat__hand">手牌 ' + p.hand.length + '</span>' +
            '<span class="seat__place">' + (p.alive ? (p.hp <= 0 ? '濒死' : '存活') : '第 ' + p.rank + ' 名') + '</span>' +
          '</div>' +
          (p.isHuman ? '' : seatHandBacks(p.hand.length)) +
          equipHtml +
          '<div class="seat__vitals">' + hpDots + '</div>' +
        '</div>' +
        flag +
        (!p.alive ? '<span class="seat__dead">已淘汰</span>' : (p.hp <= 0 ? '<span class="seat__dying">濒死</span>' : '')) +
        (targetable ? '<span class="seat__target">' + actionLabel + '</span>' : '');
    });
  }

  function renderDuel() {
    if (!els.duelInfo) return;
    function stampCard(el, card) {
      if (!el) return;
      if (!card) {
        ['data-card-id', 'data-card-type', 'data-card-suit', 'data-card-rank', 'data-card-name'].forEach(function (name) {
          el.removeAttribute(name);
        });
        return;
      }
      el.setAttribute('data-card-id', card.id);
      el.setAttribute('data-card-type', card.type);
      el.setAttribute('data-card-suit', card.suit || '◇');
      el.setAttribute('data-card-rank', card.rankLabel || '');
      el.setAttribute('data-card-name', card.name);
    }
    var d = state.duel;
    if (!d) {
      els.duelInfo.hidden = true;
      return;
    }
    var lead = state.players[d.lead];
    var follow = state.players[d.follow];
    els.duelInfo.hidden = false;
    if (els.duelLead) els.duelLead.textContent = lead ? lead.name : '—';
    if (els.duelFollow) els.duelFollow.textContent = follow ? follow.name : '—';
    if (els.duelCard) {
      var attackUid = d.attack ? d.attack.uid : '';
      if (els.duelCard.getAttribute('data-uid') !== attackUid) {
        els.duelCard.setAttribute('data-uid', attackUid);
        els.duelCard.innerHTML = D.cardFace(d.attack);
        stampCard(els.duelCard, d.attack);
        els.duelCard.classList.remove('is-played');
        void els.duelCard.offsetWidth;
        els.duelCard.classList.add('is-played');
      }
    }
    if (els.duelReply) {
      var replyUid = d.reply ? d.reply.uid : '';
      els.duelReply.hidden = !d.reply;
      if (els.duelReply.getAttribute('data-uid') !== replyUid) {
        els.duelReply.setAttribute('data-uid', replyUid);
        els.duelReply.innerHTML = d.reply ? D.cardFace(d.reply) : '';
        stampCard(els.duelReply, d.reply);
        if (d.reply) {
          els.duelReply.classList.remove('is-played');
          void els.duelReply.offsetWidth;
          els.duelReply.classList.add('is-played');
        }
      }
    }
    if (els.duelArrow) els.duelArrow.hidden = !d.reply;
    if (els.duelDamage) els.duelDamage.textContent = duelDamageText(d);
    if (els.duelState) {
      var waiting;
      if (state.mode === 'respond') waiting = '等待你接牌';
      else if (state.mode === 'retake') waiting = '等待你决定是否夺回先手';
      else if (state.mode === 'continue') waiting = '等待你决定是否继续出杀';
      else if (follow && !follow.isHuman) waiting = follow.name + ' 正在思考';
      else waiting = '拼点进行中';
      els.duelState.textContent = waiting;
    }
  }

  function renderBoard() {
    if (!state.started) {
      els.boardTurn.textContent = '等待开局';
      els.boardPhase.textContent = (COUNT_TEXT[state.playerCount] || '三人') + '对局';
      els.boardHint.textContent = '入座即开局：没有队友，最后存活者获胜';
      els.basicLabel.textContent = '基本 ' + D.basicDeckSize;
      els.functionLabel.textContent = '功能 ' + D.functionDeckSize;
      els.equipmentLabel.textContent = '装备 ' + D.equipmentDeckSize;
      els.discardTop.innerHTML = '<span class="pile__empty">弃牌区</span>';
      updateAiLoader(null);
      renderDuel();
      renderEvents();
      return;
    }
    var p = state.players[state.turn];
    els.boardTurn.textContent = state.over
      ? '对局结束'
      : '第 ' + state.round + ' 轮 · ' + (p && p.isHuman ? '你的回合' : (p ? p.name + ' 的回合' : ''));
    els.boardPhase.textContent = state.mode === 'respond' ? '等待接牌' :
      state.mode === 'retake' ? '先手争夺' :
      state.mode === 'continue' ? '继续出杀' :
      state.mode === 'functionTarget' ? '选择目标' :
      state.craftOffer ? '整备手牌' :
      state.mode === 'nullify' ? '反制结算' :
      state.mode === 'extra' ? '额外回合' :
      state.mode === 'preTurn' ? '回合前响应' :
      state.mode === 'dying' ? '濒死' :
      state.mode === 'pick' ? '选择卡牌' :
      (PHASE_TEXT[state.phase] || '对局中');
    els.boardHint.textContent = state.hint || '';
    els.basicLabel.textContent = '基本 ' + state.decks.basic.length;
    els.functionLabel.textContent = '功能 ' + state.decks.function.length;
    els.equipmentLabel.textContent = '装备 ' + state.decks.equipment.length;

    var top = state.discard[state.discard.length - 1];
    els.discardTop.innerHTML = top ? D.cardFace(top) : '<span class="pile__empty">弃牌区</span>';
    updateAiLoader(p);
    renderDuel();
    renderEvents();
  }

  function updateAiLoader(current) {
    if (!els.aiLoader) return;
    var busy = '';
    if (state.started && !state.over) {
      if (current && !current.isHuman && current.alive) {
        busy = current.name;
      } else if (state.duel && state.mode === 'respond') {
        var follow = state.players[state.duel.follow];
        if (follow && !follow.isHuman && follow.alive) busy = follow.name;
      }
    }
    els.aiLoader.hidden = !busy;
    if (busy && els.aiLoaderText) els.aiLoaderText.textContent = busy + ' 思考中…';
  }

  function isFangResponse(player, card) {
    if (!card) return false;
    var id = effIdOf(player, card);
    if (id === 'fang') return true;
    if (id === 'shan' && state.duel) {
      var lead = state.players[state.duel.lead];
      return equipmentActive(player, lead, 'tujidun');
    }
    return false;
  }

  function responsePointAllows(player, card, threshold, noLimit, attack) {
    if (noLimit || card.point > threshold) return true;
    if (card.point < threshold) return false;
    if (!isFangResponse(player, card)) return false;
    var lead = state.duel ? state.players[state.duel.lead] : null;
    return !!lead && !!attack && effIdOf(lead, attack) === 'sha';
  }

  function activeFunctionBlockReason(card) {
    if (!card || card.type !== 'function') return '';
    if (card.id === 'wuxie') return '【无懈可击】只能在功能牌结算时打出';
    if (card.id === 'tprot') return '【T公司协议】只能在其他玩家的行动阶段打出';
    if (isPreTurnCard(card)) return '【' + card.name + '】只能在某名玩家的回合开始前打出';
    if (isPreDuelOnly(card)) return '【' + card.name + '】只能在拼点前打出';
    if (card.id === 'gongzuotai' && handCountOfType(human(), 'basic') < 1) return '需要一张基本牌才能使用【工作台】';
    if (card.id === 'gousheng' && human().hand.filter(function (c) { return c.id === 'gousheng'; }).length >= 8) {
      return '手牌中的【狗剩】已满 8 张，不能再打出';
    }
    if (card.id === 'zhiliao' && human().hp >= human().maxHp) return '血量已满，无需使用【治疗药水】';
    if (card.id === 'zhiliao' && !canHealHp(human())) return '【失乐园】令你无法以常规方式恢复血量';
    return '';
  }

  function handCardHint(card) {
    var me = human();
    if (state.mode === 'respond' && state.pending) {
      var threshold = state.pending.threshold || state.pending.attack.point;
      if (!responsePointAllows(me, card, threshold, state.pending.noLimit, state.pending.attack)) return '';
      var cid = effIdOf(me, card);
      if (state.pending.noShaModan && cid === 'sha') return '';
      if (cid === 'sha') return '接杀 · 受1伤获先手';
      if (cid === 'shan' && state.pending.noShan) return '';
      if (cid === 'shan' && isFangResponse(me, card)) {
        return state.pending.noFang ? '' : '接闪化防 · 免伤夺先';
      }
      if (cid === 'shan') return '接闪 · 免伤';
      if (cid === 'fang') return state.pending.noFang ? '' : '接防 · 免伤夺先';
    }
    if (state.mode === 'retake') {
      if (effIdOf(me, card) !== 'shan' || (state.pending && state.pending.noShan)) return '';
      return (state.pending && state.pending.noLimit) || card.point > (state.pending ? state.pending.fang.point : 0) ? '夺回先手' : '';
    }
    if (state.mode === 'continue') {
      if (effIdOf(me, card) !== 'sha') return '';
      var need = state.pending && state.pending.threshold;
      return !state.pending || !need || card.point > need ? '继续出杀' : '';
    }
    if (state.mode === 'discard') return card.id === 'gousheng' ? '不可弃置' : '弃置';
    if (state.mode === 'nullify') return card.id === 'wuxie' ? '打出反制' : '';
    if (state.mode === 'extra') return card.id === 'tprot' ? '额外回合' : '';
    if (state.mode === 'preTurn') return isPreTurnCard(card) ? '回合前' : '';
    if (state.mode === 'duelStart') {
      if (!state.pending || state.pending.cards.indexOf(card.uid) < 0) return '';
      return duelStartHint(card, state.pending.role);
    }
    if (state.mode === 'play' || state.mode === 'target') {
      if (card.id === 'sha') {
        if (eventActive('zhian')) return '治安中';
        if (truceRoundsLeft() > 0) return '休战中';
        if (human().blackDomain) return '黑域中';
        return '发起拼点';
      }
      if (card.type === 'equipment') return eventActive('cibao') ? '磁暴·失效' : '装备';
      if (card.type === 'function') {
        if (activeFunctionBlockReason(card)) return card.id === 'wuxie' ? '待反制' : '不可打出';
        if (eventActive('cibao')) return '磁暴·失效';
        if (isPreDuelOnly(card)) return '拼点前';
        if (card.id === 'magnum') return hasEquipped(human(), 'awm') ? '弃牌·拼点前' : '弃牌摸牌';
        if (targetActionBlocked() && functionTargetsFor(card, human()).length) return '休战中';
        return '使用';
      }
    }
    return '';
  }

  function handCardUsable(card) {
    var me = human();
    if (state.mode === 'respond' && state.pending) {
      if (card.type !== 'basic') return false;
      var threshold = state.pending.threshold || state.pending.attack.point;
      if (!responsePointAllows(me, card, threshold, state.pending.noLimit, state.pending.attack)) return false;
      var cid = effIdOf(me, card);
      if (state.pending.noShaModan && cid === 'sha') return false;
      if (cid === 'fang' && state.pending.noFang) return false;
      if (cid === 'shan' && state.pending.noShan) return false;
      if (cid === 'shan' && state.pending.noFang && isFangResponse(me, card)) return false;
      return true;
    }
    if (state.mode === 'retake') {
      if (effIdOf(me, card) !== 'shan') return false;
      if (state.pending && state.pending.noShan) return false;
      return !!state.pending && (state.pending.noLimit || card.point > state.pending.fang.point);
    }
    if (state.mode === 'continue') {
      return effIdOf(me, card) === 'sha' && !!state.pending &&
        (!state.pending.threshold || card.point > state.pending.threshold);
    }
    if (state.mode === 'discard') return card.id !== 'gousheng';
    if (state.mode === 'nullify') return card.id === 'wuxie';
    if (state.mode === 'extra') return card.id === 'tprot';
    if (state.mode === 'preTurn') return isPreTurnCard(card);
    if (state.mode === 'duelStart') {
      return !!state.pending && state.pending.cards.indexOf(card.uid) >= 0;
    }
    if (state.mode === 'play' || state.mode === 'target') {
      if (!isHumanTurn() || state.busy || state.phase !== 'play' || state.duel) return false;
      if (state.mode === 'target') return card.id === 'sha';
      if (card.id === 'sha') return true;
      if (card.type === 'equipment') return true;
      if (isPreTurnCard(card)) return false;
      if (card.type === 'function') {
        if (card.id === 'wuxie') return false;
        if (isPreDuelOnly(card)) return false;
        if (card.id === 'gongzuotai') return handCountOfType(human(), 'basic') >= 1;
        if (card.id === 'zhiliao') return human().hp < human().maxHp && canHealHp(human());
        if (card.id === 'tprot') return false;
        return true;
      }
    }
    return false;
  }

  function handDisplayOrder(hand) {
    var order = { basic: 0, function: 1, equipment: 2 };
    return hand.slice().sort(function (a, b) {
      return (order[a.type] == null ? 3 : order[a.type]) - (order[b.type] == null ? 3 : order[b.type]);
    });
  }

  function renderHand() {
    if (!state.started) {
      els.hand.innerHTML = '<div class="hand__empty">入座后手牌会出现在这里</div>';
      els.handInfo.textContent = '手牌 0';
      renderPrompt();
      renderActionBar();
      return;
    }
    var p = human();
    if (!p.hand.length) {
      var emptyText = state.mode === 'respond' ? '没有点数更大的牌可以接' :
        state.mode === 'continue' ? '没有点数更大的【杀】可以继续' :
        state.mode === 'retake' ? '没有点数更大的【闪】可以夺回先手' : '暂无手牌';
      els.hand.innerHTML = '<div class="hand__empty">' + emptyText + '</div>';
    } else {
      els.hand.innerHTML = handDisplayOrder(p.hand).map(function (card) {
        var selected;
        var usable = handCardUsable(card);
        var hint = handCardHint(card);

        if (state.mode === 'discard') {
          selected = state.discardPick.has(card.uid);
        } else {
          selected = state.playPicks.indexOf(card.uid) >= 0 || state.selectedUid === card.uid;
        }

        var disabled = !usable;
        if (state.mode === 'target' || state.mode === 'play' || state.mode === 'discard') {
          disabled = state.mode === 'discard' && card.id === 'gousheng';
        }

        return '<button type="button" class="hand-card' +
          (selected ? ' is-selected' : '') +
          (usable || (state.mode === 'target' && card.id === 'sha') ? ' is-usable' : '') +
          (disabled ? ' is-disabled' : '') +
          '" data-uid="' + card.uid + '"' +
          ' data-card-id="' + card.id + '" data-card-type="' + card.type + '"' +
          ' data-card-suit="' + card.suit + '" data-card-rank="' + card.rankLabel + '"' +
          ' data-card-name="' + esc(card.name) + '"' +
          (disabled ? ' aria-disabled="true"' : '') +
          ' aria-pressed="' + (selected ? 'true' : 'false') + '"' +
          ' aria-label="' + esc(card.name + ' ' + card.rankLabel + '，' + card.point + ' 点') + '">' +
          (hint ? '<span class="hand-card__tag">' + hint + '</span>' : '') +
          D.cardFace(card) +
        '</button>';
      }).join('');
    }

    var excess = discardObligation(p);
    var used = p.dueledTargets ? p.dueledTargets.size : 0;
    els.handInfo.textContent = '手牌 ' + p.hand.length + ' · 权重 ' + handWeight(p.hand) + '/' + discardWeightLimit(p) +
      ' · 本回合拼点 ' + used + '/3' +
      (excess > 0 ? ' · 需弃至权重不超过 ' + discardWeightLimit(p) : '');
    els.handBar.classList.toggle('is-demand', state.mode === 'respond' || state.mode === 'retake' ||
      state.mode === 'continue' || state.mode === 'discard' || state.mode === 'nullify');
    renderPrompt();
    renderActionBar();
  }

  function renderActionBar() {
    if (!els.satLabel) return;
    var p = human();
    var active = state.started && !state.over && p && isHumanTurn() &&
      state.phase === 'play' && !state.busy && !state.duel && state.mode === 'play';
    if (!state.started || !p) {
      els.satLabel.innerHTML = mcIcon('drumstick', false) + '<span>饱食 —</span>';
      els.satLabel.classList.remove('is-low');
      [els.healBtn, els.drawBasicBtn].forEach(function (btn) {
        if (btn) btn.disabled = true;
      });
      return;
    }
    els.satLabel.innerHTML = mcIcon('drumstick', p.satiety > 0) +
      '<span>饱食 ' + p.satiety + '/' + p.maxSatiety + '</span>';
    els.satLabel.classList.toggle('is-low', p.satiety <= 1);
    els.healBtn.disabled = !active || p.satiety < 1 || p.hp >= p.maxHp || !canHealHp(p);
    els.healBtn.title = !canHealHp(p) ? '【失乐园】令你无法以常规方式恢复血量'
      : p.hp >= p.maxHp ? '血量已满' : p.satiety < 1 ? '饱食度不足' : '';
    var fengrao = !!eventActive('fengrao');
    els.drawBasicBtn.disabled = !active || p.satiety < 1 ||
      (!p.jelly && (p.noCraftNoSatDraw || (p.basicDrawsUsed >= 2 && !fengrao)));
    els.drawBasicBtn.title = p.satiety < 1 ? '饱食度不足'
      : (!p.jelly && p.noCraftNoSatDraw) ? '【脑蚀】封锁了本回合的饱食度摸牌'
      : (!p.jelly && p.basicDrawsUsed >= 2 && !fengrao) ? '本回合已通过饱食度摸过两次基本牌'
      : '';
    els.drawBasicBtn.textContent = '摸 2 张基本 · ' + p.basicDrawsUsed +
      (p.jelly || fengrao ? '/∞' : '/2');
  }

  function renderInlineActions() {
    var host = els.inlineActions;
    if (!host) return;
    var p = human();
    var html = '';
    if (state.mode === 'dying' && state.dyingResolve && p) {
      var potions = p.hand.filter(function (c) { return c.id === 'zhiliao'; }).length;
      html += '<span class="inline-actions__label inline-actions__label--danger">濒死 · 血量 ' +
        Math.max(0, p.hp) + '/' + p.maxHp + ' · 饱食 ' + p.satiety + '/' + p.maxSatiety + '</span>';
      if (potions > 0) {
        html += '<button class="btn btn--accent btn--sm" type="button" data-inline="dying-potion">治疗药水 +2 血量' +
          (potions > 1 ? '（' + potions + '）' : '') + '</button>';
      }
      html += '<button class="btn btn--ink btn--sm" type="button" data-inline="dying-heal"' +
        (p.satiety < 1 ? ' disabled' : '') + '>回血 · 1 饱食</button>';
      html += '<button class="btn btn--ghost btn--sm" type="button" data-inline="dying-giveup">放弃自救</button>';
    } else if (state.craftOffer) {
      var offer = state.craftOffer;
      var names = offer.uids.map(function (uid) {
        var c = p && p.hand.find(function (h) { return h.uid === uid; });
        return c ? cardLabel(c) : '';
      }).filter(Boolean).join(' + ');
      html += '<span class="inline-actions__label">整备 ' + names + ' → 1 张' +
        (offer.kind === 'function' ? '功能牌' : '装备牌') + ' · 消耗 1 饱食</span>';
      html += '<button class="btn btn--accent btn--sm" type="button" data-inline="craft-ok"' +
        (!p || p.satiety < 1 ? ' disabled' : '') + '>确认整备</button>';
      html += '<button class="btn btn--ghost btn--sm" type="button" data-inline="craft-cancel">取消</button>';
    }
    host.hidden = !html;
    host.innerHTML = html;
  }

  /* ---------------- 单机不设行动倒计时 ---------------- */

  function touchTimer() {}
  function syncTimer() {}

  function activePlayEffectNotes() {
    var me = human();
    var notes = [];
    if (eventActive('zhian')) notes.push('【治安】期间不能拼点');
    if (eventActive('cibao')) notes.push('【磁暴】使装备与功能牌失效');
    if (truceRoundsLeft() > 0) notes.push('开局休战：不能进行需要选定目标的行动');
    if (me && me.blackDomain) notes.push('【黑域】生效中，不能发起拼点');
    if (me && me.noCraftNoSatDraw && !me.jelly) notes.push('【脑蚀】封锁整备与饱食度摸牌');
    if (me && !canHealHp(me)) notes.push('【失乐园】令你无法以常规方式回血');
    return notes.length ? '当前受：' + notes.join('；') + '。' : '';
  }

  function defaultPlayHint() {
    var p = human();
    var hasSha = p && p.hand.some(function (c) { return c.id === 'sha'; });
    var base = hasSha
      ? '你的行动阶段：点牌选中，【杀】再点对手拼点；选两张同类牌可整备，饱食度可回血。'
      : '你的行动阶段：可选中功能牌、装备牌使用；选两张同类牌可整备，饱食度可回血。';
    var notes = activePlayEffectNotes();
    return notes ? base + ' ' + notes : base;
  }

  function playSelectionHint(card, count) {
    if (count >= 2) return '已选两张同类牌，正在确认整备。';
    if (card.type === 'equipment') {
      return '已选' + cardLabel(card) + '，点「装备」穿戴，或取消选择。' +
        (eventActive('cibao') ? '【磁暴】生效中，装备暂时失效。' : '');
    }
    if (card.type === 'function') {
      var block = activeFunctionBlockReason(card);
      if (block) return '已选' + cardLabel(card) + '：' + block + '；但可以再选一张功能牌整备。';
      if (isPreDuelOnly(card)) {
        return '已选' + cardLabel(card) + '：只能在拼点前打出，再选一张功能牌可整备。';
      }
      if (card.id === 'magnum') {
        return hasEquipped(human(), 'awm')
          ? '已选' + cardLabel(card) + '：点「打出」弃置并摸一张功能牌；装备【AWM】时也可在拼点前打出。'
          : '已选' + cardLabel(card) + '：点「打出」弃置并摸一张功能牌，再选一张功能牌可整备。';
      }
      return '已选' + cardLabel(card) + '，点「打出」结算；再选一张功能牌可整备。' +
        (eventActive('cibao') ? '【磁暴】生效中，这张功能牌打出后效果失效。' : '');
    }
    if (card.id === 'sha') {
      var block = duelBlockReason(human());
      return duelTargetsFor(human()).length
        ? '已选' + cardLabel(card) + '，点击对手发起拼点；再选一张基本牌可整备。'
        : '已选' + cardLabel(card) + '：' + (block || '本回合暂无可拼点对手') + '，可再选一张基本牌整备。';
    }
    return '已选' + cardLabel(card) + '，再选一张基本牌即可整备，或取消选择。';
  }

  function renderPrompt() {
    var text = '等待开局…';
    if (state.started) {
      var p = state.players[state.turn];
      if (state.over) {
        text = '对局结束。';
      } else if (state.mode === 'respond') {
        var attack = state.pending ? state.pending.attack : null;
        var needPoint = state.pending ? (state.pending.threshold || state.pending.attack.point) : 0;
        var hasAnswer = !state.pending || !state.pending.eligible || state.pending.eligible.length > 0;
        text = attack
          ? '对方以' + duelAttackLabel(state.duel || {}) + '拼点，' + duelDamageText(state.duel || {}) +
            '。' + (hasAnswer
              ? (state.pending && state.pending.noLimit
                ? '【水滴】令你接牌无点数限制，可打出任意基本牌，或选择不接。'
                : '接牌点数必须大于 ' + needPoint + '（用【防】接【杀】可同点），或选择不接。')
              : '你手中没有可用的牌接牌，只能选择不接。') +
            (state.pending && state.pending.noFang ? '【右镰刀爪】禁止以【防】响应。' : '') +
            (state.pending && state.pending.noShan ? '【突击盾】生效，不能出【闪】。' : '') +
            (state.pending && state.pending.noShaModan ? '【魔弹】禁止以【杀】接【杀】。' : '')
          : '请选择接牌。';
      } else if (state.mode === 'retake') {
        text = state.pending
          ? '对方以' + cardLabel(state.pending.fang) + '取得先手。' +
            (state.pending.noLimit
              ? '【水滴】令你可打出任意【闪】夺回，或放弃。'
              : '你只能打出点数更大的【闪】夺回，或放弃。') +
            (state.pending.noShan ? '【突击盾】生效，本次拼点不能出【闪】。' : '')
          : '你可打出【闪】夺回先手。';
      } else if (state.mode === 'continue') {
        text = '拼点暂歇，你可打出点数大于 ' + (state.pending ? state.pending.threshold : '上一张') +
          ' 的【杀】继续，或结束本次拼点。';
      } else if (state.mode === 'discard') {
        text = '弃牌阶段：手牌权重超出 ' + state.discardLimit + '，请将权重和弃至不超过该值。';
      } else if (state.mode === 'target') {
        var targetCard = selectedCard();
        text = '已选' + (targetCard ? cardLabel(targetCard) : '【杀】') + '，点击一名本回合尚未拼点的对手发起拼点。';
      } else if (state.mode === 'functionTarget') {
        var fnCard = state.functionPlay ? state.functionPlay.card : null;
        text = fnCard && fnCard.id === 'shunshou'
          ? '已选【顺手牵羊】，点击一名距离 1（相邻座次）且有牌的玩家。'
          : fnCard && fnCard.id === 'pinhaofan'
            ? '已选【拼好饭】，点击一名其他玩家。'
            : fnCard && (fnCard.id === 'qinglvbinggun' || fnCard.id === 'shenqi' || fnCard.id === 'sixiang')
              ? '已选【' + fnCard.name + '】，点击一名玩家（包括自己）。'
              : '已选' + (fnCard ? cardLabel(fnCard) : '功能牌') + '，点击一名有牌的其他玩家。';
      } else if (state.mode === 'nullify') {
        var nullifyCard = state.pending ? state.pending.card : null;
        text = state.pending && state.pending.hasWuxie === false
          ? '依次询问是否反制' + (nullifyCard ? cardLabel(nullifyCard) : '功能牌') +
            '：你没有【无懈可击】，点「不响应」继续。'
          : (state.pending && state.pending.nullified
            ? '【无懈可击】已抵消该功能牌，是否再次打出【无懈可击】？'
            : '对方即将结算' + (nullifyCard ? cardLabel(nullifyCard) : '功能牌') + '，是否打出【无懈可击】？');
      } else if (state.mode === 'extra' && state.pending) {
        text = state.pending.owner.name + ' 即将行动。是否打出【T公司协议】，在本回合结束后插入你的额外回合？';
      } else if (state.mode === 'duelStart' && state.pending) {
        var preNames = state.pending.cards.map(function (uid) {
          var c = human().hand.find(function (h) { return h.uid === uid; });
          return c ? '【' + c.name + '】' : '';
        }).filter(Boolean).join('、');
        text = (state.pending.role === 'lead'
          ? '你先手，可在拼点前打出' + preNames + '；效果只对本次拼点生效。'
          : state.pending.opponent.name + ' 向你发起拼点，可在拼点前打出' + preNames +
            '；效果只对本次拼点生效。') + '点「不出」继续。';
      } else if (state.mode === 'dying') {
        text = '濒死：用下方「回血」「治疗药水」把血量回复为正，或「放弃自救」。';
      } else if (state.craftOffer) {
        text = state.craftOffer.kind === 'function'
          ? '整备：弃置这两张基本牌，消耗 1 点饱食度，换一张功能牌；点「确认整备」或「取消」。'
          : '整备：弃置这两张功能牌，消耗 1 点饱食度，换一张装备牌；点「确认整备」或「取消」。';
      } else if (state.mode === 'play' && isHumanTurn() && !state.busy) {
        var picked = selectedCard();
        text = picked ? playSelectionHint(picked, state.playPicks.length) : defaultPlayHint();
      } else if (p) {
        text = p.isHuman ? '请稍候…' : p.name + ' 正在行动…';
      }
    }
    els.handPrompt.textContent = text;
  }

  function updateControls() {
    var respondMode = state.mode === 'respond';
    var retakeMode = state.mode === 'retake';
    var continueMode = state.mode === 'continue';
    var discardMode = state.mode === 'discard';
    var nullifyMode = state.mode === 'nullify';
    var extraMode = state.mode === 'extra';
    var preTurnMode = state.mode === 'preTurn';
    var duelStartMode = state.mode === 'duelStart';
    var playMode = state.mode === 'play';
    var sel = selectedCard();
    var canPlayPick = playMode && sel && !state.craftOffer && isHumanTurn() &&
      state.phase === 'play' && !state.busy && !state.duel;

    els.endBtn.disabled = !(
      state.started && !state.over && isHumanTurn() &&
      state.phase === 'play' && !state.busy && state.mode === 'play' && !state.duel && !state.craftOffer
    );

    var cancelVisible = respondMode || retakeMode || continueMode || nullifyMode || extraMode || preTurnMode || duelStartMode ||
      state.mode === 'target' || state.mode === 'functionTarget' || !!sel || state.playPicks.length > 0;
    els.cancelBtn.hidden = !cancelVisible;
    els.cancelBtn.textContent = respondMode ? '不接' : retakeMode ? '放弃先手' :
      continueMode ? '结束拼点' : nullifyMode ? '不响应' : extraMode ? '放弃' :
      preTurnMode ? '不打出' :
      duelStartMode ? '不出' : '取消选择';

    var showConfirm = false;
    var playConfirmText = '';
    if (discardMode || nullifyMode || extraMode || preTurnMode) {
      showConfirm = true;
    } else if (duelStartMode) {
      showConfirm = !!sel && !!state.pending && state.pending.cards.indexOf(sel.uid) >= 0;
    } else if (respondMode || retakeMode || continueMode) {
      showConfirm = !!sel;
    } else if (canPlayPick) {
      if (sel.type === 'equipment') {
        showConfirm = true;
        playConfirmText = '装备';
      } else if (sel.type === 'function') {
        showConfirm = true;
        playConfirmText = '打出';
      }
    }
    els.confirmBtn.hidden = !showConfirm;

    if (discardMode) {
      var keep = human().hand.filter(function (card) {
        return !state.discardPick.has(card.uid);
      });
      var keepWeight = handWeight(keep);
      var keepDisposable = keep.some(function (card) { return card.id !== 'gousheng'; });
      els.confirmBtn.textContent = '确认弃置（余 ' + keepWeight + '/' + state.discardLimit + '）';
      els.confirmBtn.disabled = keepWeight > state.discardLimit && keepDisposable;
    } else if (nullifyMode) {
      els.confirmBtn.textContent = '打出【无懈可击】';
      els.confirmBtn.disabled = !sel || sel.id !== 'wuxie';
    } else if (extraMode) {
      els.confirmBtn.textContent = '打出【T公司协议】';
      els.confirmBtn.disabled = !sel || sel.id !== 'tprot';
    } else if (preTurnMode) {
      els.confirmBtn.textContent = '打出';
      els.confirmBtn.disabled = !sel || !isPreTurnCard(sel);
    } else if (duelStartMode) {
      els.confirmBtn.textContent = sel && sel.id === 'dunpai' && state.pending &&
        state.pending.role === 'follow' ? '声明点数' : '打出';
      els.confirmBtn.disabled = !sel || !state.pending ||
        state.pending.cards.indexOf(sel.uid) < 0;
    } else if (respondMode) {
      els.confirmBtn.textContent = '接牌';
      els.confirmBtn.disabled = !sel || !state.pending ||
        !responsePointAllows(human(), sel, state.pending.threshold || state.pending.attack.point,
          state.pending.noLimit, state.pending.attack) ||
        (state.pending.noFang && sel.id === 'fang') ||
        (state.pending.noShan && sel.id === 'shan') ||
        (state.pending.noShaModan && sel.id === 'sha');
    } else if (retakeMode) {
      els.confirmBtn.textContent = '打出【闪】夺回';
      els.confirmBtn.disabled = !sel || sel.id !== 'shan' || (state.pending && state.pending.noShan);
    } else if (continueMode) {
      els.confirmBtn.textContent = '继续出【杀】';
      els.confirmBtn.disabled = !sel || sel.id !== 'sha' ||
        (state.pending && state.pending.threshold && sel.point <= state.pending.threshold);
    } else if (canPlayPick) {
      els.confirmBtn.textContent = playConfirmText;
      var playBlock = sel && sel.type === 'function' ? activeFunctionBlockReason(sel) : '';
      els.confirmBtn.disabled = !!playBlock;
      els.confirmBtn.title = playBlock || '';
    }
  }

  /* ---------------- 饱食度行动 ---------------- */

  function humanHeal() {
    if (!canActNow()) {
      SG.toast('现在不能使用饱食度');
      return;
    }
    var p = human();
    if (p.satiety < 1) {
      SG.toast('饱食度不足');
      return;
    }
    if (p.hp >= p.maxHp) {
      SG.toast('血量已满');
      return;
    }
    if (!canHealHp(p)) {
      SG.toast('【失乐园】令你无法以常规方式恢复血量');
      return;
    }
    p.satiety -= 1;
    p.hp += 1;
    addLog('<b>你</b> 消耗 1 点饱食度，回复 1 点血量（' + p.hp + '/' + p.maxHp + '）。', 'heal');
    setHint('你回复了 1 点血量。');
    renderAll();
  }

  function humanDrawBasics() {
    if (!canActNow()) {
      SG.toast('现在不能使用饱食度');
      return;
    }
    var p = human();
    if (p.satiety < 1) {
      SG.toast('饱食度不足');
      return;
    }
    if (p.noCraftNoSatDraw && !p.jelly) {
      SG.toast('【脑蚀】封锁了你本回合的饱食度摸牌');
      return;
    }
    if (p.basicDrawsUsed >= 2 && !eventActive('fengrao') && !p.jelly) {
      SG.toast('本回合已通过饱食度摸过两次基本牌');
      return;
    }
    p.satiety -= 1;
    p.basicDrawsUsed += 1;
    var drawn = drawCards(p, 'basic', 2);
    addLog('<b>你</b> 消耗 1 点饱食度，摸了 ' + drawn + ' 张基本牌（本回合 ' + p.basicDrawsUsed +
      (p.jelly ? ' 次，【水母病】不受限制）。' : eventActive('fengrao') ? ' 次，无上限）。' : '/2）。'), 'draw');
    setHint('你摸取了两张基本牌。');
    renderAll();
  }

  function isCraftMaterial(card) {
    return !!card && card.id !== 'gousheng';
  }

  function craftableCount(player, type) {
    return player.hand.filter(function (card) {
      return card.type === type && isCraftMaterial(card);
    }).length;
  }

  function pairCraftKind(a, b) {
    if (!isCraftMaterial(a) || !isCraftMaterial(b)) return null;
    if (a.type === 'basic' && b.type === 'basic') return 'function';
    if (a.type === 'function' && b.type === 'function') return 'equipment';
    return null;
  }

  function openCraftOffer(kind, cards) {
    state.craftOffer = { kind: kind, uids: cards.map(function (card) { return card.uid; }) };
    state.mode = 'play';
    state.targetSet = new Set();
    state.selectedUid = null;
    setHint('整备：弃置这两张同类牌，消耗 1 点饱食度换一张' +
      (kind === 'function' ? '功能牌' : '装备牌') + '。点「确认整备」或「取消」。');
    renderAll();
  }

  function closeCraftOffer() {
    state.craftOffer = null;
  }

  function resolveCraftOffer() {
    var offer = state.craftOffer;
    if (!offer) return;
    var p = human();
    if (p.satiety < 1) {
      SG.toast('饱食度不足');
      return;
    }
    if (!deckAvailable(offer.kind)) {
      SG.toast(D.TYPE_LABEL[offer.kind] + '堆已空');
      return;
    }
    var discarded = [];
    offer.uids.forEach(function (uid) {
      var card = p.hand.find(function (c) { return c.uid === uid; });
      if (card) {
        removeCard(p, card);
        state.discard.push(card);
        discarded.push(card);
      }
    });
    if (discarded.length !== 2) {
      closeCraftOffer();
      state.playPicks = [];
      syncPlaySelection();
      return;
    }
    p.satiety -= 1;
    var kind = offer.kind;
    var drawn = drawCards(p, kind, 1);
    addLog('<b>你</b> 弃置两张' + D.TYPE_LABEL[kind === 'function' ? 'basic' : 'function'] +
      '、消耗 1 点饱食度，摸取' + (drawn ? '一张' + D.TYPE_LABEL[kind] : '牌（牌堆已空）') + '。', 'draw');
    closeCraftOffer();
    state.playPicks = [];
    state.selectedUid = null;
    state.mode = 'play';
    setHint('整备完成，可继续行动。');
    renderAll();
  }

  function cancelCraftOffer() {
    var offer = state.craftOffer;
    if (!offer) return;
    var keepUid = offer.uids.length > 1 ? offer.uids[1] : offer.uids[0];
    closeCraftOffer();
    state.playPicks = keepUid ? [keepUid] : [];
    syncPlaySelection('已取消整备。');
  }

  /* ---------------- 开局与回合 ---------------- */

  function layoutSeats(count) {
    var many = count > 4;
    if (els.table) els.table.classList.toggle('is-many', many);
    if (els.seatStrip) els.seatStrip.hidden = !many;
    els.seats.forEach(function (seat) {
      if (!seat) return;
      seat.hidden = true;
      seat.innerHTML = '';
      seat.removeAttribute('data-seat');
    });

    var order = many
      ? [0, 4, 5, 6, 7, 8, 9, 10].slice(0, count)
      : (count === 2 ? [0, 2] : count === 3 ? [0, 1, 3] : [0, 1, 2, 3]);
    state.seatEls = order.map(function (seatId, playerIdx) {
      var seat = els.seats[seatId];
      if (!seat) return null;
      seat.hidden = false;
      seat.setAttribute('data-seat', String(playerIdx));
      return seat;
    });
  }

  function renderSetupPreview(count) {
    if (!els.setupPreview) return;
    els.setupPreview.style.gridTemplateColumns = 'repeat(' + Math.min(count, 4) + ', minmax(0, 1fr))';
    var html = '<div class="setup-player is-you">' +
      '<span class="setup-player__avatar setup-player__avatar--red">你</span>' +
      '<strong>你</strong><span>本机</span></div>';
    for (var i = 0; i < count - 1; i += 1) {
      html += '<div class="setup-player">' +
        '<span class="setup-player__avatar setup-player__avatar--' + AVATAR_TONES[(i + 1) % AVATAR_TONES.length] + '">' +
          (i + 1) + '</span><strong>' + AI_NAMES[i] + '</strong><span>电脑</span></div>';
    }
    els.setupPreview.innerHTML = html;
  }

  function renderSetupCount() {
    var count = state.playerCount || 3;
    els.countBtns.forEach(function (btn) {
      var on = Number(btn.getAttribute('data-count')) === count;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (els.setupEyebrow) els.setupEyebrow.textContent = '单机演练 · ' + count + ' 人乱斗';
    if (els.setupTitle) els.setupTitle.textContent = (COUNT_TEXT[count] || count + ' 人') + '对局';
    if (els.setupHint) els.setupHint.textContent = count + ' 人同场 · 最后存活者获胜';
    renderSetupPreview(count);
  }

  function openSetup() {
    els.resultOverlay.hidden = true;
    els.setupOverlay.hidden = false;
    els.setupOverlay.scrollTop = 0;
    els.startBtn.disabled = false;
    els.nameInput.value = els.nameInput.value || SG.getNickname();
    renderSetupCount();
    syncSetupOptions();
    document.body.classList.add('modal-open');
  }

  function startGame() {
    var rawName = els.nameInput.value.trim().slice(0, 12);
    var name = rawName || '玩家';
    SG.setNickname(rawName);

    var chance = Number(els.optEventChance && els.optEventChance.value);
    if (!isFinite(chance) || chance < 1) chance = 3;
    if (chance > 100) chance = 100;
    var truceRounds = Number(els.optTruceRounds && els.optTruceRounds.value);
    if (!isFinite(truceRounds) || truceRounds < 1) truceRounds = 1;
    if (truceRounds > 9) truceRounds = 9;
    state.settings = {
      naturalEvents: !!(els.optEvents && els.optEvents.checked),
      eventChance: chance / 100,
      truce: !!(els.optTruce && els.optTruce.checked),
      truceRounds: Math.round(truceRounds)
    };

    els.startBtn.disabled = true;

    state.players = [];
    state.decks = buildDecks();
    state.discard = [];
    state.log = [];
    state.events = [];
    state.turn = 0;
    state.round = 1;
    state.turnSeq = 0;
    state.phase = 'idle';
    state.started = true;
    state.over = false;
    state.busy = false;
    state.mode = 'idle';
    state.selectedUid = null;
    state.targetSet = new Set();
    state.discardPick = new Set();
    state.discardNeed = 0;
    state.discardLimit = 0;
    state.discardResolve = null;
    state.pending = null;
    state.duel = null;
    state.kills = 0;
    state.duels = 0;
    state.aiActAt = 0;
    state.frenzyOwner = null;
    state.hint = '';
    state.playPicks = [];
    state.craftOffer = null;
    state.functionPlay = null;
    state.pick = null;
    state.dyingResolve = null;

    var total = state.playerCount || 3;
    layoutSeats(total);
    state.players.push(makePlayer(0, name));

    AI_NAMES.slice(0, total - 1).forEach(function (aiName, i) {
      state.players.push(makePlayer(i + 1, aiName));
    });

    state.players.forEach(function (p) { drawCards(p, 'basic', D.handSize); });

    els.setupOverlay.hidden = true;
    els.resultOverlay.hidden = true;
    state.pick = null;
    if (els.pickPanel) els.pickPanel.hidden = true;
    if (els.handBar) els.handBar.classList.remove('is-picking');
    document.body.classList.remove('modal-open');

    addLog('融合杀开局：' + total + ' 人无阵营，各自为战。', 'system');
    addLog('你是 <b>' + esc(name) + '</b>，与 ' + (total - 1) + ' 名电脑同桌。', 'system');
    addLog('每人 ' + D.maxHp + ' 点血量与 ' + D.maxSatiety + ' 点饱食度；基本牌 ' +
      D.basicDeckSize + ' 张、功能牌 ' + D.functionDeckSize + ' 张、装备牌 ' + D.equipmentDeckSize +
      ' 张，三类牌堆独立。', 'system');
    if (state.settings.naturalEvents) {
      addLog('特殊事件自动生成已开启：第 3 轮起每回合有 ' + Math.round(state.settings.eventChance * 100) +
        '% 概率出现一件特殊事件。', 'system');
    }
    if (state.settings.truce) {
      addLog('开局休战已开启：前 ' + state.settings.truceRounds + ' 轮无法进行需要选定目标的行动。', 'system');
    }
    renderAll();
    startTurn(0);
  }

  var PRE_TURN_CARDS = ['jingtangmu', 'naoshi', 'shijian'];

  function isPreTurnCard(card) {
    return !!card && PRE_TURN_CARDS.indexOf(card.id) >= 0;
  }

  function askPreTurnCard(target) {
    return new Promise(function (resolve) {
      state.mode = 'preTurn';
      state.selectedUid = null;
      state.busy = false;
      state.pending = { type: 'preTurn', target: target, resolve: resolve };
      touchTimer();
      setHint(target.name + ' 的回合即将开始：可打出【惊堂木】【脑蚀】或【视奸】，点「不打出」跳过。');
      renderAll();
    });
  }

  function aiPreTurnCard(p, target) {
    var pool = p.hand.filter(isPreTurnCard);
    if (!pool.length) return null;
    function pick(id) {
      return pool.filter(function (c) { return c.id === id; })[0] || null;
    }
    var jt = pick('jingtangmu');
    if (jt && (target.isHuman ? Math.random() < 0.45 : (target.hp > p.hp && Math.random() < 0.4))) return jt;
    var ns = pick('naoshi');
    if (ns && (target.isHuman ? Math.random() < 0.4 : (target.satiety >= 4 && Math.random() < 0.35))) return ns;
    var sj = pick('shijian');
    if (sj && Math.random() < 0.3) return sj;
    return null;
  }

  function applyPreTurnCard(card, owner, target) {
    if (card.id === 'jingtangmu') {
      target.skipWholeTurn = true;
      addLog('<b>' + esc(owner.name) + '</b> 打出【惊堂木】，' + esc(target.name) + ' 的回合被跳过。', 'play');
      setHint('【惊堂木】令' + target.name + ' 的回合被跳过。');
    } else if (card.id === 'naoshi') {
      target.noCraftNoSatDraw = true;
      addLog('<b>' + esc(owner.name) + '</b> 打出【脑蚀】，' + esc(target.name) +
        ' 本回合无法整备，也不能消耗饱食度摸牌。', 'play');
      setHint(target.name + ' 本回合被【脑蚀】封锁。');
    } else if (card.id === 'shijian') {
      target.revealHandTurn = true;
      addLog('<b>' + esc(owner.name) + '</b> 打出【视奸】，' + esc(target.name) + ' 本回合手牌公开。', 'play');
      setHint(target.name + ' 本回合手牌公开。');
    }
  }

  async function runPreTurnCards(idx) {
    var target = state.players[idx];
    if (!target || !target.alive) return;
    var order = [];
    for (var step = 1; step < state.players.length; step += 1) {
      var q = state.players[(idx + step) % state.players.length];
      if (q && q.alive && q !== target) order.push(q);
    }
    for (var i = 0; i < order.length; i += 1) {
      if (state.over) return;
      var p = order[i];
      if (!p.alive || !target.alive) continue;
      var guard = 0;
      while (guard < 4) {
        guard += 1;
        if (!p.hand.some(isPreTurnCard)) break;
        var card;
        if (p.isHuman) {
          card = await askPreTurnCard(target);
          if (state.over) return;
          if (!card) break;
        } else {
          card = aiPreTurnCard(p, target);
          if (!card) break;
          await aiResponsePause();
          if (state.over || !p.alive) return;
        }
        if (p.hand.indexOf(card) < 0) continue;
        removeCard(p, card);
        state.discard.push(card);
        var preWolf = wolfClubBlocker(p);
        if (preWolf) {
          addLog('<b>' + esc(p.name) + '</b> 打出的' + cardLabel(card) + ' 被 <b>' +
            esc(preWolf.name) + '</b> 的【狼牙棒】压制，效果失效。', 'system');
          setHint('【狼牙棒】令' + cardLabel(card) + '失效。');
          renderAll();
          await wait(280);
          break;
        }
        var preNullified = await runNullifyChain(card, p, target);
        if (state.over) return;
        if (preNullified) {
          addLog(cardLabel(card) + ' 被【无懈可击】抵消。', 'system');
          setHint(cardLabel(card) + ' 被抵消。');
          renderAll();
          await wait(300);
          continue;
        }
        applyPreTurnCard(card, p, target);
        renderAll();
        await wait(360);
        if (state.over) return;
        if (target.skipWholeTurn || !p.isHuman) break;
      }
    }
    state.busy = true;
    state.mode = 'idle';
    state.selectedUid = null;
    renderAll();
  }

  async function startTurn(idx) {
    if (state.over) return;
    var p = state.players[idx];
    if (!p || !p.alive) {
      await wait(160);
      startTurn(nextAliveIndex(idx));
      return;
    }

    if (idx === 0 && state.turnSeq > 0) state.round += 1;
    state.turnSeq += 1;
    state.turn = idx;
    expireEvents();
    if (state.settings.naturalEvents && state.round > 2 && Math.random() < state.settings.eventChance) {
      spawnRandomEvent('自然发生');
    }
    state.phase = 'prepare';
    state.mode = 'idle';
    state.selectedUid = null;
    state.playPicks = [];
    state.targetSet = new Set();
    state.duel = null;
    state.pending = null;
    closeCraftOffer();
    state.busy = true;
    p.dueledTargets = new Set();
    p.basicDrawsUsed = 0;
    p.usedLeftThisTurn = false;
    p.duelDamageBonus = 0;
    p.skipWholeTurn = false;
    p.noCraftNoSatDraw = false;
    p.revealHandTurn = false;
    p.jelly = false;
    if (p.blackDomain) {
      p.blackDomain = false;
      addLog('<b>' + esc(p.name) + '</b> 的【黑域】结束，重新可以参与拼点。', 'system');
    }
    state.players.forEach(function (q) {
      if (!q.suitMap) return;
      q.suitMap = null;
      addLog('<b>' + esc(q.name) + '</b> 的【思想钢印】因回合结束而失效。', 'system');
    });
    await runPreTurnCards(idx);
    if (state.over) return;
    if (p.skipWholeTurn) {
      p.skipWholeTurn = false;
      addLog('—— 第 ' + state.round + ' 轮 · ' + esc(p.name) + ' 的回合 ——（被【惊堂木】跳过）', 'turn');
      setHint(p.name + ' 的回合被【惊堂木】跳过。');
      renderAll();
      await wait(600);
      if (state.over) return;
      startTurn(nextTurnIndex(idx));
      return;
    }
    if (eventActive('wenyi')) {
      p.hp -= 1;
      addLog('<b>' + esc(p.name) + '</b> 受【瘟疫】影响，回合开始时失去 1 点血量（血量 ' +
        Math.max(0, p.hp) + '/' + p.maxHp + '）。', 'event');
      renderAll();
      await wait(320);
      if (state.over) return;
      if (p.hp <= 0) {
        var plagueSaved = await resolveDying(p, null);
        if (!plagueSaved) await killPlayer(p, null);
        if (state.over) return;
        if (!p.alive) {
          await wait(200);
          startTurn(nextAliveIndex(idx));
          return;
        }
      }
    }
    var satGain = 2;
    if (eventActive('fengrao')) satGain += 1;
    if (eventActive('jihuang')) satGain = 0;
    var satBefore = p.satiety;
    if (satGain > 0) p.satiety = Math.min(p.maxSatiety, p.satiety + satGain);
    if (p.pebbleTurns > 0) {
      var pebbleHeal = canHealHp(p) ? Math.min(2, p.maxHp - p.hp) : 0;
      p.hp += pebbleHeal;
      p.pebbleTurns -= 1;
      addLog('<b>' + esc(p.name) + '</b> 的【鹅卵石】' +
        (pebbleHeal > 0 ? '回复了 ' + pebbleHeal + ' 点血量' : '未能回复血量') +
        (p.pebbleTurns === 0 ? '，效果结束。' : '。'), 'heal');
    }

    setHint(idx === 0
      ? '你的回合：开始阶段' + (satGain > 0 ? '，回复 ' + satGain + ' 点饱食度' : '，受【饥荒】影响没有饱食度回复') + '。'
      : p.name + ' 的回合：开始阶段。');
    addLog('—— 第 ' + state.round + ' 轮 · ' + esc(p.name) + ' 的回合 ——', 'turn');
    if (p.satiety > satBefore) {
      addLog('<b>' + esc(p.name) + '</b> 回复 ' + (p.satiety - satBefore) + ' 点饱食度（' +
        p.satiety + '/' + p.maxSatiety + '）。', 'heal');
    } else if (satGain === 0) {
      addLog('<b>' + esc(p.name) + '</b> 受【饥荒】影响，本回合开始时没有饱食度回复。', 'event');
    }
    renderAll();
    await wait(p.isHuman ? 400 : 650);
    if (state.over) return;

    await offerConvert(p);
    if (state.over) return;

    if (p.skipNextPlay) {
      p.skipNextPlay = false;
      addLog('<b>' + esc(p.name) + '</b> 的行动阶段被跳过。', 'system');
      setHint(p.name + ' 的行动阶段被跳过。');
      renderAll();
      await wait(420);
      await finishTurn(p);
      return;
    }

    state.phase = 'play';
    if (p.isHuman) {
      await maybeAIExtraTurnReaction(p);
      if (state.over) return;
      state.busy = false;
      state.mode = 'play';
      setHint('你的行动阶段：选择【杀】，再点击对手。');
      renderAll();
    } else {
      await maybeHumanExtraTurnReaction(p);
      if (state.over) return;
      setHint(p.name + ' 正在寻找拼点目标…');
      renderAll();
      aiTurn(p);
    }
  }

  async function maybeHumanExtraTurnReaction(current) {
    if (state.over || !current || current.isHuman) return;
    var me = human();
    if (!me || !me.alive) return;
    var card = me.hand.find(function (c) { return c.id === 'tprot'; });
    if (!card) return;
    state.mode = 'extra';
    state.selectedUid = null;
    state.busy = false;
    setHint(current.name + ' 即将行动，是否打出【T公司协议】获得额外回合？');
    await new Promise(function (resolve) {
      state.pending = {
        type: 'extra',
        card: card,
        owner: current,
        resolve: resolve
      };
      touchTimer();
      renderAll();
    });
    state.mode = 'idle';
    state.busy = true;
    state.selectedUid = null;
    renderAll();
  }

  async function maybeAIExtraTurnReaction(current) {
    if (state.over || !current || !current.isHuman) return;
    var ai = state.players.find(function (q) {
      return q.alive && !q.isHuman && q.hand.some(function (c) { return c.id === 'tprot'; });
    });
    if (!ai || Math.random() > 0.35) return;
    await aiResponsePause();
    if (state.over || !ai.alive) return;
    var card = ai.hand.find(function (c) { return c.id === 'tprot'; });
    if (!card) return;
    removeCard(ai, card);
    state.discard.push(card);
    ai.pendingExtraTurn = true;
    addLog('<b>' + esc(ai.name) + '</b> 在你的行动阶段打出【T公司协议】，将在本回合结束后获得额外回合。', 'system');
    setHint(ai.name + ' 打出了【T公司协议】。');
    renderAll();
    await wait(700);
  }

  async function aiTurn(p) {
    state.busy = true;
    state.mode = 'idle';
    renderAll();
    await wait(850);
    if (state.over) return;

    await aiPlayPhase(p);
    if (state.over || !p.alive) {
      if (state.over) return;
      await wait(260);
      startTurn(nextAliveIndex(state.turn));
      return;
    }

    var actions = 0;
    while (p.alive && !state.over && actions < 8) {
      var target = pickAIDuelTarget(p);
      var card = pickAIAttackCard(p);
      if (!target || !card) break;
      actions += 1;
      setHint(p.name + ' 正在考虑对 ' + target.name + ' 发起拼点…');
      renderAll();
      await aiPace();
      if (state.over) return;
      var duelResult = await startDuel(p, target, card);
      if (state.over) return;
      if (duelResult && duelResult.practiceEnd && p.alive) {
        setHint(p.name + ' 被【咱俩练练】拖住，行动阶段结束。');
        renderAll();
        await wait(360);
        await finishTurn(p);
        return;
      }
      if (duelResult && duelResult.usedRight && p.alive) {
        addLog('<b>' + esc(p.name) + '</b> 的【右镰刀爪】结算完毕，跳过行动阶段。', 'system');
        setHint(p.name + ' 跳过行动阶段。');
        renderAll();
        await wait(360);
        await finishTurn(p);
        return;
      }
      renderAll();
      await wait(560);
    }

    if (state.over) return;
    if (!p.alive) {
      await wait(400);
      startTurn(nextAliveIndex(state.turn));
      return;
    }
    await finishTurn(p);
  }

  async function aiPlayPhase(p) {
    var equipCount = 0;
    while (equipCount < 2 && !state.over && p.alive) {
      var equip = p.hand.find(function (c) {
        return c.type === 'equipment' && !(c.id === 'zuzhou' && p.hp <= 2);
      });
      if (!equip) break;
      await aiPace();
      equipCard(p, equip);
      equipCount += 1;
      await wait(440);
    }
    if (state.over) return;

    var magnum = p.hand.find(function (c) { return c.id === 'magnum'; });
    if (magnum && !hasEquipped(p, 'awm') && deckAvailable('function')) {
      setHint(p.name + ' 正在弃置【.338马格南】换牌…');
      await aiPace();
      await resolveFunction(magnum, p, null);
      if (state.over) return;
      await wait(400);
    }

    var wuzhong = p.hand.find(function (c) { return c.id === 'wuzhong'; });
    if (wuzhong) {
      setHint(p.name + ' 正在使用【无中生有】…');
      await aiPace();
      await resolveFunction(wuzhong, p, null);
      if (state.over) return;
      await wait(400);
    }

    var juren = p.hand.find(function (c) { return c.id === 'juren'; });
    if (juren && state.players.some(function (q) { return q.alive && q !== p; })) {
      setHint(p.name + ' 正在吹响【巨人口哨】…');
      await aiPace();
      await resolveFunction(juren, p, null);
      if (state.over) return;
      await wait(400);
    }

    var eluan = p.hand.find(function (c) { return c.id === 'eluan'; });
    if (eluan && p.hp <= 3 && p.pebbleTurns === 0) {
      setHint(p.name + ' 正在握住【鹅卵石】…');
      await aiPace();
      await resolveFunction(eluan, p, null);
      if (state.over) return;
      await wait(400);
    }

    var julie = p.hand.find(function (c) { return c.id === 'julie'; });
    if (julie && p.hand.some(function (c) { return c.id === 'sha'; }) &&
        state.players.some(function (q) { return q.alive && q !== p && q.hp <= 2; })) {
      setHint(p.name + ' 正在发动【剧烈搏动】…');
      await aiPace();
      await resolveFunction(julie, p, null);
      if (state.over) return;
      await wait(400);
    }

    var hasSha = function () { return p.hand.some(function (c) { return c.id === 'sha'; }); };
    var hasTarget = function () { return duelTargetsFor(p).length > 0; };

    var liliang = p.hand.find(function (c) { return c.id === 'liliang'; });
    if (liliang && hasSha() && hasTarget()) {
      setHint(p.name + ' 正在使用【力量药水】…');
      await aiPace();
      await resolveFunction(liliang, p, null);
      if (state.over) return;
      await wait(400);
    }

    var guohe = p.hand.find(function (c) { return c.id === 'guohe'; });
    if (guohe && !targetActionBlocked()) {
      var guoheTargets = functionTargetsFor(guohe, p);
      if (guoheTargets.length) {
        var gt = guoheTargets.sort(function (a, b) { return a.hp - b.hp; })[0];
        await aiPace();
        await resolveFunction(guohe, p, gt);
        if (state.over) return;
        await wait(400);
      }
    }

    var shunshou = p.hand.find(function (c) { return c.id === 'shunshou'; });
    if (shunshou && !targetActionBlocked()) {
      var shunTargets = functionTargetsFor(shunshou, p);
      if (shunTargets.length) {
        var st = shunTargets.sort(function (a, b) { return b.hand.length - a.hand.length; })[0];
        await aiPace();
        await resolveFunction(shunshou, p, st);
        if (state.over) return;
        await wait(400);
      }
    }

    var gongzuotai = p.hand.find(function (c) { return c.id === 'gongzuotai'; });
    if (gongzuotai && handCountOfType(p, 'basic') >= 1 && deckAvailable('equipment')) {
      setHint(p.name + ' 正在使用【工作台】…');
      await aiPace();
      await resolveFunction(gongzuotai, p, null);
      if (state.over) return;
      await wait(400);
    }

    var zhiliao = p.hand.find(function (c) { return c.id === 'zhiliao'; });
    if (zhiliao && p.hp <= 4 && canHealHp(p)) {
      setHint(p.name + ' 正在使用【治疗药水】…');
      await aiPace();
      await resolveFunction(zhiliao, p, null);
      if (state.over) return;
      await wait(400);
    }

    var dangao = p.hand.find(function (c) { return c.id === 'dangao'; });
    if (dangao && p.satiety <= 3) {
      setHint(p.name + ' 正在吃【蛋糕】…');
      await aiPace();
      await resolveFunction(dangao, p, null);
      if (state.over) return;
      await wait(400);
    }

    var pinhaofan = p.hand.find(function (c) { return c.id === 'pinhaofan'; });
    if (pinhaofan && p.satiety <= 2 && !targetActionBlocked()) {
      var mealTargets = functionTargetsFor(pinhaofan, p)
        .sort(function (a, b) { return b.satiety - a.satiety; });
      if (mealTargets.length) {
        setHint(p.name + ' 正在拼【拼好饭】…');
        await aiPace();
        await resolveFunction(pinhaofan, p, mealTargets[0]);
        if (state.over) return;
        await wait(400);
      }
    }

    var binggun = p.hand.find(function (c) { return c.id === 'danshengbinggun'; });
    if (binggun && p.satiety <= 3) {
      setHint(p.name + ' 正在吃【单身冰棍】…');
      await aiPace();
      await resolveFunction(binggun, p, null);
      if (state.over) return;
      await wait(400);
    }

    var paomian = p.hand.find(function (c) { return c.id === 'zhailongpaomian'; });
    if (paomian && p.satiety <= 4) {
      setHint(p.name + ' 正在吃【宅龙泡面】…');
      await aiPace();
      await resolveFunction(paomian, p, null);
      if (state.over) return;
      await wait(400);
    }

    var loveBing = p.hand.find(function (c) { return c.id === 'qinglvbinggun'; });
    if (loveBing && p.hp <= 4 && canHealHp(p) && !targetActionBlocked()) {
      setHint(p.name + ' 正在分享【情侣冰棍】…');
      await aiPace();
      await resolveFunction(loveBing, p, p);
      if (state.over) return;
      await wait(400);
    }

    var shenqi = p.hand.find(function (c) { return c.id === 'shenqi'; });
    if (shenqi && !targetActionBlocked()) {
      var giftTargets = state.players.filter(function (q) { return q.alive && q !== p; })
        .sort(function (a, b) { return (b.hp + b.satiety) - (a.hp + a.satiety); });
      if (giftTargets.length) {
        setHint(p.name + ' 正在使用【神器】…');
        await aiPace();
        await resolveFunction(shenqi, p, giftTargets[0]);
        if (state.over) return;
        await wait(400);
      }
    }

    var sixiang = p.hand.find(function (c) { return c.id === 'sixiang'; });
    if (sixiang && !targetActionBlocked()) {
      var markTargets = state.players.filter(function (q) { return q.alive && q !== p; })
        .sort(function (a, b) { return b.hand.length - a.hand.length; });
      if (markTargets.length) {
        setHint(p.name + ' 正在使用【思想钢印】…');
        await aiPace();
        await resolveFunction(sixiang, p, markTargets[0]);
        if (state.over) return;
        await wait(400);
      }
    }

    var heiyu = p.hand.find(function (c) { return c.id === 'heiyu'; });
    if (heiyu && p.hp <= 3) {
      setHint(p.name + ' 正在展开【黑域】…');
      await aiPace();
      await resolveFunction(heiyu, p, null);
      if (state.over) return;
      await wait(400);
    }

    var shuimubing = p.hand.find(function (c) { return c.id === 'shuimubing'; });
    if (shuimubing && p.hp <= 2 && canHealHp(p)) {
      setHint(p.name + ' 正在患上【水母病】…');
      await aiPace();
      await resolveFunction(shuimubing, p, null);
      if (state.over) return;
      await wait(400);
    }

    var yinlibo = p.hand.find(function (c) { return c.id === 'yinlibo'; });
    if (yinlibo && Math.random() < 0.3) {
      setHint(p.name + ' 正在启动【引力波天线】…');
      await aiPace();
      await resolveFunction(yinlibo, p, null);
      if (state.over) return;
      await wait(400);
    }

    var wugao = p.hand.find(function (c) { return c.id === 'wugao'; });
    if (wugao && !targetActionBlocked()) {
      var wugaoTargets = functionTargetsFor(wugao, p)
        .sort(function (a, b) { return b.hand.length - a.hand.length; });
      if (wugaoTargets.length && wugaoTargets[0].hand.length >= 3) {
        setHint(p.name + ' 正在散布【诬告】…');
        await aiPace();
        await resolveFunction(wugao, p, wugaoTargets[0]);
        if (state.over) return;
        await wait(400);
      }
    }

    var dengdua = p.hand.find(function (c) { return c.id === 'dengdua'; });
    if (dengdua && p.hand.some(function (c) { return c.id === 'sha'; }) && !targetActionBlocked()) {
      var duoTargets = functionTargetsFor(dengdua, p)
        .sort(function (a, b) { return a.hp - b.hp; });
      if (duoTargets.length) {
        setHint(p.name + ' 正在使用【登dua郎】…');
        await aiPace();
        await resolveFunction(dengdua, p, duoTargets[0]);
        if (state.over) return;
        await wait(400);
      }
    }

    if (state.over) return;

    var heals = 0;
    while (!state.over && p.alive && p.satiety > 0 && p.hp < p.maxHp && heals < 2 && canHealHp(p) &&
           (p.hp <= 3 || Math.random() < 0.3)) {
      await aiPace();
      p.satiety -= 1;
      p.hp += 1;
      heals += 1;
      addLog('<b>' + esc(p.name) + '</b> 消耗 1 点饱食度回复 1 点血量（' + p.hp + '/' + p.maxHp + '）。', 'heal');
      setHint(p.name + ' 正在进食回血…');
      renderAll();
      await wait(460);
    }
    if (state.over) return;

    if (p.satiety > 1 && p.hand.length <= 3 && p.basicDrawsUsed < 2 && (!p.noCraftNoSatDraw || p.jelly)) {
      await aiPace();
      p.satiety -= 1;
      p.basicDrawsUsed += 1;
      var drawn = drawCards(p, 'basic', 2);
      addLog('<b>' + esc(p.name) + '</b> 消耗 1 点饱食度摸了 ' + drawn + ' 张基本牌。', 'draw');
      renderAll();
      await wait(480);
      if (state.over) return;
    }

    if (p.satiety > 2 && craftableCount(p, 'basic') >= 2 && deckAvailable('function') && (!p.noCraftNoSatDraw || p.jelly)) {
      await aiPace();
      aiCraft(p, 'basic', 'function');
      await wait(480);
      if (state.over) return;
    }

    if (p.satiety > 1 && !p.equipment && craftableCount(p, 'function') >= 2 && deckAvailable('equipment') && (!p.noCraftNoSatDraw || p.jelly)) {
      await aiPace();
      aiCraft(p, 'function', 'equipment');
      await wait(480);
      if (state.over) return;
      var newEquip = p.hand.find(function (c) { return c.type === 'equipment'; });
      if (newEquip) {
        await aiPace();
        equipCard(p, newEquip);
        await wait(440);
      }
    }
  }

  function aiCraft(p, discardType, gainType) {
    var picks = p.hand.filter(function (c) { return c.type === discardType && isCraftMaterial(c); }).slice(0, 2);
    if (picks.length < 2) return;
    picks.forEach(function (card) {
      removeCard(p, card);
      state.discard.push(card);
    });
    p.satiety -= 1;
    var drawn = drawCards(p, gainType, 1);
    addLog('<b>' + esc(p.name) + '</b> 弃置两张' + D.TYPE_LABEL[discardType] +
      '，摸取' + (drawn ? '一张' + D.TYPE_LABEL[gainType] : '牌') + '。', 'draw');
    showBoardFx(esc(p.name) + ' 整备' + D.TYPE_LABEL[gainType], 'play');
    seatCast(p.index);
    renderAll();
  }

  async function finishTurn(p) {
    if (state.over) return;
    state.busy = true;
    state.mode = 'idle';
    state.selectedUid = null;
    state.targetSet = new Set();
    state.phase = 'discard';

    if (p.frenzy) {
      var deathsThisTurn = p.frenzyDeaths;
      p.frenzy = false;
      state.frenzyOwner = null;
      if (deathsThisTurn === 0) {
        addLog('<b>' + esc(p.name) + '</b> 的回合无人死亡，【剧烈搏动】停止跳动。', 'damage');
        setHint(p.name + ' 被【剧烈搏动】反噬。');
        renderAll();
        await wait(500);
        await killPlayer(p, null);
        if (state.over) return;
      } else {
        addLog('<b>' + esc(p.name) + '</b> 的【剧烈搏动】平息。', 'system');
        renderAll();
      }
    }

    if (p.jelly) {
      var jellyDump = p.hand.slice();
      p.hand = [];
      jellyDump.forEach(function (card) { state.discard.push(card); });
      p.jelly = false;
      addLog('<b>' + esc(p.name) + '</b> 的【水母病】发作，弃置了全部 ' + jellyDump.length + ' 张手牌。', 'system');
      setHint(p.name + ' 因【水母病】弃置了所有手牌。');
      renderAll();
      await wait(420);
      if (state.over) return;
    }
    p.noCraftNoSatDraw = false;
    p.revealHandTurn = false;

    var limit = discardWeightLimit(p);
    var excess = eventActive('fengrao') ? 0 : discardObligation(p);
    if (excess > 0) {
      if (p.isHuman) {
        state.discardPick = new Set();
        state.discardNeed = 0;
        state.discardLimit = limit;
        state.mode = 'discard';
        setHint('弃牌阶段：手牌权重 ' + handWeight(p.hand) + '，需弃至不超过 ' + limit +
          '（基础 1 / 功能 2 / 装备 4）。');
        renderAll();
        await new Promise(function (resolve) { state.discardResolve = resolve; });
        if (state.over) return;
      } else {
        var picks = [];
        var weight = handWeight(p.hand);
        var pool = p.hand.filter(function (card) { return card.id !== 'gousheng'; })
          .sort(function (a, b) {
            return cardWeight(b) - cardWeight(a) || (a.point || 0) - (b.point || 0);
          });
        while (weight > limit && pool.length) {
          var card = pool.shift();
          removeCard(p, card);
          state.discard.push(card);
          picks.push(card);
          weight -= cardWeight(card);
        }
        addLog('<b>' + esc(p.name) + '</b> 弃置了 ' + picks.length + ' 张手牌，权重降至 ' + weight + '/' + limit + '。', 'system');
        setHint(p.name + ' 正在弃牌…');
        renderAll();
        await wait(300);
      }
    }

    state.phase = 'end';
    if (state.over) return;
    setHint(state.turn === 0 ? '结束阶段：回合即将结束。' : p.name + ' 的结束阶段。');
    renderAll();

    if (p.alive && p.sweetCurse) {
      p.sweetCurse = false;
      if (p.hand.length > 0) {
        addLog('<b>' + esc(p.name) + '</b> 回合结束时仍有手牌，【巧乐兹】的诅咒发作，直接死亡。', 'damage');
        setHint(p.name + ' 未能清空手牌，被【巧乐兹】反噬。');
        renderAll();
        await wait(520);
        await killPlayer(p, null);
        if (state.over) return;
      } else {
        addLog('<b>' + esc(p.name) + '</b> 清空了手牌，摆脱了【巧乐兹】的诅咒。', 'heal');
        renderAll();
      }
    }

    await wait(220);
    startTurn(nextTurnIndex(state.turn));
  }

  async function endHumanPlay() {
    if (state.over || state.busy || !isHumanTurn() || state.phase !== 'play') return;
    if (state.duel || state.mode !== 'play') return;
    state.busy = true;
    state.mode = 'idle';
    state.selectedUid = null;
    state.targetSet = new Set();
    renderAll();
    await finishTurn(human());
  }

  /* ---------------- 功能牌与装备牌 ---------------- */

  function equipmentActive(player, opponent, id) {
    if (!hasEquipped(player, id)) return false;
    return !hasEquipped(opponent, 'qinggang');
  }

  function wolfClubBlocker(player) {
    var turnP = state.players[state.turn];
    if (!turnP || !turnP.alive || turnP === player) return null;
    if (!hasEquipped(turnP, 'langyabang')) return null;
    if (player && player.jelly) return null;
    return turnP;
  }

  function livingNeighbors(player) {
    var alive = state.players.filter(function (q) { return q.alive; });
    var idx = alive.indexOf(player);
    var result = [];
    if (idx < 0 || alive.length < 2) return result;
    [alive[(idx - 1 + alive.length) % alive.length], alive[(idx + 1) % alive.length]].forEach(function (q) {
      if (q && q !== player && result.indexOf(q) < 0) result.push(q);
    });
    return result;
  }

  function functionTargetsFor(card, owner) {
    var others = state.players.filter(function (q) { return q.alive && q !== owner; });
    if (card.id === 'guohe') {
      return others.filter(function (q) { return cardCountOf(q) > 0; });
    }
    if (card.id === 'shunshou') {
      return livingNeighbors(owner).filter(function (q) { return cardCountOf(q) > 0; });
    }
    if (card.id === 'yanpai' || card.id === 'dengdua' || card.id === 'wugao') {
      return others.filter(function (q) { return q.hand.length > 0; });
    }
    if (card.id === 'pinhaofan') {
      return others;
    }
    if (card.id === 'qinglvbinggun' || card.id === 'shenqi' || card.id === 'sixiang') {
      return state.players.filter(function (q) { return q.alive; });
    }
    return [];
  }

  function gangguanBurst(owner) {
    if (!owner || !owner.alive) return;
    var cleared = 0;
    state.players.forEach(function (q) {
      if (q === owner || !q.alive) return;
      var basics = q.hand.filter(function (c) { return c.type === 'basic'; });
      if (!basics.length) return;
      basics.forEach(function (c) {
        removeCard(q, c);
        state.discard.push(c);
      });
      cleared += basics.length;
      addLog('<b>' + esc(q.name) + '</b> 受【钢管】震动影响，弃置 ' + basics.length + ' 张基本牌。', 'system');
    });
    if (cleared) {
      addLog('【钢管】落地，场上其他玩家共弃置 ' + cleared + ' 张基本牌。', 'system');
    }
  }

  function equipCard(player, card) {
    removeCard(player, card);
    var replaced = [];

    if (isClaw(card)) {
      if (!player.equipment) {
        player.equipment = card;
      } else if (!isClaw(player.equipment)) {
        replaced.push(player.equipment);
        player.equipment = card;
      } else if (player.equipment.id === card.id) {
        replaced.push(player.equipment);
        player.equipment = card;
      } else if (!player.offhand) {
        player.offhand = card;
      } else if (player.offhand.id === card.id) {
        replaced.push(player.offhand);
        player.offhand = card;
      } else {
        replaced.push(player.equipment);
        player.equipment = card;
      }
    } else {
      if (player.equipment) replaced.push(player.equipment);
      if (player.offhand) replaced.push(player.offhand);
      player.equipment = card;
      player.offhand = null;
    }

    replaced.forEach(function (old) { state.discard.push(old); });
    addLog('<b>' + esc(player.name) + '</b> 装备了' + cardLabel(card) +
      (replaced.length ? '，替换下' + replaced.map(cardLabel).join('、') : '') + '。', 'system');
    if (player.isHuman) setHint('已装备' + cardLabel(card) + '。');
    showBoardFx(esc(player.name) + ' 装备' + cardLabel(card), 'play');
    seatCast(player.index);
    var gangTrigger = card.id === 'gangguan' || replaced.some(function (old) { return old.id === 'gangguan'; });
    if (gangTrigger) gangguanBurst(player);
    renderAll();
  }

  function beginFunction(card) {
    if (!canActNow()) {
      SG.toast('现在不能使用功能牌');
      return;
    }
    if (card.id === 'wuxie') {
      SG.toast('【无懈可击】只能在功能牌结算时打出');
      return;
    }
    if (card.id === 'tprot') {
      SG.toast('【T公司协议】只能在其他玩家的行动阶段打出');
      return;
    }
    if (isPreTurnCard(card)) {
      SG.toast('【' + card.name + '】只能在某名玩家的回合开始前打出');
      return;
    }
    if (card.id === 'lianlian') {
      SG.toast('【咱俩练练】只能在你成为拼点目标时、拼点前打出');
      return;
    }
    if (card.id === 'bingkai' || card.id === 'dunpai') {
      SG.toast('【' + card.name + '】只能在拼点前打出');
      return;
    }
    if (card.id === 'fanwuzi') {
      SG.toast('【反物质子弹】只能在拼点前打出');
      return;
    }
    if (['wuzhong', 'liliang', 'gongzuotai', 'zhiliao', 'dangao',
      'juren', 'julie', 'eluan', 'magnum', 'qiaolezi', 'heiyu', 'yinlibo',
      'danshengbinggun', 'zhailongpaomian', 'gousheng'].indexOf(card.id) >= 0) {
      if (card.id === 'gongzuotai' && handCountOfType(human(), 'basic') < 1) {
        SG.toast('需要一张基本牌才能使用【工作台】');
        return;
      }
      if (card.id === 'gousheng' && human().hand.filter(function (c) { return c.id === 'gousheng'; }).length >= 8) {
        SG.toast('手牌中的【狗剩】已满 8 张，不能再打出');
        return;
      }
      if (card.id === 'zhiliao' && human().hp >= human().maxHp) {
        SG.toast('血量已满，无需使用【治疗药水】');
        return;
      }
      if (card.id === 'zhiliao' && !canHealHp(human())) {
        SG.toast('【失乐园】令你无法以常规方式恢复血量');
        return;
      }
      playHumanFunction(card, null);
      return;
    }
    var targets = functionTargetsFor(card, human());
    if (!targets.length) {
      SG.toast(card.id === 'shunshou' ? '相邻座次没有有牌的其他玩家'
        : card.id === 'pinhaofan' ? '场上没有其他存活玩家' : '没有有牌的其他玩家');
      return;
    }
    if (targetActionBlocked()) {
      SG.toast('开局休战期间不能进行需要选定目标的行动');
      return;
    }
    state.playPicks = [];
    state.functionPlay = { card: card };
    state.mode = 'functionTarget';
    state.selectedUid = null;
    state.targetSet = new Set(targets.map(function (p) { return p.index; }));
    setHint(card.id === 'shunshou'
      ? '已选【顺手牵羊】，点击一名相邻座次的有牌玩家。'
      : card.id === 'pinhaofan'
        ? '已选【拼好饭】，点击一名其他玩家，与其同时回复 3 点饱食度。'
        : card.id === 'qinglvbinggun'
          ? '已选【情侣冰棍】，点击一名玩家（包括自己），将【单身冰棍】置入其手牌。'
          : card.id === 'shenqi'
            ? '已选【神器】，点击一名玩家（包括自己），将【狗剩】置入其手牌。'
            : card.id === 'sixiang'
              ? '已选【思想钢印】，点击一名玩家（包括自己），本回合改变其一种花色的含义。'
            : '已选' + cardLabel(card) + '，点击一名有牌的其他玩家。');
    renderAll();
  }

  async function playHumanFunction(card, target) {
    if (state.over || state.busy || !isHumanTurn()) return;
    state.busy = true;
    state.mode = 'idle';
    state.playPicks = [];
    state.functionPlay = null;
    state.targetSet = new Set();
    state.selectedUid = null;
    renderAll();
    await resolveFunction(card, human(), target);
    if (state.over) return;
    state.busy = false;
    if (human().alive && isHumanTurn() && state.phase === 'play') {
      state.mode = 'play';
      setHint('功能牌结算完毕，可继续行动。');
    }
    renderAll();
  }

  async function resolveFunction(card, owner, target) {
    removeCard(owner, card);
    if (state.discard.indexOf(card) < 0) state.discard.push(card);
    addLog('<b>' + esc(owner.name) + '</b> 使用' + cardLabel(card) +
      (target ? '，目标为 <b>' + esc(target.name) + '</b>' : '') + '。', 'play');
    state.busy = true;
    setHint(owner.name + ' 正在结算' + cardLabel(card) + '…');
    renderAll();
    await wait(260);
    if (state.over) return;

    if (eventActive('qinshi')) {
      await erosionTrigger(owner, '打出功能牌');
      if (state.over) return;
      if (!owner.alive) return;
    }

    if (eventActive('cibao')) {
      addLog('<b>' + esc(owner.name) + '</b> 打出的' + cardLabel(card) + ' 被【磁暴】干扰，效果失效。', 'event');
      setHint('【磁暴】令' + cardLabel(card) + '失效。');
      renderAll();
      await wait(320);
      return;
    }

    var wolfOwner = wolfClubBlocker(owner);
    if (wolfOwner) {
      addLog('<b>' + esc(owner.name) + '</b> 打出的' + cardLabel(card) + ' 被 <b>' +
        esc(wolfOwner.name) + '</b> 的【狼牙棒】压制，效果失效。', 'system');
      setHint('【狼牙棒】令' + cardLabel(card) + '失效。');
      renderAll();
      await wait(320);
      return;
    }

    var nullified = owner.jelly ? false : await runNullifyChain(card, owner, target);
    if (state.over) return;
    if (nullified) {
      addLog(cardLabel(card) + ' 被【无懈可击】抵消。', 'system');
      setHint(cardLabel(card) + ' 被抵消。');
      renderAll();
      await wait(300);
      return;
    }

    if (card.id === 'wuzhong') {
      var fn = drawCards(owner, 'function', 1);
      var bs = drawCards(owner, 'basic', 1);
      addLog('<b>' + esc(owner.name) + '</b> 摸了 ' + fn + ' 张功能牌和 ' + bs + ' 张基本牌。', 'draw');
    } else if (card.id === 'gongzuotai') {
      var basicEntries = owner.hand.filter(function (c) { return c.type === 'basic'; })
        .map(function (c) { return { card: c, equipment: false }; });
      var basicPick = null;
      if (owner.isHuman) {
        var chosenBasic = await openPick(owner, 1, {
          title: '工作台',
          sub: '弃置一张基本牌，摸一张装备牌。',
          entries: basicEntries,
          revealHand: true,
          cancelable: false
        });
        basicPick = chosenBasic && chosenBasic[0];
      } else if (basicEntries.length) {
        basicPick = basicEntries[0];
      }
      if (basicPick) {
        removeCard(owner, basicPick.card);
        state.discard.push(basicPick.card);
        var newEquip = drawCards(owner, 'equipment', 1);
        addLog('<b>' + esc(owner.name) + '</b> 弃置' + cardLabel(basicPick.card) +
          '，摸取' + (newEquip ? '一张装备牌' : '牌（装备牌堆已空）') + '。', 'draw');
      }
    } else if (card.id === 'liliang') {
      owner.duelDamageBonus = (owner.duelDamageBonus || 0) + 1;
      addLog('<b>' + esc(owner.name) + '</b> 喝下【力量药水】，本回合拼点伤害 +1。', 'system');
    } else if (card.id === 'zhiliao') {
      var healed = Math.min(2, owner.maxHp - owner.hp);
      owner.hp += healed;
      addLog('<b>' + esc(owner.name) + '</b> 使用【治疗药水】，回复 ' + healed + ' 点血量（' +
        owner.hp + '/' + owner.maxHp + '）。', 'heal');
    } else if (card.id === 'dangao') {
      var selfGain = Math.min(3, owner.maxSatiety - owner.satiety);
      owner.satiety += selfGain;
      var othersGain = 0;
      state.players.forEach(function (q) {
        if (q === owner || !q.alive) return;
        var gain = Math.min(1, q.maxSatiety - q.satiety);
        q.satiety += gain;
        if (gain) othersGain += 1;
      });
      addLog('<b>' + esc(owner.name) + '</b> 吃下【蛋糕】，回复 ' + selfGain + ' 点饱食度；' +
        othersGain + ' 名其他玩家各回复 1 点饱食度。', 'heal');
    } else if (card.id === 'juren') {
      var rivals = state.players.filter(function (q) { return q.alive && q !== owner; });
      rivals.sort(function (a, b) {
        return (b.hp + b.satiety) - (a.hp + a.satiety) || b.hand.length - a.hand.length;
      });
      var victim = rivals[0];
      if (victim) {
        addLog('<b>' + esc(owner.name) + '</b> 吹响【巨人口哨】，巨人选中了 <b>' + esc(victim.name) + '</b>。', 'play');
        setHint(owner.name + ' 吹响【巨人口哨】，巨人袭击 ' + victim.name + '。');
        renderAll();
        await wait(360);
        await damage(victim, 5, owner);
      }
    } else if (card.id === 'julie') {
      owner.frenzy = true;
      owner.frenzyDeaths = 0;
      state.frenzyOwner = owner.index;
      addLog('<b>' + esc(owner.name) + '</b> 的【剧烈搏动】开始：本回合拼点不限次数、伤害 +2，' +
        '其他玩家濒死即死；若回合结束无人死亡，自己死亡。', 'system');
    } else if (card.id === 'eluan') {
      owner.pebbleTurns = 2;
      addLog('<b>' + esc(owner.name) + '</b> 握住【鹅卵石】：接下来两个回合开始各回复 2 点血量，' +
        '但效果结束前进入濒死会直接死亡。', 'system');
    } else if (card.id === 'magnum') {
      var magnumDraw = drawCards(owner, 'function', 1);
      addLog('<b>' + esc(owner.name) + '</b> 弃置【.338马格南】，摸取' +
        (magnumDraw ? '一张功能牌' : '牌（功能牌堆已空）') + '。', 'draw');
    } else if (card.id === 'qiaolezi') {
      owner.hp = owner.maxHp;
      owner.satiety = owner.maxSatiety;
      owner.sweetCurse = true;
      addLog('<b>' + esc(owner.name) + '</b> 吃下【巧乐兹】，血量与饱食度回满；' +
        '若回合结束时仍有手牌，将直接死亡。', 'heal');
      setHint(owner.name + ' 的血量与饱食度回满，但本回合结束时必须清空手牌。');
      renderAll();
      await wait(360);
    } else if (card.id === 'shuimubing') {
      owner.hp = owner.maxHp;
      owner.jelly = true;
      addLog('<b>' + esc(owner.name) + '</b> 患上【水母病】：血量回满，本回合行动不会失效且不受限制，' +
        '但回合结束时需要弃置所有手牌。', 'heal');
      setHint(owner.name + ' 的血量回满，本回合不受限制，但结束时必须清空手牌。');
      renderAll();
      await wait(360);
    } else if (card.id === 'yanpai') {
      addLog('<b>' + esc(owner.name) + '</b> 打出【我要验牌】，展示 <b>' + esc(target.name) + '</b> 的全部手牌。', 'respond');
      setHint('正在验看 ' + target.name + ' 的手牌。');
      renderAll();
      if (owner.isHuman) {
        await openPick(target, 0, {
          title: '我要验牌 · ' + target.name,
          sub: '对方的全部手牌，看完点「关闭」继续。',
          eyebrow: '功能牌 · 我要验牌',
          entries: target.hand.map(function (c) { return { card: c, equipment: false }; }),
          revealHand: true,
          cancelable: false
        });
        if (state.over) return;
      } else {
        await wait(420);
      }
    } else if (card.id === 'pinhaofan') {
      var mealSelf = Math.min(3, owner.maxSatiety - owner.satiety);
      owner.satiety += mealSelf;
      var mealOther = Math.min(3, target.maxSatiety - target.satiety);
      target.satiety += mealOther;
      addLog('<b>' + esc(owner.name) + '</b> 拼好饭，与 <b>' + esc(target.name) + '</b> 同时回复饱食度：你 +' +
        mealSelf + '，对方 +' + mealOther + '。', 'heal');
    } else if (card.id === 'dengdua') {
      var viewed = target.hand[Math.floor(Math.random() * target.hand.length)];
      if (viewed) {
        addLog('<b>' + esc(owner.name) + '</b> 观看了 <b>' + esc(target.name) + '</b> 的一张' +
          D.TYPE_LABEL[viewed.type] + '：' + cardLabel(viewed) + '。', 'respond');
        setHint('你看到 ' + target.name + ' 的一张' + D.TYPE_LABEL[viewed.type] +
          '：' + cardLabel(viewed) + '，可选择打出一张【杀】。');
        showBoardFx(esc(owner.name) + ' 观看 ' + cardLabel(viewed), 'respond');
        renderAll();
        await wait(420);
        if (state.over) return;
        var duoKills = owner.hand.filter(function (c) { return c.id === 'sha'; });
        var duoKill = null;
        if (duoKills.length) {
          if (owner.isHuman) {
            var duoPick = await openPick(owner, 1, {
              title: '登dua郎',
              sub: '打出一张【杀】对 ' + target.name + ' 造成对应伤害并夺走观看的牌；取消则只看牌。',
              eyebrow: '功能牌 · 登dua郎',
              entries: duoKills.map(function (c) {
                return {
                  card: c,
                  equipment: false,
                  label: '【杀·' + c.rankLabel + '】· ' + D.damageForPoint(c.point) + ' 伤'
                };
              }),
              revealHand: true,
              cancelable: true
            });
            duoKill = duoPick && duoPick[0] ? duoPick[0].card : null;
          } else {
            var duoBest = duoKills.slice().sort(function (a, b) { return b.point - a.point; })[0];
            var duoBestDamage = D.damageForPoint(duoBest.point);
            if (target.hp <= duoBestDamage || (owner.hp >= target.hp && Math.random() < 0.6)) duoKill = duoBest;
          }
          if (state.over) return;
        }
        if (duoKill) {
          removeCard(owner, duoKill);
          state.discard.push(duoKill);
          var viewedIdx = target.hand.indexOf(viewed);
          if (viewedIdx >= 0) {
            target.hand.splice(viewedIdx, 1);
            owner.hand.push(viewed);
          }
          var duoDamage = D.damageForPoint(duoKill.point);
          addLog('<b>' + esc(owner.name) + '</b> 打出' + cardLabel(duoKill) + '，对 <b>' +
            esc(target.name) + '</b> 造成 ' + duoDamage + ' 点伤害，并获得观看的' + cardLabel(viewed) + '。', 'duel');
          showBoardFx(esc(owner.name) + ' 打出' + cardLabel(duoKill), 'duel');
          renderAll();
          await wait(340);
          await damage(target, duoDamage, owner);
        }
      }
    } else if (card.id === 'wugao') {
      var wugaoCount = target.hand.length;
      target.hand.forEach(function (c) { state.discard.push(c); });
      target.hand = [];
      var wugaoDrawn = drawCards(target, 'basic', wugaoCount);
      addLog('<b>' + esc(target.name) + '</b> 受到【诬告】，弃置全部 ' + wugaoCount +
        ' 张手牌，随后摸了 ' + wugaoDrawn + ' 张基本牌。', 'system');
      setHint(target.name + ' 的手牌已被【诬告】换成基本牌。');
      renderAll();
      await wait(320);
    } else if (card.id === 'danshengbinggun') {
      var bingGain = Math.min(2, owner.maxSatiety - owner.satiety);
      owner.satiety += bingGain;
      addLog('<b>' + esc(owner.name) + '</b> 吃掉【单身冰棍】，回复 ' + bingGain +
        ' 点饱食度（' + owner.satiety + '/' + owner.maxSatiety + '）。', 'heal');
    } else if (card.id === 'zhailongpaomian') {
      var dryNoodle = Math.random() < 0.5;
      var noodleGain = Math.min(dryNoodle ? 3 : 1, owner.maxSatiety - owner.satiety);
      owner.satiety += noodleGain;
      addLog('<b>' + esc(owner.name) + '</b> ' + (dryNoodle ? '干吃' : '泡面') + '【宅龙泡面】，回复 ' +
        noodleGain + ' 点饱食度（' + owner.satiety + '/' + owner.maxSatiety + '）。', 'heal');
    } else if (card.id === 'qinglvbinggun') {
      var loveHeal = canHealHp(owner) ? Math.min(2, owner.maxHp - owner.hp) : 0;
      owner.hp += loveHeal;
      var loveBing = makeTokenCard('danshengbinggun');
      if (loveBing) target.hand.push(loveBing);
      addLog('<b>' + esc(owner.name) + '</b> 分享【情侣冰棍】，回复 ' + loveHeal +
        ' 点血量，并将一张【单身冰棍】交给 <b>' + esc(target.name) + '</b>。', 'heal');
      setHint(target.name + ' 获得了一张【单身冰棍】。');
      renderAll();
      await wait(300);
    } else if (card.id === 'gousheng') {
      var boneA = makeTokenCard('gousheng');
      var boneB = makeTokenCard('gousheng');
      if (boneA) owner.hand.push(boneA);
      if (boneB) owner.hand.push(boneB);
      var boneCount = owner.hand.filter(function (c) { return c.id === 'gousheng'; }).length;
      addLog('<b>' + esc(owner.name) + '</b> 打出【狗剩】，再摸两张【狗剩】（手牌中共 ' + boneCount + ' 张）。', 'draw');
    } else if (card.id === 'shenqi') {
      var giftBone = makeTokenCard('gousheng');
      if (giftBone) target.hand.push(giftBone);
      addLog('<b>' + esc(owner.name) + '</b> 使用【神器】，将一张【狗剩】塞进 <b>' +
        esc(target.name) + '</b> 的手牌。', 'system');
      setHint(target.name + ' 的手牌里多了一张【狗剩】。');
      renderAll();
      await wait(300);
    } else if (card.id === 'heiyu') {
      owner.blackDomain = true;
      addLog('<b>' + esc(owner.name) + '</b> 展开【黑域】：直到其下个回合开始前，无法成为拼点目标，也不能发起拼点。', 'system');
      setHint('【黑域】生效：直到你的下个回合开始前，你无法成为拼点目标，也不能发起拼点。');
      renderAll();
      await wait(300);
    } else if (card.id === 'yinlibo') {
      addLog('<b>' + esc(owner.name) + '</b> 启动【引力波天线】，广播向宇宙深处扩散…', 'play');
      setHint('【引力波天线】正在引发一场随机特殊事件…');
      renderAll();
      await wait(420);
      spawnRandomEvent('【引力波天线】触发');
    } else if (card.id === 'sixiang') {
      var marks = [['♠', '♥'], ['♠', '♦'], ['♣', '♥'], ['♣', '♦'], ['♥', '♦'], ['♦', '♠']];
      var markPair = null;
      if (target) {
        if (owner.isHuman) {
          var markEntries = marks.map(function (pr, i) {
            return {
              card: {
                uid: 'sixiang-' + i,
                id: 'sixiangopt',
                name: pr[0] + '→' + pr[1],
                type: 'function',
                typeName: '花色映射',
                suit: '◇',
                rankLabel: '',
                point: 0,
                effect: pr[0] + ' 视为 ' + pr[1]
              },
              equipment: true,
              label: '视为 ' + pr[1]
            };
          });
          var markPick = await openPick(owner, 1, {
            title: '思想钢印 · 花色映射',
            sub: '选择本回合生效的转换：前者视为后者。',
            eyebrow: '思想钢印',
            entries: markEntries,
            cancelable: false
          });
          var pickIndex = markPick && markPick[0] ? Number(String(markPick[0].card.uid).split('-')[1]) : -1;
          markPair = marks[pickIndex] || marks[0];
        } else {
          markPair = marks[Math.floor(Math.random() * marks.length)];
        }
        applySuitMark(target, markPair, owner);
        setHint('【思想钢印】生效：' + target.name + ' 的手牌中 ' + markPair[0] + ' 视为 ' +
          markPair[1] + '，直到本回合结束。');
        renderAll();
        await wait(300);
      }
    } else if (card.id === 'guohe' || card.id === 'shunshou') {
      var picked = null;
      if (owner.isHuman) {
        picked = await openPick(target, 1, {
          title: card.id === 'guohe' ? '过河拆桥' : '顺手牵羊',
          sub: card.id === 'guohe'
            ? '选择目标的一张牌弃置。手牌只显示牌背类别，装备牌明示。'
            : '选择目标的一张牌获得。手牌只显示牌背类别，装备牌明示。',
          cancelable: false
        });
      } else {
        await wait(320);
        var entry = randomEntryOf(target);
        picked = entry ? [entry] : null;
      }
      if (picked && picked.length) commitFunctionPick(card, owner, target, picked[0]);
    }
    showBoardFx(esc(owner.name) + ' 使用【' + esc(card.name) + '】', 'play');
    seatCast(owner.index);
    renderAll();
    await wait(280);
  }

  function randomEntryOf(owner) {
    var entries = [];
    owner.hand.forEach(function (card) { entries.push({ card: card, equipment: false }); });
    pushEquipmentEntries(owner, entries);
    if (!entries.length) return null;
    return entries[Math.floor(Math.random() * entries.length)];
  }

  function takeEntry(owner, entry) {
    if (entry.equipment) {
      if (entry.slot === 'offhand' || (!entry.slot && owner.offhand === entry.card)) {
        owner.offhand = null;
      } else {
        owner.equipment = null;
      }
    } else {
      removeCard(owner, entry.card);
    }
  }

  function commitFunctionPick(card, owner, target, entry) {
    takeEntry(target, entry);
    if (card.id === 'shunshou') {
      owner.hand.push(entry.card);
      addLog('<b>' + esc(owner.name) + '</b> 获得了 ' + esc(target.name) + ' 的一张' +
        D.TYPE_LABEL[entry.card.type] + (entry.equipment ? '（装备）' : '') + '。', 'draw');
    } else {
      state.discard.push(entry.card);
      addLog('<b>' + esc(owner.name) + '</b> 弃置了 ' + esc(target.name) + ' 的一张' +
        D.TYPE_LABEL[entry.card.type] + (entry.equipment ? '（装备）' : '') + '。', 'system');
      if (entry.equipment && entry.card.id === 'gangguan') gangguanBurst(target);
    }
  }

  function playersAliveFrom(startIndex) {
    var order = [];
    for (var step = 0; step < state.players.length; step += 1) {
      var p = state.players[(startIndex + step) % state.players.length];
      if (p && p.alive) order.push(p);
    }
    return order;
  }

  async function runNullifyChain(card, owner, target) {
    var nullified = false;
    var start = nextAliveIndex(owner.index);
    var guard = 0;
    while (guard < 18) {
      guard += 1;
      var acted = false;
      var order = playersAliveFrom(start);
      for (var i = 0; i < order.length; i += 1) {
        var p = order[i];
        if (p === owner && !nullified) continue;
        if (!p.hand.some(function (c) { return c.id === 'wuxie'; })) continue;
        var wolfOwner = wolfClubBlocker(p);
        if (wolfOwner) {
          addLog('<b>' + esc(p.name) + '</b> 的【无懈可击】被 <b>' + esc(wolfOwner.name) +
            '</b> 的【狼牙棒】压制，无法打出。', 'system');
          renderAll();
          await wait(220);
          continue;
        }
        setHint('询问 ' + p.name + ' 是否打出【无懈可击】…');
        var use = await askNullify(p, card, owner, target, nullified);
        if (state.over) return false;
        if (!use) continue;
        if (p.hand.indexOf(use) >= 0) {
          removeCard(p, use);
          state.discard.push(use);
        }
        nullified = !nullified;
        acted = true;
        addLog('<b>' + esc(p.name) + '</b> 打出【无懈可击】，' +
          (nullified ? '抵消' : '恢复') + '了' + cardLabel(card) + '的结算。', 'system');
        setHint(p.name + ' 打出【无懈可击】。');
        renderAll();
        await wait(280);
        start = nextAliveIndex(p.index);
        break;
      }
      if (!acted) break;
    }
    return nullified;
  }

  function askNullify(player, card, owner, target, nullified) {
    var wuxies = player.hand.filter(function (c) { return c.id === 'wuxie'; });
    if (player.isHuman) {
      return new Promise(function (resolve) {
        state.mode = 'nullify';
        state.pending = {
          type: 'nullify',
          card: card,
          nullified: nullified,
          hasWuxie: wuxies.length > 0,
          resolve: resolve
        };
        state.selectedUid = null;
        state.busy = false;
        touchTimer();
        setHint(wuxies.length
          ? (nullified
            ? cardLabel(card) + ' 已被抵消，可再次打出【无懈可击】恢复。'
            : '是否打出【无懈可击】抵消' + cardLabel(card) + '？')
          : '依次询问是否反制' + cardLabel(card) + '：你手里没有【无懈可击】，点「不响应」继续。');
        renderAll();
      });
    }

    setHint('询问 ' + player.name + ' 是否打出【无懈可击】…');
    renderAll();
    return aiResponsePause(900).then(function () {
      if (state.over) return null;
      markAIAction();
      if (!wuxies.length) return null;
      if (nullified) {
        if (owner === player && Math.random() < 0.75) return wuxies[0];
        return Math.random() < 0.25 ? wuxies[0] : null;
      }
      var harmful = (card.id === 'guohe' || card.id === 'shunshou') && target === player;
      if (harmful && Math.random() < 0.55) return wuxies[0];
      if (card.id === 'wuzhong' && player !== owner && Math.random() < 0.12) return wuxies[0];
      return null;
    });
  }

  /* ---------------- 选牌弹层 ---------------- */

  function openPick(owner, need, options) {
    return new Promise(function (resolve) {
      var entries = options.entries;
      if (!entries) {
        entries = [];
        owner.hand.forEach(function (card) {
          entries.push({ card: card, equipment: false });
        });
        pushEquipmentEntries(owner, entries);
      }
      state.pick = {
        owner: owner,
        entries: entries,
        need: need,
        selected: new Set(),
        anyCount: !!options.anyCount,
        minSum: options.minSum || 0,
        resolve: resolve,
        cancelable: !!options.cancelable,
        cancelText: options.cancelText || '取消',
        revealHand: !!options.revealHand,
        title: options.title || '选择一张牌',
        sub: options.sub || '',
        eyebrow: options.eyebrow || '选择'
      };
      state.selectedUid = null;
      state.mode = 'pick';
      renderPick();
      touchTimer();
    });
  }

  function pickSelectedSum(pick) {
    var sum = 0;
    pick.entries.forEach(function (entry) {
      if (pick.selected.has(entry.card.uid)) sum += entry.card.point || 0;
    });
    return sum;
  }

  function renderPick() {
    if (!els.pickPanel) return;
    var pick = state.pick;
    if (!pick) {
      els.pickPanel.hidden = true;
      if (els.handBar) els.handBar.classList.remove('is-picking');
      return;
    }
    els.pickPanel.hidden = false;
    if (els.handBar) els.handBar.classList.add('is-picking');
    els.pickEyebrow.textContent = pick.eyebrow;
    els.pickTitle.textContent = pick.title;
    els.pickSub.textContent = pick.sub;
    var sum = pickSelectedSum(pick);
    if (pick.anyCount) {
      els.pickCount.textContent = '已选 ' + pick.selected.size + ' 张 · 合计 ' + sum + ' 点' +
        (pick.minSum ? '（需 ≥' + pick.minSum + '）' : '');
    } else {
      els.pickCount.textContent = pick.need === 0 ? '仅查看' : '已选 ' + pick.selected.size + '/' + pick.need;
    }
    els.pickConfirm.textContent = (pick.need === 0 && !pick.anyCount) ? '关闭' : '确认';
    els.pickConfirm.disabled = pick.anyCount
      ? (pick.selected.size < 1 || sum < pick.minSum)
      : (pick.need === 0 ? false : pick.selected.size !== pick.need);
    els.pickCancel.hidden = !pick.cancelable;
    els.pickCancel.textContent = pick.cancelText || '取消';
    els.pickCards.innerHTML = pick.entries.map(function (entry) {
      var card = entry.card;
      var selected = pick.selected.has(card.uid);
      var face = (entry.equipment || pick.revealHand) ? D.cardFace(card) : D.cardBack(card.type);
      return '<button type="button" class="pick-card' + (selected ? ' is-selected' : '') +
        (pick.need === 0 && !pick.anyCount ? ' is-static' : '') +
        '" data-uid="' + card.uid + '" aria-pressed="' + (selected ? 'true' : 'false') + '"' +
        ' data-card-id="' + card.id + '" data-card-type="' + card.type + '"' +
        ' data-card-suit="' + (card.suit || '◇') + '" data-card-rank="' + (card.rankLabel || '') + '"' +
        ' data-card-name="' + esc(card.name) + '">' +
        face +
        '<span class="pick-card__label">' +
          (entry.label || ((entry.equipment ? '装备 · ' : '手牌 · ') + D.TYPE_LABEL[card.type])) +
        '</span>' +
        '</button>';
    }).join('');
  }

  function togglePick(uid) {
    var pick = state.pick;
    if (!pick) return;
    if (pick.need === 0 && !pick.anyCount) return;
    if (pick.selected.has(uid)) {
      pick.selected.delete(uid);
    } else if (!pick.anyCount && pick.selected.size >= pick.need) {
      SG.toast('已选够 ' + pick.need + ' 张');
      return;
    } else {
      pick.selected.add(uid);
    }
    renderPick();
  }

  function closePick(result) {
    var pick = state.pick;
    state.pick = null;
    if (els.pickPanel) els.pickPanel.hidden = true;
    if (els.handBar) els.handBar.classList.remove('is-picking');
    state.mode = 'idle';
    if ((!els.setupOverlay || els.setupOverlay.hidden) &&
        (!els.resultOverlay || els.resultOverlay.hidden)) {
      document.body.classList.remove('modal-open');
    }
    if (pick) pick.resolve(result);
  }

  function confirmPick() {
    var pick = state.pick;
    if (!pick) return;
    if (pick.anyCount) {
      if (pick.selected.size < 1 || pickSelectedSum(pick) < pick.minSum) {
        SG.toast('点数合计需达到 ' + pick.minSum);
        return;
      }
    } else if (pick.selected.size !== pick.need) {
      return;
    }
    var chosen = pick.entries.filter(function (entry) {
      return pick.selected.has(entry.card.uid);
    });
    closePick(chosen);
  }

  function cancelPick() {
    if (!state.pick || !state.pick.cancelable) return;
    closePick(null);
  }

  async function offerConvert(p) {
    if (state.over || !deckAvailable('function')) return false;
    var basics = p.hand.filter(function (c) {
      return c.type === 'basic' && c.id !== 'gousheng';
    });
    if (!basics.length) return false;

    if (p.isHuman) {
      setHint('开始阶段：可将一张基本牌变成随机功能牌（免费，每回合限一次）。');
      renderAll();
      var picked = await openPick(p, 1, {
        entries: basics.map(function (card) { return { card: card, equipment: false }; }),
        cancelable: true,
        cancelText: '跳过',
        title: '变牌 · 基本牌 → 功能牌',
        sub: '免费，每回合限一次。弃置一张基本牌，随机获得一张功能牌；不想变可以跳过。',
        eyebrow: '回合开始'
      });
      if (state.over) return false;
      if (!picked || !picked.length) {
        setHint('你跳过了本次变牌。');
        return false;
      }
      var chosen = picked[0].card;
      removeCard(p, chosen);
      state.discard.push(chosen);
      var drawn = drawCards(p, 'function', 1);
      addLog('<b>你</b> 将' + cardLabel(chosen) + '变成了' +
        (drawn ? '一张功能牌' : '一张功能牌（牌堆已空）') + '。', 'play');
      setHint(drawn ? '变牌完成：获得一张随机功能牌。' : '功能牌堆已空，变牌没有获得牌。');
      renderAll();
      await wait(360);
      return true;
    }

    var surplus = basics.length >= 3 || (basics.length >= 2 && Math.random() < 0.35);
    if (!surplus) return false;
    var fodder = basics.slice().sort(function (a, b) { return a.point - b.point; })[0];
    removeCard(p, fodder);
    state.discard.push(fodder);
    var gained = drawCards(p, 'function', 1);
    if (gained) {
      addLog('<b>' + esc(p.name) + '</b> 在开始阶段将' + cardLabel(fodder) + '变成了一张功能牌。', 'play');
      showBoardFx(esc(p.name) + ' 变牌', 'play');
      renderAll();
      await wait(520);
    } else {
      p.hand.push(fodder);
      state.discard.pop();
    }
    return !!gained;
  }

  async function askHanbing(source, target, amount) {
    if (!equipmentActive(source, target, 'hanbing')) return false;
    var need = Math.min(2, cardCountOf(target));
    if (need < 1) return false;
    if (source.isHuman) {
      var picked = await openPick(target, need, {
        title: '发动【寒冰剑】',
        sub: '防止这 ' + amount + ' 点伤害，改为弃置目标至多两张手牌或装备（当前 ' + need +
          ' 张可弃）；取消则正常造成伤害。',
        cancelable: true
      });
      if (!picked) return false;
      var humanGang = false;
      picked.forEach(function (entry) {
        takeEntry(target, entry);
        state.discard.push(entry.card);
        if (entry.equipment && entry.card.id === 'gangguan') humanGang = true;
      });
      if (humanGang) gangguanBurst(target);
      addLog('<b>你</b> 发动【寒冰剑】，弃置了 ' + esc(target.name) + ' 的 ' + picked.length + ' 张牌。', 'system');
      renderAll();
      await wait(320);
      return true;
    }
    if (target.hp <= amount) return false;
    if (Math.random() > 0.6) return false;
    var entries = [];
    target.hand.forEach(function (card) { entries.push({ card: card, equipment: false }); });
    pushEquipmentEntries(target, entries);
    var taken = shuffle(entries).slice(0, need);
    var aiGang = false;
    taken.forEach(function (entry) {
      takeEntry(target, entry);
      state.discard.push(entry.card);
      if (entry.equipment && entry.card.id === 'gangguan') aiGang = true;
    });
    if (aiGang) gangguanBurst(target);
    addLog('<b>' + esc(source.name) + '</b> 发动【寒冰剑】，弃置了 <b>' + esc(target.name) + '</b> 的 ' +
      taken.length + ' 张牌。', 'system');
    setHint(source.name + ' 的【寒冰剑】防止了伤害。');
    renderAll();
    await wait(340);
    return true;
  }

  async function maybeGuitarEvent(lead, follow) {
    if (state.over || !lead || !lead.alive) return;
    if (!equipmentActive(lead, follow, 'jita')) return;
    var total = lead.hand.reduce(function (sum, c) { return sum + (c.point || 0); }, 0);
    if (total < 16) return;

    var chosen = null;
    if (lead.isHuman) {
      var entries = lead.hand.map(function (card) { return { card: card, equipment: false }; });
      chosen = await openPick(lead, 0, {
        title: '发动【无名歌者的吉他】',
        sub: '你赢得了这次拼点。可弃置手牌中点数合计不小于 16 的任意张牌，令场上发生一件特殊事件；取消则不发动。',
        entries: entries,
        revealHand: true,
        cancelable: true,
        anyCount: true,
        minSum: 16
      });
    } else if (Math.random() < 0.65) {
      var sorted = lead.hand.slice().sort(function (a, b) { return (b.point || 0) - (a.point || 0); });
      var picked = [];
      var sum = 0;
      for (var i = 0; i < sorted.length && sum < 16; i += 1) {
        picked.push({ card: sorted[i], equipment: false });
        sum += sorted[i].point || 0;
      }
      if (sum >= 16) chosen = picked;
    }
    if (state.over) return;
    if (!chosen || !chosen.length) return;

    var spent = 0;
    chosen.forEach(function (entry) {
      removeCard(lead, entry.card);
      state.discard.push(entry.card);
      spent += entry.card.point || 0;
    });
    addLog('<b>' + esc(lead.name) + '</b> 拨响【无名歌者的吉他】，弃置点数合计 ' + spent +
      ' 的牌，令场上发生一件特殊事件。', 'play');
    setHint('【无名歌者的吉他】正在引动特殊事件…');
    renderAll();
    await wait(420);
    if (state.over) return;
    spawnRandomEvent('【无名歌者的吉他】');
    renderAll();
  }

  /* ---------------- 拼点流程 ---------------- */

  function duelTargetsFor(player) {
    if (duelBlockReason(player)) return [];
    return state.players.filter(function (q) {
      return q !== player && canBeDuelTarget(q) &&
        (player.frenzy || player.jelly || !player.dueledTargets.has(q.index));
    });
  }

  async function chooseDuelWeapon(attacker, target, attackCard) {
    var hasLeft = hasEquipped(attacker, 'zuolian');
    var hasRight = hasEquipped(attacker, 'youlian');
    if (!hasLeft && !hasRight) return null;
    var payableBasics = attacker.hand.filter(function (c) {
      return c.type === 'basic' && c !== attackCard;
    });

    var choice = null;
    if (hasLeft && hasRight) {
      if (attacker.isHuman) {
        var entries = equipmentList(attacker).filter(function (entry) {
          return isClaw(entry.card) && (entry.card.id !== 'zuolian' || payableBasics.length >= 2);
        });
        var picked = await openPick(attacker, 1, {
          title: '选择拼点用的镰刀爪',
          sub: '双持左/右镰刀爪：本场拼点选择其中一把生效，也可以取消不使用。',
          entries: entries,
          revealHand: true,
          cancelable: true
        });
        choice = picked && picked[0] ? picked[0].card.id : null;
      } else {
        if (payableBasics.length >= 2 && target.hp > 3 && Math.random() < 0.6) choice = 'zuolian';
        else choice = 'youlian';
      }
    } else {
      choice = hasLeft ? 'zuolian' : 'youlian';
    }
    if (state.over || !attacker.alive || !target.alive) return null;
    if (choice !== 'zuolian' && choice !== 'youlian') return null;

    if (choice === 'zuolian') {
      var basicCards = payableBasics;
      if (basicCards.length < 2) {
        addLog('<b>' + esc(attacker.name) + '</b> 没有两张基本牌，无法使用【左镰刀爪】。', 'system');
        return null;
      }
      var paid = null;
      if (attacker.isHuman) {
        paid = await openPick(attacker, 2, {
          title: '左镰刀爪 · 弃牌代价',
          sub: '使用左镰刀爪发起拼点前，弃置两张基本牌；取消则本次不使用镰刀爪。',
          entries: basicCards.map(function (c) { return { card: c, equipment: false }; }),
          revealHand: true,
          cancelable: true
        });
        if (!paid) return null;
      } else {
        paid = basicCards.slice(0, 2).map(function (c) { return { card: c, equipment: false }; });
      }
      paid.forEach(function (entry) {
        removeCard(attacker, entry.card);
        state.discard.push(entry.card);
      });
      attacker.usedLeftThisTurn = true;
      addLog('<b>' + esc(attacker.name) + '</b> 弃置两张基本牌，使用【左镰刀爪】发起拼点。', 'system');
      return 'zuolian';
    }

    addLog('<b>' + esc(attacker.name) + '</b> 使用【右镰刀爪】发起拼点。', 'system');
    return 'youlian';
  }

  function duelStartCardOptions(player, opponent, role) {
    if (eventActive('cibao')) return [];
    return player.hand.filter(function (c) {
      if (c.id === 'lianlian') return role === 'follow';
      if (c.id === 'bingkai' || c.id === 'dunpai' || c.id === 'fanwuzi') return true;
      if (c.id === 'magnum') return equipmentActive(player, opponent, 'awm');
      return false;
    });
  }

  function duelStartHint(card, role) {
    if (card.id === 'lianlian') return '练练';
    if (card.id === 'bingkai') return '冰甲';
    if (card.id === 'dunpai') return role === 'lead' ? '盾牌 · 封响应' : '盾牌 · 声明';
    if (card.id === 'magnum') return '马格南';
    if (card.id === 'fanwuzi') return '黑桃杀 3 伤';
    return '';
  }

  function discardFromHand(player, card) {
    removeCard(player, card);
    state.discard.push(card);
  }

  function chooseAIDuelStart(player, opponent, role, options) {
    var find = function (id) {
      return options.find(function (c) { return c.id === id; });
    };
    var shield = find('dunpai');
    if (shield) {
      if (role === 'lead') {
        if (Math.random() < 0.5) return { uid: shield.uid };
      } else {
        var missing = [];
        D.RANKS.forEach(function (rank) {
          if (!opponent.hand.some(function (c) { return c.id === 'sha' && c.point === rank.point; })) {
            missing.push(rank.point);
          }
        });
        if (missing.length && Math.random() < 0.65) {
          return { uid: shield.uid, point: missing[Math.floor(Math.random() * missing.length)] };
        }
      }
    }
    var practice = find('lianlian');
    if (practice && Math.random() < (opponent.hp <= 4 ? 0.65 : 0.35)) {
      return { uid: practice.uid };
    }
    var magnum = find('magnum');
    if (magnum && Math.random() < (role === 'lead' ? 0.7 : 0.35)) {
      return { uid: magnum.uid };
    }
    var anti = find('fanwuzi');
    if (anti && player.hand.some(function (c) {
      return effIdOf(player, c) === 'sha' && effSuitOf(player, c) === '♠';
    }) && Math.random() < 0.55) {
      return { uid: anti.uid };
    }
    var ice = find('bingkai');
    if (ice && Math.random() < (player.hp <= 4 ? 0.7 : 0.3)) {
      return { uid: ice.uid };
    }
    return null;
  }

  async function askDuelStartCard(player, opponent, role, options, d) {
    if (state.over || !player.alive || !opponent.alive || state.duel !== d) return null;

    if (player.isHuman) {
      state.mode = 'duelStart';
      state.selectedUid = null;
      state.busy = false;
      setHint((role === 'lead' ? '你先手' : '你接牌') +
        '，可在拼点前打出功能牌；这些牌只对本次拼点生效。点「不出」继续。');
      return new Promise(function (resolve) {
        state.pending = {
          type: 'duelStart',
          cards: options.map(function (c) { return c.uid; }),
          role: role,
          opponent: opponent,
          resolve: resolve
        };
        touchTimer();
        renderAll();
      }).then(function (result) {
        state.mode = 'idle';
        state.selectedUid = null;
        state.busy = true;
        renderAll();
        return result;
      });
    }

    await aiResponsePause();
    if (state.over || !state.duel || state.duel !== d) return null;
    var choice = chooseAIDuelStart(player, opponent, role, options);
    markAIAction();
    return choice;
  }

  async function applyDuelStartCard(player, opponent, role, result, d) {
    var card = player.hand.find(function (c) { return c.uid === result.uid; });
    if (!card || !d) return null;
    discardFromHand(player, card);
    markDuelPlayed(player);
    var prefix = '<b>' + esc(player.name) + '</b> 在拼点前打出';

    if (card.id === 'lianlian') {
      d.practice = { by: player.index, won: false };
      addLog(prefix + '【咱俩练练】；若' + esc(player.name) + '赢得本次拼点，' +
        esc(opponent.name) + ' 的行动阶段立即结束。', 'respond');
    } else if (card.id === 'bingkai') {
      d.iceShield[player.index] = true;
      addLog(prefix + '【冰铠甲】；本次拼点首次将受伤时免伤并夺取先手。', 'respond');
    } else if (card.id === 'dunpai') {
      if (role === 'lead') {
        d.noResponseBy = player.index;
        addLog(prefix + '【防暴盾牌】；' + esc(opponent.name) + ' 无法响应首张【杀】。', 'respond');
      } else {
        var point = result.point;
        var blocked = !opponent.hand.some(function (c) {
          return c.id === 'sha' && c.point === point;
        });
        addLog(prefix + '【防暴盾牌】，声明 ' + point + ' 点。', 'respond');
        if (blocked) {
          addLog('<b>' + esc(opponent.name) + '</b> 手中没有 ' + point + ' 点的【杀】，本次拼点失效。', 'system');
          setHint('【防暴盾牌】令本次拼点失效。');
          renderAll();
          await wait(420);
          return { cancelled: true };
        }
        addLog('<b>' + esc(opponent.name) + '</b> 手中存在 ' + point + ' 点的【杀】，拼点照常进行。', 'system');
      }
    } else if (card.id === 'magnum') {
      d.magnum[player.index] = true;
      addLog(prefix + '【.338马格南】；若' + esc(player.name) + '赢得本次拼点，' +
        esc(opponent.name) + ' 直接进入濒死。', 'respond');
    } else if (card.id === 'fanwuzi') {
      if (!d.antimatter) d.antimatter = {};
      d.antimatter[player.index] = true;
      addLog(prefix + '【反物质子弹】；本次拼点中' + esc(player.name) + ' 的黑桃【杀】均造成 3 点伤害。', 'respond');
    }
    showBoardFx(esc(player.name) + ' 拼点前打出【' + esc(card.name) + '】', 'respond');
    seatCast(player.index);
    renderAll();
    await wait(420);
    return { cancelled: false };
  }

  async function startDuel(attacker, target, card) {
    if (state.over || !attacker.alive || !target.alive) return null;
    if (duelBlockReason(attacker) || !canBeDuelTarget(target)) return null;
    if (!attacker.frenzy && attacker.dueledTargets.has(target.index)) return null;
    var weapon = await chooseDuelWeapon(attacker, target, card);
    if (state.over || !attacker.alive || !target.alive) return null;
    removeCard(attacker, card);
    state.discard.push(card);
    attacker.dueledTargets.add(target.index);
    if (attacker.isHuman) state.duels += 1;
    state.duel = {
      lead: attacker.index,
      follow: target.index,
      attack: card,
      reply: null,
      chain: 0,
      initiator: attacker.index,
      target: target.index,
      weapon: weapon,
      weaponOwner: weapon ? attacker.index : null,
      iceShield: {},
      noShan: false,
      noResponseBy: null,
      practice: null,
      magnum: {},
      antimatter: {},
      played: {}
    };
    markDuelPlayed(attacker);
    state.mode = 'idle';
    state.busy = true;
    state.selectedUid = null;
    state.targetSet = new Set();
    setHint(attacker.name + ' 对 ' + target.name + ' 发起拼点。');
    addLog('<b>' + esc(attacker.name) + '</b> 对 <b>' + esc(target.name) + '</b> 发起拼点，先手打出' +
      duelAttackLabel(state.duel) + '，' + duelDamageText(state.duel) + '。', 'duel');
    showBoardFx(esc(attacker.name) + ' 打出' + duelAttackLabel(state.duel), 'duel');
    seatCast(attacker.index);
    renderAll();
    await wait(620);
    if (state.over) return { usedRight: weapon === 'youlian' };

    if (eventActive('qinshi')) {
      await erosionTrigger(attacker, '发起拼点');
      if (state.over) return { usedRight: weapon === 'youlian' };
      if (!attacker.alive) {
        state.duel = null;
        state.pending = null;
        state.selectedUid = null;
        state.targetSet = new Set();
        state.mode = isHumanTurn() && state.phase === 'play' ? 'play' : 'idle';
        state.busy = false;
        renderAll();
        return { usedRight: weapon === 'youlian' };
      }
    }

    var duelRef = state.duel;
    var preDuel = [
      { player: target, opponent: attacker, role: 'follow' },
      { player: attacker, opponent: target, role: 'lead' }
    ];
    for (var pi = 0; pi < preDuel.length; pi += 1) {
      var entry = preDuel[pi];
      var guard = 0;
      while (guard < 8 && !state.over && state.duel === duelRef) {
        guard += 1;
        var options = duelStartCardOptions(entry.player, entry.opponent, entry.role);
        if (!options.length) break;
        var choice = await askDuelStartCard(entry.player, entry.opponent, entry.role, options, duelRef);
        if (state.over || state.duel !== duelRef) return { usedRight: weapon === 'youlian' };
        if (!choice) break;
        var outcome = await applyDuelStartCard(entry.player, entry.opponent, entry.role, choice, duelRef);
        if (state.over) return { usedRight: weapon === 'youlian' };
        if (outcome && outcome.cancelled) {
          state.duel = null;
          state.pending = null;
          state.selectedUid = null;
          state.targetSet = new Set();
          state.mode = isHumanTurn() && state.phase === 'play' ? 'play' : 'idle';
          state.busy = false;
          renderAll();
          return { usedRight: weapon === 'youlian', cancelled: true };
        }
      }
    }
    if (state.over || !state.duel) return { usedRight: weapon === 'youlian' };

    await duelRespond();
    if (state.over) return { usedRight: weapon === 'youlian' };

    var practiceEnd = !!(duelRef.practice && duelRef.practice.won);
    state.duel = null;
    state.pending = null;
    state.selectedUid = null;
    state.targetSet = new Set();
    state.mode = isHumanTurn() && state.phase === 'play' ? 'play' : 'idle';
    state.busy = false;
    if (practiceEnd) {
      addLog('<b>' + esc(target.name) + '</b> 的【咱俩练练】获胜，<b>' + esc(attacker.name) + '</b> 的行动阶段结束。', 'system');
      setHint('【咱俩练练】生效，' + attacker.name + ' 结束行动阶段。');
    } else if (isHumanTurn() && state.phase === 'play') {
      setHint('拼点结束，可继续选择目标或结束行动。');
    }
    renderAll();
    return { usedRight: weapon === 'youlian', practiceEnd: practiceEnd };
  }

  async function tryDuelShield(d, target, source) {
    if (!d.iceShield || !d.iceShield[target.index]) return false;
    delete d.iceShield[target.index];
    d.lead = target.index;
    d.follow = source.index;
    d.reply = null;
    d.noResponseBy = target.index;
    addLog('<b>' + esc(target.name) + '</b> 的【冰铠甲】防止了这次伤害，并获得先手；' +
      esc(source.name) + ' 无法响应其下一张牌。', 'system');
    setHint(target.name + ' 触发【冰铠甲】，免伤并夺取先手。');
    renderAll();
    await wait(320);
    return true;
  }

  function markLeftClawHit(d, target) {
    if (!d || d.weapon !== 'zuolian' || d.weaponOwner !== d.lead) return;
    target.skipNextPlay = true;
    addLog('<b>' + esc(target.name) + '</b> 被【左镰刀爪】击中，下个行动阶段将被跳过。', 'system');
  }

  async function gangguanDuelTax(d) {
    if (!d || !d.attack || d.attack.id !== 'sha') return;
    var lead = state.players[d.lead];
    var follow = state.players[d.follow];
    if (!lead || !follow || !lead.alive || !follow.alive) return;
    if (!equipmentActive(lead, follow, 'gangguan')) return;
    if (!follow.hand.length) return;
    addLog('<b>' + esc(lead.name) + '</b> 的【钢管】震响，<b>' + esc(follow.name) + '</b> 须弃置一张手牌。', 'system');
    setHint(follow.name + ' 受【钢管】影响，须弃置一张手牌。');
    renderAll();
    await wait(300);
    if (state.over || !state.duel) return;
    var card = null;
    if (follow.isHuman) {
      var picked = await openPick(follow, 1, {
        title: '钢管',
        sub: '对方在拼点中打出【杀】，你需要弃置一张手牌。',
        eyebrow: '装备 · 钢管',
        cancelable: false,
        revealHand: true
      });
      card = picked && picked[0] ? picked[0].card : null;
    } else {
      card = follow.hand[Math.floor(Math.random() * follow.hand.length)];
    }
    if (!card) return;
    removeCard(follow, card);
    state.discard.push(card);
    addLog('<b>' + esc(follow.name) + '</b> 弃置了 ' + cardLabel(card) + '。', 'system');
    renderAll();
    await wait(260);
  }

  async function duelRespond() {
    var d = state.duel;
    if (!d || state.over) return;
    var lead = state.players[d.lead];
    var follow = state.players[d.follow];
    if (!lead || !follow || !lead.alive || !follow.alive) return;

    await gangguanDuelTax(d);
    if (state.over || !state.duel) return;

    d.chain += 1;
    if (d.chain > 60) {
      addLog('本次拼点过长，自动结束。', 'system');
      state.duel = null;
      renderAll();
      return;
    }

    var attack = d.attack;
    var damageAmount = duelAttackDamage(d);
    var forcedNoResponse = d.noResponseBy === d.lead;
    if (forcedNoResponse) {
      d.noResponseBy = null;
      addLog('<b>' + esc(follow.name) + '</b> 受效果影响，无法响应' + cardLabel(attack) + '。', 'system');
    }
    setHint(follow.name + ' 正在决定是否接牌…');
    renderAll();

    var response = forcedNoResponse ? null : await askDuelResponse(follow, attack, lead);
    if (state.over || !state.duel) return;
    if (response) {
      d.reply = response;
      renderAll();
      showBoardFx(esc(follow.name) + ' 打出' + cardLabel(response), 'respond');
      seatCast(follow.index);
      await wait(420);
    }
    if (!response) {
      addLog('<b>' + esc(follow.name) + '</b> ' + (forcedNoResponse ? '无法响应' : '不接') + cardLabel(attack) + '。', 'system');
      setHint(follow.name + ' 不接，将结算 ' + duelDamageOutcome(d).amount + ' 点伤害。');
      renderAll();
      await wait(420);

      var shielded = await tryDuelShield(d, follow, lead);
      if (state.over || !state.duel) return;
      if (shielded) {
        await duelContinue(d.lead, d.follow);
        return;
      }

      var frozen = await askHanbing(lead, follow, damageAmount);
      if (state.over) return;
      var magnumHit = !!(d.magnum && d.magnum[lead.index]);
      if (equipmentActive(lead, follow, 'g18')) {
        var stolen = follow.equipment ? { card: follow.equipment, slot: 'equipment' }
          : (follow.offhand ? { card: follow.offhand, slot: 'offhand' } : null);
        if (stolen) {
          if (stolen.slot === 'offhand') follow.offhand = null;
          else follow.equipment = null;
          lead.hand.push(stolen.card);
          addLog('<b>' + esc(lead.name) + '</b> 的【G18】夺取了 ' + esc(follow.name) + ' 的【' +
            stolen.card.name + '】，收入手牌。', 'system');
        }
      }
      if (frozen) {
        addLog('<b>' + esc(lead.name) + '</b> 的【寒冰剑】防止了本次伤害。', 'system');
        setHint('【寒冰剑】防止了伤害，本次拼点结束。');
        renderAll();
        await wait(440);
      } else if (equipmentActive(lead, follow, 'modan')) {
        var victims = [follow];
        var scan = follow.index;
        for (var step = 1; step <= state.players.length && victims.length < 3; step += 1) {
          var q = state.players[(scan + step) % state.players.length];
          if (q && q.alive && q !== follow && q !== lead) victims.push(q);
        }
        addLog('<b>' + esc(lead.name) + '</b> 的【魔弹】爆发，波及 ' +
          victims.map(function (q) { return esc(q.name); }).join('、') + '。', 'damage');
        setHint(lead.name + ' 的【魔弹】命中多名玩家。');
        renderAll();
        await wait(360);
        for (var vi = 0; vi < victims.length; vi += 1) {
          if (!victims[vi].alive) continue;
          await damage(victims[vi], damageAmount, lead, vi === 0 && magnumHit ? { directDying: true } : null);
          if (state.over) return;
        }
        if (follow.alive) markLeftClawHit(d, follow);
      } else {
        await damage(follow, damageAmount, lead, magnumHit ? { directDying: true } : null);
        if (state.over) return;
        if (follow.alive) markLeftClawHit(d, follow);
      }
      if (state.over) return;
      await maybeGuitarEvent(lead, follow);
      if (state.over) return;
      if (d.practice) d.practice.won = d.lead === d.practice.by;
      state.duel = null;
      renderAll();
      return;
    }

    var fangResponse = isFangResponse(follow, response);
    var responseId = effIdOf(follow, response);

    if (responseId === 'sha') {
      addLog('<b>' + esc(follow.name) + '</b> 以' + cardLabel(response) + '接杀，受到 1 点伤害并获得先手。', 'duel');
      setHint(follow.name + ' 接杀，先手即将转移。');
      renderAll();
      await wait(420);

      var iceBlocked = await tryDuelShield(d, follow, lead);
      if (state.over || !state.duel) return;
      d.lead = follow.index;
      d.follow = lead.index;
      d.attack = response;
      d.reply = null;
      if (iceBlocked) {
        setHint(follow.name + ' 的【冰铠甲】免除了接杀伤害，并获得先手。');
        renderAll();
        await wait(320);
        await duelRespond();
        return;
      }

      await damage(follow, 1, lead);
      if (state.over) return;
      if (!state.duel) return;
      if (!follow.alive) {
        state.duel = null;
        renderAll();
        return;
      }
      setHint(follow.name + ' 获得先手，轮到 ' + lead.name + ' 接' + cardLabel(response) + '。');
      renderAll();
      await wait(320);
      await duelRespond();
    } else if (fangResponse) {
      var dodgeAsFang = responseId === 'shan';
      addLog('<b>' + esc(follow.name) + '</b> 以' + cardLabel(response) +
        (dodgeAsFang ? '（视为【防】）' : '') + '接防，免除伤害并获得先手。', 'duel');
      d.lead = follow.index;
      d.follow = lead.index;
      if (equipmentActive(follow, lead, 'tujidun')) {
        d.noShan = true;
        addLog('<b>' + esc(follow.name) + '</b> 的【突击盾】令对方本次拼点不能再以【闪】响应。', 'system');
      }
      setHint(follow.name + ' 取得先手，' + lead.name + ' 可出【闪】夺回。');
      renderAll();
      await wait(480);
      if (state.over || !state.duel) return;

      var retake = await askRetake(lead, follow, response);
      if (state.over || !state.duel) return;
      if (retake) {
        d.lead = lead.index;
        d.follow = follow.index;
        d.attack = retake;
        d.reply = null;
        setHint(lead.name + ' 以' + cardLabel(retake) + '夺回先手。');
        renderAll();
        await wait(480);
        if (state.over || !state.duel) return;
        await duelContinue(d.lead, d.follow);
      } else {
        addLog('<b>' + esc(lead.name) + '</b> 放弃夺回先手，<b>' + esc(follow.name) + '</b> 保持先手。', 'system');
        setHint(follow.name + ' 保持先手。');
        renderAll();
        await wait(440);
        if (state.over || !state.duel) return;
        await duelContinue(d.lead, d.follow);
      }
    } else if (responseId === 'shan') {
      addLog('<b>' + esc(follow.name) + '</b> 以' + cardLabel(response) + '接闪，免除伤害，先手仍为 <b>' + esc(lead.name) + '</b>。', 'respond');
      setHint('【闪】免除伤害，' + lead.name + ' 可继续出【杀】。');
      renderAll();
      await wait(480);
      if (state.over || !state.duel) return;
      await duelContinue(d.lead, d.follow);
    }
  }

  async function duelContinue(leadIndex, followIndex) {
    var d = state.duel;
    if (!d || state.over) return;
    var lead = state.players[leadIndex];
    var follow = state.players[followIndex];
    if (!lead || !follow || !lead.alive || !follow.alive) {
      state.duel = null;
      renderAll();
      return;
    }

    var next = await askContinue(lead, follow);
    if (state.over || !state.duel) return;
    if (!next) {
      addLog('本次拼点结束，双方均未再出【杀】。', 'system');
      setHint('拼点结束。');
      state.duel = null;
      renderAll();
      return;
    }

    var current = d.reply || d.attack;
    d.attack = next;
    d.reply = null;
    addLog('<b>' + esc(lead.name) + '</b> 继续出' + duelAttackLabel(d) + '，需严格大于 ' +
      (current ? '【' + current.name + '·' + current.rankLabel + '】' : '上一张') +
      '，' + duelDamageText(d) + '。', 'duel');
    setHint(lead.name + ' 继续出【杀】，等待 ' + follow.name + ' 接牌。');
    renderAll();
    await wait(520);
    if (state.over || !state.duel) return;
    await duelRespond();
  }

  function askDuelResponse(player, attack, lead) {
    var d = state.duel;
    var threshold = d ? duelAttackPoint(d) : attack.point;
    var noFang = !!(d && d.weapon === 'youlian' && d.weaponOwner === d.lead);
    var noShan = !!(d && d.noShan);
    var noShaModan = equipmentActive(player, lead, 'modan');
    var noLimit = equipmentActive(player, lead, 'shuidi');
    var eligible = player.hand.filter(function (c) {
      if (c.type !== 'basic') return false;
      if (!responsePointAllows(player, c, threshold, noLimit, attack)) return false;
      var cid = effIdOf(player, c);
      if (noFang && isFangResponse(player, c)) return false;
      if (noShan && cid === 'shan') return false;
      if (noShaModan && cid === 'sha') return false;
      return true;
    });

    if (player.isHuman) {
      return new Promise(function (resolve) {
        state.mode = 'respond';
        state.selectedUid = null;
        state.busy = false;
        state.pending = {
          type: 'respond',
          attack: attack,
          threshold: threshold,
          noFang: noFang,
          noShan: noShan,
          noShaModan: noShaModan,
          noLimit: noLimit,
          lead: lead,
          eligible: eligible.map(function (c) { return c.uid; }),
          resolve: resolve
        };
        touchTimer();
        setHint((eligible.length
            ? (noLimit ? '【水滴】令你接牌无点数限制，可打出任意基本牌接牌。' : '需要接牌：打出点数大于 ' + threshold + ' 的牌（用【防】接【杀】可同点），或选择不接。')
            : '你手中没有可用的牌接牌，只能选择不接。') +
          (noFang ? '【右镰刀爪】禁止以【防】响应。' : '') +
          (noShan ? '【突击盾】生效，本次拼点不能出【闪】。' : '') +
          (noShaModan ? '【魔弹】禁止以【杀】接【杀】。' : ''));
        renderAll();
      });
    }

    if (!eligible.length) {
      return aiResponsePause().then(function () {
        addLog('<b>' + esc(player.name) + '</b> 没有可用的牌接' + (d ? duelAttackLabel(d) : cardLabel(attack)) + '。', 'system');
        renderAll();
        markAIAction();
        return wait(520).then(function () { return null; });
      });
    }

    return aiResponsePause().then(function () {
      if (state.over || !state.duel) return null;
      var choice = chooseAIResponse(player, attack, eligible);
      if (!choice) {
        addLog('<b>' + esc(player.name) + '</b> 选择不接。', 'system');
        renderAll();
        markAIAction();
        return null;
      }
      removeCard(player, choice);
      state.discard.push(choice);
      if (state.duel) state.duel.reply = choice;
      markDuelPlayed(player);
      addLog('<b>' + esc(player.name) + '</b> 打出' + cardLabel(choice) + '接牌。', 'respond');
      renderAll();
      markAIAction();
      return wait(460).then(function () { return choice; });
    });
  }

  function askRetake(player, other, fangCard) {
    var noShan = !!(state.duel && state.duel.noShan);
    var noLimit = equipmentActive(player, other, 'shuidi');
    var dodges = noShan ? [] : player.hand.filter(function (c) {
      return effIdOf(player, c) === 'shan' && (noLimit || c.point > fangCard.point);
    });

    if (player.isHuman) {
      return new Promise(function (resolve) {
        state.mode = 'retake';
        state.selectedUid = null;
        state.busy = false;
        state.pending = {
          type: 'retake',
          fang: fangCard,
          attack: fangCard,
          noShan: noShan,
          noLimit: noLimit,
          lead: other,
          resolve: resolve
        };
        touchTimer();
        setHint(dodges.length
          ? (noLimit
            ? '【水滴】令你接牌无点数限制，可打出任意【闪】夺回先手，或放弃。'
            : '对方以【防·' + fangCard.rankLabel + '】取得先手，你可打出点数更大的【闪】夺回，或放弃。')
          : (noShan
            ? '受【突击盾】限制，你无法以【闪】夺回先手，只能放弃。'
            : '你没有可用的【闪】夺回先手，只能放弃。'));
        renderAll();
      });
    }

    if (!dodges.length) {
      return aiResponsePause().then(function () {
        if (noShan) {
          addLog('<b>' + esc(player.name) + '</b> 受【突击盾】限制，不能以【闪】夺回先手。', 'system');
        }
        renderAll();
        markAIAction();
        return wait(340).then(function () { return null; });
      });
    }

    return aiResponsePause().then(function () {
      if (state.over || !state.duel) return null;
      var choice = chooseAIRetake(player, dodges);
      if (!choice) {
        renderAll();
        markAIAction();
        return null;
      }
      removeCard(player, choice);
      state.discard.push(choice);
      if (state.duel) {
        state.duel.attack = fangCard;
        state.duel.reply = choice;
      }
      markDuelPlayed(player);
      addLog('<b>' + esc(player.name) + '</b> 打出' + cardLabel(choice) + '夺回先手。', 'respond');
      renderAll();
      markAIAction();
      return wait(440).then(function () { return choice; });
    });
  }

  function askContinue(player, follow) {
    var d = state.duel;
    var current = d ? (d.reply || d.attack) : null;
    var threshold = 0;
    if (current) {
      threshold = (d && d.weapon === 'zuolian' && d.weaponOwner === player.index && effIdOf(player, current) === 'sha')
        ? Math.max(current.point, 11)
        : current.point;
    }
    var shas = player.hand.filter(function (c) {
      return effIdOf(player, c) === 'sha' && (!current || c.point > threshold);
    });
    if (!shas.length) {
      var continuePause = player.isHuman ? Promise.resolve() : aiResponsePause();
      return continuePause.then(function () {
        renderAll();
        if (!player.isHuman) markAIAction();
        return wait(320).then(function () { return null; });
      });
    }

    if (player.isHuman) {
      return new Promise(function (resolve) {
        state.mode = 'continue';
        state.selectedUid = null;
        state.busy = false;
        state.pending = {
          type: 'continue',
          attack: current,
          threshold: threshold,
          follow: follow,
          resolve: resolve
        };
        touchTimer();
        setHint('你先手，可打出点数大于 ' + threshold + ' 的【杀】继续施压，或结束本次拼点。');
        renderAll();
      });
    }

    return aiResponsePause().then(function () {
      if (state.over || !state.duel) return null;
      var choice = chooseAIContinue(player, follow, shas);
      if (!choice) {
        renderAll();
        markAIAction();
        return null;
      }
      removeCard(player, choice);
      state.discard.push(choice);
      markDuelPlayed(player);
      renderAll();
      showBoardFx(esc(player.name) + ' 继续打出' + cardLabel(choice), 'duel');
      seatCast(player.index);
      markAIAction();
      return wait(460).then(function () { return choice; });
    });
  }

  /* ---------------- 玩家操作 ---------------- */

  function clearSelection() {
    state.playPicks = [];
    state.selectedUid = null;
    state.targetSet = new Set();
    state.functionPlay = null;
    if (state.mode === 'target' || state.mode === 'functionTarget' || state.mode === 'play') {
      state.mode = isHumanTurn() ? 'play' : 'idle';
      setHint(isHumanTurn() ? defaultPlayHint() : '');
    }
    renderAll();
  }

  function syncPlaySelection(hintText) {
    var p = human();
    var picks = state.playPicks.filter(function (uid) {
      return p.hand.some(function (c) { return c.uid === uid; });
    });
    state.playPicks = picks;
    state.targetSet = new Set();
    state.functionPlay = null;
    if (!picks.length) {
      state.selectedUid = null;
      state.mode = 'play';
      setHint(hintText || defaultPlayHint());
      renderAll();
      return;
    }
    var first = p.hand.find(function (c) { return c.uid === picks[0]; });
    state.selectedUid = first ? first.uid : null;
    if (picks.length === 1 && first && first.id === 'sha') {
      var targets = duelTargetsFor(p);
      if (targets.length) {
        state.mode = 'target';
        state.targetSet = new Set(targets.map(function (q) { return q.index; }));
        setHint(hintText || ('已选' + cardLabel(first) + '，点击一名本回合尚未拼点的对手；再选一张基本牌可整备。'));
        renderAll();
        return;
      }
      state.mode = 'play';
      var blockReason = duelBlockReason(p);
      setHint(hintText || ('已选' + cardLabel(first) + '：' +
        (blockReason || '本回合暂无可拼点对手') + '，可再选一张基本牌整备。'));
      renderAll();
      return;
    }
    state.mode = 'play';
    setHint(hintText || (first ? playSelectionHint(first, picks.length) : defaultPlayHint()));
    renderAll();
  }

  function useSelectedPlayCard() {
    var card = selectedCard();
    if (!card || !canActNow()) return;
    if (card.type === 'equipment') {
      state.playPicks = [];
      state.selectedUid = null;
      state.targetSet = new Set();
      equipCard(human(), card);
      renderAll();
      return;
    }
    if (card.type === 'function') {
      beginFunction(card);
    }
  }

  function handlePlayCard(card) {
    if (state.over) return;
    if (!isHumanTurn()) {
      SG.toast('还没轮到你');
      return;
    }
    if (state.busy || state.phase !== 'play' || (state.mode !== 'play' && state.mode !== 'target')) {
      SG.toast('现在不能出牌');
      return;
    }
    if (state.duel) {
      SG.toast('拼点尚未结束');
      return;
    }
    if (state.craftOffer) return;

    var p = human();
    var picked = state.playPicks.slice();
    var at = picked.indexOf(card.uid);
    if (at >= 0) {
      picked.splice(at, 1);
      state.playPicks = picked;
      syncPlaySelection();
      return;
    }
    picked.push(card.uid);
    if (picked.length > 2) picked = picked.slice(-2);
    if (picked.length === 2) {
      var first = p.hand.find(function (c) { return c.uid === picked[0]; });
      var second = p.hand.find(function (c) { return c.uid === picked[1]; });
      var kind = pairCraftKind(first, second);
      if (kind) {
        if (p.noCraftNoSatDraw && !p.jelly) {
          SG.toast('【脑蚀】封锁了你本回合的整备');
          state.playPicks = [card.uid];
          syncPlaySelection();
          return;
        }
        if (p.satiety < 1) {
          SG.toast('饱食度不足，无法整备');
          state.playPicks = [card.uid];
          syncPlaySelection();
          return;
        }
        if (!deckAvailable(kind)) {
          SG.toast(D.TYPE_LABEL[kind] + '堆已空，无法整备');
          state.playPicks = [card.uid];
          syncPlaySelection();
          return;
        }
        state.playPicks = [first.uid, second.uid];
        state.selectedUid = null;
        openCraftOffer(kind, [first, second]);
        return;
      }
      if ((first && first.id === 'gousheng') || (second && second.id === 'gousheng')) {
        SG.toast('【狗剩】不能用于整备');
      }
      picked = [card.uid];
    }
    state.playPicks = picked;
    syncPlaySelection();
  }

  function selectResponseCard(card) {
    var pending = state.pending;
    if (!pending) return;
    if (pending.type === 'respond') {
      var threshold = pending.threshold || pending.attack.point;
      var cid = effIdOf(human(), card);
      if (card.type !== 'basic' || ['sha', 'shan', 'fang'].indexOf(cid) < 0) {
        SG.toast('只能用【杀】【闪】【防】接牌');
        return;
      }
      if (!responsePointAllows(human(), card, threshold, pending.noLimit, pending.attack)) {
        SG.toast('接牌需大于 ' + threshold + '（用【防】接【杀】可同点）');
        return;
      }
      if (pending.noFang && isFangResponse(human(), card)) {
        SG.toast('【右镰刀爪】禁止以【防】响应');
        return;
      }
      if (pending.noShan && cid === 'shan') {
        SG.toast('【突击盾】生效，本次拼点不能出【闪】');
        return;
      }
      if (pending.noShaModan && cid === 'sha') {
        SG.toast('【魔弹】令你不能以【杀】接【杀】');
        return;
      }
    }
    if (pending.type === 'retake') {
      if (effIdOf(human(), card) !== 'shan' || pending.noShan) {
        SG.toast('只能打出【闪】夺回先手');
        return;
      }
      if (!pending.noLimit && card.point <= pending.fang.point) {
        SG.toast('需要点数大于【防·' + pending.fang.rankLabel + '】的【闪】');
        return;
      }
    }
    if (pending.type === 'continue') {
      if (effIdOf(human(), card) !== 'sha') {
        SG.toast('只能继续出【杀】');
        return;
      }
      if (pending.threshold && card.point <= pending.threshold) {
        SG.toast('需要点数大于上一张牌的【杀】');
        return;
      }
    }
    if (pending.type === 'nullify' && card.id !== 'wuxie') {
      SG.toast('只能打出【无懈可击】');
      return;
    }
    if (pending.type === 'extra' && card.id !== 'tprot') {
      SG.toast('只能打出【T公司协议】');
      return;
    }
    if (pending.type === 'preTurn' && !isPreTurnCard(card)) {
      SG.toast('只能打出【惊堂木】【脑蚀】或【视奸】');
      return;
    }
    if (pending.type === 'duelStart' && pending.cards.indexOf(card.uid) < 0) {
      SG.toast('只能选择本次拼点前可打出的牌');
      return;
    }
    state.selectedUid = state.selectedUid === card.uid ? null : card.uid;
    renderHand();
    updateControls();
  }

  function toggleDiscard(card) {
    if (card.id === 'gousheng') {
      SG.toast('【狗剩】无法在弃牌阶段被弃置');
      return;
    }
    if (state.discardPick.has(card.uid)) {
      state.discardPick.delete(card.uid);
    } else {
      state.discardPick.add(card.uid);
    }
    renderHand();
    updateControls();
  }

  function onConfirm() {
    if (state.craftOffer) { resolveCraftOffer(); return; }
    if (state.mode === 'discard') { confirmDiscard(); return; }
    if (state.mode === 'nullify') { confirmNullify(); return; }
    if (state.mode === 'extra') { confirmExtraTurn(); return; }
    if (state.mode === 'preTurn') { confirmPreTurn(); return; }
    if (state.mode === 'duelStart') { confirmDuelStart(); return; }
    if (state.mode === 'respond') { confirmDuelResponse(); return; }
    if (state.mode === 'retake') { confirmRetake(); return; }
    if (state.mode === 'continue') { confirmContinue(); return; }
    if (state.mode === 'play') { useSelectedPlayCard(); return; }
  }

  function onCancel() {
    if (state.craftOffer) { cancelCraftOffer(); return; }
    if (state.mode === 'respond') { declineDuelResponse(); return; }
    if (state.mode === 'retake') { declineRetake(); return; }
    if (state.mode === 'continue') { declineContinue(); return; }
    if (state.mode === 'nullify') { declineNullify(); return; }
    if (state.mode === 'extra') { declineExtraTurn(); return; }
    if (state.mode === 'preTurn') { declinePreTurn(); return; }
    if (state.mode === 'duelStart') { declineDuelStart(); return; }
    if (state.mode === 'target' || state.mode === 'functionTarget' || state.selectedUid || state.playPicks.length) {
      clearSelection();
    }
  }

  function onSeatClick(index) {
    if (state.over) return;
    if (state.mode === 'functionTarget') {
      if (!state.targetSet.has(index)) {
        SG.toast('该玩家不是合法目标');
        return;
      }
      var fnCard = state.functionPlay ? state.functionPlay.card : null;
      var fnTarget = state.players[index];
      if (!fnCard || !fnTarget || !fnTarget.alive) {
        clearSelection();
        return;
      }
      playHumanFunction(fnCard, fnTarget);
      return;
    }
    if (state.mode !== 'target') return;
    if (!state.targetSet.has(index)) {
      var seat = state.players[index];
      var why = seat && seat.blackDomain ? '【黑域】生效中，该玩家无法成为拼点目标'
        : duelBlockReason(human()) || (seat && !seat.alive ? '该玩家已被淘汰' : '该玩家本回合已经拼点过');
      SG.toast(why);
      return;
    }
    var card = selectedCard();
    if (!card) {
      clearSelection();
      return;
    }
    playHumanDuel(card, index);
  }

  async function playHumanDuel(card, targetIndex) {
    if (state.over || state.busy || !isHumanTurn() || state.phase !== 'play' || state.mode !== 'target') return;
    var p = human();
    var target = state.players[targetIndex];
    if (!target || !target.alive || (!p.frenzy && p.dueledTargets.has(targetIndex))) {
      SG.toast('该玩家本回合已经拼点过');
      return;
    }
    state.busy = true;
    state.mode = 'idle';
    state.playPicks = [];
    state.selectedUid = null;
    state.targetSet = new Set();
    renderAll();
    var result = await startDuel(p, target, card);
    if (state.over || !p.alive) return;
    if (result && result.practiceEnd) {
      addLog('<b>你</b> 被【咱俩练练】拖住，行动阶段结束。', 'system');
      setHint('受【咱俩练练】影响，行动阶段结束。');
      renderAll();
      await wait(320);
      await finishTurn(p);
      return;
    }
    if (result && result.usedRight) {
      addLog('<b>你</b> 的【右镰刀爪】结算完毕，跳过行动阶段。', 'system');
      setHint('【右镰刀爪】结算完毕，行动阶段结束。');
      renderAll();
      await wait(320);
      await finishTurn(p);
    }
  }

  function finishPending(value) {
    var pending = state.pending;
    state.pending = null;
    state.selectedUid = null;
    state.mode = 'idle';
    state.targetSet = new Set();
    state.busy = true;
    renderAll();
    if (pending) pending.resolve(value);
  }

  function confirmDuelResponse() {
    var pending = state.pending;
    if (!pending || pending.type !== 'respond') return;
    var card = selectedCard();
    var cid = card ? effIdOf(human(), card) : '';
    var threshold = pending.threshold || pending.attack.point;
    if (!card || card.type !== 'basic' || ['sha', 'shan', 'fang'].indexOf(cid) < 0) {
      SG.toast('只能用【杀】【闪】【防】接牌');
      return;
    }
    if (!responsePointAllows(human(), card, threshold, pending.noLimit, pending.attack)) {
      SG.toast('接牌需大于 ' + threshold + '（用【防】接【杀】可同点）');
      return;
    }
    if (pending.noFang && isFangResponse(human(), card)) {
      SG.toast('【右镰刀爪】禁止以【防】响应');
      return;
    }
    if (pending.noShan && cid === 'shan') {
      SG.toast('【突击盾】生效，本次拼点不能出【闪】');
      return;
    }
    if (pending.noShaModan && cid === 'sha') {
      SG.toast('【魔弹】令你不能以【杀】接【杀】');
      return;
    }
    removeCard(human(), card);
    state.discard.push(card);
    if (state.duel) state.duel.reply = card;
    markDuelPlayed(human());
    addLog('你打出' + cardLabel(card) + '接牌。', 'respond');
    finishPending(card);
  }

  function declineDuelResponse() {
    if (!state.pending || state.pending.type !== 'respond') return;
    addLog('你选择不接。', 'system');
    finishPending(null);
  }

  function confirmRetake() {
    var pending = state.pending;
    if (!pending || pending.type !== 'retake') return;
    var card = selectedCard();
    if (!card || effIdOf(human(), card) !== 'shan') {
      SG.toast('只能打出【闪】夺回先手');
      return;
    }
    if (!pending.noLimit && card.point <= pending.fang.point) {
      SG.toast('需要点数大于【防·' + pending.fang.rankLabel + '】的【闪】');
      return;
    }
    removeCard(human(), card);
    state.discard.push(card);
    if (state.duel) {
      state.duel.attack = pending.fang;
      state.duel.reply = card;
    }
    markDuelPlayed(human());
    addLog('你打出' + cardLabel(card) + '夺回先手。', 'respond');
    finishPending(card);
  }

  function declineRetake() {
    if (!state.pending || state.pending.type !== 'retake') return;
    addLog('你放弃夺回先手。', 'system');
    finishPending(null);
  }

  function confirmContinue() {
    var pending = state.pending;
    if (!pending || pending.type !== 'continue') return;
    var card = selectedCard();
    if (!card || effIdOf(human(), card) !== 'sha') {
      SG.toast('只能继续出【杀】');
      return;
    }
    if (pending.threshold && card.point <= pending.threshold) {
      SG.toast('需要点数大于上一张牌的【杀】');
      return;
    }
    removeCard(human(), card);
    state.discard.push(card);
    markDuelPlayed(human());
    finishPending(card);
  }

  function declineContinue() {
    if (!state.pending || state.pending.type !== 'continue') return;
    addLog('你结束本次拼点。', 'system');
    finishPending(null);
  }

  function confirmNullify() {
    var pending = state.pending;
    if (!pending || pending.type !== 'nullify') return;
    var card = selectedCard();
    if (!card || card.id !== 'wuxie') {
      SG.toast('请选择一张【无懈可击】');
      return;
    }
    removeCard(human(), card);
    state.discard.push(card);
    finishPending(card);
  }

  function declineNullify() {
    if (!state.pending || state.pending.type !== 'nullify') return;
    addLog('你选择不响应。', 'system');
    finishPending(null);
  }

  function confirmExtraTurn() {
    var pending = state.pending;
    if (!pending || pending.type !== 'extra') return;
    var card = selectedCard();
    if (!card || card.id !== 'tprot') {
      SG.toast('请选择【T公司协议】');
      return;
    }
    removeCard(human(), card);
    state.discard.push(card);
    human().pendingExtraTurn = true;
    addLog('<b>你</b> 在' + esc(pending.owner.name) + '的行动阶段打出【T公司协议】，将在本回合结束后插入一个额外回合。', 'play');
    finishPending(true);
  }

  function declineExtraTurn() {
    if (!state.pending || state.pending.type !== 'extra') return;
    addLog('你放弃打出【T公司协议】。', 'system');
    finishPending(false);
  }

  function confirmPreTurn() {
    var pending = state.pending;
    if (!pending || pending.type !== 'preTurn') return;
    var card = selectedCard();
    if (!card || !isPreTurnCard(card)) {
      SG.toast('请选择【惊堂木】【脑蚀】或【视奸】');
      return;
    }
    finishPending(card);
  }

  function declinePreTurn() {
    if (!state.pending || state.pending.type !== 'preTurn') return;
    addLog('你放弃在' + esc(state.pending.target.name) + '的回合开始前打出牌。', 'system');
    finishPending(null);
  }

  async function confirmDuelStart() {
    var pending = state.pending;
    if (!pending || pending.type !== 'duelStart') return;
    var card = selectedCard();
    if (!card || pending.cards.indexOf(card.uid) < 0) {
      SG.toast('请选择可在拼点前打出的牌');
      return;
    }
    if (card.id !== 'dunpai' || pending.role === 'lead') {
      finishPending({ uid: card.uid });
      return;
    }
    var rankEntries = D.RANKS.map(function (rank) {
      return {
        card: {
          uid: 'rank-' + rank.point,
          id: 'sha',
          name: '杀',
          type: 'basic',
          typeName: '声明点数',
          suit: '♠',
          rankLabel: rank.label,
          point: rank.point,
          effect: '声明 ' + rank.point + ' 点'
        },
        equipment: false,
        label: '声明 ' + rank.point + ' 点'
      };
    });
    var picked = await openPick(human(), 1, {
      title: '防暴盾牌 · 声明点数',
      sub: '声明一个点数；若对方手中没有该点数的【杀】，本次拼点失效。',
      eyebrow: '拼点前 · 防暴盾牌',
      entries: rankEntries,
      revealHand: true,
      cancelable: true
    });
    if (state.over) return;
    if (!picked || !picked.length) {
      state.mode = 'duelStart';
      state.busy = false;
      state.selectedUid = null;
      renderAll();
      return;
    }
    finishPending({ uid: card.uid, point: picked[0].card.point });
  }

  function declineDuelStart() {
    if (!state.pending || state.pending.type !== 'duelStart') return;
    addLog('你选择不在拼点前出牌。', 'system');
    finishPending(null);
  }

  function confirmDiscard() {
    if (state.mode !== 'discard') return;
    var p = human();
    var keep = p.hand.filter(function (card) { return !state.discardPick.has(card.uid); });
    var keepWeight = handWeight(keep);
    var keepDisposable = keep.some(function (card) { return card.id !== 'gousheng'; });
    if (keepWeight > state.discardLimit && keepDisposable) {
      SG.toast('还需弃置至少 ' + (keepWeight - state.discardLimit) + ' 点权重');
      return;
    }
    var count = state.discardPick.size;
    state.discardPick.forEach(function (cardUid) {
      var card = p.hand.find(function (c) { return c.uid === cardUid; });
      if (card) {
        removeCard(p, card);
        state.discard.push(card);
      }
    });
    addLog('<b>你</b> 弃置了 ' + count + ' 张手牌，剩余权重 ' + keepWeight + '/' + state.discardLimit + '。', 'system');

    var resolve = state.discardResolve;
    state.discardPick = new Set();
    state.discardNeed = 0;
    state.discardLimit = 0;
    state.discardResolve = null;
    state.mode = 'idle';
    renderAll();
    if (resolve) resolve();
  }

  /* ---------------- 伤害与胜负 ---------------- */

  async function damage(target, amount, source, opts) {
    if (!target.alive || amount <= 0) return;
    var trueDamage = !!(source && source !== target && source.alive &&
      equipmentActive(source, target, 'cisheng'));
    if (trueDamage) {
      addLog('<b>' + esc(source.name) + '</b> 的【次声波氢弹】令本次伤害无法被减免或免疫。', 'damage');
    } else if (hasEquipped(target, 'timi')) {
      if (target.timiTurn === state.turnSeq) {
        addLog('<b>' + esc(target.name) + '</b> 的【提米盔甲】已经挡下了本回合的第一次伤害，其余伤害被免疫。', 'system');
        renderAll();
        await wait(300);
        return;
      }
      target.timiTurn = state.turnSeq;
    }
    if (!trueDamage && hasEquipped(target, 'shile')) {
      if (amount <= 2) {
        addLog('<b>' + esc(target.name) + '</b> 的【失乐园】吸收了 ' + amount + ' 点伤害。', 'system');
        renderAll();
        await wait(320);
        return;
      }
      amount -= 1;
      addLog('<b>' + esc(target.name) + '</b> 的【失乐园】减免了 1 点伤害。', 'system');
    }
    if (!trueDamage && hasEquipped(target, 'liutao')) {
      amount -= 1;
    }
    if (amount <= 0) {
      addLog('<b>' + esc(target.name) + '</b> 的【六套】抵挡了这次伤害。', 'system');
      renderAll();
      await wait(280);
      return;
    }
    target.hp -= amount;
    addLog('<b>' + esc(target.name) + '</b> 受到 ' + amount + ' 点伤害（血量 ' +
      target.hp + '/' + target.maxHp + '）', 'damage');
    if (source && source.alive && source !== target && state.duel && hasEquipped(source, 'shile')) {
      var back = Math.max(0, amount - 1);
      var gained = Math.min(back, source.maxHp - source.hp);
      if (gained > 0) {
        source.hp += gained;
        addLog('<b>' + esc(source.name) + '</b> 的【失乐园】汲取了 ' + gained + ' 点血量（' +
          source.hp + '/' + source.maxHp + '）。', 'heal');
      }
    }
    if (hasEquipped(target, 'zuzhou') && target.hp > 0) {
      target.hp = 0;
      addLog('<b>' + esc(target.name) + '</b> 的【诅咒之刃】反噬，立刻进入濒死。', 'damage');
    }
    if (opts && opts.directDying && target.hp > 0) {
      target.hp = 0;
      addLog('<b>' + esc(target.name) + '</b> 被【.338马格南】命中要害，直接进入濒死。', 'damage');
    }
    renderAll();

    var seat = els.seats[target.index];
    if (seat) {
      seat.classList.remove('is-hit');
      void seat.offsetWidth;
      seat.classList.add('is-hit');
      var dmgEl = document.createElement('span');
      dmgEl.className = 'seat__damage';
      dmgEl.textContent = '−' + amount;
      seat.appendChild(dmgEl);
      window.setTimeout(function () {
        if (dmgEl.parentNode) dmgEl.parentNode.removeChild(dmgEl);
      }, 1000 * Math.max(0.3, motionFactor()));
    }
    await wait(360);

    if (target.hp <= 0) {
      if (state.frenzyOwner !== null && target.index !== state.frenzyOwner) {
        addLog('<b>' + esc(target.name) + '</b> 的伤在【剧烈搏动】下无法挽回。', 'damage');
        await killPlayer(target, source);
        return;
      }
      var survived = await resolveDying(target, source);
      if (!survived) await killPlayer(target, source);
    }
  }

  async function resolveDying(p, source) {
    addLog('<b>' + esc(p.name) + '</b> 进入濒死（血量 ' + p.hp + '）。', 'damage');
    setHint(p.isHuman ? '你已进入濒死，请使用回血手段回复血量。' : p.name + ' 进入濒死。');
    renderAll();
    await wait(260);

    if (eventActive('wenyi')) {
      addLog('<b>' + esc(p.name) + '</b> 在【瘟疫】期间进入濒死，直接死亡。', 'damage');
      setHint(p.name + ' 受【瘟疫】影响，濒死即死。');
      renderAll();
      await wait(320);
      return false;
    }

    if (p.pebbleTurns > 0) {
      addLog('<b>' + esc(p.name) + '</b> 受【鹅卵石】影响，濒死时直接死亡。', 'damage');
      setHint(p.name + ' 被【鹅卵石】反噬。');
      renderAll();
      await wait(320);
      return false;
    }

    var totem = eventActive('cibao') ? null : equipmentList(p).find(function (entry) { return entry.card.id === 'tuteng'; });
    if (totem) {
      if (totem.slot === 'offhand') p.offhand = null;
      else p.equipment = null;
      state.discard.push(totem.card);
      p.hp = 4;
      addLog('<b>' + esc(p.name) + '</b> 的【不死图腾】碎裂，血量回复至 4 点。', 'heal');
      setHint(p.name + ' 触发【不死图腾】，脱离濒死。');
      renderAll();
      await wait(360);
      return true;
    }

    if (!canHealHp(p)) {
      addLog('<b>' + esc(p.name) + '</b> 的【失乐园】令其无法以常规方式回血。', 'damage');
      setHint(p.name + ' 无法自救。');
      renderAll();
      await wait(320);
      return false;
    }

    if (p.isHuman) {
      var humanResult = await new Promise(function (resolve) {
        state.dyingResolve = resolve;
        state.mode = 'dying';
        state.busy = false;
        touchTimer();
        setHint('你已进入濒死：用页面上的「回血」「治疗药水」自救，或「放弃自救」。');
        renderAll();
      });
      state.mode = 'idle';
      state.busy = true;
      return humanResult;
    }

    while (p.hp <= 0) {
      var potion = p.hand.find(function (c) { return c.id === 'zhiliao'; });
      if (!potion) break;
      removeCard(p, potion);
      state.discard.push(potion);
      var healed = Math.min(2, p.maxHp - p.hp);
      p.hp += healed;
      addLog('<b>' + esc(p.name) + '</b> 使用【治疗药水】，回复 ' + healed + ' 点血量（' +
        p.hp + '/' + p.maxHp + '）。', 'heal');
      setHint(p.name + ' 正在使用治疗药水自救…');
      renderAll();
      await wait(320);
    }

    while (p.hp <= 0 && p.satiety > 0) {
      p.satiety -= 1;
      p.hp += 1;
      addLog('<b>' + esc(p.name) + '</b> 消耗 1 点饱食度，回复 1 点血量（' + p.hp + '/' + p.maxHp + '）。', 'heal');
      setHint(p.name + ' 正在用饱食度自救…');
      renderAll();
      await wait(320);
    }
    if (p.hp > 0) {
      addLog('<b>' + esc(p.name) + '</b> 脱离濒死。', 'heal');
      setHint(p.name + ' 脱离濒死。');
      renderAll();
      await wait(220);
      return true;
    }
    addLog('<b>' + esc(p.name) + '</b> 没有可用的回血手段，濒死失败。', 'damage');
    return false;
  }

  function humanDyingHeal() {
    var p = human();
    if (!state.dyingResolve || !p) return;
    if (p.satiety < 1 || p.hp >= p.maxHp || !canHealHp(p)) return;
    p.satiety -= 1;
    p.hp += 1;
    addLog('<b>你</b> 消耗 1 点饱食度回复血量（' + p.hp + '/' + p.maxHp + '）。', 'heal');
    renderAll();
    if (p.hp > 0) finishDying(true);
  }

  function humanDyingPotion() {
    var p = human();
    if (!state.dyingResolve || !p || !canHealHp(p)) return;
    var potion = p.hand.find(function (c) { return c.id === 'zhiliao'; });
    if (!potion) return;
    removeCard(p, potion);
    state.discard.push(potion);
    var healed = Math.min(2, p.maxHp - p.hp);
    p.hp += healed;
    addLog('<b>你</b> 使用【治疗药水】，回复 ' + healed + ' 点血量（' + p.hp + '/' + p.maxHp + '）。', 'heal');
    renderAll();
    if (p.hp > 0) finishDying(true);
  }

  function humanDyingGiveUp() {
    if (!state.dyingResolve) return;
    addLog('你放弃自救。', 'damage');
    finishDying(false);
  }

  function finishDying(result) {
    var resolve = state.dyingResolve;
    state.dyingResolve = null;
    renderInlineActions();
    if (resolve) resolve(result);
  }

  async function killPlayer(p, source) {
    p.alive = false;
    p.hp = 0;
    var scavenger = !!(source && source !== p && source.alive && hasEquipped(source, 'cisheng'));
    if (scavenger) {
      var looted = p.hand.slice();
      if (p.equipment) looted.push(p.equipment);
      if (p.offhand) looted.push(p.offhand);
      if (looted.length) {
        source.hand = source.hand.concat(looted);
        addLog('<b>' + esc(source.name) + '</b> 的【次声波氢弹】夺走了 <b>' + esc(p.name) + '</b> 的 ' +
          looted.length + ' 张牌。', 'system');
      }
    } else {
      state.discard = state.discard.concat(p.hand);
      if (p.equipment) state.discard.push(p.equipment);
      if (p.offhand) state.discard.push(p.offhand);
    }
    p.hand = [];
    p.equipment = null;
    p.offhand = null;

    var aliveAfter = state.players.filter(function (q) { return q.alive; });
    p.rank = aliveAfter.length + 1;
    if (source && source.isHuman && !p.isHuman) state.kills += 1;

    if (state.frenzyOwner !== null) {
      var frenzyOwner = state.players[state.frenzyOwner];
      if (frenzyOwner && frenzyOwner.alive) frenzyOwner.frenzyDeaths += 1;
      if (state.frenzyOwner === p.index) state.frenzyOwner = null;
    }

    aliveAfter.forEach(function (q) {
      if (!hasEquipped(q, 'xiaoye')) return;
      q.hp = q.maxHp;
      if (source === q) q.satiety = q.maxSatiety;
      addLog('<b>' + esc(q.name) + '</b> 的【笑靥】绽放：血量回满' +
        (source === q ? '，饱食度也回满' : '') + '。', 'heal');
    });

    addLog('<b>' + esc(p.name) + '</b> 被淘汰，获得第 ' + p.rank + ' 名。', 'damage');
    renderAll();
    await wait(600);

    if (!human().alive) {
      endGame(false, (source ? '你被「' + source.name + '」淘汰' : '你被淘汰') +
        '，止步第 ' + p.rank + ' 名。');
      return;
    }
    if (aliveAfter.length === 1) {
      aliveAfter[0].rank = 1;
      endGame(true, '其他 ' + (state.players.length - 1) + ' 名玩家全部被淘汰，你活到了最后。');
    }
  }

  function endGame(win, reason) {
    if (state.over) return;
    state.over = true;
    state.phase = 'over';
    state.mode = 'idle';
    state.busy = true;
    state.pending = null;
    state.duel = null;
    var stats = SG.recordGame(win);
    addLog(win ? '对局结束：你活到了最后。' : '对局结束：你被淘汰。', win ? 'win' : 'damage');
    setHint(reason);
    renderAll();
    window.setTimeout(function () { showResult(win, reason, stats); }, 800);
  }

  function showResult(win, reason, stats) {
    var p = human();
    var rank = win ? 1 : (p.rank || state.players.filter(function (q) { return q.alive; }).length + 1);
    var rate = stats.games ? Math.round((stats.wins / stats.games) * 100) : 0;
    els.resultCard.classList.toggle('is-lose', !win);
    els.resultSeal.textContent = win ? '胜' : '负';
    els.resultEyebrow.textContent = win ? '对局结束 · 最后存活' : '对局结束 · 已淘汰';
    els.resultTitle.textContent = win ? '最后存活' : '止步第 ' + rank + ' 名';
    els.resultSub.textContent = reason;
    els.resultStats.innerHTML =
      '<div class="stat-lite"><b>第 ' + rank + ' 名</b><span>最终名次</span></div>' +
      '<div class="stat-lite"><b>' + state.kills + '</b><span>淘汰人数</span></div>' +
      '<div class="stat-lite"><b>' + state.duels + '</b><span>拼点次数</span></div>' +
      '<div class="stat-lite"><b>' + rate + '%</b><span>本机胜率</span></div>';
    els.resultOverlay.hidden = false;
    document.body.classList.add('modal-open');
  }

  /* ---------------- AI 决策 ---------------- */

  function sortByPoint(list) {
    return list.slice().sort(function (a, b) { return a.point - b.point; });
  }

  function pickAIDuelTarget(p) {
    var candidates = duelTargetsFor(p);
    if (!candidates.length) return null;
    return candidates.sort(function (a, b) {
      return a.hp - b.hp || b.hand.length - a.hand.length;
    })[0];
  }

  function pickAIAttackCard(p) {
    var shas = sortByPoint(p.hand.filter(function (c) { return c.id === 'sha'; }));
    return shas.length ? shas[shas.length - 1] : null;
  }

  function chooseAIResponse(player, attack, eligible) {
    var incoming = state.duel ? duelDamageOutcome(state.duel).amount : cardDamage(attack);
    var fangs = sortByPoint(eligible.filter(function (c) { return effIdOf(player, c) === 'fang'; }));
    var shans = sortByPoint(eligible.filter(function (c) { return effIdOf(player, c) === 'shan'; }));
    var shas = sortByPoint(eligible.filter(function (c) { return effIdOf(player, c) === 'sha'; }));

    if (fangs.length && (incoming >= 2 || player.hp <= incoming + 1 || Math.random() < 0.62)) {
      return fangs[0];
    }
    if (shans.length && (incoming >= 2 || player.hp <= incoming + 1 || Math.random() < 0.42)) {
      return shans[0];
    }
    if (shas.length && player.hp > 1) {
      var high = shas[shas.length - 1];
      if (high.point >= 11 || (incoming >= 2 && Math.random() < 0.5) || Math.random() < 0.16) {
        return high;
      }
    }
    if (fangs.length && Math.random() < 0.55) return fangs[0];
    if (shans.length && Math.random() < 0.3) return shans[0];
    if (shas.length && Math.random() < 0.2) return shas[0];
    return null;
  }

  function chooseAIRetake(player, dodges) {
    if (!dodges.length) return null;
    var hasSha = player.hand.some(function (c) { return c.id === 'sha'; });
    if (hasSha || Math.random() < 0.7) return sortByPoint(dodges)[0];
    return null;
  }

  function chooseAIContinue(player, follow, shas) {
    if (!shas.length) return null;
    if (follow.hp <= 3 || Math.random() < 0.62) return sortByPoint(shas)[shas.length - 1];
    return null;
  }

  /* ---------------- 事件绑定与启动 ---------------- */

  var handSpreadFrame = 0;

  function clearHandSpread() {
    Array.prototype.slice.call(els.hand.querySelectorAll('.hand-card')).forEach(function (card) {
      card.classList.remove('is-near--focus', 'is-near--prev', 'is-near--next');
    });
  }

  function updateHandSpread(clientX, clientY) {
    if (state.pick) {
      clearHandSpread();
      return;
    }
    var cards = Array.prototype.slice.call(els.hand.querySelectorAll('.hand-card'));
    if (!cards.length) {
      clearHandSpread();
      return;
    }
    var hit = document.elementFromPoint(clientX, clientY);
    var cardEl = hit && hit.closest ? hit.closest('.hand-card') : null;
    var index = cardEl ? cards.indexOf(cardEl) : -1;
    var current = els.hand.querySelector('.hand-card.is-near--focus');
    if (index >= 0 && current === cards[index]) return;
    if (index < 0 && !current) return;
    clearHandSpread();
    if (index < 0) return;
    cards[index].classList.add('is-near--focus');
    if (cards[index - 1]) cards[index - 1].classList.add('is-near--prev');
    if (cards[index + 1]) cards[index + 1].classList.add('is-near--next');
  }

  els.hand.addEventListener('pointermove', function (event) {
    if (handSpreadFrame) return;
    var x = event.clientX;
    var y = event.clientY;
    handSpreadFrame = window.requestAnimationFrame(function () {
      handSpreadFrame = 0;
      updateHandSpread(x, y);
    });
  });
  els.hand.addEventListener('pointerleave', clearHandSpread);
  els.hand.addEventListener('pointercancel', clearHandSpread);

  els.hand.addEventListener('click', function (event) {
    var btn = event.target.closest('.hand-card');
    if (!btn || btn.disabled) return;
    var cardUid = btn.getAttribute('data-uid');
    var card = human().hand.find(function (c) { return c.uid === cardUid; });
    if (!card) return;
    if (state.craftOffer) return;
    if (state.mode === 'respond' || state.mode === 'retake' || state.mode === 'continue' || state.mode === 'nullify' || state.mode === 'extra' || state.mode === 'preTurn' || state.mode === 'duelStart') selectResponseCard(card);
    else if (state.mode === 'discard') toggleDiscard(card);
    else handlePlayCard(card);
  });

  if (els.pickCards) {
    els.pickCards.addEventListener('click', function (event) {
      var btn = event.target.closest('.pick-card');
      if (!btn) return;
      togglePick(btn.getAttribute('data-uid'));
    });
  }
  if (els.pickConfirm) els.pickConfirm.addEventListener('click', confirmPick);
  if (els.pickCancel) els.pickCancel.addEventListener('click', cancelPick);
  if (els.healBtn) els.healBtn.addEventListener('click', humanHeal);
  if (els.drawBasicBtn) els.drawBasicBtn.addEventListener('click', humanDrawBasics);
  if (els.inlineActions) {
    els.inlineActions.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-inline]');
      if (!btn || btn.disabled) return;
      var action = btn.getAttribute('data-inline');
      if (action === 'dying-heal') humanDyingHeal();
      else if (action === 'dying-potion') humanDyingPotion();
      else if (action === 'dying-giveup') humanDyingGiveUp();
      else if (action === 'craft-ok') resolveCraftOffer();
      else if (action === 'craft-cancel') cancelCraftOffer();
    });
  }

  els.seats.forEach(function (seat) {
    if (!seat) return;
    seat.addEventListener('click', function () {
      onSeatClick(Number(seat.getAttribute('data-seat')));
    });
    seat.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSeatClick(Number(seat.getAttribute('data-seat')));
      }
    });
  });

  els.countBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var count = Number(btn.getAttribute('data-count'));
      if (count < 2 || count > 8) return;
      state.playerCount = count;
      renderSetupCount();
      renderBoard();
    });
  });

  function syncSetupOptions() {
    if (els.optEventChance) els.optEventChance.disabled = !(els.optEvents && els.optEvents.checked);
    if (els.optTruceRounds) els.optTruceRounds.disabled = !(els.optTruce && els.optTruce.checked);
  }

  els.confirmBtn.addEventListener('click', onConfirm);
  els.cancelBtn.addEventListener('click', onCancel);
  els.endBtn.addEventListener('click', endHumanPlay);
  els.againBtn.addEventListener('click', openSetup);
  els.startBtn.addEventListener('click', startGame);
  if (els.optEvents) els.optEvents.addEventListener('change', syncSetupOptions);
  if (els.optTruce) els.optTruce.addEventListener('change', syncSetupOptions);
  syncSetupOptions();

  els.nameInput.value = SG.getNickname();
  renderSetupCount();
  document.body.classList.add('modal-open');
  renderAll();
  renderHand();
})();
