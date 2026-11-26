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
  var resultShown = false;
  var resultTries = 0;
  var pollTimer = 0;

  var els = {
    roomName: document.getElementById('roomName'),
    roomCode: document.getElementById('roomCode'),
    round: document.getElementById('roundInfo'),
    timerFill: document.getElementById('timerFill'),
    timerText: document.getElementById('timerText'),
    leave: document.getElementById('leaveBtn'),
    seats: document.getElementById('seatGrid'),
    duel: document.getElementById('duelBoard'),
    deck: document.getElementById('deckCount'),
    discard: document.getElementById('discardCount'),
    prompt: document.getElementById('prompt'),
    log: document.getElementById('gameLog'),
    hand: document.getElementById('hand'),
    handHint: document.getElementById('handHint'),
    heal: document.getElementById('healBtn'),
    draw: document.getElementById('drawBtn'),
    play: document.getElementById('playBtn'),
    respond: document.getElementById('respondBtn'),
    decline: document.getElementById('declineBtn'),
    discardBtn: document.getElementById('discardBtn'),
    end: document.getElementById('endBtn'),
    actionHint: document.getElementById('actionHint'),
    chat: document.getElementById('battleChat'),
    chatForm: document.getElementById('battleChatForm'),
    chatInput: document.getElementById('battleChatInput'),
    overlay: document.getElementById('resultOverlay'),
    resultTitle: document.getElementById('resultTitle'),
    resultSub: document.getElementById('resultSub'),
    resultPlace: document.getElementById('resultPlace'),
    resultElo: document.getElementById('resultElo'),
    resultPlayers: document.getElementById('resultPlayers'),
    resultRoom: document.getElementById('resultRoom')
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
      NOT_YOUR_TURN: '还没轮到你行动呀。',
      DISCARD_REQUIRED: '手牌超过上限，需要先弃牌。',
      NOT_PLAY_PHASE: '现在不是行动阶段。',
      NOT_YOUR_RESPONSE: '这次拼点不是由你接牌。',
      NOT_YOUR_DISCARD: '现在该别人弃牌。',
      NOT_RESPONDING: '现在没有需要接牌的拼点。',
      CARD_NOT_FOUND: '这张牌已经不在手里了，刷新一下试试。',
      WRONG_RESPONSE_CARD: '接拼点只能用【闪】或【防】。',
      POINT_TOO_LOW: '点数不够，接不下这次拼点。',
      NOT_DISCARD_PHASE: '现在不需要弃牌。',
      NO_DISCARD_NEEDED: '手牌没有超过上限。',
      WRONG_DISCARD_COUNT: '弃牌数量和需要弃掉的数量不一致。',
      NO_SATIETY: '饱食度不够啦。',
      HP_FULL: '血量已经满了。',
      DRAW_LIMIT: '本回合摸牌次数已经用完。',
      TARGET_REQUIRED: '请先选择一个目标。',
      DUEL_LIMIT: '本回合出杀次数已经用完。',
      TARGET_ALREADY_DUELED: '本回合已经对这名玩家出过杀了。',
      TARGET_INVALID: '这个目标不能出杀。',
      NOT_SHA: '发起拼点必须使用【杀】。',
      GAME_FINISHED: '这局已经结束了。',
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

  function baseCard(id) {
    if (!D || !D.basicCards) return null;
    for (var i = 0; i < D.basicCards.length; i += 1) {
      if (D.basicCards[i].id === id) return D.basicCards[i];
    }
    return null;
  }

  function cardEffect(card) {
    if (card.id === 'sha') return '拼点由先手打出，点数 1–5 造成 1 点伤害，6–10 造成 2 点，J/Q/K 造成 3 点。';
    return '被【杀】指定时打出，点数严格大于对方的【杀】即可抵消这次伤害。';
  }

  function face(card) {
    var base = baseCard(card.id) || {};
    var faceCard = {
      id: card.id,
      name: card.name,
      type: 'basic',
      typeName: '基本牌',
      suit: card.suit,
      rankLabel: card.rankLabel,
      effect: cardEffect(card)
    };
    if (base.name && !faceCard.name) faceCard.name = base.name;
    return D.cardFace(faceCard);
  }

  function pips(on, total, tone) {
    var html = '';
    var filled = Math.max(0, Math.min(total, on));
    for (var i = 0; i < total; i += 1) {
      html += '<i class="' + (i < filled ? 'on' : '') + '"></i>';
    }
    return '<span class="ob-bar ob-bar--' + tone + '"><span>' + (tone === 'hp' ? '血' : '食') + '</span>' +
      '<span class="ob-bar__pips">' + html + '</span></span>';
  }

  function playerBySeat(seat) {
    if (!view) return null;
    for (var i = 0; i < view.players.length; i += 1) {
      if (view.players[i].seat === seat) return view.players[i];
    }
    return null;
  }

  function selectedCard() {
    if (!view || !selected.length) return null;
    var hand = view.you.hand;
    for (var i = 0; i < hand.length; i += 1) {
      if (hand[i].uid === selected[0]) return hand[i];
    }
    return null;
  }

  function isMine(player) { return me && player.id === me.id; }

  function canPickTarget() {
    var card = selectedCard();
    return !!(view && view.you.canAct && view.phase === 'play' && card && card.id === 'sha' && !busy);
  }

  function cardUsable(card) {
    if (!view || !view.you.canAct) return false;
    if (view.phase === 'play') return card.id === 'sha';
    if (view.phase === 'respond') {
      if (!view.duel) return false;
      return (card.id === 'shan' || card.id === 'fang') && card.point > view.duel.lead;
    }
    if (view.phase === 'discard') return true;
    return false;
  }

  function discardNeed() {
    if (!view || view.phase !== 'discard' || !view.pending) return 0;
    var player = playerBySeat(view.pending.player);
    if (!player) return 0;
    return Math.max(0, player.handCount - 6);
  }

  function pruneSelection() {
    if (!view) { selected = []; targetSeat = null; return; }
    var hand = view.you.hand;
    selected = selected.filter(function (uid) {
      return hand.some(function (card) { return card.uid === uid; });
    });
    if (view.phase !== 'discard') selected = selected.slice(0, 1);
    var card = selectedCard();
    if (card && !cardUsable(card) && view.phase !== 'discard') selected = [];
    if (targetSeat !== null) {
      var target = playerBySeat(targetSeat);
      if (!target || !target.alive || (me && target.seat === me.seat)) targetSeat = null;
    }
    if (!canPickTarget()) targetSeat = null;
  }

  function renderSeats() {
    var canTarget = canPickTarget();
    els.seats.innerHTML = view.players.map(function (p) {
      var dead = !p.alive;
      var pending = view.pending && view.pending.player === p.seat;
      var responding = pending && view.phase === 'respond';
      var discarding = pending && view.phase === 'discard';
      var chosen = targetSeat === p.seat;
      var classes = ['ob-seat'];
      if (p.isTurn && !dead) classes.push('is-turn');
      if (responding || chosen) classes.push('is-target');
      if (dead) classes.push('is-dead');
      if (isMine(p)) classes.push('is-me');

      var flag = '';
      if (dead) flag = '<span class="ob-seat__flag is-dead">已淘汰</span>';
      else if (responding) flag = '<span class="ob-seat__flag is-target">接牌中</span>';
      else if (discarding) flag = '<span class="ob-seat__flag">弃牌中</span>';
      else if (chosen) flag = '<span class="ob-seat__flag is-target">目标</span>';
      else if (p.isTurn) flag = '<span class="ob-seat__flag">行动中</span>';

      return '<article class="' + classes.join(' ') + '" data-seat="' + p.seat + '"' +
        (canTarget && !dead && !isMine(p) ? ' role="button" tabindex="0" style="cursor:pointer"' : '') + '>' +
        flag +
        O.avatarHtml({ game_name: p.name }, 'avatar ob-seat__avatar') +
        '<div class="ob-seat__main">' +
          '<div class="ob-seat__name">' + esc(p.name) + (isMine(p) ? '<span class="you-tag">你</span>' : '') + '</div>' +
          '<div class="ob-seat__sub">血量 ' + p.hp + '/6 · 饱食 ' + p.satiety + '/6 · 手牌 ' + p.handCount + '</div>' +
        '</div>' +
        '<div class="ob-seat__bars">' + pips(p.hp, 6, 'hp') + pips(p.satiety, 6, 'sat') + '</div>' +
      '</article>';
    }).join('');
  }

  function renderBoard() {
    if (view.duel) {
      var leadName = '';
      var followName = '';
      var leadPlayer = playerBySeat(view.duel.lead);
      var followPlayer = playerBySeat(view.duel.follow);
      if (leadPlayer) leadName = leadPlayer.name;
      if (followPlayer) followName = followPlayer.name;
      els.duel.innerHTML =
        '<div class="ob-duel-card">' + face(view.duel.attack) + '</div>' +
        '<div class="ob-duel-vs"><b>拼点</b><span>' + esc(leadName) + ' → ' + esc(followName) + '</span></div>' +
        (view.duel.reply
          ? '<div class="ob-duel-card">' + face(view.duel.reply) + '</div>'
          : '<div class="ob-board__empty">等待 ' + esc(followName) + ' 打出点数大于 ' + view.duel.lead + ' 的【闪】或【防】。</div>');
    } else {
      els.duel.innerHTML = '<span class="ob-board__empty">当前没有进行中的拼点，轮到谁就由谁行动。</span>';
    }
    els.deck.textContent = String(view.deckCount);
    els.discard.textContent = String(view.discardCount);
  }

  function renderPrompt() {
    var text = '';
    var alert = false;
    if (view.status === 'finished' || view.phase === 'over') {
      text = '对局已经结束，正在结算战绩。';
    } else if (!view.you.canAct) {
      if (view.you.seat < 0) {
        text = '你正在观战这局对局。';
      } else {
        var mine = null;
        for (var i = 0; i < view.players.length; i += 1) {
          if (isMine(view.players[i])) mine = view.players[i];
        }
        if (mine && !mine.alive) {
          text = '你已经被淘汰，安静观战一会儿吧。';
        } else if (view.phase === 'respond' && view.pending) {
          var responder = playerBySeat(view.pending.player);
          text = '等待 ' + (responder ? responder.name : '对方') + ' 决定是否接牌…';
        } else if (view.phase === 'discard' && view.pending) {
          var discarder = playerBySeat(view.pending.player);
          text = '等待 ' + (discarder ? discarder.name : '对方') + ' 弃牌…';
        } else {
          var acting = playerBySeat(view.turn);
          text = '等待 ' + (acting ? acting.name : '对方') + ' 行动…';
        }
      }
    } else if (view.phase === 'respond') {
      alert = true;
      text = '轮到你接牌：打出点数严格大于 ' + view.duel.lead + ' 的【闪】或【防】，也可以放弃接牌。';
    } else if (view.phase === 'discard') {
      alert = true;
      text = '手牌超过 6 张，请选择 ' + discardNeed() + ' 张牌弃掉。';
    } else {
      var card = selectedCard();
      if (card && card.id === 'sha') {
        var target = targetSeat === null ? null : playerBySeat(targetSeat);
        text = target
          ? '已锁定目标 ' + target.name + '，点击【打出】发起拼点，或点另一名玩家换目标。'
          : '已选中【杀】，点击右侧一名玩家作为目标。';
        alert = true;
      } else {
        text = '你的行动阶段：可以回复血量、摸牌或出【杀】发起拼点，也可以结束行动。';
      }
    }
    els.prompt.textContent = text;
    els.prompt.className = 'ob-prompt' + (alert ? ' is-alert' : '');
  }

  function renderLog() {
    var rows = view.log.slice(-14);
    els.log.innerHTML = rows.map(function (row) {
      return '<p>' + esc(row.text) + '</p>';
    }).join('');
    els.log.scrollTop = els.log.scrollHeight;
  }

  function renderHand() {
    var hand = view.you.hand;
    if (!hand.length) {
      els.hand.innerHTML = '<div class="ob-hand__empty">手里暂时没有牌啦。</div>';
    } else {
      els.hand.innerHTML = hand.map(function (card) {
        var usable = cardUsable(card);
        var isSelected = selected.indexOf(card.uid) >= 0;
        var tag = '';
        if (usable && view.phase === 'play') tag = '<span class="ob-card__tag">出杀</span>';
        else if (usable && view.phase === 'respond') tag = '<span class="ob-card__tag">可接</span>';
        return '<button class="ob-card' + (isSelected ? ' is-selected' : '') + '" type="button" data-uid="' + esc(card.uid) + '"' +
          (usable ? '' : ' disabled') + ' title="' + esc(card.name + ' ' + card.point + ' 点') + '">' +
          face(card) + tag + '</button>';
      }).join('');
    }

    if (view.phase === 'respond' && view.you.canAct && view.duel) {
      els.handHint.textContent = '可以打出点数大于 ' + view.duel.lead + ' 的【闪】或【防】。';
    } else if (view.phase === 'discard' && view.you.canAct) {
      els.handHint.textContent = '已选 ' + selected.length + ' / ' + discardNeed() + ' 张。';
    } else if (view.you.canAct && view.phase === 'play') {
      els.handHint.textContent = '点选【杀】后再点一名玩家作为目标。';
    } else {
      els.handHint.textContent = '现在还不能出牌，先看看场上的动静吧。';
    }
  }

  function setDisabled(btn, disabled, reason) {
    btn.disabled = !!disabled;
    if (reason) btn.title = reason;
    else btn.removeAttribute('title');
  }

  function renderActions() {
    if (!view) return;
    var active = !!view.you.canAct && !busy;
    var playTurn = active && view.phase === 'play';
    var card = selectedCard();
    var canPlaySha = active && view.phase === 'play' && card && card.id === 'sha';
    var responder = active && view.phase === 'respond';
    var discarder = active && view.phase === 'discard';
    var need = discardNeed();

    els.heal.hidden = !playTurn;
    els.draw.hidden = !playTurn;
    els.end.hidden = !playTurn;
    els.play.hidden = !canPlaySha;
    els.respond.hidden = !responder;
    els.decline.hidden = !responder;
    els.discardBtn.hidden = !discarder;

    if (playTurn) {
      var hpFull = false;
      var noSatiety = false;
      var drawLimit = false;
      for (var i = 0; i < view.players.length; i += 1) {
        if (isMine(view.players[i])) {
          hpFull = view.players[i].hp >= 6;
          noSatiety = view.players[i].satiety < 1;
          drawLimit = view.players[i].drawsUsed >= 2;
          break;
        }
      }
      setDisabled(els.heal, hpFull || noSatiety, hpFull ? '血量已满' : (noSatiety ? '饱食度不足' : ''));
      setDisabled(els.draw, noSatiety || drawLimit, drawLimit ? '本回合摸牌次数已用完' : (noSatiety ? '饱食度不足' : ''));
      var mine = null;
      for (var j = 0; j < view.players.length; j += 1) {
        if (isMine(view.players[j])) mine = view.players[j];
      }
      els.actionHint.textContent = mine
        ? '本回合摸牌 ' + mine.drawsUsed + '/2 · 已出杀 ' + mine.duelsUsed + '/3'
        : '';
    } else if (responder) {
      setDisabled(els.respond, !card || (card.id !== 'shan' && card.id !== 'fang'), '先选择一张可用的【闪】或【防】');
      setDisabled(els.decline, false, '');
      els.actionHint.textContent = '接牌不消耗饱食度';
    } else if (discarder) {
      setDisabled(els.discardBtn, selected.length !== need, '需要正好选中 ' + need + ' 张牌');
      els.actionHint.textContent = '弃牌完成后自动轮到下一家';
    } else {
      els.actionHint.textContent = '';
    }

    if (canPlaySha) {
      var target = targetSeat === null ? null : playerBySeat(targetSeat);
      els.play.textContent = target ? '对 ' + target.name + ' 出杀' : '打出【杀】';
      setDisabled(els.play, !target, '先点选一名其他玩家作为目标');
    } else {
      els.play.textContent = '打出【杀】';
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
    renderTimer();
  }

  function renderTimer() {
    if (!view || view.status === 'finished' || view.phase === 'over' || !view.deadline) {
      els.timerFill.style.width = '0%';
      els.timerFill.className = 'ob-timer__fill';
      els.timerText.textContent = '—';
      return;
    }
    var deadline = Date.parse(view.deadline);
    if (!isFinite(deadline)) {
      els.timerText.textContent = '—';
      return;
    }
    var remain = Math.max(0, deadline - Date.now());
    var ratio = Math.min(1, remain / 15000);
    els.timerFill.style.width = (ratio * 100).toFixed(1) + '%';
    els.timerFill.className = 'ob-timer__fill' + (ratio <= 0.2 ? ' is-danger' : ratio <= 0.45 ? ' is-warn' : '');
    els.timerText.textContent = (remain / 1000).toFixed(1) + 's';
  }

  function renderRoomBar() {
    if (room) {
      els.roomName.textContent = room.name || '联机对局';
      els.roomCode.textContent = '房间 #' + room.code;
      if (view && view.roomId) {
        els.leave.href = 'room.html?id=' + encodeURIComponent(view.roomId);
        els.resultRoom.href = els.leave.href;
      }
    }
    if (view) {
      els.round.textContent = '第 ' + view.round + ' 轮 · ' + view.players.length + ' 人';
    }
  }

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

  function applyView(next, force) {
    if (!next) return;
    var changed = !view || next.version !== view.version || next.phase !== view.phase || next.status !== view.status;
    view = next;
    pruneSelection();
    render(force || changed);
    renderRoomBar();
    loadRoom();
    if (view.status === 'finished' || view.phase === 'over') showResult();
  }

  async function pollView(silent) {
    var res = await invokeApp({ action: 'view', gameId: gameId });
    if (res.error) {
      if (!silent) {
        if (res.error === 'GAME_NOT_FOUND' || res.error === 'NOT_IN_GAME') {
          els.prompt.textContent = res.error === 'NOT_IN_GAME' ? '你不在这次对局里。' : '找不到这局对局。';
          els.prompt.className = 'ob-prompt is-alert';
          if (pollTimer) { window.clearInterval(pollTimer); pollTimer = 0; }
        } else if (res.error === 'REQUEST_FAILED' || res.error === 'NETWORK_ERROR') {
          els.prompt.textContent = '网络不太稳，正在重试…';
        } else {
          els.prompt.textContent = O.errorText(res.error) || '读取对局失败。';
        }
      }
      return;
    }
    applyView(res.data && res.data.game, false);
  }

  async function sendMove(move) {
    if (busy || !view) return;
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
    applyView(res.data && res.data.game, true);
  }

  async function maybeTimeout() {
    if (busy || !view || view.status !== 'active' || view.phase === 'over' || !view.deadline) return;
    var deadline = Date.parse(view.deadline);
    if (!isFinite(deadline) || Date.now() < deadline + 400) return;
    if (Date.now() - lastTimeoutAt < 3000) return;
    lastTimeoutAt = Date.now();
    var res = await invokeApp({ action: 'move', gameId: gameId, move: { type: 'timeout' } });
    if (!res.error && res.data && res.data.game) applyView(res.data.game, false);
  }

  async function loadResult() {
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

  function showResult() {
    if (resultShown) return;
    resultShown = true;

    var mine = null;
    for (var i = 0; i < view.players.length; i += 1) {
      if (isMine(view.players[i])) mine = view.players[i];
    }
    var place = mine && mine.placement;
    var won = view.winnerId === me.id || place === 1;

    els.overlay.hidden = false;
    els.resultTitle.textContent = won ? '拿下这局啦' : '这局结束啦';
    els.resultSub.textContent = won ? '你是最后的存活者，漂亮的一局。' : '先休息一下，下局再赢回来。';
    els.resultPlace.textContent = place ? (place === 1 ? '第 1 名' : '第 ' + place + ' 名') : '—';
    els.resultElo.textContent = '…';
    els.resultPlayers.textContent = String(view.players.length);
    if (view.roomId) els.resultRoom.href = 'room.html?id=' + encodeURIComponent(view.roomId);

    loadResult();
    O.clearProfileCache();
    O.getProfile(me.id).then(function (profile) {
      if (profile) O.mountAccount(profile);
    }).catch(function () { /* 头像条不阻塞结算 */ });
  }

  function bindEvents() {
    els.seats.addEventListener('click', function (event) {
      var node = event.target.closest('[data-seat]');
      if (!node || !canPickTarget()) return;
      var seat = Number(node.getAttribute('data-seat'));
      if (seat === me.seat) return;
      targetSeat = seat;
      render(true);
    });
    els.seats.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var node = event.target.closest('[data-seat]');
      if (!node || !canPickTarget()) return;
      event.preventDefault();
      var seat = Number(node.getAttribute('data-seat'));
      if (seat === me.seat) return;
      targetSeat = seat;
      render(true);
    });

    els.hand.addEventListener('click', function (event) {
      var node = event.target.closest('[data-uid]');
      if (!node || node.disabled) return;
      var uid = node.getAttribute('data-uid');
      if (view.phase === 'discard' && view.you.canAct) {
        var index = selected.indexOf(uid);
        if (index >= 0) selected.splice(index, 1);
        else if (selected.length < discardNeed()) selected.push(uid);
        render(true);
        return;
      }
      selected = selected[0] === uid ? [] : [uid];
      if (!selected.length) targetSeat = null;
      render(true);
    });

    els.heal.addEventListener('click', function () { sendMove({ type: 'heal' }); });
    els.draw.addEventListener('click', function () { sendMove({ type: 'draw' }); });
    els.end.addEventListener('click', function () { sendMove({ type: 'end' }); });
    els.play.addEventListener('click', function () {
      var card = selectedCard();
      if (!card || card.id !== 'sha') return;
      if (targetSeat === null) { toast('先点选一名其他玩家作为目标'); return; }
      sendMove({ type: 'duel', cardUid: card.uid, targetSeat: targetSeat });
    });
    els.respond.addEventListener('click', function () {
      var card = selectedCard();
      if (!card) { toast('先选择一张【闪】或【防】'); return; }
      sendMove({ type: 'respond', cardUid: card.uid });
    });
    els.decline.addEventListener('click', function () { sendMove({ type: 'respond' }); });
    els.discardBtn.addEventListener('click', function () {
      if (selected.length !== discardNeed()) { toast('弃牌数量不对，再确认一下'); return; }
      sendMove({ type: 'discard', cardUids: selected.slice() });
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) pollView(true);
    });
  }

  async function boot() {
    if (!O.configured || !client) {
      O.showConfigNotice(els.prompt);
      els.hand.innerHTML = '<div class="ob-hand__empty">连接 Supabase 之后才能开始联机对局。</div>';
      return;
    }
    var session = await O.requireApproved();
    if (!session) return;
    me = session.user;
    O.mountAccount(session.profile);

    if (!gameId) {
      els.prompt.textContent = '缺少对局参数，请从房间页重新进入。';
      els.prompt.className = 'ob-prompt is-alert';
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
