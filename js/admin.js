(function () {
  'use strict';

  var O = window.SGOnline;
  var client = O.client;
  var session = null;
  var all = [];
  var filter = 'pending';
  var refreshTimer = null;

  var list = document.getElementById('adminList');
  var summary = document.getElementById('adminSummary');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-admin-filter]'));

  function toast(message) {
    if (window.SG) SG.toast(message);
  }

  function errorText(err) {
    var code = err && (err.message || err.code) || 'UNKNOWN';
    return O.errorText(code);
  }

  function statusTag(status) {
    if (status === 'approved') return '<span class="tag tag--soft">已通过</span>';
    if (status === 'rejected') return '<span class="tag tag--red">已拒绝</span>';
    return '<span class="stage-pill">待审核</span>';
  }

  function render() {
    var visible = all.filter(function (row) { return filter === 'all' || row.status === filter; });
    var counts = { pending: 0, approved: 0, rejected: 0, all: all.length };
    all.forEach(function (row) { if (counts[row.status] != null) counts[row.status] += 1; });
    summary.textContent = '待审核 ' + counts.pending + ' · 已通过 ' + counts.approved + ' · 已拒绝 ' + counts.rejected;
    tabs.forEach(function (tab) {
      var key = tab.getAttribute('data-admin-filter');
      var labels = { pending: '待审核', approved: '已通过', rejected: '已拒绝', all: '全部' };
      tab.textContent = labels[key] + ' ' + counts[key];
    });

    if (!visible.length) {
      list.innerHTML = '<div class="empty-box">这个分类下没有账号。</div>';
      return;
    }
    list.innerHTML = visible.map(function (row) {
      var isSelf = row.id === session.user.id;
      var actions = '';
      if (isSelf) {
        actions = '<span class="admin-row__self">当前账号</span>';
      } else if (row.status !== 'approved') {
        actions = '<button class="btn btn--accent btn--sm" type="button" data-approve="' + row.id + '">通过</button>';
      }
      if (!isSelf && row.status !== 'rejected') {
        actions += '<button class="btn btn--ghost btn--sm" type="button" data-reject="' + row.id + '">拒绝</button>';
      }
      return '<article class="admin-row">' +
        O.avatarHtml({ game_name: row.game_name, avatar_url: row.avatar_url }, 'avatar avatar--sm') +
        '<div class="admin-row__body">' +
          '<div class="admin-row__name">' + O.escapeHtml(row.game_name) +
            (row.is_admin ? '<span class="tag tag--red">管理员</span>' : '') +
            (isSelf ? '<span class="you-tag">你</span>' : '') +
          '</div>' +
          '<div class="admin-row__meta">@' + O.escapeHtml(row.account_id) + ' · ' +
            O.timeText(row.created_at) + ' · ' + statusTag(row.status) + '</div>' +
        '</div>' +
        '<div class="admin-row__actions">' + actions + '</div>' +
      '</article>';
    }).join('');

    list.querySelectorAll('[data-approve]').forEach(function (btn) {
      btn.addEventListener('click', function () { setStatus(btn.getAttribute('data-approve'), 'approved', btn); });
    });
    list.querySelectorAll('[data-reject]').forEach(function (btn) {
      btn.addEventListener('click', function () { setStatus(btn.getAttribute('data-reject'), 'rejected', btn); });
    });
  }

  async function setStatus(userId, status, button) {
    var old = button.textContent;
    button.disabled = true;
    button.textContent = '处理中…';
    var res = await client.rpc('admin_set_account_status', { p_user_id: userId, p_status: status });
    if (res.error) {
      toast(errorText(res.error));
      button.disabled = false;
      button.textContent = old;
      return;
    }
    toast(status === 'approved' ? '账号已通过' : '账号已拒绝');
    await load();
  }

  async function load() {
    var res = await client.from('profiles')
      .select('id, account_id, game_name, avatar_url, status, is_admin, created_at')
      .order('created_at', { ascending: false })
      .limit(300);
    if (res.error) {
      list.innerHTML = '<div class="empty-box">账号列表读取失败：' + O.escapeHtml(res.error.message) + '</div>';
      return;
    }
    all = res.data || [];
    render();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      filter = tab.getAttribute('data-admin-filter');
      tabs.forEach(function (item) { item.classList.toggle('is-active', item === tab); });
      render();
    });
  });

  function scheduleRefresh() {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(load, 300);
  }

  async function boot() {
    session = await O.requireApproved();
    if (!session) return;
    if (!session.profile.is_admin) {
      window.location.replace('online.html');
      return;
    }
    O.mountAccount(session.profile);
    await load();

    var channel = client.channel('admin-profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, scheduleRefresh)
      .subscribe();
    window.addEventListener('beforeunload', function () { client.removeChannel(channel); });
  }

  boot();
})();
