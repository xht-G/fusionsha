(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var data = window.SGData;
    if (!data) return;

    var SET_CLASS = {
      '基础': 'basic',
      '三国杀-标准': 'sanguo-standard',
      '三国杀-军争': 'sanguo-junzhang',
      'DeadCells': 'deadcells',
      'Minecraft': 'minecraft',
      'ProjectMoon': 'projectmoon',
      'DeltaForce': 'deltaforce',
      'Meme-前现代': 'memepre',
      'Meme-后现代': 'memepost',
      'Undertale': 'undertale',
      'Vocaloid': 'vocaloid',
      '三体': 'santi',
      'CounterStrike': 'counterstrike',
      '基础事件-良性': 'event-good',
      '基础事件-恶性': 'event-bad'
    };

    var body = document.getElementById('ruleCards');
    if (body) {
      var coreCards = data.cards.filter(function (card) {
        return card.set === '基础';
      });
      body.innerHTML = coreCards.map(function (card) {
        var status = card.count ? '×' + card.count : '暂未加入';
        var setKey = SET_CLASS[card.set] || 'basic';
        var typeCls = card.type === 'basic' ? 'tag--soft' : 'tag--red';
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
