(function () {
  'use strict';

  var O = window.SGOnline;
  var client = O.client;
  var session = null;
  var targetId = O.qs('id');
  var own = false;
  var target = null;
  var earned = {};
  var pinned = [];
  var pinSaving = false;

  function toast(message) {
    if (window.SG) SG.toast(message);
  }

  function errorText(err) {
    var code = err && (err.message || err.code) || 'UNKNOWN';
    return O.errorText(code);
  }

  function renderProfile(profile) {
    target = profile;
    own = session.user.id === profile.id;
    document.getElementById('profileAvatar').innerHTML = O.avatarHtml(profile, 'avatar avatar--xl');
    document.getElementById('profileName').textContent = profile.game_name;
    document.getElementById('profileHandle').textContent = '@' + profile.account_id;
    document.getElementById('profileBio').textContent = profile.bio || '这个人很神秘，还没有写简介。';
    document.getElementById('profileEyebrow').textContent = own ? '我的资料' : '玩家资料';
    document.getElementById('statElo').textContent = profile.elo;
    document.getElementById('statGames').textContent = profile.games;
    document.getElementById('statWins').textContent = profile.wins;
    document.getElementById('statRate').textContent = profile.games
      ? Math.round((profile.wins / profile.games) * 100) + '%' : '—';
    document.getElementById('accountIdText').textContent = '@' + profile.account_id;
    document.getElementById('createdText').textContent = O.timeText(profile.created_at) || '—';
    document.getElementById('statusText').textContent = profile.status === 'approved' ? '已通过审核' : profile.status === 'pending' ? '等待审核' : '未通过';
    document.getElementById('profileTags').innerHTML =
      (profile.is_admin ? '<span class="tag tag--red">管理员</span>' : '') +
      '<span class="tag tag--soft">' + (own ? '本人' : '玩家') + '</span>';
    pinned = O.pinnedList(profile.pinned_achievements);
    renderPinned();

    var editPanel = document.getElementById('editPanel');
    editPanel.hidden = !own;
    if (own) {
      document.getElementById('editName').value = profile.game_name;
      document.getElementById('editBio').value = profile.bio || '';
    }
    document.title = profile.game_name + ' · 融合杀';
  }

  async function loadTarget() {
    var id = targetId || session.user.id;
    var res = await client.from('profiles')
      .select('id, account_id, game_name, bio, avatar_url, status, is_admin, elo, games, wins, losses, created_at, pinned_achievements')
      .eq('id', id)
      .maybeSingle();
    if (res.error || !res.data) {
      document.getElementById('profileName').textContent = '找不到这位玩家';
      document.getElementById('profileBio').textContent = '资料不存在，或者还没有通过审核。';
      document.getElementById('achievementList').innerHTML = '<div class="empty-box">暂无成就信息。</div>';
      document.getElementById('achievementSummary').textContent = '不可见';
      return;
    }
    if (res.data.status !== 'approved' && res.data.id !== session.user.id) {
      document.getElementById('profileName').textContent = '资料暂不可见';
      document.getElementById('profileBio').textContent = '这位玩家的账号还在审核中。';
      document.getElementById('achievementList').innerHTML = '<div class="empty-box">暂无成就信息。</div>';
      document.getElementById('achievementSummary').textContent = '不可见';
      return;
    }
    renderProfile(res.data);
    await Promise.all([loadMatches(res.data.id), loadAchievements(res.data.id)]);
  }

  function renderPinned() {
    var host = document.getElementById('profilePinned');
    if (!host) return;
    var badges = pinned.map(function (id) { return O.achievementBadge(id); }).filter(Boolean);
    if (!badges.length) {
      host.innerHTML = '';
      host.hidden = true;
      return;
    }
    host.innerHTML = '<span class="profile-pinned__label">已挂成就</span>' + badges.join('');
    host.hidden = false;
  }

  function renderAchievements() {
    var A = window.SGAchievements;
    var host = document.getElementById('achievementList');
    var summary = document.getElementById('achievementSummary');
    if (!host || !A) return;
    var earnedCount = 0;
    host.innerHTML = A.list.map(function (item) {
      var got = !!earned[item.id];
      if (got) earnedCount += 1;
      var order = pinned.indexOf(item.id);
      var action = '';
      if (got && own) {
        action = '<button class="ach-card__btn' + (order >= 0 ? ' is-on' : '') + '" type="button" data-pin="' + item.id + '">' +
          (order >= 0 ? '已挂载 · 第 ' + (order + 1) + ' 位（点击取消）' : '挂到主页') +
        '</button>';
      } else if (got) {
        action = order >= 0
          ? '<span class="ach-card__state is-pinned">已挂在主页 · 第 ' + (order + 1) + ' 位</span>'
          : '';
      }
      if (!got) {
        return '<article class="ach-card ach-card--locked">' +
          '<span class="ach-card__block" aria-hidden="true"></span>' +
          '<div class="ach-card__body">' +
            '<div class="ach-card__name">' + O.escapeHtml(item.name) + '</div>' +
            '<span class="ach-card__state">未达成</span>' +
          '</div>' +
        '</article>';
      }
      return '<article class="ach-card ach-card--' + item.tone + '">' +
        '<span class="ach-card__block" aria-hidden="true"></span>' +
        '<div class="ach-card__body">' +
          '<div class="ach-card__name">' + O.escapeHtml(item.name) +
            '<span class="ach-card__color">' + O.escapeHtml(item.color) + '</span>' +
          '</div>' +
          '<p class="ach-card__desc">' + O.escapeHtml(item.desc) + '</p>' +
          '<span class="ach-card__meta">' + (earned[item.id] ? O.timeText(earned[item.id]) + ' 达成' : '已达成') + '</span>' +
          action +
        '</div>' +
      '</article>';
    }).join('');
    if (summary) summary.textContent = '已达成 ' + earnedCount + ' / ' + A.list.length;
    var hint = document.getElementById('achievementHint');
    if (hint) {
      hint.hidden = !own;
      hint.textContent = '已获得的成就可以挂到个人主页上，最多 6 个；排在第一位的那一个会显示在排行榜和房间的玩家名字后面。';
    }
    renderPinned();
  }

  async function loadAchievements(userId) {
    var host = document.getElementById('achievementList');
    var res = await client.from('player_achievements')
      .select('achievement_id, achieved_at')
      .eq('user_id', userId);
    if (res.error) {
      if (host) host.innerHTML = '<div class="empty-box">成就读取失败，稍后刷新试试。</div>';
      var summary = document.getElementById('achievementSummary');
      if (summary) summary.textContent = '读取失败';
      return;
    }
    earned = {};
    (res.data || []).forEach(function (row) { earned[row.achievement_id] = row.achieved_at || ''; });
    pinned = pinned.filter(function (id) { return !!earned[id]; });
    renderAchievements();
  }

  document.getElementById('achievementList').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-pin]');
    if (!btn || !own || pinSaving) return;
    var id = btn.getAttribute('data-pin');
    if (!earned[id]) return;
    var next = pinned.slice();
    var idx = next.indexOf(id);
    if (idx >= 0) {
      next.splice(idx, 1);
    } else {
      if (next.length >= 6) { toast('最多只能挂 6 个成就，先取消一个吧'); return; }
      next.push(id);
    }
    savePinned(next);
  });

  async function savePinned(next) {
    pinSaving = true;
    var res = await client.from('profiles')
      .update({ pinned_achievements: next })
      .eq('id', session.user.id);
    pinSaving = false;
    if (res.error) {
      var text = (res.error.message || '') + ' ' + (res.error.details || '') + ' ' + (res.error.hint || '');
      if (text.indexOf('PINNED_LIMIT') >= 0) toast('最多只能挂 6 个成就');
      else if (text.indexOf('ACHIEVEMENT_NOT_OWNED') >= 0) toast('还没有达成这个成就，不能挂载');
      else if (text.indexOf('PINNED_DUPLICATE') >= 0) toast('不能重复挂载同一个成就');
      else toast('成就挂载没有保存成功，稍后试试');
      return;
    }
    pinned = next;
    if (target) target.pinned_achievements = next;
    O.clearProfileCache();
    renderAchievements();
    toast(next.length ? '主页成就已更新' : '已取消全部挂载成就');
  }

  async function loadMatches(userId) {
    var host = document.getElementById('matchList');
    var res = await client.from('matches')
      .select('id, game_id, placement, player_count, elo_before, elo_delta, elo_after, created_at, room:rooms(code, name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    if (res.error) {
      host.innerHTML = '<div class="empty-box">对局记录读取失败。</div>';
      return;
    }
    var rows = res.data || [];
    if (!rows.length) {
      host.innerHTML = '<div class="empty-box">还没有对局记录，去打一把吧~</div>';
      return;
    }
    host.innerHTML = rows.map(function (row) {
      var room = Array.isArray(row.room) ? row.room[0] : row.room;
      var delta = row.elo_delta > 0 ? '+' + row.elo_delta : String(row.elo_delta);
      var win = row.placement === 1;
      var tag = row.game_id ? 'a' : 'article';
      var attrs = row.game_id
        ? ' href="online-battle.html?game=' + O.escapeHtml(row.game_id) + '" title="回看这局对局"'
        : '';
      return '<' + tag + ' class="match-row"' + attrs + '>' +
        '<div class="match-row__place ' + (win ? 'is-win' : '') + '">' +
          (win ? '胜' : '第 ' + row.placement) +
        '</div>' +
        '<div class="match-row__body">' +
          '<b>' + (room && room.name ? O.escapeHtml(room.name) : '联机对局') + '</b>' +
          '<span>' + (room ? '#' + O.escapeHtml(room.code) + ' · ' : '') +
            row.player_count + ' 人 · ' + O.timeText(row.created_at) +
            (row.game_id ? ' · 可回看' : '') + '</span>' +
        '</div>' +
        '<div class="match-row__elo">' +
          '<b class="' + (row.elo_delta >= 0 ? 'is-up' : 'is-down') + '">' + delta + '</b>' +
          '<span>' + row.elo_before + ' → ' + row.elo_after + '</span>' +
        '</div>' +
      '</' + tag + '>';
    }).join('');
  }

  document.getElementById('profileForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!own) return;
    var name = document.getElementById('editName').value.trim();
    var bio = document.getElementById('editBio').value.trim();
    if (!name) { toast('游戏名称不能为空'); return; }
    var btn = document.getElementById('saveProfileBtn');
    btn.disabled = true;
    var res = await client.from('profiles').update({ game_name: name, bio: bio }).eq('id', session.user.id);
    btn.disabled = false;
    if (res.error) { toast('资料没有保存成功：' + res.error.message); return; }
    O.clearProfileCache();
    var profile = await O.getProfile(session.user.id);
    O.mountAccount(profile);
    renderProfile(profile);
    toast('资料已保存');
  });

  document.getElementById('avatarForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!own) return;
    var input = document.getElementById('avatarFile');
    var file = input.files && input.files[0];
    if (!file) { toast('先选择一个图片呀'); return; }
    if (file.size > 2 * 1024 * 1024) { toast('头像不能超过 2MB'); return; }
    if (!/^image\//.test(file.type)) { toast('请选择图片文件'); return; }
    var ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    var path = session.user.id + '/avatar-' + Date.now() + '.' + ext;
    var btn = document.getElementById('uploadAvatarBtn');
    btn.disabled = true;
    btn.textContent = '上传中…';
    var upload = await client.storage.from('avatars').upload(path, file, { upsert: true, cacheControl: '3600' });
    if (upload.error) {
      btn.disabled = false;
      btn.textContent = '上传头像';
      toast('头像上传失败：' + upload.error.message);
      return;
    }
    var publicUrl = client.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    var update = await client.from('profiles').update({ avatar_url: publicUrl }).eq('id', session.user.id);
    btn.disabled = false;
    btn.textContent = '上传头像';
    if (update.error) { toast('头像地址保存失败'); return; }
    O.clearProfileCache();
    var profile = await O.getProfile(session.user.id);
    O.mountAccount(profile);
    renderProfile(profile);
    input.value = '';
    toast('头像已更新');
  });

  document.getElementById('passwordForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!own) return;
    var p1 = document.getElementById('newPassword').value;
    var p2 = document.getElementById('newPassword2').value;
    if (p1.length < 6) { toast('新密码至少 6 位'); return; }
    if (p1 !== p2) { toast('两次输入的新密码不一样'); return; }
    var btn = document.getElementById('changePasswordBtn');
    btn.disabled = true;
    var res = await client.auth.updateUser({ password: p1 });
    btn.disabled = false;
    if (res.error) { toast('密码修改失败：' + res.error.message); return; }
    document.getElementById('newPassword').value = '';
    document.getElementById('newPassword2').value = '';
    toast('密码已经修改');
  });

  document.getElementById('profileLogout').addEventListener('click', O.signOut);

  async function boot() {
    session = await O.requireApproved();
    if (!session) return;
    O.mountAccount(session.profile);
    await loadTarget();
  }

  boot();
})();
