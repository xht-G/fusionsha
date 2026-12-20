(function () {
  'use strict';

  var O = window.SGOnline;
  var client = O.client;
  var session = null;
  var roomId = O.qs('id');
  var room = null;
  var members = [];
  var bots = [];
  var me = null;
  var refreshTimer = null;
  var chatBound = false;

  var playerGrid = document.getElementById('playerGrid');
  var roomTitle = document.getElementById('roomTitle');
  var roomSub = document.getElementById('roomSub');
  var roomCode = document.getElementById('roomCode');
  var roomStatus = document.getElementById('roomStatus');
  var roomNote = document.getElementById('roomNote');
  var readyBtn = document.getElementById('readyBtn');
  var startBtn = document.getElementById('startBtn');
  var joinBtn = document.getElementById('joinBtn');
  var leaveBtn = document.getElementById('leaveBtn');
  var enterGameBtn = document.getElementById('enterGameBtn');
  var roomSettings = document.getElementById('roomSettings');
  var botBar = document.getElementById('botBar');
  var addBotBtn = document.getElementById('addBotBtn');
  var optEvents = document.getElementById('optEvents');
  var optEventChance = document.getElementById('optEventChance');
  var optTruce = document.getElementById('optTruce');
  var optTruceRounds = document.getElementById('optTruceRounds');
  var roomChat = document.getElementById('roomChat');
  var roomChatForm = document.getElementById('roomChatForm');
  var roomChatInput = document.getElementById('roomChatInput');

  function toast(message) {
    if (window.SG) SG.toast(message);
  }

  function errorText(err) {
    var code = err && (err.message || err.code) || 'UNKNOWN';
    return O.errorText(code);
  }

  function isMember() {
    return !!(me && members.some(function (m) { return m.user_id === me.id; }));
  }

  function isHost() {
    return !!(room && me && room.host_id === me.id);
  }

  function memberProfile(m) {
    var profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
    return profile || {};
  }

  function renderRoom() {
    if (!room) return;
    var hostProfile = Array.isArray(room.host) ? room.host[0] : room.host;
    var hostName = hostProfile && hostProfile.game_name || '未知';
    var totalPlayers = members.length + bots.length;
    roomTitle.textContent = room.name || (hostName + '的房间');
    roomCode.textContent = room.code;
    roomSub.textContent = '房主 ' + hostName + ' · ' + totalPlayers + ' / ' + room.max_players + ' 人' +
      (bots.length ? ' · 含 ' + bots.length + ' 名人机' : '') + ' · ' +
      (room.status === 'waiting' ? '等候中' : room.status === 'playing' ? '对局进行中' : '已结束');
    roomStatus.textContent = room.status === 'waiting' ? '等候中' : room.status === 'playing' ? '进行中' : '已结束';
    roomStatus.className = 'tag ' + (room.status === 'waiting' ? 'tag--soft' : room.status === 'playing' ? 'tag--red' : 'tag--soft');

    var joined = isMember();
    var allReady = totalPlayers >= 2 && members.length > 0 && members.every(function (m) { return m.ready; });
    var myMember = members.find(function (m) { return me && m.user_id === me.id; });

    readyBtn.hidden = !(room.status === 'waiting' && joined);
    if (readyBtn) {
      readyBtn.textContent = myMember && myMember.ready ? '取消准备' : '准备';
      readyBtn.classList.toggle('btn--ghost', !!(myMember && myMember.ready));
      readyBtn.classList.toggle('btn--accent', !(myMember && myMember.ready));
    }
    startBtn.hidden = !(room.status === 'waiting' && isHost());
    startBtn.disabled = !allReady;
    var showSettings = room.status === 'waiting' && isHost();
    roomSettings.hidden = !showSettings;
    botBar.hidden = !showSettings;
    addBotBtn.disabled = totalPlayers >= room.max_players;
    addBotBtn.textContent = totalPlayers >= room.max_players ? '房间已满' : '添加人机';
    optEvents.disabled = !showSettings;
    optEventChance.disabled = !showSettings || !optEvents.checked;
    optTruce.disabled = !showSettings;
    optTruceRounds.disabled = !showSettings || !optTruce.checked;
    joinBtn.hidden = !(room.status === 'waiting' && !joined && totalPlayers < room.max_players);
    leaveBtn.hidden = !joined;
    enterGameBtn.hidden = !(room.status !== 'waiting' && room.current_game_id);
    if (room.current_game_id) {
      enterGameBtn.href = 'online-battle.html?game=' + encodeURIComponent(room.current_game_id);
      enterGameBtn.textContent = room.status === 'finished' ? '回看这局' : (joined ? '进入对局' : '进入观战');
    }

    if (!joined) {
      roomNote.textContent = room.status === 'waiting'
        ? '你还没有入座，加入后就能准备啦。'
        : room.status === 'playing'
          ? '这局对局正在进行，你可以进入观战（不显示任何人的手牌）。'
          : '这间房的对局已经结束，你可以进入回看战报与结果。';
    } else if (room.status === 'waiting') {
      roomNote.textContent = allReady
        ? (isHost() ? '所有人都准备好了，可以开始对局。' : '所有人都准备好了，等房主开局。')
        : '所有玩家准备后，房主就可以开始对局；人机不需要准备，由服务端自动出牌。';
    } else if (room.status === 'playing') {
      roomNote.textContent = '对局进行中。重新打开这个页面可以从这里进入对局。';
    } else {
      roomNote.textContent = '这间房的对局已经结束了，可以进入回看战报与结果。';
    }

    if (!totalPlayers) {
      playerGrid.innerHTML = '<div class="empty-box">还没有玩家入座。</div>';
      return;
    }
    var seats = [];
    members.forEach(function (m) { seats.push({ seat: m.seat, human: m }); });
    bots.forEach(function (b) { seats.push({ seat: b.seat, bot: b }); });
    seats.sort(function (a, b) { return a.seat - b.seat; });
    var canManageBots = showSettings;
    playerGrid.innerHTML = seats.map(function (entry) {
      if (entry.bot) {
        var b = entry.bot;
        return '<article class="player-card is-bot">' +
          O.avatarHtml({ game_name: b.name, avatar_url: null }, 'avatar') +
          '<div class="player-card__body">' +
            '<div class="player-card__name">' + O.escapeHtml(b.name) + '<span class="bot-tag">人机</span></div>' +
            '<div class="player-card__sub">由服务端自动出牌</div>' +
          '</div>' +
          '<span class="ready-pill is-ready">自动准备</span>' +
          (canManageBots ? '<button class="bot-remove" type="button" data-bot-seat="' + b.seat + '" title="移除人机">×</button>' : '') +
        '</article>';
      }
      var m = entry.human;
      var profile = memberProfile(m);
      var mine = me && m.user_id === me.id;
      var host = room.host_id === m.user_id;
      var ready = m.ready;
      return '<article class="player-card' + (mine ? ' is-me' : '') + '">' +
        O.avatarHtml({ game_name: profile.game_name || '玩家', avatar_url: profile.avatar_url }, 'avatar') +
        '<div class="player-card__body">' +
          '<div class="player-card__name">' + O.escapeHtml(profile.game_name || '玩家') +
            (mine ? '<span class="you-tag">你</span>' : '') +
            (host ? '<span class="host-tag">房主</span>' : '') +
            O.achievementBadge(O.firstPinned(profile)) +
          '</div>' +
          '<div class="player-card__sub">@' + O.escapeHtml(profile.account_id || '') + '</div>' +
        '</div>' +
        '<span class="ready-pill ' + (room.status === 'waiting' ? (ready ? 'is-ready' : '') : 'is-done') + '">' +
          (room.status === 'waiting' ? (ready ? '已准备' : '未准备') : (m.user_id === room.host_id ? '房主' : '已入座')) +
        '</span>' +
      '</article>';
    }).join('');
  }

  async function loadRoom() {
    if (!roomId) { window.location.replace('online.html'); return; }
    var roomRes = await client.from('rooms')
      .select('id, code, name, host_id, max_players, status, current_game_id, created_at, host:profiles!rooms_host_id_fkey(game_name, account_id, avatar_url, pinned_achievements)')
      .eq('id', roomId)
      .maybeSingle();
    if (roomRes.error || !roomRes.data) {
      toast('房间不存在或已经被关闭');
      window.setTimeout(function () { window.location.replace('online.html'); }, 800);
      return;
    }
    room = roomRes.data;

    var memberRes = await client.from('room_players')
      .select('room_id, user_id, seat, ready, joined_at, profiles!room_players_user_id_fkey(game_name, account_id, avatar_url, pinned_achievements)')
      .eq('room_id', roomId)
      .order('seat');
    if (memberRes.error) {
      toast('玩家列表读取失败');
      return;
    }
    members = memberRes.data || [];
    var botRes = await client.from('room_bots')
      .select('room_id, seat, name')
      .eq('room_id', roomId)
      .order('seat');
    bots = botRes.error ? [] : (botRes.data || []);
    renderRoom();
    if (!chatBound) {
      chatBound = true;
      bootChat();
    }
  }

  function scheduleRefresh() {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(loadRoom, 260);
  }

  async function bootChat() {
    try {
      var rows = await O.loadChat(roomId, 50);
      O.fillChat(roomChat, rows, me.id);
    } catch (err) {
      roomChat.innerHTML = '<div class="chat-empty">聊天读取失败。</div>';
    }
    O.bindChatForm(roomChatForm, roomChatInput, roomId, roomChat, me.id, function (err) {
      toast(errorText(err));
    });
    O.subscribeChat(roomId, function (row) {
      var rows = roomChat._chatRows || [];
      if (rows.some(function (item) { return item.id === row.id; })) return;
      rows.push(row);
      O.fillChat(roomChat, rows.slice(-60), me.id);
    });
  }

  roomCode.addEventListener('click', async function () {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      toast('房间号已复制：' + room.code);
    } catch (err) {
      toast('复制失败，房间号是 ' + room.code);
    }
  });

  readyBtn.addEventListener('click', async function () {
    var current = members.find(function (m) { return m.user_id === me.id; });
    var next = !(current && current.ready);
    readyBtn.disabled = true;
    var res = await client.rpc('set_room_ready', { p_room_id: roomId, p_ready: next });
    readyBtn.disabled = false;
    if (res.error) { toast(errorText(res.error)); return; }
    await loadRoom();
  });

  addBotBtn.addEventListener('click', async function () {
    addBotBtn.disabled = true;
    var res = await client.rpc('add_room_bot', { p_room_id: roomId });
    if (res.error) toast(errorText(res.error));
    await loadRoom();
  });

  playerGrid.addEventListener('click', async function (event) {
    var btn = event.target.closest('.bot-remove');
    if (!btn) return;
    var seat = Number(btn.getAttribute('data-bot-seat'));
    if (!Number.isFinite(seat)) return;
    btn.disabled = true;
    var res = await client.rpc('remove_room_bot', { p_room_id: roomId, p_seat: seat });
    if (res.error) toast(errorText(res.error));
    await loadRoom();
  });

  optEvents.addEventListener('change', function () {
    optEventChance.disabled = !optEvents.checked || roomSettings.hidden;
  });

  optTruce.addEventListener('change', function () {
    optTruceRounds.disabled = !optTruce.checked || roomSettings.hidden;
  });

  startBtn.addEventListener('click', async function () {
    startBtn.disabled = true;
    startBtn.textContent = '开局中…';
    var chancePct = Number(optEventChance.value);
    if (!Number.isFinite(chancePct)) chancePct = 3;
    chancePct = Math.min(100, Math.max(1, chancePct));
    var truceRounds = Number(optTruceRounds.value);
    if (!Number.isFinite(truceRounds)) truceRounds = 1;
    truceRounds = Math.min(9, Math.max(1, Math.round(truceRounds)));
    var res = await client.functions.invoke('app', {
      body: {
        action: 'start',
        roomId: roomId,
        naturalEvents: !!optEvents.checked,
        eventChance: optEvents.checked ? chancePct / 100 : 0.03,
        truce: !!optTruce.checked,
        truceRounds: truceRounds
      }
    });
    if (res.error || !res.data || !res.data.gameId) {
      var code = res.data && res.data.error;
      if (!code && res.error && res.error.context) {
        try {
          var body = await res.error.context.json();
          code = body && body.error;
        } catch (err) { /* 读取失败就显示通用提示 */ }
      }
      toast(code ? O.errorText(code) : '开局没有成功，请稍后再试');
      startBtn.disabled = false;
      startBtn.textContent = '开始对局 →';
      return;
    }
    window.location.href = 'online-battle.html?game=' + encodeURIComponent(res.data.gameId);
  });

  joinBtn.addEventListener('click', async function () {
    if (!room) return;
    joinBtn.disabled = true;
    var res = await client.rpc('join_room', { p_code: room.code });
    joinBtn.disabled = false;
    if (res.error) { toast(errorText(res.error)); return; }
    await loadRoom();
  });

  leaveBtn.addEventListener('click', async function () {
    if (!room) return;
    var res = await client.rpc('leave_room', { p_room_id: roomId });
    if (res.error) { toast(errorText(res.error)); return; }
    window.location.href = 'online.html';
  });

  async function boot() {
    session = await O.requireApproved();
    if (!session) return;
    me = session.user;
    O.mountAccount(session.profile);
    await loadRoom();
    if (!room) return;

    var channel = client.channel('room-' + roomId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: 'id=eq.' + roomId }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: 'room_id=eq.' + roomId }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_bots', filter: 'room_id=eq.' + roomId }, scheduleRefresh)
      .subscribe();
    window.addEventListener('beforeunload', function () { client.removeChannel(channel); });
  }

  boot();
})();
