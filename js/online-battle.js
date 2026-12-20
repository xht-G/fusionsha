(function () {
  'use strict';

  var O = window.SGOnline;
  var D = window.SGData;
  if (!O) return;

  var client = O.client;
  var gameId = O.qs('game');
  var view = null;
  var me = null;
  var room = null;
  var roomLoaded = false;
  var chatReady = false;
  var selected = [];
  var targetSeat = null;
  var busy = false;
  var lastSig = '';
  var lastTimeoutAt = 0;
  var lastTimeoutVersion = 0;
  var clockOffset = 0;
  var resultShown = false;
  var resultTries = 0;
  var sawActive = false;
  var pollTimer = 0;
  var seatViews = [];
  var seatLayoutSig = '';
  var lastPendingSig = '';
  var seenLogs = null;

  var TONES = ['red', 'blue', 'green', 'amber'];

  var PHASE_TEXT = {
    starting: '回合开始',
    play: '行动阶段',
    respond: '拼点结算',
    discard: '弃牌阶段',
    over: '对局结束'
  };

  var EVENT_TEXT = {
    fengrao: '每名玩家回合开始时饱食度回复量 +1；扣除饱食度摸牌无次数限制；期间没有弃牌阶段',
    qinshi: '当有玩家打出功能牌或发起拼点时扣除 1 点血量上限，归零则直接死亡；事件结束后上限恢复',
    zhian: '期间不能进行拼点',
    wenyi: '每名玩家回合开始时扣除 1 点血量；期间进入濒死的玩家直接死亡',
    cibao: '场上所有装备牌失效；期间打出的所有功能牌失效',
    jihuang: '玩家回合开始时不再有饱食度回复',
    facai: '回合开始时摸两张基础牌',
    wuzhuang: '回合开始时从牌堆摸一张装备',
    chongzai: '弃牌阶段，手牌权重上限变为原本的一半',
    dizhen: '回合结束时，玩家随机失去一些手牌与自己的装备',
    benghuai: '当有人打出牌时，该牌随机变成一张同类型的牌；若不合法，则视为不操作',
    baoluan: '拼点次数无限制'
  };

  var PRE_TURN_IDS = ['jingtangmu', 'naoshi', 'shijian'];
  var PRE_DUEL_ONLY_IDS = ['bingkai', 'dunpai', 'fanwuzi', 'lianlian', 'shanguangdan', 'tieshankao', 'jitang'];
  var OWNER_ONLY = [
    'wuzhong', 'liliang', 'gongzuotai', 'zhiliao', 'dangao', 'juren', 'julie',
    'eluan', 'qiaolezi', 'heiyu', 'yinlibo', 'danshengbinggun', 'zhailongpaomian',
    'gousheng', 'shuimubing', 'yingbinjiu', 'kurou', 'taoyuanjieyi'
  ];
  var TARGET_OTHER = ['guohe', 'shunshou', 'yanpai', 'dengdua', 'wugao', 'pinhaofan', 'youerdan', 'xitishi'];
  var TARGET_ANY = ['qinglvbinggun', 'shenqi', 'sixiang', 'bingliangcunduan'];
  var SUIT_PAIRS = [['♠', '♥'], ['♠', '♦'], ['♣', '♥'], ['♣', '♦'], ['♥', '♦'], ['♦', '♠']];
  var WEAPON_FX = [
    '青钢剑', '寒冰剑', '巨镰左爪', '巨镰右爪', '突击盾', '诅咒之刃', '不死图腾', '重锤',
    '失乐园', '笑靥', '魔弹', 'AWM', 'G18', '六套', '钢管', '提米盔甲', '次声波氢弹',
    '水滴', '无名歌者的吉他', '狼牙棒',
    '内格夫', '拆弹器', '沙漠之鹰', '电击枪', '大运', '我的刀盾', '仁王盾', '木牛流马', '诸葛连弩'
  ];

  var els = {
    table: document.getElementById('table'),
    board: document.getElementById('board'),
    seatStrip: document.getElementById('seatStrip'),
    seatTop: document.getElementById('seat-top'),
    seatLeft: document.getElementById('seat-left'),
    seatRight: document.getElementById('seat-right'),
    seatSelf: document.getElementById('seat-self'),
    phasePill: document.getElementById('phasePill'),
    roundChip: document.getElementById('roundChip'),
    aliveChip: document.getElementById('aliveChip'),
    deckChip: document.getElementById('deckChip'),
    roomCode: document.getElementById('roomCode'),
    leave: document.getElementById('leaveBtn'),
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
    eventStrip: document.getElementById('eventStrip'),
    revealInfo: document.getElementById('revealInfo'),
    basicLabel: document.getElementById('basicLabel'),
    functionLabel: document.getElementById('functionLabel'),
    equipmentLabel: document.getElementById('equipmentLabel'),
    discardTop: document.getElementById('discardTop'),
    discardLabel: document.getElementById('discardLabel'),
    prompt: document.getElementById('handPrompt'),
    handBar: document.getElementById('handBar'),
    logList: document.getElementById('logList'),
    logState: document.getElementById('logState'),
    hand: document.getElementById('hand'),
    handInfo: document.getElementById('handInfo'),
    satLabel: document.getElementById('satLabel'),
    heal: document.getElementById('healBtn'),
    draw: document.getElementById('drawBtn'),
    craft: document.getElementById('craftBtn'),
    equip: document.getElementById('equipBtn'),
    play: document.getElementById('playBtn'),
    discardBtn: document.getElementById('discardBtn'),
    end: document.getElementById('endBtn'),
    inlineActions: document.getElementById('inlineActions'),
    inlineLabel: document.getElementById('inlineLabel'),
    pendingBtns: document.getElementById('pendingBtns'),
    actionHint: document.getElementById('actionHint'),
    timerWrap: document.getElementById('turnTimer'),
    timerFill: document.getElementById('timerFill'),
    timerText: document.getElementById('timerText'),
    chat: document.getElementById('battleChat'),
    chatForm: document.getElementById('battleChatForm'),
    chatInput: document.getElementById('battleChatInput'),
    overlay: document.getElementById('resultOverlay'),
    resultCard: document.getElementById('resultCard'),
    resultSeal: document.getElementById('resultSeal'),
    resultTitle: document.getElementById('resultTitle'),
    resultSub: document.getElementById('resultSub'),
    resultPlace: document.getElementById('resultPlace'),
    resultElo: document.getElementById('resultElo'),
    resultPlayers: document.getElementById('resultPlayers'),
    resultRoom: document.getElementById('resultRoom'),
    resultClose: document.getElementById('resultClose'),
    replayResult: document.getElementById('replayResultBtn'),
    replayLobby: document.getElementById('replayLobbyBtn')
  };

  function esc(value) { return O.escapeHtml(value); }

  function toast(message) {
    if (window.SG && window.SG.toast) window.SG.toast(message);
  }

  function delay(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function moveErrors() {
    return {
      NOT_IN_GAME: '你不在这次对局里。',
      PLAYER_DEAD: '你已经淘汰，只能观战了。',
      GAME_OVER: '这局已经结束了。',
      GAME_FINISHED: '这局已经结束了。',
      NOT_YOUR_TURN: '还没轮到你行动呀。',
      WAIT_PENDING: '需要先处理当前的响应。',
      DUEL_IN_PROGRESS: '拼点还在进行中。',
      NOT_PLAY_PHASE: '现在不是行动阶段。',
      NOT_YOUR_RESPONSE: '这次响应不是由你来处理。',
      NOT_RESPONDING: '现在没有需要接牌的拼点。',
      CARD_NOT_FOUND: '这张牌已经不在手里了，刷新一下试试。',
      WRONG_RESPONSE_CARD: '接牌只能用基本牌。',
      POINT_TOO_LOW: '点数不够（用【防】接【杀】可同点）。',
      FORCED_NO_RESPONSE: '受到【防暴盾牌】影响，无法再接牌。',
      CONTINUE_REQUIRED: '请先处理继续拼点的选择。',
      RETAKE_REQUIRED: '请先处理夺回先手的选择。',
      WRONG_RETAKE_CARD: '只能用点数更大的【闪】夺回先手。',
      NOT_DISCARD_PHASE: '现在不需要弃牌。',
      NO_DISCARD_NEEDED: '手牌权重没有超过上限。',
      DISCARD_WEIGHT_TOO_HIGH: '还需继续弃牌，让手牌权重降到上限以内。',
      DISCARD_REQUIRED: '需要先完成弃牌。',
      CANNOT_DISCARD_TOKEN: '【狗剩】不能被弃置。',
      NO_SATIETY: '饱食度不够啦。',
      HP_FULL: '血量已经满了。',
      DRAW_LIMIT: '本回合摸牌次数已经用完。',
      BRAIN_EROSION: '中了【脑蚀】，本回合无法整备或消耗饱食度摸牌。',
      TARGET_REQUIRED: '请先选择一个目标。',
      TARGET_INVALID: '这个目标不合法。',
      TARGET_BLOCKED: '对方处于【黑域】或【内格夫】禁拼状态，不能成为拼点目标。',
      TARGET_NOT_NEIGHBOR: '【顺手牵羊】只能对左右相邻的玩家使用。',
      TARGET_NO_CARD: '对方手里没有牌。',
      TARGET_NO_SHA: '对方手里没有【杀】，无法用【吸铁石】令其发起拼点。',
      NO_TARGET: '没有可以指定的人。',
      DUEL_LIMIT: '本回合出杀次数已经用完。',
      DUEL_BLOCKED: '当前不能发起拼点。',
      TRUCE_BLOCKED: '开局休战期间不能进行需要选定目标的行动。',
      TARGET_ALREADY_DUELED: '本回合已经对这名玩家出过杀了（【诸葛连弩】可对同一目标拼点两次）。',
      BAIT_RESTRICTED: '受【诱饵弹】影响，本回合拼点只能以诱饵目标为目标。',
      NO_BAIT: '场上没有生效的【诱饵弹】。',
      BAIT_OFF_USED: '本回合已经解除过【诱饵弹】的限制了。',
      RENWANG_BLOCKED: '受【仁王盾】影响，不能打出梅花【杀】。',
      SHA_LIMIT: '受【电击枪】影响，本回合拼点中只能使用一张【杀】。',
      SHA_STREAK: '受【沙漠之鹰】影响，拼点中不能连续打出两张【杀】。',
      NOT_SHA: '发起拼点必须使用【杀】。',
      NOT_FUNCTION: '这张牌不是功能牌。',
      WUXIE_ONLY_RESPONSE: '【无懈可击】只能在功能牌结算时打出。',
      TPROT_ONLY_REACTION: '【T公司协议】只能在其他玩家的行动阶段开始前打出。',
      PRETURN_ONLY: '这张牌只能在回合开始前打出。',
      PREDUEL_ONLY: '这张牌只能在拼点前打出。',
      WRONG_PRETURN_CARD: '这张牌不能在回合前打出。',
      TOKEN_LIMIT: '手里的【狗剩】已经够多啦。',
      NEED_BASIC: '手里没有基本牌，无法打出【工作台】。',
      WRONG_CRAFT_COUNT: '整备需要正好两张同类牌。',
      CRAFT_BASIC_ONLY: '整备只能弃置基本牌。',
      CRAFT_MATERIAL_INVALID: '【狗剩】不能用来整备。',
      CRAFT_PAIR_INVALID: '整备需要两张基本牌或两张功能牌。',
      NOT_EQUIPMENT: '这张牌不是装备牌。',
      FANG_BLOCKED: '受【巨镰右爪】影响，不能以【防】响应。',
      SHAN_BLOCKED: '受【突击盾】影响，本次拼点不能出【闪】。',
      SHA_BLOCKED: '受【魔弹】影响，不能以【杀】接【杀】。',
      WEAPON_REQUIRED: '请先处理镰刀爪的选择。',
      WEAPON_NOT_OPTION: '这把镰刀爪现在不能使用。',
      WRONG_PAY_COUNT: '请选择需要弃置的牌（【巨镰左爪】需弃置两张基本牌）。',
      TAX_REQUIRED: '受【钢管】影响，请先弃置一张手牌。',
      HANBING_REQUIRED: '请先处理【寒冰剑】。',
      WRONG_PICK_COUNT: '选择的牌数量不符合要求。',
      GUITAR_REQUIRED: '请先处理【无名歌者的吉他】。',
      GUITAR_SUM_LOW: '吉他需要弃置点数合计至少 16 的牌。',
      CARD_NOT_OPTION: '请选择提示里允许的牌。',
      CONVERT_REQUIRED: '请先处理开始阶段的变牌。',
      POINT_REQUIRED: '请先声明一个 1–13 的点数。',
      PICK_REQUIRED: '请选择目标的一张手牌。',
      DENGDUA_REQUIRED: '请先处理登dua郎。',
      SIXIANG_REQUIRED: '请先选择花色映射。',
      NULLIFY_REQUIRED: '请先决定是否使用无懈可击。',
      PREDUEL_REQUIRED: '请先处理拼点前的响应。',
      PRETURN_REQUIRED: '请先处理回合前的响应。',
      EXTRA_REQUIRED: '请先决定是否使用 T公司协议。',
      DYING_REQUIRED: '濒死时必须先处理自救。',
      NOTHING_TO_NULLIFY: '没有可以抵消的效果。',
      DEFUSE_REQUIRED: '请先处理【拆弹器】的选择。',
      NOTHING_TO_DEFUSE: '没有可以拆除的效果。',
      DEFUSE_SUM_LOW: '【拆弹器】需要弃置点数合计至少 13 的基本牌。',
      TASER_REQUIRED: '请先处理【电击枪】的选择。',
      DAODUN_REQUIRED: '请先处理【我的刀盾】的选择。',
      DAYUN_REQUIRED: '请先处理【大运】的选择。',
      DAYUN_WEIGHT_LOW: '【大运】弃置的牌权重合计不足 X。',
      DECLARE_REQUIRED: '打出【鸡汤】前请先声明是否有毒。',
      NOT_IN_DUEL: '当前没有拼点。',
      VERSION_CONFLICT: '状态刚刚更新，正在同步…'
    };
  }

  async function invokeApp(payload) {
    try {
      var res = await client.functions.invoke('app', { body: payload });
      if (!res.error) return { data: res.data };
      var code = '';
      var context = res.error.context;
      if (context && typeof context.json === 'function') {
        try {
          var body = await context.json();
          code = body && body.error ? String(body.error) : '';
        } catch (err) { /* 响应体不是 JSON */ }
      }
      if (!code) {
        try {
          var parsed = JSON.parse(res.error.message || '{}');
          code = parsed && parsed.error ? String(parsed.error) : '';
        } catch (err) { /* 非 JSON 错误信息 */ }
      }
      return { error: code || 'REQUEST_FAILED', message: res.error.message || '' };
    } catch (err) {
      return { error: 'NETWORK_ERROR' };
    }
  }

  /* ---------------- 卡牌 ---------------- */

  function cardDef(card) {
    if (!D || !card) return null;
    var list = card.type === 'function' ? D.functionCards
      : card.type === 'equipment' ? D.equipmentCards
        : D.basicCards;
    if (!list) return null;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === card.id) return list[i];
    }
    return null;
  }

  function face(card, mini) {
    if (!card || !D) return '';
    var def = cardDef(card);
    var type = card.type === 'function' ? 'function'
      : card.type === 'equipment' ? 'equipment'
        : 'basic';
    var typeName = type === 'function' ? '功能牌' : type === 'equipment' ? '装备牌' : '基本牌';
    var item = {
      id: card.id,
      name: card.name || (def && def.name) || '手牌',
      type: type,
      typeName: typeName,
      suit: card.suit,
      rankLabel: card.rankLabel,
      effect: (def && def.effect) || ''
    };
    if (mini) item.typeName = '';
    return D.cardFace(item);
  }

  function functionTargetKind(id) {
    if (OWNER_ONLY.indexOf(id) >= 0) return 'self';
    if (TARGET_OTHER.indexOf(id) >= 0) return 'other';
    if (TARGET_ANY.indexOf(id) >= 0) return 'any';
    return '';
  }

  function isPlayableFunction(id) {
    return !!functionTargetKind(id);
  }

  function functionBlockReason(card) {
    if (!card || card.type !== 'function') return '';
    var mine = myPlayer();
    if (card.id === 'wuxie') return '【无懈可击】只能在功能牌结算时打出';
    if (card.id === 'tprot') return '【T公司协议】只能在其他玩家的行动阶段开始前打出';
    if (PRE_TURN_IDS.indexOf(card.id) >= 0) return '【' + card.name + '】只能在某名玩家的回合开始前打出';
    if (PRE_DUEL_ONLY_IDS.indexOf(card.id) >= 0) {
      return '【' + card.name + '】只能在拼点前打出';
    }
    if (card.id === 'gongzuotai' && !(view.you.hand || []).some(function (c) { return c.type === 'basic'; })) {
      return '需要一张基本牌才能使用【工作台】';
    }
    if (card.id === 'gousheng' && (view.you.hand || []).filter(function (c) { return c.id === 'gousheng'; }).length >= 8) {
      return '手牌中的【狗剩】已满 8 张，不能再打出';
    }
    if (card.id === 'zhiliao' && mine && mine.hp >= (mine.maxHp || 6)) return '血量已满，无需使用【治疗药水】';
    if (card.id === 'xitishi') {
      var lock = duelLockText(mine);
      if (lock) return lock;
      if (!(view.you.hand || []).some(function (c) { return c.id === 'sha'; })) {
        return '手里没有【杀】，无法使用【吸铁石】';
      }
    }
    return '';
  }

  function truceLeft() {
    return view && view.truce > 0 ? view.truce : 0;
  }

  function eventOn(id) {
    return !!(view && (view.events || []).some(function (e) { return e.id === id; }));
  }

  function duelLockText(p) {
    if (eventOn('zhian')) return '【治安】期间不能发起拼点';
    var who = p || myPlayer();
    if (who && who.statuses && who.statuses.indexOf('禁拼') >= 0) return '受【内格夫】影响，本回合不能进行拼点';
    if (truceLeft() > 0) return '开局休战：余 ' + truceLeft() + ' 轮';
    return '';
  }

  function nugefuAsSha() {
    return !!(view && view.you && view.you.nugefuAsSha);
  }

  function isDuelSource(card) {
    if (!card) return false;
    if (card.id === 'sha') return true;
    if (card.id === 'xitishi') return true;
    return !!(nugefuAsSha() && card.type === 'basic');
  }

  function baitBlockedSeat() {
    if (!view || !view.bait || view.bait.lifted) return null;
    return view.bait.seat;
  }

  function targetLocked(card) {
    if (!card) return false;
    var kind = card.id === 'sha' ? 'other' : functionTargetKind(card.id);
    if (kind !== 'other' && kind !== 'any') return false;
    return truceLeft() > 0;
  }

  function damageForPoint(point) {
    if (point >= 11) return 3;
    if (point >= 6) return 2;
    return 1;
  }

  /* ---------------- 状态判断 ---------------- */

  function playerBySeat(seat) {
    if (!view) return null;
    for (var i = 0; i < view.players.length; i += 1) {
      if (view.players[i].seat === seat) return view.players[i];
    }
    return null;
  }

  function myPlayer() {
    if (!view) return null;
    for (var i = 0; i < view.players.length; i += 1) {
      if (isMine(view.players[i])) return view.players[i];
    }
    return null;
  }

  function isMine(player) { return me && player.id === me.id; }

  function spectating() { return !!(view && view.you && view.you.seat < 0); }

  function findCard(uid) {
    if (!view) return null;
    var hand = view.you.hand || [];
    for (var i = 0; i < hand.length; i += 1) {
      if (hand[i].uid === uid) return hand[i];
    }
    return null;
  }

  function selectedCards() {
    return selected.map(findCard).filter(Boolean);
  }

  function selectedCard() {
    return selected.length ? findCard(selected[0]) : null;
  }

  function pendingMine() {
    return !!(view && view.pending && view.you.canAct && view.pending.player === view.you.seat);
  }

  function playTurn() {
    var mine = myPlayer();
    return !!(view && view.phase === 'play' && !view.pending && view.you.canAct &&
      mine && mine.alive && view.turn === view.you.seat);
  }

  function craftKind() {
    if (!playTurn()) return '';
    var cards = selectedCards();
    if (cards.length !== 2) return '';
    if (cards[0].type !== cards[1].type) return '';
    if (cards[0].type === 'basic') return 'function';
    if (cards[0].type === 'function') return 'equipment';
    return '';
  }

  function craftReady() {
    return !!craftKind();
  }

  function targetKind() {
    if (!view || view.pending || !view.you.canAct || view.phase !== 'play') return '';
    if (selected.length !== 1) return '';
    var card = selectedCard();
    if (!card) return '';
    var kind = card.id === 'sha' ? 'other'
      : (card.type === 'basic' && nugefuAsSha() ? 'other'
        : (card.type === 'function' ? functionTargetKind(card.id) : ''));
    if ((kind === 'other' || kind === 'any') && truceLeft() > 0) return '';
    if (kind === 'other' && isDuelSource(card) && duelLockText()) return '';
    return kind;
  }

  function canPickTarget() { return !!targetKind(); }

  function canTargetSeat(player) {
    var kind = targetKind();
    if (!kind || !player || !player.alive) return false;
    if (kind === 'any') return true;
    if (isMine(player)) return false;
    var card = selectedCard();
    if (isDuelSource(card)) {
      if (player.statuses && player.statuses.indexOf('禁拼') >= 0) return false;
      var baitSeat = baitBlockedSeat();
      if (baitSeat !== null && player.seat !== baitSeat) return false;
    }
    return true;
  }

  function isFangCard(card) {
    if (card.id === 'fang') return true;
    if (card.id !== 'shan') return false;
    var me = playerBySeat(view.you.seat);
    var lead = view.duel ? playerBySeat(view.duel.lead) : null;
    var hasShield = !!me && [me.equipment, me.offhand].some(function (eq) {
      return !!eq && eq.id === 'tujidun';
    });
    var blocked = !!lead && [lead.equipment, lead.offhand].some(function (eq) {
      return !!eq && eq.id === 'qinggang';
    });
    return hasShield && !blocked;
  }

  function cardUsable(card) {
    if (!view || !view.you.canAct || busy) return false;
    var p = view.pending;
    if (p) {
      if (p.type === 'respond') {
        if (p.forced || card.type !== 'basic') return false;
        if (!p.noLimit && card.point <= (p.threshold || 0)) {
          if (!(p.fangEqual && card.point === (p.threshold || 0) && isFangCard(card))) return false;
        }
        if (p.noFang && isFangCard(card)) return false;
        if (p.noShan && card.id === 'shan') return false;
        if (p.noSha && card.id === 'sha') return false;
        if (card.id === 'sha') {
          if (p.noClubSha && card.suit === '♣') return false;
          if (p.noShaLimit || p.noShaStreak) return false;
        }
        return true;
      }
      if (p.type === 'continue') {
        if (card.id !== 'sha' || card.point <= (p.threshold || 0)) return false;
        if (p.noClubSha && card.suit === '♣') return false;
        if (p.noShaLimit || p.noShaStreak) return false;
        return true;
      }
      if (p.type === 'convert') return card.type === 'basic' && (p.options || []).indexOf(card.uid) >= 0;
      if (p.type === 'retake') {
        return card.id === 'shan' && !p.noShan && (p.noLimit || card.point > (p.threshold || 0));
      }
      if (p.type === 'preDuel') return (p.options || []).indexOf(card.uid) >= 0;
      if (p.type === 'preTurn') return PRE_TURN_IDS.indexOf(card.id) >= 0;
      if (p.type === 'gongzuotai') return (p.options || []).indexOf(card.uid) >= 0;
      if (p.type === 'dengdua') return (p.options || []).indexOf(card.uid) >= 0;
      if (p.type === 'discard') return card.id !== 'gousheng';
      if (p.type === 'weapon') return (p.basics || []).indexOf(card.uid) >= 0;
      if (p.type === 'tax') return true;
      if (p.type === 'guitar') return (p.options || []).indexOf(card.uid) >= 0;
      if (p.type === 'defuse' || p.type === 'dayun') return (p.options || []).indexOf(card.uid) >= 0;
      return false;
    }
    if (view.phase === 'play' && view.turn === view.you.seat) {
      if (card.id === 'sha') return !duelLockText();
      if (card.type === 'function' && isPlayableFunction(card.id)) return !targetLocked(card) && !functionBlockReason(card);
      if (card.type === 'basic' || card.type === 'equipment') return true;
      return false;
    }
    return false;
  }

  function handTag(card) {
    var p = view.pending;
    if (p) {
      if (p.type === 'respond') return p.forced ? '' : '可接';
      if (p.type === 'continue') return '续杀';
      if (p.type === 'retake') return '夺先';
      if (p.type === 'preDuel') return '拼点前';
      if (p.type === 'preTurn') return '回合前';
      if (p.type === 'gongzuotai') return p.stage === 'discard' ? '弃置' : '整备';
      if (p.type === 'dengdua') return '夺牌';
      if (p.type === 'discard') return card.id === 'gousheng' ? '' : '弃置';
      if (p.type === 'convert') return (p.options || []).indexOf(card.uid) >= 0 ? '变牌' : '';
      if (p.type === 'weapon') return '支付';
      if (p.type === 'tax') return '弃置';
      if (p.type === 'guitar') return '弃置';
      if (p.type === 'defuse') return '拆弹';
      if (p.type === 'dayun') return '大运';
      return '';
    }
    if (view.phase === 'play' && view.turn === view.you.seat) {
      if (card.id === 'sha') return eventOn('zhian') ? '治安中' : (duelLockText() ? '禁拼中' : (truceLeft() > 0 ? '休战中' : '出杀'));
      if (card.type === 'basic' && nugefuAsSha()) return duelLockText() ? '禁拼中' : (truceLeft() > 0 ? '休战中' : '出杀');
      if (card.type === 'function' && isPlayableFunction(card.id)) return targetLocked(card) ? '休战中' : '打出';
      if (card.type === 'equipment') return '装备';
      if (card.type === 'basic' || card.type === 'function') return '整备';
    }
    return '';
  }

  function cardWeight(card) {
    if (!card) return 0;
    if (card.type === 'equipment') return 4;
    if (card.type === 'function') return 2;
    return 1;
  }

  function handWeight(hand) {
    return (hand || []).reduce(function (sum, card) { return sum + cardWeight(card); }, 0);
  }

  function discardLimit() {
    if (!view || !view.pending || view.pending.type !== 'discard') return 0;
    return view.pending.discardLimit || 0;
  }

  function selectedWeight() {
    return selected.reduce(function (sum, uid) { return sum + cardWeight(findCard(uid)); }, 0);
  }

  function remainingWeight() {
    if (!view) return 0;
    return handWeight(view.you.hand) - selectedWeight();
  }

  function discardReady() {
    if (!view || !view.pending || view.pending.type !== 'discard') return false;
    var remaining = (view.you.hand || []).filter(function (card) { return selected.indexOf(card.uid) < 0; });
    if (handWeight(remaining) <= discardLimit()) return true;
    return !remaining.some(function (card) { return card.id !== 'gousheng'; });
  }

  function pruneSelection() {
    if (!view) { selected = []; targetSeat = null; return; }
    var hand = view.you.hand || [];
    selected = selected.filter(function (uid) {
      return hand.some(function (card) { return card.uid === uid; });
    });
    var p = view.pending;
    if (p && p.type === 'discard') {
      selected = selected.filter(function (uid) {
        var card = findCard(uid);
        return card && card.id !== 'gousheng';
      });
    } else if (p && (p.type === 'guitar' || p.type === 'defuse' || p.type === 'dayun')) {
      selected = selected.filter(function (uid) {
        var card = findCard(uid);
        return card && cardUsable(card);
      });
    } else if (p && p.type === 'gongzuotai' && p.stage === 'discard') {
      selected = selected.filter(function (uid) {
        return (p.options || []).indexOf(uid) >= 0;
      });
      if (selected.length > (p.need || 2)) selected = selected.slice(-(p.need || 2));
    } else {
      if (selected.length > 2) selected = selected.slice(-2);
      if (selected.length === 2) {
        var a = findCard(selected[0]);
        var b = findCard(selected[1]);
        var pairable = a && b && a.type === b.type && (a.type === 'basic' || a.type === 'function');
        if (!pairable && p && p.type === 'weapon') {
          pairable = a && b && a.type === 'basic' && b.type === 'basic';
        }
        if (!pairable) selected = selected.slice(-1);
      }
      selected = selected.filter(function (uid) {
        var card = findCard(uid);
        return card && cardUsable(card);
      });
    }
    if (targetSeat !== null) {
      var target = playerBySeat(targetSeat);
      if (!target || !canTargetSeat(target)) targetSeat = null;
    }
  }

  /* ---------------- 座位 ---------------- */

  function layoutSeats() {
    var mine = myPlayer();
    if (!view || !mine) return;
    var others = view.players.filter(function (p) { return !isMine(p); });
    var many = view.players.length > 4;
    var sig = view.players.length + '|' + mine.seat + '|' + (many ? '1' : '0');
    if (sig === seatLayoutSig) return;
    seatLayoutSig = sig;

    els.table.classList.toggle('is-many', many);
    els.seatStrip.hidden = !many;
    els.seatStrip.innerHTML = '';
    [els.seatTop, els.seatLeft, els.seatRight, els.seatSelf].forEach(function (el) {
      el.hidden = true;
      el.innerHTML = '';
      el.removeAttribute('data-seat');
    });
    seatViews = [];

    function makeSeat(host, p, mini) {
      var node = document.createElement('article');
      node.className = 'seat' + (mini ? ' seat--mini' : '');
      node.setAttribute('data-seat', String(p.seat));
      host.appendChild(node);
      seatViews.push({ player: p, el: node });
    }

    els.seatSelf.hidden = false;
    els.seatSelf.setAttribute('data-seat', String(mine.seat));
    seatViews.push({ player: mine, el: els.seatSelf });

    if (many) {
      others.forEach(function (p) { makeSeat(els.seatStrip, p, true); });
      return;
    }

    var spots = others.length <= 1
      ? [els.seatTop]
      : (others.length === 2 ? [els.seatRight, els.seatLeft] : [els.seatRight, els.seatTop, els.seatLeft]);
    others.forEach(function (p, index) {
      var spot = spots[index];
      if (!spot) return;
      spot.hidden = false;
      spot.setAttribute('data-seat', String(p.seat));
      seatViews.push({ player: p, el: spot });
    });
  }

  function seatStatusHtml(p) {
    var list = p.statuses || [];
    if (!list.length && !p.revealHand) return '';
    var chips = list.map(function (name) {
      var danger = name === '濒死' || name === '巧乐兹' || name === '鹅卵石' || name === '水母病';
      return '<span class="seat__status' + (danger ? ' seat__status--danger' : '') + '">' + esc(name) + '</span>';
    }).join('');
    var reveal = '';
    if (p.revealHand && p.revealHand.length) {
      var names = p.revealHand.map(function (c) { return c.name + c.suit + c.rankLabel; }).join(' · ');
      reveal = '<span class="seat__reveal-text" title="' + esc(names) + '">明牌：' + esc(names) + '</span>';
    } else if (p.revealHand) {
      reveal = '<span class="seat__reveal-text">明牌：无手牌</span>';
    }
    return '<div class="seat__statuses">' + chips + '</div>' + reveal;
  }

  function seatHandBacks(count) {
    if (!count) return '';
    var shown = Math.min(count, 8);
    var html = '';
    for (var i = 0; i < shown; i += 1) html += '<i class="seat-mini-back"></i>';
    if (count > shown) html += '<em class="seat-mini-more">+' + (count - shown) + '</em>';
    return '<div class="seat__backs" aria-label="手牌 ' + count + ' 张">' + html + '</div>';
  }

  function seatHtml(p, index) {
    var dead = !p.alive;
    var chosen = targetSeat === p.seat;
    var responding = !!(view.duel && view.duel.follow === p.seat && view.pending);
    var targetable = canTargetSeat(p);
    var tone = TONES[index % TONES.length];
    var initial = (p.name || '?').slice(0, 1);

    var flag = '';
    if (dead) flag = '<span class="seat__flag seat__flag--muted">已淘汰</span>';
    else if (view.duel && view.duel.lead === p.seat) flag = '<span class="seat__flag">先手</span>';
    else if (responding) flag = '<span class="seat__flag">响应</span>';
    else if (chosen) flag = '<span class="seat__flag">目标</span>';
    else if (p.isTurn && view.phase !== 'over') flag = '<span class="seat__flag">回合中</span>';

    var vitals = SG.mcVitalGroup('heart', Math.max(0, p.hp), p.maxHp || 6, '血量') +
      SG.mcVitalGroup('drumstick', p.satiety, 6, '饱食度');

    var equips = [];
    if (p.equipment) equips.push({ card: p.equipment, slot: '主' });
    if (p.offhand) equips.push({ card: p.offhand, slot: '副' });
    var equipHtml = equips.length
      ? '<div class="seat__equip">' + equips.map(function (entry) {
        var def = cardDef(entry.card);
        return '<span class="seat__equip-name" data-card-id="' + esc(entry.card.id) + '"' +
          ' data-card-type="' + esc(entry.card.type) + '" data-card-suit="' + esc(entry.card.suit || '◇') + '"' +
          ' data-card-rank="' + esc(entry.card.rankLabel || '') + '" data-card-name="' + esc(entry.card.name) + '"' +
          (def && def.effect ? ' title="' + esc(def.effect) + '"' : '') + '>' +
          esc(entry.card.name) + '<i>' + entry.slot + '</i></span>';
      }).join('') + '</div>'
      : '';

    var avatarHtml = p.avatarUrl
      ? '<div class="seat__avatar seat__avatar--photo"><img src="' + esc(p.avatarUrl) + '" alt="' + esc(p.name) + '"></div>'
      : '<div class="seat__avatar seat__avatar--' + tone + '"><span>' + esc(initial) + '</span></div>';

    return avatarHtml +
      '<div class="seat__body">' +
        '<div class="seat__name-row">' +
          '<span class="seat__name">' + esc(p.name) + (isMine(p) ? '<span class="seat__you">你</span>' : '') + '</span>' +
          '<span class="seat__tag">' + (isMine(p) ? '本机' : '玩家') + '</span>' +
        '</div>' +
        '<div class="seat__sub">' +
          '<span class="seat__hand">手牌 ' + p.handCount + '</span>' +
          '<span class="seat__place">' + (dead ? '第 ' + (p.placement || '-') + ' 名' : '存活') + '</span>' +
        '</div>' +
        (isMine(p) ? '' : seatHandBacks(p.handCount)) +
        '<div class="seat__vitals">' + vitals + '</div>' +
        equipHtml +
        seatStatusHtml(p) +
      '</div>' +
      flag +
      (dead ? '<span class="seat__dead">已淘汰</span>' : '') +
      (targetable ? '<span class="seat__target">选择目标</span>' : '');
  }

  function renderSeats() {
    layoutSeats();
    seatViews.forEach(function (item, index) {
      var p = playerBySeat(item.player.seat);
      if (!p) return;
      var chosen = targetSeat === p.seat;
      var targetable = canTargetSeat(p);
      item.el.classList.toggle('is-active', !!p.isTurn && p.alive && view.phase !== 'over');
      item.el.classList.toggle('is-targetable', targetable);
      item.el.classList.toggle('is-chosen', chosen);
      item.el.classList.toggle('is-dead', !p.alive);
      item.el.classList.toggle('is-dying', !!(view.pending && view.pending.type === 'dying' && view.pending.player === p.seat));
      if (targetable) {
        item.el.setAttribute('role', 'button');
        item.el.setAttribute('tabindex', '0');
        item.el.setAttribute('aria-label', '选择 ' + p.name + ' 作为目标');
      } else {
        item.el.setAttribute('role', 'group');
        item.el.removeAttribute('tabindex');
        item.el.removeAttribute('aria-label');
      }
      item.el.innerHTML = seatHtml(p, index);
    });
  }

  /* ---------------- 桌面 ---------------- */

  function pendingStatusText(p) {
    if (!p) return '拼点中';
    if (p.type === 'preDuel') return '拼点前响应';
    if (p.type === 'respond') return p.forced ? '无法响应' : '等待接牌';
    if (p.type === 'continue') return '先手可继续出杀';
    if (p.type === 'retake') return '可夺回先手';
    if (p.type === 'nullify') return '无懈可击';
    if (p.type === 'weapon') return '镰刀爪';
    if (p.type === 'tax') return '钢管弃牌';
    if (p.type === 'hanbing') return '寒冰剑';
    if (p.type === 'guitar') return '吉他';
    if (p.type === 'defuse') return '拆弹器';
    if (p.type === 'taser') return '电击枪';
    if (p.type === 'daodun') return '我的刀盾';
    if (p.type === 'dayun') return '大运';
    return '拼点中';
  }

  function stampDuelCard(el, card) {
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

  function renderBoard() {
    var mine = myPlayer();
    var alive = view.players.filter(function (p) { return p.alive; }).length;
    var turnPlayer = playerBySeat(view.turn);
    var basicCount = view.basicCount || 0;
    var functionCount = view.functionCount || 0;
    var equipmentCount = view.equipmentCount || 0;
    els.roundChip.textContent = view.phase === 'over' ? '对局结束' : '第 ' + view.round + ' 轮';
    els.aliveChip.textContent = '存活 ' + alive;
    els.deckChip.textContent = '牌堆 ' + (basicCount + functionCount + equipmentCount);
    els.phasePill.innerHTML = '<span class="phase-pill__dot"></span>' +
      (view.phase === 'over' ? '对局结束' : (PHASE_TEXT[view.phase] || '对局中'));
    els.phasePill.classList.toggle('is-ai', !(mine && view.you.canAct));

    els.boardTurn.textContent = view.phase === 'over'
      ? '对局结束'
      : (turnPlayer ? '轮到 ' + turnPlayer.name : '等待行动');
    els.boardPhase.textContent = view.players.length + ' 人 · ' + (PHASE_TEXT[view.phase] || '联机对局');
    var events = view.events || (view.event ? [view.event] : []);
    var chips = events.map(function (e) {
      var remain = e.remaining != null ? e.remaining : Math.max(0, (e.expiresRound || 0) - view.round + 1);
      return '<span class="event-chip event-chip--' + esc(e.id) + '"' +
        ' data-card-id="' + esc(e.id) + '" data-card-type="event" data-card-name="' + esc(e.name) + '"' +
        ' data-card-effect="' + esc(EVENT_TEXT[e.id] || '') + '"' +
        ' title="' + esc(EVENT_TEXT[e.id] || '') + '">' +
        '<b>' + esc(e.name) + '</b><i>余 ' + remain + ' 轮</i></span>';
    });
    if (view.bait) {
      var baitOwner = playerBySeat(view.bait.owner);
      var baitTarget = playerBySeat(view.bait.seat);
      chips.push('<span class="event-chip event-chip--bait" title="【诱饵弹】：从现在起直至' +
        esc(baitOwner ? baitOwner.name : '拥有者') + '的下个回合开始，所有拼点的目标只能是' +
        esc(baitTarget ? baitTarget.name : '诱饵目标') + '；其他每名玩家回合内可失去 1 点饱食度令其本回合失效">' +
        '<b>诱饵弹 → ' + esc(baitTarget ? baitTarget.name : '?') + '</b>' +
        '<i>' + (view.bait.lifted ? '本回合已解除' : '仅可对其拼点') + '</i></span>');
    }
    if (truceLeft() > 0) {
      chips.unshift('<span class="event-chip event-chip--truce" title="开局休战：前几轮不能进行需要选定目标的行动">' +
        '<b>开局休战</b><i>余 ' + truceLeft() + ' 轮</i></span>');
    }
    if (chips.length) {
      els.eventStrip.hidden = false;
      els.eventStrip.innerHTML = '<span class="board__events-label">生效事件</span>' + chips.join('');
    } else {
      els.eventStrip.hidden = true;
      els.eventStrip.innerHTML = '';
    }
    if (view.duel) {
      els.boardHint.textContent = '拼点由先手打出，点数更大就能接下这一击';
    } else if (truceLeft() > 0) {
      els.boardHint.textContent = '开局休战：余 ' + truceLeft() + ' 轮，期间不能出杀或对他人使用功能牌';
    } else if (events.length) {
      els.boardHint.textContent = '特殊事件：' + events.map(function (e) { return e.name; }).join('、');
    } else {
      els.boardHint.textContent = '行动阶段可以回血、摸牌、出杀、穿戴装备，或打出功能牌';
    }

    if (view.duel) {
      var duel = view.duel;
      var leadPlayer = playerBySeat(duel.lead);
      var followPlayer = playerBySeat(duel.follow);
      els.duelInfo.hidden = false;
      els.duelLead.textContent = leadPlayer ? leadPlayer.name : '—';
      els.duelFollow.textContent = followPlayer ? followPlayer.name : '—';
      els.duelCard.innerHTML = duel.attack ? face(duel.attack) : (D ? D.cardBack('basic') : '');
      stampDuelCard(els.duelCard, duel.attack);
      var weaponName = duel.weapon === 'zuolian' ? '巨镰左爪' : duel.weapon === 'youlian' ? '巨镰右爪' : '';
      els.duelState.textContent = pendingStatusText(view.pending) + (weaponName ? ' · ' + weaponName : '');
      if (duel.reply) {
        els.duelReply.hidden = false;
        els.duelReply.innerHTML = face(duel.reply);
        stampDuelCard(els.duelReply, duel.reply);
        els.duelArrow.hidden = false;
        els.duelDamage.textContent = '已接牌';
      } else {
        els.duelReply.hidden = true;
        els.duelReply.innerHTML = '';
        els.duelArrow.hidden = true;
        els.duelDamage.textContent = duel.attack
          ? '杀 ' + (duel.attackPoint || duel.attack.point) + ' 点 · 伤害 ' +
            damageForPoint(duel.attackPoint || duel.attack.point) + ' 点'
          : '盖牌 · 进入拼点后揭晓';
      }
    } else {
      els.duelInfo.hidden = true;
    }

    if (view.reveal && view.reveal.cards && view.reveal.cards.length) {
      var owner = playerBySeat(view.reveal.seat);
      els.revealInfo.hidden = false;
      els.revealInfo.innerHTML = '<span class="reveal-chip">' + esc(owner ? owner.name : '目标') + ' 展示</span>' +
        view.reveal.cards.map(function (card) { return face(card, true); }).join('');
    } else {
      els.revealInfo.hidden = true;
      els.revealInfo.innerHTML = '';
    }

    els.basicLabel.textContent = '基本 ' + basicCount;
    els.functionLabel.textContent = '功能 ' + functionCount;
    els.equipmentLabel.textContent = '装备 ' + equipmentCount;
    els.discardLabel.textContent = '弃牌 ' + (view.discardCount || 0);
    els.discardTop.innerHTML = view.discardCount
      ? '<span class="pile__empty">已弃 ' + view.discardCount + '</span>'
      : '<span class="pile__empty">弃牌区</span>';
    els.logState.textContent = view.phase === 'over' ? '已结束' : (mine && view.you.canAct ? '轮到你了' : '对局中');
  }

  function pendingPrompt(p) {
    var target = p.targetSeat !== undefined && p.targetSeat !== null ? playerBySeat(p.targetSeat) : null;
    var targetName = target ? target.name : '目标';
    if (p.type === 'nullify') {
      return '【' + p.cardName + '】即将结算，是否打出【无懈可击】' + (p.nullified ? '取消抵消' : '令其失效') + '？';
    }
    if (p.type === 'preDuel') {
      var preNames = (p.options || []).map(function (uid) {
        var c = findCard(uid);
        return c ? '【' + c.name + '】' : '';
      }).filter(Boolean).join('');
      var soupTip = (p.options || []).some(function (uid) {
        var c = findCard(uid);
        return c && c.id === 'jitang';
      }) ? '【鸡汤】需声明清汤或毒汤，拼点结束后对失败方生效。' : '';
      return (p.role === 'follow'
        ? '拼点前：你可以打出一张拼点前功能牌（每方每次拼点限一张），也可以跳过。先手打出的首张【杀】进入拼点后才会揭晓。'
        : '你是先手，可以在拼点前打出一张拼点前的牌（每方每次拼点限一张），也可以跳过。') +
        (preNames ? '可用：' + preNames + '。' : '') + soupTip;
    }
    if (p.type === 'preTurn') {
      return '回合开始前：你可以对 ' + targetName + ' 打出【惊堂木】【脑蚀】【视奸】中的一张，也可以跳过。';
    }
    if (p.type === 'extra') {
      return '是否在其他玩家的行动阶段开始前打出【T公司协议】，立刻获得一个完整的额外回合？';
    }
    if (p.type === 'convert') {
      return '开始阶段：可将一张基本牌变成随机功能牌（免费，每回合限一次），也可以跳过。';
    }
    if (p.type === 'respond') {
      if (p.forced) return '受【防暴盾牌】影响，你无法响应这次牌，继续即可。';
      var limitText = p.noLimit
        ? '【水滴】令你接牌无点数限制。'
        : '接牌：打出点数大于 ' + (p.threshold || 0) + ' 的【杀】【闪】或【防】' +
          (p.fangEqual ? '（用【防】接【杀】可同点）' : '') + '。';
      var banText = (p.noFang ? '【巨镰右爪】禁止以【防】响应。' : '') +
        (p.noShan ? '【突击盾】令你不能出【闪】。' : '') +
        (p.noSha ? '【魔弹】禁止以【杀】接【杀】。' : '') +
        (p.noClubSha ? '【仁王盾】禁止你打出梅花【杀】。' : '') +
        (p.noShaLimit ? '【电击枪】令你本回合拼点中只能使用一张【杀】。' : '') +
        (p.noShaStreak ? '【沙漠之鹰】禁止你连续打出两张【杀】。' : '');
      return limitText + '【杀】可以反击，【防】可以夺取先手。' + banText;
    }
    if (p.type === 'continue') {
      var contBan = (p.noClubSha ? '【仁王盾】禁止打出梅花【杀】。' : '') +
        (p.noShaLimit ? '【电击枪】令你本回合拼点中只能使用一张【杀】。' : '') +
        (p.noShaStreak ? '【沙漠之鹰】禁止连续打出两张【杀】。' : '');
      return '你可以打出点数大于 ' + (p.threshold || 0) + ' 的【杀】继续拼点，否则本次拼点结束。' + contBan;
    }
    if (p.type === 'retake') {
      return (p.noShan ? '【突击盾】令你不能以【闪】夺回先手，只能放弃。' : '你可以打出点数大于 ' + (p.threshold || 0) + ' 的【闪】夺回先手，也可以放弃。');
    }
    if (p.type === 'weapon') {
      var opts = p.weaponOptions || [];
      var tip = [];
      if (opts.indexOf('zuolian') >= 0) tip.push('【巨镰左爪】需弃置两张基本牌，本杀点数至少视为 J，拼点胜利则对方下个行动阶段跳过');
      if (opts.indexOf('youlian') >= 0) tip.push('【巨镰右爪】禁止对方以【防】响应，伤害 +1 且拼点后结束行动');
      return '拼点前：可以发动镰刀爪（' + tip.join('；') + '），也可以不用。';
    }
    if (p.type === 'tax') {
      return '受【钢管】震动影响，请先弃置一张手牌。';
    }
    if (p.type === 'hanbing') {
      return '【寒冰剑】：可弃置 ' + targetName + ' 的至多 ' + (p.need || 2) + ' 张牌，令本次伤害无效。';
    }
    if (p.type === 'guitar') {
      return '【无名歌者的吉他】：弃置手牌中点数合计至少 16 的牌，令场上发生一件特殊事件，也可以放弃。';
    }
    if (p.type === 'defuse') {
      return '【拆弹器】：【' + (p.cardName || '功能牌') + '】即将生效，你可以弃置点数合计至少 13 的基本牌令其失效，也可以放弃。';
    }
    if (p.type === 'taser') {
      return '【电击枪】：你令 ' + targetName + ' 直接进入濒死，可弃置其全部装备或所有非基础手牌，也可以跳过。';
    }
    if (p.type === 'daodun') {
      return '【我的刀盾】：你可以视为立刻打出一张 ' + (p.point || 0) + ' 点【杀】，也可以放弃。';
    }
    if (p.type === 'dayun') {
      return '【大运】：可令本次最终基础伤害变为 ' + (p.x || 0) + ' 点；需要在手里选中权重合计至少 ' + (p.x || 0) + ' 的牌弃置，也可以放弃。';
    }
    if (p.type === 'pickCard') {
      return '选择 ' + targetName + ' 的一张手牌或装备（只看得到类别）。';
    }
    if (p.type === 'gongzuotai') {
      if (p.stage === 'discard') {
        return '【工作台】：从刚摸到的 ' + (p.options || []).length + ' 张装备牌中选 ' + (p.need || 2) + ' 张弃置，保留其余的牌。';
      }
      return '【工作台】：选择一张基本牌弃置，然后摸三张装备牌并弃置其中两张。';
    }
    if (p.type === 'sixiang') {
      return '【思想钢印】：为 ' + targetName + ' 选择花色映射，前一种花色视为后一种，直到其回合结束。';
    }
    if (p.type === 'dengdua') {
      var viewed = p.viewed ? ('【' + p.viewed.name + ' ' + p.viewed.suit + p.viewed.rankLabel + '】') : '一张手牌';
      return '你看到了 ' + targetName + ' 的 ' + viewed + '，可以打出一张【杀】夺走它，也可以结束效果。';
    }
    if (p.type === 'dying') {
      return '你濒死了：可以消耗饱食度回血，也可以放弃。';
    }
    if (p.type === 'discard') {
      return '手牌权重 ' + handWeight(view.you.hand) + '，需弃至不超过 ' + discardLimit() +
        '（基础 1 / 功能 2 / 装备 4；【狗剩】不可弃置）。';
    }
    return '请处理当前的响应。';
  }

  function renderPrompt() {
    var text = '';
    var alert = false;
    var p = pendingMine() ? view.pending : null;
    if (view.status === 'finished' || view.phase === 'over') {
      text = '对局回看 · 这局对局已经结束，你可以查看牌桌与战报。';
    } else if (view.you.seat < 0) {
      text = '你正在观战这局对局。';
    } else if (!myPlayer() || !myPlayer().alive) {
      text = '你已经被淘汰，安静观战一会儿吧。';
    } else if (p) {
      alert = true;
      text = pendingPrompt(p);
    } else if (!view.you.canAct) {
      var pending = view.pending;
      if (pending) {
        var who = playerBySeat(pending.player);
        text = '等待 ' + (who ? who.name : '对方') + ' 处理' +
          (pending.type === 'respond' || pending.type === 'continue' || pending.type === 'retake' ? '拼点' : '响应') + '…';
      } else if (view.phase === 'discard') {
        text = '等待其他玩家弃牌…';
      } else if (view.phase === 'starting') {
        text = '正在准备回合…';
      } else {
        var acting = playerBySeat(view.turn);
        text = '等待 ' + (acting ? acting.name : '对方') + ' 行动…';
      }
    } else if (view.phase === 'play') {
      var card = selectedCard();
      if (selected.length === 2) {
        var kindPair = craftKind();
        text = kindPair === 'function'
          ? '已选中两张基本牌，点击【整备】弃置它们并摸一张功能牌（消耗 1 点饱食度）。'
          : kindPair === 'equipment'
            ? '已选中两张功能牌，点击【整备】弃置它们并摸一张装备牌（消耗 1 点饱食度）。'
            : '整备需要两张基本牌或两张功能牌，再调整一下选择吧。';
        alert = true;
      } else if (card && (card.id === 'sha' || (card.type === 'basic' && nugefuAsSha()))) {
        var target = targetSeat === null ? null : playerBySeat(targetSeat);
        var asSha = card.id !== 'sha' ? '（受【内格夫】影响当作【杀】）' : '';
        text = target
          ? '已锁定 ' + target.name + '，点击【出杀】用【' + card.name + '】' + asSha + '发起拼点。'
          : '已选中【' + card.name + '】' + asSha + '，点一名其他玩家作为拼点目标。';
        alert = true;
      } else if (card && card.type === 'equipment') {
        text = '已选中【' + card.name + '】，点击【装备】穿戴，或取消选择。';
        alert = true;
      } else if (card && card.type === 'function') {
        var kind = functionTargetKind(card.id);
        var targetFn = targetSeat === null ? null : playerBySeat(targetSeat);
        var fnBlock = functionBlockReason(card);
        if (fnBlock) {
          text = '已选中【' + card.name + '】：' + fnBlock + '；但可以再选一张功能牌整备。';
        } else if (kind === 'self') {
          text = '已选中【' + card.name + '】，点击【打出】直接结算。';
        } else if (targetFn) {
          text = '已选中【' + card.name + '】，目标 ' + targetFn.name + '，点击【打出】结算。';
        } else {
          text = '已选中【' + card.name + '】，点选一名' + (kind === 'any' ? '玩家（可以是自己）' : '其他玩家') + '作为目标。';
        }
        alert = true;
      } else {
        text = '你的行动阶段：可以回血、摸牌、整备、出杀、装备，或打出功能牌。';
        var notes = [];
        (view.events || []).forEach(function (e) {
          if (e.id === 'zhian') notes.push('【治安】不能拼点');
          else if (e.id === 'cibao') notes.push('【磁暴】装备与功能牌失效');
          else if (e.id === 'fengrao') notes.push('【丰饶】无需弃牌');
          else if (e.id === 'benghuai') notes.push('【崩坏】打出的牌会随机变化');
          else if (e.id === 'baoluan') notes.push('【暴乱】拼点次数不限');
          else if (e.id === 'chongzai') notes.push('【虫灾】弃牌上限减半');
          else if (e.id === 'dizhen') notes.push('【地震】回合结束会失去装备与手牌');
        });
        if (truceLeft() > 0) notes.push('开局休战：不能选定他人');
        var baitSeat = baitBlockedSeat();
        if (baitSeat !== null) {
          var baitP = playerBySeat(baitSeat);
          notes.push('【诱饵弹】拼点只能以 ' + (baitP ? baitP.name : '诱饵目标') + ' 为目标（可失去 1 饱食度解除）');
        }
        var mineNow = myPlayer();
        if (mineNow && mineNow.statuses) {
          if (mineNow.statuses.indexOf('黑域') >= 0) notes.push('【黑域】不能发起拼点');
          if (mineNow.statuses.indexOf('禁拼') >= 0) notes.push('【内格夫】本回合不能拼点');
          if (mineNow.statuses.indexOf('兵粮') >= 0) notes.push('【兵粮寸断】下回合开始不回复饱食度');
          if (mineNow.statuses.indexOf('内格夫') >= 0) notes.push('【内格夫】基础牌可当【杀】打出');
          if (mineNow.statuses.indexOf('脑蚀') >= 0 && mineNow.statuses.indexOf('水母病') < 0) notes.push('【脑蚀】封锁整备与饱食度摸牌');
          if (mineNow.statuses.indexOf('明牌') >= 0) notes.push('【视奸】手牌公开');
        }
        if (notes.length) text += ' 当前受：' + notes.join('；') + '。';
      }
    } else if (view.phase === 'discard') {
      alert = true;
      text = '手牌权重超出上限，请将手牌权重弃至不超过 ' + discardLimit() + '。';
    }
    els.prompt.textContent = text;
    els.handBar.classList.toggle('is-demand', alert);
  }

  function renderLog() {
    var rows = view.log.slice(-60);
    els.logList.innerHTML = rows.map(function (row) {
      var turn = row.text.indexOf('——') === 0;
      return '<li class="log-item' + (turn ? ' log-item--turn' : '') + '">' + esc(row.text) + '</li>';
    }).join('');
    els.logList.scrollTop = els.logList.scrollHeight;
  }

  function handDisplayOrder(hand) {
    var order = { basic: 0, function: 1, equipment: 2 };
    return hand.slice().sort(function (a, b) {
      return (order[a.type] == null ? 3 : order[a.type]) - (order[b.type] == null ? 3 : order[b.type]);
    });
  }

  function renderHand() {
    if (spectating()) {
      els.hand.innerHTML = '<div class="hand__empty">观战模式 · 手牌保持隐藏</div>';
      els.handInfo.textContent = '观战中 · 对局状态每 1.5 秒同步一次';
      return;
    }
    var hand = view.you.hand || [];
    if (!hand.length) {
      els.hand.innerHTML = '<div class="hand__empty">手里暂时没有牌啦。</div>';
    } else {
      els.hand.innerHTML = handDisplayOrder(hand).map(function (card) {
        var usable = cardUsable(card);
        var craftSelectable = !view.pending && view.phase === 'play' &&
          view.turn === view.you.seat && view.you.canAct &&
          (card.type === 'basic' || card.type === 'function' || card.type === 'equipment');
        var selectable = usable || craftSelectable;
        var isSelected = selected.indexOf(card.uid) >= 0;
        var tag = handTag(card);
        return '<button class="hand-card' + (isSelected ? ' is-selected' : '') +
          (selectable ? ' is-usable' : '') + (selectable ? '' : ' is-disabled') + '"' +
          ' type="button" data-uid="' + esc(card.uid) + '"' +
          ' data-card-id="' + esc(card.id) + '" data-card-type="' + esc(card.type) + '"' +
          ' data-card-suit="' + esc(card.suit || '◇') + '" data-card-rank="' + esc(card.rankLabel || '') + '"' +
          ' data-card-name="' + esc(card.name) + '"' +
          (selectable ? '' : ' aria-disabled="true"') +
          ' aria-pressed="' + (isSelected ? 'true' : 'false') + '"' +
          ' aria-label="' + esc(card.name + ' ' + card.suit + card.rankLabel + '，' + card.point + ' 点') + '">' +
          (tag ? '<span class="hand-card__tag">' + tag + '</span>' : '') +
          face(card) +
        '</button>';
      }).join('');
    }

    var mine = myPlayer();
    var used = mine ? mine.duelsUsed : 0;
    var duelUnlimited = eventOn('baoluan') || !!(mine && mine.statuses &&
      (mine.statuses.indexOf('剧烈搏动') >= 0 || mine.statuses.indexOf('水母病') >= 0));
    var info = '手牌 ' + hand.length + ' · 权重 ' + handWeight(hand) + ' · 本回合拼点 ' + used +
      (duelUnlimited ? '/∞' : '/3');
    if (mine && (mine.equipment || mine.offhand)) {
      var names = [];
      if (mine.equipment) names.push(mine.equipment.name);
      if (mine.offhand) names.push(mine.offhand.name);
      info += ' · 装备 ' + names.join('、');
    }
    if (view.phase === 'discard') info += ' · 需弃至权重 ' + discardLimit() + ' 以下';
    if (mine && mine.statuses && mine.statuses.length) info += ' · ' + mine.statuses.join('、');
    els.handInfo.textContent = info;
  }

  function setDisabled(btn, disabled, reason) {
    btn.disabled = !!disabled;
    if (reason) btn.title = reason;
    else btn.removeAttribute('title');
  }

  function addPendingBtn(text, tone, onClick, disabled, title) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--' + tone + ' btn--sm';
    btn.textContent = text;
    btn.disabled = !!disabled;
    if (title) btn.title = title;
    if (!disabled) btn.addEventListener('click', onClick);
    els.pendingBtns.appendChild(btn);
    return btn;
  }

  function renderPending() {
    els.pendingBtns.innerHTML = '';
    var p = pendingMine() ? view.pending : null;
    if (!p) return;
    var card = selectedCard();

    if (p.type === 'respond') {
      if (!p.forced) {
        addPendingBtn('接牌', 'ink', function () {
          if (!card) return;
          sendMove({ type: 'respond', cardUid: card.uid });
        }, !card || !cardUsable(card), '先选中一张可用的牌');
      }
      addPendingBtn(p.forced ? '无法响应 · 继续' : '放弃接牌', 'ghost', function () {
        sendMove({ type: 'respond' });
      });
      return;
    }

    if (p.type === 'continue') {
      addPendingBtn('继续拼点', 'accent', function () {
        if (!card) return;
        sendMove({ type: 'continue', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张点数足够的【杀】');
      addPendingBtn('结束拼点', 'ghost', function () { sendMove({ type: 'continue' }); });
      return;
    }

    if (p.type === 'retake') {
      addPendingBtn('夺回先手', 'ink', function () {
        if (!card) return;
        sendMove({ type: 'retake', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张点数足够的【闪】');
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'retake' }); });
      return;
    }

    if (p.type === 'weapon') {
      var opts = p.weaponOptions || [];
      if (opts.indexOf('zuolian') >= 0) {
        var payReady = selected.length === 2 && selectedCards().every(function (c) { return c.type === 'basic'; });
        addPendingBtn('巨镰左爪', 'ink', function () {
          sendMove({ type: 'weapon', weapon: 'zuolian', cardUids: selected.slice() });
        }, !payReady, '先选中两张基本牌支付');
      }
      if (opts.indexOf('youlian') >= 0) {
        addPendingBtn('巨镰右爪', 'accent', function () {
          sendMove({ type: 'weapon', weapon: 'youlian' });
        });
      }
      addPendingBtn('不用', 'ghost', function () { sendMove({ type: 'weapon', weapon: null }); });
      return;
    }

    if (p.type === 'tax') {
      (view.you.hand || []).forEach(function (c) {
        addPendingBtn('弃 ' + c.name + c.suit + c.rankLabel, 'ghost', function () {
          sendMove({ type: 'tax', cardUid: c.uid });
        });
      });
      return;
    }

    if (p.type === 'hanbing') {
      (p.slots || []).forEach(function (slot) {
        addPendingBtn(slot.entry === 'equipment' ? '主装备' :
          slot.entry === 'offhand' ? '副装备' :
            '第 ' + (slot.index + 1) + ' 张 · ' + (slot.type === 'function' ? '功能' : slot.type === 'equipment' ? '装备' : '基本'),
        'ghost', function () {
          sendMove({ type: 'hanbing', cardUids: [slot.entry] });
        });
      });
      addPendingBtn('不发动', 'ink', function () { sendMove({ type: 'hanbing' }); });
      return;
    }

    if (p.type === 'guitar') {
      var sum = selectedCards().reduce(function (acc, c) { return acc + (c.point || 0); }, 0);
      addPendingBtn('拨响吉他（' + sum + '/16）', 'accent', function () {
        sendMove({ type: 'guitar', cardUids: selected.slice() });
      }, sum < 16, '选中的牌点数合计至少 16');
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'guitar' }); });
      return;
    }

    if (p.type === 'defuse') {
      var defuseSum = selectedCards().reduce(function (acc, c) { return acc + (c.point || 0); }, 0);
      addPendingBtn('拆除（' + defuseSum + '/13）', 'accent', function () {
        sendMove({ type: 'defuse', use: true, cardUids: selected.slice() });
      }, defuseSum < 13, '选中的基本牌点数合计至少 13');
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'defuse', use: false }); });
      return;
    }

    if (p.type === 'taser') {
      var taserTarget = p.targetSeat !== undefined && p.targetSeat !== null ? playerBySeat(p.targetSeat) : null;
      var hasGear = !!(taserTarget && (taserTarget.equipment || taserTarget.offhand));
      addPendingBtn('弃置其装备', 'accent', function () {
        sendMove({ type: 'taser', action: 'equip' });
      }, !hasGear, hasGear ? '' : '对方没有装备');
      addPendingBtn('弃置其非基础手牌', 'accent', function () {
        sendMove({ type: 'taser', action: 'hand' });
      }, !(taserTarget && taserTarget.handCount > 0), '对方没有手牌');
      addPendingBtn('跳过', 'ghost', function () { sendMove({ type: 'taser', action: 'pass' }); });
      return;
    }

    if (p.type === 'daodun') {
      addPendingBtn('刀盾出杀（' + (p.point || 0) + ' 点）', 'accent', function () {
        sendMove({ type: 'daodun', use: true });
      });
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'daodun', use: false }); });
      return;
    }

    if (p.type === 'dayun') {
      var dayunWeight = selectedWeight();
      addPendingBtn('发动大运（权重 ' + dayunWeight + '/' + (p.x || 0) + '）', 'accent', function () {
        sendMove({ type: 'dayun', use: true, cardUids: selected.slice() });
      }, dayunWeight < (p.x || 0) || selected.length === 0, '选中的牌权重合计至少 ' + (p.x || 0));
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'dayun', use: false }); });
      return;
    }

    if (p.type === 'preDuel') {
      var pointSel = null;
      if (p.pointRequired) {
        var wrap = document.createElement('label');
        wrap.className = 'pending-select';
        wrap.appendChild(document.createTextNode('声明点数'));
        pointSel = document.createElement('select');
        for (var n = 1; n <= 13; n += 1) {
          var opt = document.createElement('option');
          opt.value = String(n);
          opt.textContent = String(n);
          pointSel.appendChild(opt);
        }
        pointSel.value = '7';
        wrap.appendChild(pointSel);
        els.pendingBtns.appendChild(wrap);
      }
      var soupSel = null;
      if (card && card.id === 'jitang') {
        var soupWrap = document.createElement('label');
        soupWrap.className = 'pending-select';
        soupWrap.appendChild(document.createTextNode('鸡汤声明'));
        soupSel = document.createElement('select');
        var clearOpt = document.createElement('option');
        clearOpt.value = 'clear';
        clearOpt.textContent = '清汤';
        var poisonOpt = document.createElement('option');
        poisonOpt.value = 'poison';
        poisonOpt.textContent = '毒汤';
        soupSel.appendChild(clearOpt);
        soupSel.appendChild(poisonOpt);
        soupWrap.appendChild(soupSel);
        els.pendingBtns.appendChild(soupWrap);
      }
      addPendingBtn('打出', 'accent', function () {
        if (!card) return;
        var move = { type: 'preDuel', cardUid: card.uid };
        if (card.id === 'dunpai' && p.role === 'follow' && pointSel) move.point = Number(pointSel.value);
        if (card.id === 'jitang') move.poison = !soupSel || soupSel.value === 'poison';
        sendMove(move);
      }, !card || !cardUsable(card), '先选中一张拼点前功能牌');
      addPendingBtn('跳过', 'ghost', function () { sendMove({ type: 'preDuel' }); });
      return;
    }

    if (p.type === 'preTurn') {
      addPendingBtn('打出', 'accent', function () {
        if (!card) return;
        sendMove({ type: 'preTurn', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张回合前功能牌');
      addPendingBtn('跳过', 'ghost', function () { sendMove({ type: 'preTurn' }); });
      return;
    }

    if (p.type === 'nullify') {
      addPendingBtn('使用【无懈可击】', 'accent', function () {
        sendMove({ type: 'nullify', use: true });
      });
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'nullify', use: false }); });
      return;
    }

    if (p.type === 'extra') {
      addPendingBtn('使用【T公司协议】', 'accent', function () { sendMove({ type: 'extra', use: true }); });
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'extra', use: false }); });
      return;
    }

    if (p.type === 'convert') {
      addPendingBtn('变牌', 'accent', function () {
        if (!card) return;
        sendMove({ type: 'convert', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张基本牌');
      addPendingBtn('跳过', 'ghost', function () { sendMove({ type: 'convert' }); });
      return;
    }

    if (p.type === 'pickCard') {
      (p.slots || []).forEach(function (slot) {
        var label = slot.entry === 'equipment' ? '主装备'
          : slot.entry === 'offhand' ? '副装备'
            : '第 ' + (slot.index + 1) + ' 张 · ' + (slot.type === 'function' ? '功能牌' : slot.type === 'equipment' ? '装备牌' : '基本牌');
        addPendingBtn(label, 'ghost', function () {
          sendMove({ type: 'pickCard', entry: slot.entry });
        });
      });
      return;
    }

    if (p.type === 'gongzuotai') {
      if (p.stage === 'discard') {
        var need = p.need || 2;
        var options = p.options || [];
        var picked = selected.filter(function (uid) { return options.indexOf(uid) >= 0; });
        addPendingBtn('弃置选中的 ' + picked.length + '/' + need + ' 张', 'accent', function () {
          sendMove({ type: 'gongzuotai', cardUids: picked.slice() });
        }, picked.length !== need, '在手里选中要弃置的装备牌');
        return;
      }
      addPendingBtn('弃置并摸装备牌', 'accent', function () {
        if (!card) return;
        sendMove({ type: 'gongzuotai', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张基本牌');
      return;
    }

    if (p.type === 'sixiang') {
      SUIT_PAIRS.forEach(function (pair) {
        addPendingBtn(pair[0] + ' 视为 ' + pair[1], 'ghost', function () {
          sendMove({ type: 'sixiang', suitFrom: pair[0], suitTo: pair[1] });
        });
      });
      return;
    }

    if (p.type === 'dengdua') {
      addPendingBtn('出杀夺牌', 'accent', function () {
        if (!card) return;
        sendMove({ type: 'dengdua', cardUid: card.uid });
      }, !card || !cardUsable(card), '先选中一张【杀】');
      addPendingBtn('结束', 'ghost', function () { sendMove({ type: 'dengdua' }); });
      return;
    }

    if (p.type === 'dying') {
      if (p.canHeal) {
        addPendingBtn('饱食度回血', 'accent', function () { sendMove({ type: 'dying', action: 'heal' }); });
      }
      addPendingBtn('放弃', 'ghost', function () { sendMove({ type: 'dying', action: 'giveup' }); });
      return;
    }
  }

  function pendingLabelText(p) {
    if (!p) return '出牌';
    if (p.type === 'preDuel') return p.role === 'follow' ? '拼点前 · 后手' : '拼点前 · 先手';
    if (p.type === 'preTurn') return '回合前响应';
    if (p.type === 'nullify') return '无懈可击';
    if (p.type === 'extra') return '额外回合';
    if (p.type === 'respond') return p.forced ? '无法响应' : '接牌';
    if (p.type === 'continue') return '继续拼点';
    if (p.type === 'retake') return '夺回先手';
    if (p.type === 'pickCard') return '选择手牌';
    if (p.type === 'weapon') return '镰刀爪';
    if (p.type === 'tax') return '钢管弃牌';
    if (p.type === 'hanbing') return '寒冰剑';
    if (p.type === 'guitar') return '吉他';
    if (p.type === 'defuse') return '拆弹器';
    if (p.type === 'taser') return '电击枪';
    if (p.type === 'daodun') return '我的刀盾';
    if (p.type === 'dayun') return '大运';
    if (p.type === 'gongzuotai') return p.stage === 'discard' ? '工作台弃牌' : '整备';
    if (p.type === 'sixiang') return '思想钢印';
    if (p.type === 'dengdua') return '登dua郎';
    if (p.type === 'dying') return '濒死';
    if (p.type === 'discard') return '弃牌 权重 ' + remainingWeight() + '/' + discardLimit();
    return '操作';
  }

  function renderActions() {
    if (!view) return;
    if (spectating()) {
      els.end.hidden = true;
      els.play.hidden = true;
      els.discardBtn.hidden = true;
      els.inlineActions.hidden = true;
      els.pendingBtns.innerHTML = '';
      els.satLabel.textContent = '观战中';
      els.satLabel.classList.remove('is-low');
      setDisabled(els.heal, true, '');
      setDisabled(els.draw, true, '');
      setDisabled(els.craft, true, '');
      setDisabled(els.equip, true, '');
      els.actionHint.textContent = '你正在观战，不能操作这局对局。';
      return;
    }
    var active = !!view.you.canAct && !busy;
    var p = pendingMine() ? view.pending : null;
    var turn = playTurn() && !busy;
    var mine = myPlayer();
    var card = selectedCard();

    els.end.hidden = !turn;

    var duelCard = !!(card && (card.id === 'sha' || (card.type === 'basic' && nugefuAsSha())));
    var showPlay = false;
    if (turn && selected.length === 1 && card && active) {
      if (duelCard || card.type === 'function') showPlay = true;
    }
    els.play.hidden = !showPlay;
    if (showPlay) {
      var block = card.type === 'function' ? functionBlockReason(card) : (duelCard ? duelLockText() : '');
      var kind = duelCard ? 'other' : functionTargetKind(card.id);
      var target = targetSeat === null ? null : playerBySeat(targetSeat);
      var needTarget = kind !== 'self' && kind !== '';
      els.play.textContent = duelCard
        ? (target ? '对 ' + target.name + ' 出杀' : '出杀')
        : (target && kind !== 'self' ? '对 ' + target.name + ' 打出【' + card.name + '】' : '打出【' + card.name + '】');
      setDisabled(els.play, !!block || (needTarget && !target), block || (needTarget ? '先点选一个目标' : ''));
    }

    els.discardBtn.hidden = !(p && p.type === 'discard');
    if (p && p.type === 'discard') {
      els.discardBtn.textContent = '弃牌 权重 ' + remainingWeight() + '/' + discardLimit();
      setDisabled(els.discardBtn, !discardReady() || busy,
        '需将手牌权重弃至不超过 ' + discardLimit() + '（基础 1 / 功能 2 / 装备 4）');
    }

    var baitCan = !p && turn && view.bait && !view.bait.lifted && mine && mine.satiety >= 1;
    els.inlineActions.hidden = !(p || showPlay || baitCan);
    els.inlineLabel.textContent = p ? pendingLabelText(p) : (baitCan ? '诱饵弹' : '出牌');
    els.inlineLabel.className = 'inline-actions__label' +
      (p && (p.type === 'dying' || p.type === 'respond' || p.type === 'discard') ? ' inline-actions__label--danger' : '');
    renderPending();
    if (!p && baitCan) {
      var baitSeatP = playerBySeat(view.bait.seat);
      addPendingBtn('解除限制（饱食 -1）', 'ghost', function () { sendMove({ type: 'baitOff' }); }, false,
        '失去 1 点饱食度，本回合【诱饵弹】的限制失效（目标须为 ' + (baitSeatP ? baitSeatP.name : '诱饵目标') + '）');
    }

    els.satLabel.innerHTML = mine
      ? SG.mcIcon('drumstick', mine.satiety > 0) + '<span>饱食 ' + mine.satiety + '/6</span>'
      : '饱食 —';
    els.satLabel.classList.toggle('is-low', !!mine && mine.satiety <= 1);

    var brain = !!(mine && mine.statuses && mine.statuses.indexOf('脑蚀') >= 0 &&
      mine.statuses.indexOf('水母病') < 0);
    var fengrao = (view.events || []).some(function (e) { return e.id === 'fengrao'; });
    if (turn) {
      var hpFull = mine ? mine.hp >= (mine.maxHp || 6) : false;
      var noSatiety = mine ? mine.satiety < 1 : true;
      var drawLimit = mine ? mine.drawsUsed >= 2 && !fengrao : true;
      setDisabled(els.heal, hpFull || noSatiety || brain,
        brain ? '脑蚀：本回合无法消耗饱食度' : (hpFull ? '血量已满' : (noSatiety ? '饱食度不足' : '')));
      setDisabled(els.draw, noSatiety || drawLimit || brain,
        brain ? '脑蚀：本回合无法消耗饱食度' : (drawLimit ? '本回合摸牌次数已用完' : (noSatiety ? '饱食度不足' : '')));
      setDisabled(els.craft, !craftReady() || noSatiety || brain,
        brain ? '脑蚀：本回合无法整备' : (noSatiety ? '饱食度不足' : '先在手里选中两张同类牌'));
      setDisabled(els.equip, !(turn && selected.length === 1 && card && card.type === 'equipment'),
        '先选中一张装备牌');
      var duelUnlimNow = eventOn('baoluan') || (mine && mine.statuses &&
        (mine.statuses.indexOf('剧烈搏动') >= 0 || mine.statuses.indexOf('水母病') >= 0));
      els.actionHint.textContent = '本回合摸牌 ' + (mine ? mine.drawsUsed : 0) + (fengrao ? '/∞' : '/2') + ' · 已出杀 ' +
        (mine ? mine.duelsUsed : 0) + (duelUnlimNow ? '/∞' : '/3');
    } else {
      setDisabled(els.heal, true, '');
      setDisabled(els.draw, true, '');
      setDisabled(els.craft, true, '');
      setDisabled(els.equip, true, '');
      if (p) {
        els.actionHint.textContent = pendingLabelText(p);
      } else {
        els.actionHint.textContent = mine ? '血量 ' + mine.hp + '/' + (mine.maxHp || 6) + ' · 饱食 ' + mine.satiety + '/6' : '';
      }
    }
  }

  function serverNowMs() {
    return Date.now() + clockOffset;
  }

  function renderTimer() {
    if (!view || view.status === 'finished' || view.phase === 'over' || !view.deadline) {
      els.timerWrap.hidden = true;
      els.timerFill.style.width = '0%';
      els.timerText.textContent = '—';
      return;
    }
    var deadline = Date.parse(view.deadline);
    if (!isFinite(deadline)) {
      els.timerWrap.hidden = true;
      return;
    }
    var remain = Math.max(0, deadline - serverNowMs());
    var ratio = Math.min(1, remain / 25000);
    els.timerWrap.hidden = false;
    els.timerFill.style.width = (ratio * 100).toFixed(1) + '%';
    els.timerFill.className = ratio <= 0.2 ? 'is-danger' : ratio <= 0.45 ? 'is-warn' : '';
    els.timerText.textContent = (remain / 1000).toFixed(1) + 's';
  }

  function renderReplayBar() {
    var over = !!view && (view.status === 'finished' || view.phase === 'over');
    els.replayResult.hidden = !over;
    els.replayLobby.hidden = !over;
  }

  function renderRoomBar() {
    els.chatForm.hidden = spectating();
    if (room) {
      els.roomCode.textContent = '#' + room.code;
      if (view && view.roomId) {
        els.leave.href = 'room.html?id=' + encodeURIComponent(view.roomId);
        els.resultRoom.href = els.leave.href;
      }
    }
  }

  function render(force) {
    if (!view) return;
    var sig = view.version + '|' + selected.join(',') + '|' + targetSeat + '|' + (busy ? '1' : '0');
    if (!force && sig === lastSig) {
      renderTimer();
      return;
    }
    lastSig = sig;
    renderSeats();
    renderBoard();
    renderPrompt();
    renderLog();
    renderHand();
    renderActions();
    renderReplayBar();
    renderTimer();
  }

  /* ---------------- 数据加载 ---------------- */

  async function loadRoom() {
    if (roomLoaded || !view || !view.roomId) return;
    roomLoaded = true;
    try {
      var res = await client.from('rooms')
        .select('id, code, name, status')
        .eq('id', view.roomId)
        .maybeSingle();
      if (!res.error && res.data) room = res.data;
    } catch (err) { /* 房间信息只是装饰 */ }
    renderRoomBar();
    if (!chatReady) {
      chatReady = true;
      bootChat(view.roomId);
    }
  }

  async function bootChat(roomId) {
    try {
      var rows = await O.loadChat(roomId, 50);
      O.fillChat(els.chat, rows, me.id);
    } catch (err) {
      els.chat.innerHTML = '<div class="chat-empty">聊天读取失败。</div>';
    }
    O.bindChatForm(els.chatForm, els.chatInput, roomId, els.chat, me.id, function () {
      toast('消息没有发出去，请稍后再试');
    });
    O.subscribeChat(roomId, function () {
      O.loadChat(roomId, 50).then(function (rows) {
        O.fillChat(els.chat, rows, me.id);
      }).catch(function () { /* 下次再同步 */ });
    });
  }

  function boardFx(text, tone) {
    if (!els.board) return;
    var old = els.board.querySelectorAll('.board-fx');
    for (var i = 0; i < old.length; i += 1) old[i].remove();
    var node = document.createElement('div');
    node.className = 'board-fx' + (tone ? ' board-fx--' + tone : '');
    node.textContent = text;
    els.board.appendChild(node);
    window.setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1500);
  }

  function seatElOf(seat) {
    for (var i = 0; i < seatViews.length; i += 1) {
      if (seatViews[i].player.seat === seat) return seatViews[i].el;
    }
    return null;
  }

  function seatFx(seat, text, tone) {
    var el = seatElOf(seat);
    if (!el) return;
    var node = document.createElement('span');
    node.className = 'seat__damage' + (tone === 'heal' ? ' seat__damage--heal' : tone === 'dying' ? ' seat__damage--dying' : '');
    node.textContent = text;
    el.appendChild(node);
    var anim = tone === 'heal' ? 'is-heal' : tone === 'dying' ? 'is-dying-hit' : 'is-hit';
    el.classList.add(anim);
    window.setTimeout(function () {
      el.classList.remove('is-hit');
      el.classList.remove('is-heal');
      el.classList.remove('is-dying-hit');
    }, tone === 'dying' ? 900 : 650);
    window.setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1300);
  }

  function motionOff() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function flyCard(fromEl, label) {
    if (!fromEl || !els.board || motionOff()) return;
    if (!window.Element || !Element.prototype.animate) return;
    var from = fromEl.getBoundingClientRect();
    var to = els.board.getBoundingClientRect();
    if (!from.width || !from.height || !to.width) return;
    var node = document.createElement('div');
    node.className = 'fx-fly-card';
    node.textContent = label;
    node.style.left = (from.left + from.width / 2) + 'px';
    node.style.top = (from.top + from.height / 2) + 'px';
    document.body.appendChild(node);
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var anim = node.animate([
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + (dx * 0.55) + 'px), calc(-50% + ' + (dy * 0.55 - 22) + 'px)) scale(1.08)', opacity: 1, offset: 0.55 },
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(0.45)', opacity: 0 }
    ], { duration: 640, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
    anim.onfinish = function () { if (node.parentNode) node.parentNode.removeChild(node); };
  }

  function freshLogs(next) {
    var rows = (next && next.log) || [];
    var fresh = [];
    if (!seenLogs) {
      seenLogs = [];
      rows.forEach(function (row) { seenLogs.push(row.at + '|' + row.text); });
      return fresh;
    }
    for (var i = rows.length - 1; i >= 0; i -= 1) {
      var key = rows[i].at + '|' + rows[i].text;
      if (seenLogs.indexOf(key) >= 0) break;
      fresh.unshift(rows[i]);
    }
    for (var j = 0; j < fresh.length; j += 1) {
      seenLogs.push(fresh[j].at + '|' + fresh[j].text);
    }
    if (seenLogs.length > 260) seenLogs = seenLogs.slice(-160);
    return fresh;
  }

  function playLogFx(rows, next) {
    var weaponHit = null;
    var equipHit = null;
    var playHit = null;
    var flyLeft = 3;
    rows.forEach(function (row) {
      var text = row && row.text;
      if (!text) return;
      if (text.indexOf('装备抵挡了这次伤害') >= 0 && !equipHit) equipHit = '装备抵挡伤害';
      var equip = text.match(/装备了【([^】]+)】/);
      if (equip && !equipHit) equipHit = '装备 · ' + equip[1];
      var act = text.match(/(?:发动|使用)【([^】]+)】/);
      if (act && WEAPON_FX.indexOf(act[1]) >= 0 && !weaponHit) weaponHit = '武器 · ' + act[1];
      var eqAct = text.match(/的【([^】]+)】(?:爆发|阻止|令|防止|免除|抵挡|弃置)/);
      if (eqAct && WEAPON_FX.indexOf(eqAct[1]) >= 0 && !weaponHit) weaponHit = '武器 · ' + eqAct[1];
      var play = text.match(/打出【([^】]+)】/);
      if (play && flyLeft > 0) {
        flyLeft -= 1;
        var owner = null;
        (next.players || []).some(function (p) {
          if (p.name && text.indexOf(p.name) === 0) { owner = p; return true; }
          return false;
        });
        var source = owner ? (isMine(owner) ? (els.handBar || els.hand) : seatElOf(owner.seat)) : els.board;
        flyCard(source, play[1]);
        if (owner && !isMine(owner)) {
          var oel = seatElOf(owner.seat);
          if (oel) {
            oel.classList.add('is-cast');
            window.setTimeout(function () { oel.classList.remove('is-cast'); }, 600);
          }
        }
        if (!playHit) playHit = '打出 · ' + play[1];
      }
    });
    if (weaponHit) boardFx(weaponHit, 'weapon');
    else if (equipHit) boardFx(equipHit, 'equip');
    else if (playHit) boardFx(playHit, 'play');
  }

  function runFx(prev, next) {
    var prevHp = {};
    (prev.players || []).forEach(function (p) { prevHp[p.seat] = p.hp; });
    (next.players || []).forEach(function (p) {
      if (!(p.seat in prevHp)) return;
      var diff = p.hp - prevHp[p.seat];
      if (diff < 0) seatFx(p.seat, String(diff), 'hit');
      else if (diff > 0) seatFx(p.seat, '+' + diff, 'heal');
    });
    try { playLogFx(freshLogs(next), next); } catch (err) { /* 特效只是点缀 */ }
    var wasDying = prev.pending && prev.pending.type === 'dying';
    if (next.pending && next.pending.type === 'dying' && (!wasDying || prev.pending.player !== next.pending.player)) {
      var dyingPlayer = playerBySeat(next.pending.player);
      boardFx('濒死 · ' + (dyingPlayer ? dyingPlayer.name : '玩家'), 'dying');
      seatFx(next.pending.player, '濒死', 'dying');
    }
    var before = {};
    (prev.events || []).forEach(function (e) { before[e.id] = e; });
    var after = {};
    (next.events || []).forEach(function (e) { after[e.id] = e; });
    (next.events || []).forEach(function (e) {
      if (!before[e.id]) boardFx('特殊事件 · ' + e.name, 'event');
    });
    (prev.events || []).forEach(function (e) {
      if (!after[e.id]) boardFx('事件结束 · ' + e.name, 'event-end');
    });
    if ((next.truce || 0) > 0 && !(prev.truce > 0)) {
      boardFx('开局休战 · 余 ' + next.truce + ' 轮', 'truce');
    }
  }

  function applyView(next, force, serverNow) {
    if (!next) return;
    if (typeof serverNow === 'number' && isFinite(serverNow)) {
      clockOffset = serverNow - Date.now();
    }
    if (view && next.version < view.version) return;
    var prev = view;
    var pendingSig = next.pending ? next.pending.type + ':' + next.pending.player : '';
    if (pendingSig !== lastPendingSig) {
      lastPendingSig = pendingSig;
      selected = [];
      targetSeat = null;
    }
    var changed = !view || next.version !== view.version || next.phase !== view.phase || next.status !== view.status;
    if (next.status === 'active' && next.phase !== 'over') sawActive = true;
    view = next;
    pruneSelection();
    render(force || changed);
    if (prev) {
      try { runFx(prev, next); } catch (err) { /* 特效只是点缀 */ }
    } else if ((next.truce || 0) > 0) {
      boardFx('开局休战 · 余 ' + next.truce + ' 轮', 'truce');
    }
    renderRoomBar();
    loadRoom();
    // 只有亲眼看着对局打完才自动弹结算；进入已结束的对局是回看，直接看牌桌与战报
    if (view.status === 'finished' || view.phase === 'over') {
      if (sawActive) showResult();
      renderReplayBar();
    }
  }

  async function pollView(silent) {
    if (busy) return;
    var res = await invokeApp({ action: 'view', gameId: gameId });
    if (res.error) {
      if (!silent) {
        if (res.error === 'GAME_NOT_FOUND' || res.error === 'NOT_IN_GAME') {
          els.prompt.textContent = res.error === 'NOT_IN_GAME' ? '你不在这次对局里。' : '找不到这局对局。';
          els.handBar.classList.add('is-demand');
          if (pollTimer) { window.clearInterval(pollTimer); pollTimer = 0; }
        } else if (res.error === 'REQUEST_FAILED' || res.error === 'NETWORK_ERROR') {
          els.prompt.textContent = '网络不太稳，正在重试…';
        } else {
          els.prompt.textContent = O.errorText(res.error) || '读取对局失败。';
        }
      }
      return;
    }
    applyView(res.data && res.data.game, false, res.data && res.data.serverNow);
  }

  async function sendMove(move) {
    if (busy || !view || spectating()) return;
    busy = true;
    renderActions();
    var res = await invokeApp({ action: 'move', gameId: gameId, move: move });
    busy = false;
    if (res.error) {
      if (res.error === 'VERSION_CONFLICT' || res.error === 'TIMER_NOT_EXPIRED' || res.error === 'REQUEST_FAILED') {
        await pollView(true);
      } else {
        toast(moveErrors()[res.error] || '这个操作没有成功，请再试一次。');
        await pollView(true);
      }
      render(true);
      return;
    }
    selected = [];
    targetSeat = null;
    applyView(res.data && res.data.game, true, res.data && res.data.serverNow);
  }

  async function maybeTimeout() {
    if (busy || spectating() || !view || view.status !== 'active' || view.phase === 'over' || !view.deadline) return;
    var deadline = Date.parse(view.deadline);
    if (!isFinite(deadline) || serverNowMs() < deadline + 400) return;
    if (view.version === lastTimeoutVersion) return;
    if (serverNowMs() - lastTimeoutAt < 3000) return;
    lastTimeoutVersion = view.version;
    lastTimeoutAt = serverNowMs();
    var res = await invokeApp({ action: 'move', gameId: gameId, move: { type: 'timeout' } });
    if (!res.error && res.data && res.data.game) applyView(res.data.game, false, res.data.serverNow);
  }

  async function loadResult() {
    if (spectating()) {
      els.resultElo.textContent = '—';
      els.resultSub.textContent = '你以观战身份查看了这局对局的结果。';
      return;
    }
    for (var i = 0; i < 6; i += 1) {
      resultTries = i;
      try {
        var res = await client.from('matches')
          .select('placement, elo_before, elo_delta, elo_after')
          .eq('game_id', gameId)
          .eq('user_id', me.id)
          .maybeSingle();
        if (!res.error && res.data) {
          var delta = res.data.elo_delta;
          els.resultElo.textContent = (delta > 0 ? '+' : '') + delta;
          els.resultPlace.textContent = res.data.placement === 1 ? '第 1 名' : '第 ' + res.data.placement + ' 名';
          els.resultSub.textContent = 'ELO ' + res.data.elo_before + ' → ' + res.data.elo_after + '，战绩已经记录到个人主页。';
          return;
        }
      } catch (err) { /* 结算可能稍晚写入 */ }
      await delay(900);
    }
    els.resultElo.textContent = '结算中';
    els.resultSub.textContent = '战绩由服务端异步结算，稍后刷新个人主页即可看到。';
  }

  function closeResult() {
    els.overlay.hidden = true;
    renderReplayBar();
  }

  function showResult() {
    var first = !resultShown;
    resultShown = true;
    els.overlay.hidden = false;
    renderReplayBar();
    if (!first) return;

    var mine = myPlayer();
    var place = mine && mine.placement;
    var spec = spectating();
    var won = !spec && (view.winnerId === me.id || place === 1);

    els.resultCard.classList.toggle('is-lose', !won);
    els.resultSeal.textContent = spec ? '观' : (won ? '胜' : '败');
    els.resultTitle.textContent = spec ? '这局对局已经结束' : (won ? '拿下这局啦' : '这局结束啦');
    els.resultSub.textContent = spec
      ? '你可以查看战报与结果，或回到房间再开一局。'
      : (won ? '你是最后的存活者，漂亮的一局。' : '先休息一下，下局再赢回来。');
    els.resultPlace.textContent = spec ? '观战' : (place ? (place === 1 ? '第 1 名' : '第 ' + place + ' 名') : '—');
    els.resultElo.textContent = '…';
    els.resultPlayers.textContent = String(view.players.length);
    if (view.roomId) els.resultRoom.href = 'room.html?id=' + encodeURIComponent(view.roomId);

    loadResult();
    O.clearProfileCache();
    O.getProfile(me.id).then(function (profile) {
      if (profile) O.mountAccount(profile);
    }).catch(function () { /* 头像条不阻塞结算 */ });
  }

  function onSeatClick(seat) {
    if (spectating()) return;
    var player = playerBySeat(seat);
    if (!player) return;
    if (!canTargetSeat(player)) {
      var baitSeat = baitBlockedSeat();
      var baitP = baitSeat === null ? null : playerBySeat(baitSeat);
      if (eventOn('zhian')) toast('【治安】生效中，期间不能发起拼点');
      else if (truceLeft() > 0) toast('开局休战：余 ' + truceLeft() + ' 轮，不能选定他人');
      else if (player.statuses && player.statuses.indexOf('禁拼') >= 0) toast(player.name + ' 受【内格夫】影响，本回合不能成为拼点目标');
      else if (player.statuses && player.statuses.indexOf('黑域') >= 0) toast(player.name + ' 处于【黑域】，不能成为拼点目标');
      else if (baitSeat !== null && player.seat !== baitSeat) {
        toast('受【诱饵弹】影响，拼点只能以 ' + (baitP ? baitP.name : '诱饵目标') + ' 为目标');
      }
      return;
    }
    targetSeat = targetSeat === seat ? null : seat;
    render(true);
  }

  function onHandClick(uid) {
    if (!view) return;
    var card = findCard(uid);
    if (!card) return;
    var p = pendingMine() ? view.pending : null;
    if (!p && view.phase === 'play' && view.turn === view.you.seat && !cardUsable(card)) {
      var lockMsg = '';
      if (card.id === 'sha' || (card.type === 'basic' && nugefuAsSha())) lockMsg = duelLockText();
      else if (card.type === 'function' && isPlayableFunction(card.id)) {
        lockMsg = functionBlockReason(card) ||
          (targetLocked(card) ? '开局休战：余 ' + truceLeft() + ' 轮，不能对他人使用功能牌' : '');
      }
      if (lockMsg) { toast(lockMsg); return; }
    }
    if (p && p.type === 'discard') {
      var index = selected.indexOf(uid);
      if (index >= 0) selected.splice(index, 1);
      else if (card.id !== 'gousheng') selected.push(uid);
      render(true);
      return;
    }
    if (p && p.type === 'gongzuotai' && p.stage === 'discard') {
      var gzAt = selected.indexOf(uid);
      if (gzAt >= 0) selected.splice(gzAt, 1);
      else if (selected.length < (p.need || 2)) selected.push(uid);
      render(true);
      return;
    }
    if (p && (p.type === 'weapon' || p.type === 'guitar' || p.type === 'defuse' || p.type === 'dayun')) {
      var at = selected.indexOf(uid);
      if (at >= 0) selected.splice(at, 1);
      else if (p.type === 'weapon' ? selected.length < 2 : true) selected.push(uid);
      render(true);
      return;
    }
    if (selected.indexOf(uid) >= 0) {
      selected.splice(selected.indexOf(uid), 1);
    } else if (!p && view.phase === 'play') {
      if (card.type === 'basic' || card.type === 'function') {
        var others = selected.filter(function (x) { return x !== uid; });
        var sameType = others.every(function (x) {
          var other = findCard(x);
          return other && other.type === card.type;
        });
        if (others.length >= 2 || !sameType) selected = [uid];
        else selected.push(uid);
      } else {
        selected = [uid];
      }
    } else {
      selected = [uid];
    }
    if (!selected.length) targetSeat = null;
    else {
      var target = targetSeat === null ? null : playerBySeat(targetSeat);
      if (!target || !canTargetSeat(target)) targetSeat = null;
    }
    render(true);
  }

  function bindEvents() {
    els.table.addEventListener('click', function (event) {
      var node = event.target.closest('[data-seat]');
      if (!node) return;
      onSeatClick(Number(node.getAttribute('data-seat')));
    });
    els.table.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var node = event.target.closest('[data-seat]');
      if (!node) return;
      event.preventDefault();
      onSeatClick(Number(node.getAttribute('data-seat')));
    });

    els.hand.addEventListener('click', function (event) {
      var node = event.target.closest('[data-uid]');
      if (!node || node.disabled) return;
      onHandClick(node.getAttribute('data-uid'));
    });

    els.heal.addEventListener('click', function () { sendMove({ type: 'heal' }); });
    els.draw.addEventListener('click', function () { sendMove({ type: 'draw' }); });
    els.craft.addEventListener('click', function () {
      if (!craftReady()) { toast('先在手里选中两张同类牌'); return; }
      sendMove({ type: 'craft', cardUids: selected.slice() });
    });
    els.equip.addEventListener('click', function () {
      var card = selectedCard();
      if (!card || card.type !== 'equipment') { toast('先选中一张装备牌'); return; }
      sendMove({ type: 'equip', cardUid: card.uid });
    });
    els.end.addEventListener('click', function () { sendMove({ type: 'end' }); });
    els.resultClose.addEventListener('click', closeResult);
    els.replayResult.addEventListener('click', function () { showResult(); });
    els.play.addEventListener('click', function () {
      var card = selectedCard();
      if (!card) return;
      if (card.id === 'sha' || (card.type === 'basic' && nugefuAsSha())) {
        if (targetSeat === null) { toast('先点选一名其他玩家作为目标'); return; }
        sendMove({ type: 'duel', cardUid: card.uid, targetSeat: targetSeat });
        return;
      }
      var kind = functionTargetKind(card.id);
      if (!kind) return;
      var move = { type: 'playFunction', cardUid: card.uid };
      if (kind !== 'self') {
        if (targetSeat === null) { toast('先点选一个目标'); return; }
        move.targetSeat = targetSeat;
      }
      sendMove(move);
    });
    els.discardBtn.addEventListener('click', function () {
      if (!discardReady()) { toast('还需弃置更多权重（基础 1 / 功能 2 / 装备 4）'); return; }
      sendMove({ type: 'discard', cardUids: selected.slice() });
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) pollView(true);
    });
  }

  async function boot() {
    if (!O.configured || !client) {
      O.showConfigNotice(els.prompt);
      els.hand.innerHTML = '<div class="hand__empty">连接 Supabase 之后才能开始联机对局。</div>';
      return;
    }
    var session = await O.requireApproved();
    if (!session) return;
    me = session.user;
    O.mountAccount(session.profile);

    if (!gameId) {
      els.prompt.textContent = '缺少对局参数，请从房间页重新进入。';
      els.handBar.classList.add('is-demand');
      return;
    }

    bindEvents();
    await pollView(false);
    pollTimer = window.setInterval(function () { pollView(true); }, 1500);
    window.setInterval(renderTimer, 100);
    window.setInterval(maybeTimeout, 800);
  }

  boot();
})();
