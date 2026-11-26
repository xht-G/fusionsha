(function () {
  'use strict';

  var O = window.SGOnline;
  var client = O.client;
  var authCard = document.getElementById('authCard');
  var setupNotice = document.getElementById('setupNotice');
  var statusNotice = document.getElementById('statusNotice');
  var loginForm = document.getElementById('loginForm');
  var applyForm = document.getElementById('applyForm');
  var loginError = document.getElementById('loginError');
  var applyError = document.getElementById('applyError');
  var loginBtn = document.getElementById('loginBtn');
  var applyBtn = document.getElementById('applyBtn');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-auth-tab]'));
  var nextUrl = O.safeNext('online.html');

  function showError(node, message) {
    if (!node) return;
    node.hidden = false;
    node.textContent = message;
  }

  function hideError(node) {
    if (node) node.hidden = true;
  }

  function busy(button, label, fn) {
    if (button.disabled) return;
    var old = button.textContent;
    button.disabled = true;
    button.textContent = label;
    Promise.resolve().then(fn).finally(function () {
      button.disabled = false;
      button.textContent = old;
    });
  }

  function showStatus(kind, profile) {
    if (!statusNotice) return;
    statusNotice.hidden = false;
    if (kind === 'pending') {
      statusNotice.innerHTML = '<strong>申请已提交，正在等待管理员审核</strong>' +
        '<p>账户 ID：<b>' + O.escapeHtml(profile ? profile.account_id : '') + '</b>' +
        '。审核通过后刷新这页就能进入联机大厅。</p>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-auth-logout>退出这个账号</button>';
    } else if (kind === 'rejected') {
      statusNotice.innerHTML = '<strong>这次申请没有通过</strong>' +
        '<p>可以联系管理员确认原因，或者换一个账户 ID 重新申请。</p>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-auth-logout>退出这个账号</button>';
    } else if (kind === 'missing') {
      statusNotice.innerHTML = '<strong>登录成功，但还没有账号资料</strong>' +
        '<p>请确认 Supabase 已经执行过 <code>schema.sql</code>，并关闭了邮箱确认。</p>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-auth-logout>重新登录</button>';
    }
    var logout = statusNotice.querySelector('[data-auth-logout]');
    if (logout) logout.addEventListener('click', O.signOut);
  }

  function hideStatus() {
    if (statusNotice) statusNotice.hidden = true;
  }

  function switchTab(name) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-auth-tab') === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    loginForm.hidden = name !== 'login';
    applyForm.hidden = name !== 'apply';
    document.getElementById('authTitle').textContent = name === 'login' ? '登录' : '申请账号';
    hideError(loginError);
    hideError(applyError);
    hideStatus();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      switchTab(tab.getAttribute('data-auth-tab'));
    });
  });

  async function routeAfterProfile(profile) {
    if (!profile) {
      showStatus('missing');
      return;
    }
    if (profile.status === 'approved') {
      window.location.replace(nextUrl);
      return;
    }
    showStatus(profile.status === 'rejected' ? 'rejected' : 'pending', profile);
  }

  async function boot() {
    if (!O.configured || !client) {
      if (authCard) authCard.querySelector('.panel__body').querySelectorAll('form, .auth-tabs, .auth-foot').forEach(function (n) { n.hidden = true; });
      O.showConfigNotice(setupNotice);
      return;
    }

    var state = O.qs('state');
    var user = await O.currentUser();
    if (user) {
      var profile = null;
      try { profile = await O.getProfile(user.id); } catch (err) { profile = null; }
      if (profile && profile.status === 'approved' && state !== 'pending') {
        window.location.replace(nextUrl);
        return;
      }
      if (profile) showStatus(profile.status, profile);
      else showStatus('missing');
      return;
    }

    if (state) showStatus(state === 'rejected' ? 'rejected' : state === 'missing' ? 'missing' : 'pending', null);
    var applyId = O.qs('id');
    if (applyId) {
      document.getElementById('applyId').value = applyId;
      switchTab('apply');
    }
  }

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideError(loginError);
    var id = document.getElementById('loginId').value.trim();
    var password = document.getElementById('loginPassword').value;
    if (!/^[A-Za-z0-9_]{3,20}$/.test(id)) {
      showError(loginError, '账户 ID 只能包含英文大小写字母、数字和下划线，长度 3-20。');
      return;
    }
    if (password.length < 6) {
      showError(loginError, '密码至少需要 6 个字符。');
      return;
    }
    busy(loginBtn, '登录中…', async function () {
      var res = await client.auth.signInWithPassword({
        email: O.accountEmail(id),
        password: password
      });
      if (res.error) {
        var code = res.error.code || '';
        showError(loginError, code === 'invalid_credentials' || /invalid/i.test(res.error.message)
          ? '账户 ID 或密码不正确。'
          : res.error.message);
        return;
      }
      O.clearProfileCache();
      var profile = null;
      try { profile = await O.getProfile(res.data.user.id); } catch (err) { profile = null; }
      await routeAfterProfile(profile);
    });
  });

  applyForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideError(applyError);
    var id = document.getElementById('applyId').value.trim();
    var password = document.getElementById('applyPassword').value;
    var password2 = document.getElementById('applyPassword2').value;
    if (!/^[A-Za-z0-9_]{3,20}$/.test(id)) {
      showError(applyError, '账户 ID 只能包含英文大小写字母、数字和下划线，长度 3-20。');
      return;
    }
    if (password.length < 6) {
      showError(applyError, '密码至少需要 6 个字符。');
      return;
    }
    if (password !== password2) {
      showError(applyError, '两次输入的密码不一样。');
      return;
    }
    busy(applyBtn, '提交中…', async function () {
      var res = await client.auth.signUp({
        email: O.accountEmail(id),
        password: password,
        options: { data: { account_id: id, game_name: id } }
      });
      if (res.error) {
        var message = res.error.message || '申请没有提交成功。';
        if (/already|exists|duplicate/i.test(message)) message = '这个账户 ID 已经被使用了。';
        if (/email/i.test(message) && /confirm/i.test(message)) message = '请先在 Supabase 关闭邮箱确认。';
        showError(applyError, message);
        return;
      }
      O.clearProfileCache();
      if (!res.data.session) {
        showError(applyError, '申请已经创建，但当前没有登录会话。请确认 Supabase 已关闭 Confirm email，再回来登录。');
        return;
      }
      var profile = null;
      try { profile = await O.getProfile(res.data.user.id); } catch (err) { profile = null; }
      switchTab('login');
      showStatus('pending', profile || { account_id: id });
    });
  });

  boot();
})();
