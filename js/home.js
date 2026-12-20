(function () {
  'use strict';

  var O = window.SGOnline;
  var host = document.getElementById('homeLeaderboard');
  if (!host || !O) return;

  function empty(message) {
    host.innerHTML = '<div class="empty-box">' + message + '</div>';
  }

  if (!O.configured || !O.client) {
    empty('连接 Supabase 之后，这里会显示联机排行榜。<br>配置入口：<code>web/js/supabase-config.js</code>');
    return;
  }

  O.client.from('leaderboard')
    .select('id, game_name, avatar_url, elo, games, wins, pinned_achievements')
    .limit(10)
    .then(function (res) {
      if (res.error) throw res.error;
      var rows = res.data || [];
      if (!rows.length) {
        empty('还没有已审核的账号，去联机大厅申请第一个吧~');
        return;
      }
      host.innerHTML = rows.map(function (row, index) {
        return '<a class="leader-row" href="profile.html?id=' + encodeURIComponent(row.id) + '">' +
          '<span class="leader-row__rank">' + (index + 1) + '</span>' +
          O.avatarHtml({ game_name: row.game_name, avatar_url: row.avatar_url }, 'avatar avatar--xs') +
          '<span class="leader-row__name">' + O.escapeHtml(row.game_name) + '</span>' +
          O.achievementBadge(O.firstPinned(row)) +
          '<span class="leader-row__record">' + row.games + ' 局 · ' + row.wins + ' 胜</span>' +
          '<b class="leader-row__elo">' + row.elo + '</b>' +
        '</a>';
      }).join('');
    })
    .catch(function () {
      empty('排行榜读取失败，稍后刷新试试。');
    });
})();
