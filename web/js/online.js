(function () {
  'use strict';

  var O = window.SGOnline;
  var client = O.client;
  var session = null;
  var rooms = [];
  var filter = 'all';
  var refreshTimer = null;

  var roomList = document.getElementById('roomList');
  var roomTabs = Array.prototype.slice.call(document.querySelectorAll('[data-room-filter]'));
  var createForm = document.getElementById('createRoomForm');
  var joinForm = document.getElementById('joinCodeForm');
  var lobbyChat = document.getElementById('lobbyChat');
  var chatForm = document.getElementById('lobbyChatForm');
  var chatInput = document.getElementById('lobbyChatInput');
  var leaderboard = document.getElementById('lobbyLeaderboard');

  function toast(message) {
    if (window.SG) SG.toast(message);
  }

  function errorText(err) {
    var code = err && (err.message || err.code) || 'UNKNOWN';
    return O.errorText(code);
  }

  function statusMeta(status) {
    if (status === 'waiting') return { label: '等候中', cls: 'waiting' };
    if (status === 'playing') return { label: '进行中', cls: 'playing' };
    return { label: '已结束', cls: 'finished' };
  }

  function roomCount(room) {
    var rel = room.room_players;
    if (Array.isArray(rel)) return rel[0] ? Number(rel[0].count || 0) : 0;
    return Number(room.player_count || 0);
  }

  function renderRooms() {
    if (!roomList) return;
    var visible = rooms.filter(function (room) {
      return filter === 'all' || room.status === filter;
    });
    if (!visible.length) {
      roomList.innerHTML = '<div class="empty-box">' +
        (filter === 'all' ? '还没有房间，创建第一间吧~' : '这个分类下暂时没有房间。') +
        '</div>';
      return;
    }
    roomList.innerHTML = visible.map(function (room) {
      var meta = statusMeta(room.status);
      var count = roomCount(room);
      var host = room.host || {};
      var canJoin = room.status === 'waiting' && count < room.max_players;
      var action = '';
      if (canJoin) {
        action = '<button class="btn btn--accent btn--sm" type="button" data-join="' + O.escapeHtml(room.code) + '">加入</button>';
      } else if (room.status === 'playing' && room.current_game_id) {
        action = '<a class="btn btn--ghost btn--sm" href="online-battle.html?game=' +
          encodeURIComponent(room.current_game_id) + '">观战</a>';
      } else if (room.status === 'finished') {
        action = room.current_game_id
          ? '<a class="btn btn--ghost btn--sm" href="online-battle.html?game=' +
            encodeURIComponent(room.current_game_id) + '">回看</a>'
          : '<a class="btn btn--ghost btn--sm" href="room.html?id=' + encodeURIComponent(room.id) + '">回看</a>';
      } else {
        action = '<span class="room-card__full">已满</span>';
      }
      return '<article class="room-card">' +
        '<div class="room-card__main">' +
          '<div class="room-card__top">' +
            '<span class="status-pill status-pill--' + meta.cls + '">' + meta.label + '</span>' +
            '<span class="room-card__code">#' + O.escapeHtml(room.code) + '</span>' +
          '</div>' +
          '<h3 class="room-card__name">' + O.escapeHtml(room.name || (host.game_name || '未命名房间') + '的房间') + '</h3>' +
          '<div class="room-card__meta">' +
            '<span>房主 <b>' + O.escapeHtml(host.game_name || '未知') + '</b>' +
              (host.account_id ? ' <small>@' + O.escapeHtml(host.account_id) + '</small>' : '') +
              O.achievementBadge(O.firstPinned(host)) + '</span>' +
            '<span>' + count + ' / ' + room.max_players + ' 人</span>' +
            '<span>' + O.timeText(room.created_at) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="room-card__action">' + action + '</div>' +
      '</article>';
    }).join('');

    roomList.querySelectorAll('[data-join]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        joinRoom(btn.getAttribute('data-join'), btn);
      });
    });
  }

  function updateCounts() {
    var counts = { all: rooms.length, waiting: 0, playing: 0, finished: 0 };
    rooms.forEach(function (room) {
      if (counts[room.status] != null) counts[room.status] += 1;
    });
    roomTabs.forEach(function (tab) {
      var key = tab.getAttribute('data-room-filter');
      var label = { all: '全部', waiting: '等候中', playing: '进行中', finished: '已结束' }[key];
      tab.textContent = label + ' ' + counts[key];
    });
  }

  async function loadRooms() {
    if (!client) return;
    var res = await client.from('rooms')
      .select('id, code, name, host_id, max_players, status, current_game_id, created_at, host:profiles!rooms_host_id_fkey(game_name, account_id, avatar_url, pinned_achievements), room_players(count)')
      .order('created_at', { ascending: false })
      .limit(60);
    if (res.error) {
      roomList.innerHTML = '<div class="empty-box">房间列表读取失败：' + O.escapeHtml(res.error.message) + '</div>';
      return;
    }
    rooms = res.data || [];
    updateCounts();
    renderRooms();
  }

  function scheduleRefresh() {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(loadRooms, 350);
  }

  async function joinRoom(code, button) {
    if (!code) return;
    var old = button ? button.textContent : '';
    if (button) { button.disabled = true; button.textContent = '加入中…'; }
    var res = await client.rpc('join_room', { p_code: code });
    if (res.error) {
      toast(errorText(res.error));
      if (button) { button.disabled = false; button.textContent = old; }
      return;
    }
    window.location.href = 'room.html?id=' + encodeURIComponent(res.data);
  }

  createForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = document.getElementById('roomName').value.trim();
    var max = Number(document.getElementById('roomMax').value);
    var btn = document.getElementById('createRoomBtn');
    btn.disabled = true;
    btn.textContent = '创建中…';
    client.rpc('create_room', { p_name: name, p_max_players: max }).then(function (res) {
      if (res.error) {
        toast(errorText(res.error));
        btn.disabled = false;
        btn.textContent = '创建房间';
        return;
      }
      window.location.href = 'room.html?id=' + encodeURIComponent(res.data.id);
    });
  });

  joinForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var code = document.getElementById('joinCode').value.trim().toUpperCase();
    if (code.length !== 6) { toast('房间号是 6 位字符呀'); return; }
    joinRoom(code, document.getElementById('joinCodeBtn'));
  });

  roomTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      filter = tab.getAttribute('data-room-filter');
      roomTabs.forEach(function (item) { item.classList.toggle('is-active', item === tab); });
      renderRooms();
    });
  });

  async function loadLeaderboard() {
    if (!leaderboard) return;
    var res = await client.from('leaderboard')
      .select('id, game_name, avatar_url, elo, games, wins, pinned_achievements')
      .limit(8);
    if (res.error) {
      leaderboard.innerHTML = '<div class="empty-box">排行榜读取失败。</div>';
      return;
    }
    var rows = res.data || [];
    if (!rows.length) {
      leaderboard.innerHTML = '<div class="empty-box">还没有已审核的账号。</div>';
      return;
    }
    leaderboard.innerHTML = rows.map(function (row, index) {
      return '<a class="leader-row" href="profile.html?id=' + encodeURIComponent(row.id) + '">' +
        '<span class="leader-row__rank">' + (index + 1) + '</span>' +
        O.avatarHtml({ game_name: row.game_name, avatar_url: row.avatar_url }, 'avatar avatar--xs') +
        '<span class="leader-row__name">' + O.escapeHtml(row.game_name) + '</span>' +
        O.achievementBadge(O.firstPinned(row)) +
        '<b class="leader-row__elo">' + row.elo + '</b>' +
      '</a>';
    }).join('');
  }

  async function bootChat() {
    try {
      var rows = await O.loadChat(null, 40);
      O.fillChat(lobbyChat, rows, session.user.id);
    } catch (err) {
      lobbyChat.innerHTML = '<div class="chat-empty">聊天读取失败。</div>';
    }
    O.bindChatForm(chatForm, chatInput, null, lobbyChat, session.user.id, function (err) {
      toast(errorText(err));
    });
    O.subscribeChat(null, function (row) {
      var rows = lobbyChat._chatRows || [];
      if (rows.some(function (item) { return item.id === row.id; })) return;
      rows.push(row);
      O.fillChat(lobbyChat, rows.slice(-60), session.user.id);
    });
  }

  async function boot() {
    session = await O.requireApproved();
    if (!session) return;
    O.mountAccount(session.profile);
    document.getElementById('logoutBtn').addEventListener('click', O.signOut);

    await Promise.all([loadRooms(), loadLeaderboard(), bootChat()]);

    var channel = client.channel('lobby-rooms')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players' }, scheduleRefresh)
      .subscribe();
    window.addEventListener('beforeunload', function () { client.removeChannel(channel); });
  }

  boot();
})();
