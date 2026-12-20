(function () {
  'use strict';

  var LIST = [
    { id: 'chuchu', name: '初出茅庐', color: '绿', tone: 'green', desc: '完成第一场对局' },
    { id: 'chaoyue', name: '超越生死', color: '蓝', tone: 'blue', desc: '触发【不死图腾】的效果' },
    { id: 'yimiao', name: '一秒变异', color: '紫', tone: 'purple', desc: '使用【G18】获得其他玩家的【AWM】或【六套】' },
    { id: 'heidong', name: '黑洞头', color: '红', tone: 'red', desc: '胜利时没有受到过任何伤害' },
    { id: 'diyu', name: '地狱绘图', color: '金', tone: 'gold', desc: '在一回合内召唤出超过两个特殊事件' },
    { id: 'nianzhang', name: '念张师', color: '彩', tone: 'rainbow', desc: '当【巧乐兹】与【剧烈搏动】同时生效时会立刻死亡，触发这个隐藏效果' }
  ];

  var byId = {};
  LIST.forEach(function (item) { byId[item.id] = item; });

  window.SGAchievements = {
    list: LIST,
    byId: byId,
    get: function (id) { return byId[id] || null; }
  };
})();
