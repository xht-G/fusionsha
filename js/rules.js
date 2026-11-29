(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var data = window.SGData;
    if (!data) return;

    var SET_CLASS = {
      '基础': 'basic',
      '三国杀': 'sanguo',
      'DeadCells': 'deadcells',
      'Minecraft': 'minecraft',
      'ProjectMoon': 'projectmoon',
      'DeltaForce': 'deltaforce',
      'Meme': 'meme',
      'Undertale': 'undertale',
      'Vocaloid': 'vocaloid',
      '三体': 'santi',
      '基础事件-1': 'event'
    };

    var body = document.getElementById('ruleCards');
    if (body) {
      body.innerHTML = data.cards.map(function (card) {
        var status = card.type === 'event'
          ? (card.durationLabel || (card.rounds + ' 轮'))
          : card.id === 'gousheng' ? '特殊获取' : (card.count ? '×' + card.count : '暂未加入');
        var setKey = SET_CLASS[card.set] || 'basic';
        var typeCls = card.type === 'basic' ? 'tag--soft' : (card.type === 'event' ? 'tag--gold' : 'tag--red');
        return (
          '<tr>' +
            '<td class="rule-table__name">' + card.name + '</td>' +
            '<td><span class="tag tag--set tag--set-' + setKey + '">' + card.set + '</span></td>' +
            '<td class="rule-table__type"><span class="tag ' + typeCls + '">' + card.typeName + '</span></td>' +
            '<td>' + status + '</td>' +
            '<td>' + card.effect + '</td>' +
          '</tr>'
        );
      }).join('');
    }
  });
})();
