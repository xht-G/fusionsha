(function () {
  'use strict';

  var cfg = window.SG_SUPABASE || {};
  var configured = !!(cfg.url && cfg.anonKey &&
    cfg.url.indexOf('YOUR-') < 0 && cfg.anonKey.indexOf('YOUR-') < 0);
  var client = configured && window.supabase
    ? window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      })
    : null;
  var cachedProfile = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function qs(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }

  function safeNext(fallback) {
    var next = qs('next');
    if (!next || /^https?:|^\/\//i.test(next)) return fallback;
    return next;
  }

  function accountEmail(accountId) {
    return String(accountId || '').trim().toLowerCase() + '@players.fusionsha.app';
  }

  function errorText(code) {
    var map = {
      ACCOUNT_NOT_APPROVED: '账号还在等待管理员审核。',
      PROFILE_NOT_FOUND: '没有找到账号资料，请重新登录。',
      ROOM_NOT_FOUND: '房间不存在或已经被关闭。',
      ROOM_NOT_WAITING: '这间房已经开局或结束了。',
      ROOM_FULL: '房间人数已满。',
      ROOM_PLAYING: '对局进行中，不能离开房间。',
      HOST_ONLY: '只有房主可以开始对局。',
      NOT_ALL_READY: '所有玩家准备后才能开始。',
      INVALID_PLAYER_COUNT: '对局人数需要在 2 到 8 人之间。',
      ADMIN_ONLY: '只有管理员可以执行这个操作。',
      CANNOT_REVIEW_SELF: '不能审核自己的账号。',
      CHAT_EMPTY: '不能发送空消息。',
      CHAT_NOT_ALLOWED: '你暂时不能发言。',
      INVALID_ACCOUNT_ID: '账户 ID 只能包含英文大小写字母、数字和下划线，长度 3-20。',
      PASSWORD_TOO_SHORT: '密码至少需要 6 个字符。',
      INVALID_CREDENTIALS: '账户 ID 或密码不正确。',
      EMAIL_NOT_CONFIRMED: '邮箱确认尚未关闭，请在 Supabase Authentication 设置中关闭 Confirm email。',
      TIMER_NOT_EXPIRED: '计时还没结束。',
      NOT_YOUR_TURN: '现在不是你的行动。',
      NOT_YOUR_RESPONSE: '现在不需要你接牌。',
      NOT_YOUR_DISCARD: '现在不需要你弃牌。',
      POINT_TOO_LOW: '需要打出点数更大的牌（用【防】接【杀】可同点）。',
      WRONG_RESPONSE_CARD: '只能用【闪】或【防】接牌。',
      DRAW_LIMIT: '本回合已经摸过两次基本牌。',
      NO_SATIETY: '饱食度不足。',
      HP_FULL: '血量已满。',
      DUEL_LIMIT: '本回合最多发起三次拼点。',
      TARGET_ALREADY_DUELED: '本回合已经和这名对手拼过点了。',
      TARGET_REQUIRED: '请选择一名对手。',
      TARGET_INVALID: '不能选择这名对手。',
      NOT_SHA: '发起拼点需要打出【杀】。',
      VERSION_CONFLICT: '对局状态刚刚更新，请再试一次。',
      NOT_IN_GAME: '你不是这局对局的玩家。',
      GAME_FINISHED: '对局已经结束。'
    };
    return map[code] || ('操作没有完成：' + code);
  }

  function timeText(value) {
    if (!value) return '';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    var now = new Date();
    var sameDay = date.toDateString() === now.toDateString();
    return (sameDay ? '' : (date.getMonth() + 1) + '/' + date.getDate() + ' ') +
      String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  }

  function avatarHtml(profile, className) {
    var name = profile && (profile.game_name || profile.name) || '?';
    var url = profile && profile.avatar_url;
    var cls = className || 'avatar';
    if (url) {
      return '<span class="' + cls + '"><img src="' + escapeHtml(url) + '" alt="' + escapeHtml(name) + '"></span>';
    }
    return '<span class="' + cls + '">' + escapeHtml(name.slice(0, 1)) + '</span>';
  }

  function pinnedList(raw) {
    if (Array.isArray(raw)) {
      return raw.filter(function (id) { return typeof id === 'string' && id; });
    }
    if (typeof raw === 'string' && raw) {
      var text = raw.trim();
      if (text.charAt(0) === '{' && text.charAt(text.length - 1) === '}') {
        return text.slice(1, -1).split(',')
          .map(function (s) { return s.trim().replace(/^"|"$/g, ''); })
          .filter(Boolean);
      }
    }
    return [];
  }

  function firstPinned(profile) {
    var list = pinnedList(profile && profile.pinned_achievements);
    return list.length ? list[0] : '';
  }

  function achievementBadge(id) {
    var A = window.SGAchievements;
    if (!id || !A) return '';
    var item = A.get ? A.get(id) : (A.byId && A.byId[id]);
    if (!item) return '';
    return '<span class="ach-badge ach-badge--' + item.tone + '" title="成就 · ' + escapeHtml(item.name) + '">' +
      '<i class="ach-block" aria-hidden="true"></i>' + escapeHtml(item.name) + '</span>';
  }

  function showConfigNotice(host) {
    if (!host) return;
    host.hidden = false;
    host.innerHTML = '<div class="empty-box">' +
      '<strong>还差一步：连接 Supabase</strong>' +
      '<p>打开 <code>web/js/supabase-config.js</code>，填入项目 URL 和 anon key；' +
      '再执行 <code>supabase/schema.sql</code>。配置完成后刷新这页就好。</p>' +
      '</div>';
  }

  async function currentUser() {
    if (!client) return null;
    var result = await client.auth.getUser();
    if (result.error) return null;
    return result.data.user || null;
  }

  async function getProfile(userId) {
    if (!client) return null;
    if (cachedProfile && cachedProfile.id === userId) return cachedProfile;
    var result = await client.from('profiles')
      .select('id, account_id, game_name, bio, avatar_url, status, is_admin, elo, games, wins, losses, created_at')
      .eq('id', userId)
      .maybeSingle();
    if (result.error) throw result.error;
    cachedProfile = result.data || null;
    return cachedProfile;
  }

  async function requireApproved() {
    if (!configured || !client) {
      window.location.replace('account.html?setup=1&next=' + encodeURIComponent(location.pathname + location.search));
      return null;
    }
    var user = await currentUser();
    if (!user) {
      window.location.replace('account.html?next=' + encodeURIComponent(location.pathname + location.search));
      return null;
    }
    var profile;
    try {
      profile = await getProfile(user.id);
    } catch (err) {
      profile = null;
    }
    if (!profile) {
      window.location.replace('account.html?state=missing');
      return null;
    }
    if (profile.status !== 'approved') {
      window.location.replace('account.html?state=' + encodeURIComponent(profile.status));
      return null;
    }
    return { user: user, profile: profile };
  }

  function mountAccount(profile) {
    document.querySelectorAll('[data-account-name]').forEach(function (node) {
      node.textContent = profile.game_name;
    });
    document.querySelectorAll('[data-account-id]').forEach(function (node) {
      node.textContent = '@' + profile.account_id;
    });
    document.querySelectorAll('[data-account-elo]').forEach(function (node) {
      node.textContent = String(profile.elo);
    });
    document.querySelectorAll('[data-account-avatar]').forEach(function (node) {
      node.innerHTML = avatarHtml(profile, 'avatar avatar--sm');
    });
    document.querySelectorAll('[data-admin-link]').forEach(function (node) {
      node.hidden = !profile.is_admin;
    });
    document.querySelectorAll('[data-profile-link]').forEach(function (node) {
      node.href = 'profile.html?id=' + encodeURIComponent(profile.id);
    });
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
    cachedProfile = null;
    window.location.replace('index.html');
  }

  async function loadChat(roomId, limit) {
    if (!client) return [];
    var query = client.from('chat_messages')
      .select('id, room_id, user_id, account_id, game_name, body, created_at')
      .order('created_at', { ascending: false })
      .limit(limit || 40);
    if (roomId) query = query.eq('room_id', roomId);
    else query = query.is('room_id', null);
    var result = await query;
    if (result.error) throw result.error;
    return (result.data || []).slice().reverse();
  }

  function renderChat(host, rows, meId) {
    if (!host) return;
    if (!rows.length) {
      host.innerHTML = '<div class="chat-empty">还没有人说话，打个招呼吧~</div>';
      return;
    }
    host.innerHTML = rows.map(function (row) {
      var mine = row.user_id === meId;
      return '<div class="chat-msg' + (mine ? ' is-mine' : '') + '">' +
        '<div class="chat-msg__meta">' +
          '<b>' + escapeHtml(row.game_name || row.account_id || '玩家') + '</b>' +
          '<span>' + escapeHtml(timeText(row.created_at)) + '</span>' +
        '</div>' +
        '<p>' + escapeHtml(row.body) + '</p>' +
      '</div>';
    }).join('');
    host.scrollTop = host.scrollHeight;
  }

  function subscribeChat(roomId, onChange) {
    if (!client) return function () {};
    var name = 'chat-' + (roomId || 'lobby') + '-' + Math.random().toString(36).slice(2, 8);
    var channel = client.channel(name)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, function (payload) {
        var row = payload.new || {};
        var matches = roomId ? row.room_id === roomId : row.room_id == null;
        if (matches) onChange(row);
      })
      .subscribe();
    return function () { client.removeChannel(channel); };
  }

  async function sendChat(roomId, body) {
    if (!client) throw new Error('NOT_CONFIGURED');
    var text = String(body || '').trim().slice(0, 300);
    if (!text) throw new Error('CHAT_EMPTY');
    var result = await client.from('chat_messages')
      .insert({ room_id: roomId || null, body: text })
      .select('id, room_id, user_id, account_id, game_name, body, created_at')
      .single();
    if (result.error) throw result.error;
    return result.data;
  }

  function bindChatForm(form, input, roomId, listHost, meId, onError) {
    if (!form) return;
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      try {
        var row = await sendChat(roomId, text);
        var rows = listHost._chatRows || [];
        rows.push(row);
        if (rows.length > 60) rows = rows.slice(-60);
        listHost._chatRows = rows;
        renderChat(listHost, rows, meId);
      } catch (err) {
        if (onError) onError(err);
        else if (window.SG) SG.toast('消息没有发出去，请稍后再试');
      }
    });
  }

  function fillChat(host, rows, meId) {
    host._chatRows = rows;
    renderChat(host, rows, meId);
  }

  window.SGOnline = {
    configured: configured,
    client: client,
    escapeHtml: escapeHtml,
    qs: qs,
    safeNext: safeNext,
    accountEmail: accountEmail,
    errorText: errorText,
    timeText: timeText,
    avatarHtml: avatarHtml,
    pinnedList: pinnedList,
    firstPinned: firstPinned,
    achievementBadge: achievementBadge,
    showConfigNotice: showConfigNotice,
    currentUser: currentUser,
    getProfile: getProfile,
    requireApproved: requireApproved,
    mountAccount: mountAccount,
    signOut: signOut,
    loadChat: loadChat,
    renderChat: renderChat,
    subscribeChat: subscribeChat,
    sendChat: sendChat,
    bindChatForm: bindChatForm,
    fillChat: fillChat,
    clearProfileCache: function () { cachedProfile = null; }
  };
})();
