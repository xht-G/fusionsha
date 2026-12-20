(function () {
  'use strict';

  var RANKS = [
    { label: 'A', point: 1 },
    { label: '2', point: 2 },
    { label: '3', point: 3 },
    { label: '4', point: 4 },
    { label: '5', point: 5 },
    { label: '6', point: 6 },
    { label: '7', point: 7 },
    { label: '8', point: 8 },
    { label: '9', point: 9 },
    { label: '10', point: 10 },
    { label: 'J', point: 11 },
    { label: 'Q', point: 12 },
    { label: 'K', point: 13 }
  ];

  var SUITS = [
    { suit: '♠', color: 'black', id: 'sha', name: '杀', role: 'attack' },
    { suit: '♥', color: 'red', id: 'shan', name: '闪', role: 'dodge' },
    { suit: '♣', color: 'black', id: 'sha', name: '杀', role: 'attack' },
    { suit: '♦', color: 'red', id: 'fang', name: '防', role: 'block' }
  ];

  var basicCards = [
    {
      id: 'sha',
      name: '杀',
      type: 'basic',
      typeName: '基本牌',
      set: '基础',
      suits: ['♠', '♣'],
      sampleRank: '7',
      count: 26,
      effect: '拼点时由先手打出。点数 1–5 造成 1 点伤害，6–10 造成 2 点，J/Q/K 造成 3 点。'
    },
    {
      id: 'shan',
      name: '闪',
      type: 'basic',
      typeName: '基本牌',
      set: '基础',
      suits: ['♥'],
      sampleRank: 'Q',
      count: 13,
      effect: '拼点响应：打出点数大于当前【杀】的【闪】，免除伤害，先手可继续出【杀】。'
    },
    {
      id: 'fang',
      name: '防',
      type: 'basic',
      typeName: '基本牌',
      set: '基础',
      suits: ['♦'],
      sampleRank: '9',
      count: 13,
      effect: '拼点响应：打出点数大于当前【杀】的【防】，免除伤害并获得先手；对方可出【闪】夺回。'
    }
  ];

  var functionCards = [
    {
      id: 'wuxie',
      name: '无懈可击',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-标准',
      count: 6,
      faces: [['♠', 'J'], ['♣', 'Q'], ['♥', 'K'], ['♦', 'A'], ['♠', '7'], ['♣', '8']],
      effect: '当场上有功能牌即将生效时，你可打出此牌并令其失效。',
      saying: '当然也是可以接无懈的'
    },
    {
      id: 'guohe',
      name: '过河拆桥',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-军争',
      count: 4,
      faces: [['♠', '3'], ['♣', '4'], ['♦', '5'], ['♥', '6']],
      effect: '行动阶段，你可打出此牌，并弃置一名角色的一张牌。',
      saying: '你的牌太多了'
    },
    {
      id: 'shunshou',
      name: '顺手牵羊',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-标准',
      count: 4,
      faces: [['♠', '9'], ['♣', '10'], ['♦', 'J'], ['♥', 'Q']],
      effect: '行动阶段，你可打出此牌，并获得上家或下家的一张牌。',
      saying: '顺手的事'
    },
    {
      id: 'wuzhong',
      name: '无中生有',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-标准',
      count: 4,
      faces: [['♥', '7'], ['♥', '8'], ['♦', '7'], ['♦', '8']],
      effect: '行动阶段，你可打出此牌，摸两张功能牌。',
      saying: '再来一张'
    },
    {
      id: 'bingkai',
      name: '寒冰铠甲',
      type: 'function',
      typeName: '功能牌',
      set: 'DeadCells',
      count: 2,
      faces: [['♠', '5'], ['♣', '7']],
      effect: '拼点前打出：本次拼点中，你首次将受到伤害时，防止此伤害并获得先手；对方无法响应你随后打出的下一张牌。',
      saying: '我超，冰！',
    },
    {
      id: 'liliang',
      name: '力量药水',
      type: 'function',
      typeName: '功能牌',
      set: 'Minecraft',
      count: 2,
      faces: [['♠', '6'], ['♥', '7']],
      effect: '行动阶段打出。本回合你在拼点中造成的伤害 +1。',
      saying: '他一斧子劈了我十颗心！',
    },
    {
      id: 'gongzuotai',
      name: '工作台',
      type: 'function',
      typeName: '功能牌',
      set: 'Minecraft',
      count: 2,
      faces: [['♣', '8'], ['♦', '8']],
      effect: '行动阶段打出，弃置一张基本牌，摸取三张装备牌，随后弃置其中的两张。',
      saying: '展示动手能力',
    },
    {
      id: 'zhiliao',
      name: '治疗药水',
      type: 'function',
      typeName: '功能牌',
      set: 'Minecraft',
      count: 3,
      faces: [['♥', '3'], ['♦', '4'], ['♥', '9']],
      effect: '行动阶段时打出，回复 3 点血量。',
      saying: '瓜皮子是金子做的',
    },
    {
      id: 'dangao',
      name: '蛋糕',
      type: 'function',
      typeName: '功能牌',
      set: 'Minecraft',
      count: 2,
      faces: [['♥', 'A'], ['♦', '5']],
      effect: '行动阶段打出，回复 3 点饱食度；其他存活玩家各回复 1 点饱食度。',
      saying: '糕蛋',
    },
    {
      id: 'juren',
      name: '巨人口哨',
      type: 'function',
      typeName: '功能牌',
      set: 'DeadCells',
      count: 1,
      faces: [['♣', '4']],
      effect: '行动阶段打出。场上血量与饱食度之和最高的其他玩家受到 4 点伤害；并列时优先选择手牌最多者。',
      saying: '相信巨人的判断',
    },
    {
      id: 'tprot',
      name: 'T公司协议',
      type: 'function',
      typeName: '功能牌',
      set: 'ProjectMoon',
      count: 1,
      faces: [['♠', '7']],
      effect: '其他玩家的行动阶段开始前可打出，你立刻获得一个完整的额外回合。',
      saying: '重新开始这一天',
    },
    {
      id: 'julie',
      name: '剧烈搏动',
      type: 'function',
      typeName: '功能牌',
      set: 'ProjectMoon',
      count: 1,
      faces: [['♥', '6']],
      effect: '行动阶段打出。本回合拼点次数不限，拼点伤害 +2；其他玩家进入濒死时立即死亡。回合结束时若无人死亡，你直接死亡。',
      saying: '大心脏',
    },
    {
      id: 'eluan',
      name: '鹅卵石',
      type: 'function',
      typeName: '功能牌',
      set: 'ProjectMoon',
      count: 2,
      faces: [['♣', '9'], ['♦', '3']],
      effect: '行动阶段打出。接下来两个你的回合开始时均回复 2 点血量；效果结束前，你进入濒死时结束该效果，并弃置所有手牌与装备。',
      saying: '铁索连环',
    },
    {
      id: 'lianlian',
      name: '咱俩练练',
      type: 'function',
      typeName: '功能牌',
      set: 'DeltaForce',
      count: 1,
      faces: [['♣', '2']],
      effect: '当你成为拼点目标时，可在拼点前打出。若你最终赢得本次拼点，对方的行动阶段立即结束。',
      saying: '我们削弱了AI',
    },
    {
      id: 'dunpai',
      name: '防暴盾牌',
      type: 'function',
      typeName: '功能牌',
      set: 'DeltaForce',
      count: 2,
      faces: [['♥', '10'], ['♣', 'A']],
      effect: '拼点前打出：若你先手，对方无法响应你打出的首张【杀】；若对方先手，你声明一个点数，对方需先打出一张该点数的【杀】，否则拼点失效。',
      saying: '单三严父来了',
    },
    {
      id: 'magnum',
      name: '.338马格南',
      type: 'function',
      typeName: '功能牌',
      set: 'DeltaForce',
      count: 2,
      faces: [['♠', 'Q'], ['♠', '2']],
      effect: '行动阶段，你可弃置此牌并摸一张功能牌。装备【AWM】时，你可在拼点前打出此牌：若你赢得本次拼点，对方直接进入濒死。',
      saying: '五发压满！',
    },
    {
      id: 'qiaolezi',
      name: '巧乐兹',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-后现代',
      count: 1,
      faces: [['♥', 'K']],
      effect: '行动阶段，你可打出此牌，令自己的饱食度与血量回满；但若回合结束时你还有手牌，则你直接死亡。',
      saying: '你跑不过我你信不信'
    },
    {
      id: 'yanpai',
      name: '我要验牌',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 2,
      faces: [['♠', '3'], ['♦', '9']],
      effect: '行动阶段你可打出此牌，并展示一名玩家的所有手牌，令其弃置其中所有点数大于 10 的牌。',
      saying: '牌没有问题'
    },
    {
      id: 'pinhaofan',
      name: '拼好饭',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-后现代',
      count: 2,
      faces: [['♥', '4'], ['♣', '7']],
      effect: '行动阶段，你可打出此牌，令场上一名其他玩家与你同时回复 3 点饱食度。',
      saying: '吃饱了！'
    },
    {
      id: 'dengdua',
      name: '登dua郎',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 1,
      faces: [['♣', '10']],
      effect: '行动阶段，你可打出此牌，选择场上一名玩家观看其一张手牌。此时你可打出一张【杀】，对该玩家造成对应伤害，并获得你观看的牌。',
      saying: '让我看看！'
    },
    {
      id: 'wugao',
      name: '诬告',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-后现代',
      count: 2,
      faces: [['♠', '6'], ['♦', 'J']],
      effect: '行动阶段，你可打出此牌，指定一名玩家弃置自己所有手牌，随后摸等量的基本牌。',
      saying: '挠痒痒大作战'
    },
    {
      id: 'danshengbinggun',
      name: '单身冰棍',
      type: 'function',
      typeName: '功能牌',
      set: 'Undertale',
      count: 3,
      faces: [['♣', '3'], ['♥', '2'], ['♦', '10']],
      effect: '行动阶段，你可打出此牌，令自己回复 2 点饱食度。',
      saying: '所以最后你一个人吃了两只对吧'
    },
    {
      id: 'zhailongpaomian',
      name: '宅龙泡面',
      type: 'function',
      typeName: '功能牌',
      set: 'Undertale',
      count: 2,
      faces: [['♥', '5'], ['♠', '3']],
      effect: '行动阶段，你可打出此牌，等概率触发：泡面，回复 1 点饱食度；干吃，回复 4 点饱食度。',
      saying: '干吃也很美味'
    },
    {
      id: 'qinglvbinggun',
      name: '情侣冰棍',
      type: 'function',
      typeName: '功能牌',
      set: 'Undertale',
      count: 2,
      faces: [['♦', '10'], ['♥', '2']],
      effect: '行动阶段，你可打出此牌，令自己回复 2 点血量。随后你选择一名玩家（包括自己），将一张【单身冰棍】置入其手牌。',
      saying: '旺旺碎冰冰来的'
    },
    {
      id: 'gousheng',
      name: '狗剩',
      type: 'function',
      typeName: '功能牌',
      set: 'Undertale',
      count: 0,
      suit: '◇',
      rankLabel: '—',
      faces: [],
      effect: '不会出现在牌堆中，也无法在弃牌阶段被弃置；若只剩【狗剩】仍不满足弃牌要求，弃到只剩狗剩为止。行动阶段，若你手牌中的【狗剩】少于 8 张，你可打出此牌，再摸两张【狗剩】。不能用于整备。',
      saying: '对的这个是卡背包的，你不会没看说明吧'
    },
    {
      id: 'shenqi',
      name: '神器',
      type: 'function',
      typeName: '功能牌',
      set: 'Undertale',
      count: 2,
      faces: [['♠', '3'], ['♥', '2']],
      effect: '行动阶段，你可打出此牌，将一张【狗剩】置入任意一名玩家（包括自己）的手牌。',
      saying: '房主有神器'
    },
    {
      id: 'fanwuzi',
      name: '反物质子弹',
      type: 'function',
      typeName: '功能牌',
      set: '三体',
      count: 1,
      faces: [['♠', '8']],
      effect: '拼点前打出。本次拼点中，你打出的所有黑桃【杀】点数均 +2。',
      saying: '失去兽性，失去一切'
    },
    {
      id: 'yinlibo',
      name: '引力波天线',
      type: 'function',
      typeName: '功能牌',
      set: '三体',
      count: 2,
      faces: [['♥', '4'], ['♦', '6']],
      effect: '行动阶段打出，令场上发生一件随机特殊事件。',
      saying: '广播纪元'
    },
    {
      id: 'sixiang',
      name: '思想钢印',
      type: 'function',
      typeName: '功能牌',
      set: '三体',
      count: 2,
      faces: [['♣', '2'], ['♦', '10']],
      effect: '行动阶段打出，可选择包括你在内的任意一名玩家，本回合中某种花色的手牌均视为另一种花色。',
      saying: '水是剧毒的'
    },
    {
      id: 'heiyu',
      name: '黑域',
      type: 'function',
      typeName: '功能牌',
      set: '三体',
      count: 1,
      faces: [['♣', '9']],
      effect: '行动阶段打出。从此刻起直到你的下一个回合开始，你无法成为拼点的目标，也不能发起拼点。',
      saying: '宇宙安全声明'
    },
    {
      id: 'jingtangmu',
      name: '惊堂木',
      type: 'function',
      typeName: '功能牌',
      set: 'Vocaloid',
      count: 1,
      faces: [['♠', '10']],
      effect: '某名玩家的回合开始前，你可以打出此牌，令该回合被跳过。',
      saying: '三寸惊堂木，生死无法左右'
    },
    {
      id: 'naoshi',
      name: '脑蚀',
      type: 'function',
      typeName: '功能牌',
      set: 'Vocaloid',
      count: 2,
      faces: [['♥', '10'], ['♦', '9']],
      effect: '某名玩家的回合开始前，你可以打出此牌，令其在该回合内无法整备，也不能消耗饱食度摸牌。',
      saying: 'Brain rot もう止められない'
    },
    {
      id: 'shijian',
      name: '视奸',
      type: 'function',
      typeName: '功能牌',
      set: 'Vocaloid',
      count: 2,
      faces: [['♥', '5'], ['♦', '4']],
      effect: '某名玩家的回合开始前，你可以打出此牌，令该名玩家本回合内手牌公开。',
      saying: '見たいの きみの中'
    },
    {
      id: 'shuimubing',
      name: '水母病',
      type: 'function',
      typeName: '功能牌',
      set: 'Vocaloid',
      count: 1,
      faces: [['♣', '3']],
      effect: '行动阶段打出，令自己血量回满；本回合中你的所有行动不会被失效且不受限制，但回合结束时需要弃置所有手牌。',
      saying: '像水母脑袋，空空'
    },
    {
      id: 'youerdan',
      name: '诱饵弹',
      type: 'function',
      typeName: '功能牌',
      set: 'CounterStrike',
      count: 2,
      faces: [['♣', '6'], ['♥', '3']],
      effect: '你指定一个人，从现在起直至你的下个回合开始，所有拼点的目标只能是他。其他每名玩家回合内可以失去 1 点饱食度此限制在本回合失效。',
      saying: '滚木'
    },
    {
      id: 'shanguangdan',
      name: '闪光弹',
      type: 'function',
      typeName: '功能牌',
      set: 'CounterStrike',
      count: 2,
      faces: [['♠', 'Q'], ['♦', '3']],
      effect: '拼点前打出，若对方为先手，则你获得先手；若你为先手，则对方不可响应你打出的这张【杀】。',
      saying: '滚木'
    },
    {
      id: 'xitishi',
      name: '吸铁石',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 2,
      faces: [['♣', 'A'], ['♦', '2']],
      effect: '行动阶段你可打出此牌，令一个人向你发起拼点。',
      saying: '滚木'
    },
    {
      id: 'yingbinjiu',
      name: '迎宾酒',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 2,
      faces: [['♥', 'K'], ['♣', '5']],
      effect: '行动阶段你可打出此牌，令本回合受伤 +1，但其它回复量均 +2（饱食度回血除外）。',
      saying: '滚木'
    },
    {
      id: 'tieshankao',
      name: '铁山靠',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 2,
      faces: [['♠', '2'], ['♦', '6']],
      effect: '拼点前打出，拼点时你以杀接杀时改为让对方受一点伤害。',
      saying: '滚木'
    },
    {
      id: 'jitang',
      name: '鸡汤',
      type: 'function',
      typeName: '功能牌',
      set: 'Meme-前现代',
      count: 2,
      faces: [['♥', '6'], ['♠', '4']],
      effect: '拼点前打出，你声明此牌是否有毒。拼点结束后，该牌对失败方生效：若为毒汤，则其受 2 点真实伤害，并跳过其下个回合；否则回复两点饱食度。',
      saying: '滚木'
    },
    {
      id: 'bingliangcunduan',
      name: '兵粮寸断',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-军争',
      count: 2,
      faces: [['♠', 'K'], ['♣', '4']],
      effect: '令场上某名玩家下个回合开始时不再回复饱食度。',
      saying: '滚木'
    },
    {
      id: 'kurou',
      name: '苦肉',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-军争',
      count: 2,
      faces: [['♥', '8'], ['♣', '6']],
      effect: '扣一点血，摸四张基础牌。',
      saying: '滚木'
    },
    {
      id: 'taoyuanjieyi',
      name: '桃园结义',
      type: 'function',
      typeName: '功能牌',
      set: '三国杀-标准',
      count: 1,
      faces: [['♥', 'A']],
      effect: '全场所有人回复 2 点血，摸 2 张基础牌。',
      saying: '滚木'
    }
  ];

  var equipmentCards = [
    {
      id: 'qinggang',
      name: '青钢剑',
      type: 'equipment',
      typeName: '装备牌',
      set: '三国杀-军争',
      count: 3,
      faces: [['♠', 'A'], ['♠', '2'], ['♣', 'K']],
      effect: '拼点时令对方装备失效。',
      saying: '钢门剑'
    },
    {
      id: 'hanbing',
      name: '寒冰剑',
      type: 'equipment',
      typeName: '装备牌',
      set: '三国杀-标准',
      count: 3,
      faces: [['♠', '4'], ['♣', '5'], ['♣', '6']],
      effect: '若你赢得拼点，可选择防止最终伤害生效，改为弃置对手两张牌；对手牌数不足则少弃。',
      saying: '小时候看这集被拆得连裤衩子都不剩了'
    },
    {
      id: 'zuolian',
      name: '巨镰左爪',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeadCells',
      count: 1,
      faces: [['♦', '6']],
      effect: '可与右镰刀爪同时装备。以此爪发起拼点前须弃两张基本牌；你打出的【杀】点数至少视为 J。若本次拼点胜利，对方下个行动阶段跳过。',
      saying: '左镰伤害高',
    },
    {
      id: 'youlian',
      name: '巨镰右爪',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeadCells',
      count: 1,
      faces: [['♠', '10']],
      effect: '可与左镰刀爪同时装备；双持时每次拼点可选择使用的爪。对方不能以【防】响应，你造成的伤害 +1；本回合用过左爪则再 +1。以右爪的拼点结束后，你跳过行动阶段。',
      saying: '右镰高伤害',
    },
    {
      id: 'tujidun',
      name: '突击盾',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeadCells',
      count: 1,
      faces: [['♦', 'K']],
      effect: '你的【闪】可当作【防】使用。你打出【防】后，对方在本次拼点中不能再以【闪】响应。',
      saying: 'Man, what can I say.',
    },
    {
      id: 'zuzhou',
      name: '诅咒之刃',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeadCells',
      count: 1,
      faces: [['♣', 'K']],
      effect: '拼点中你造成的基础伤害恒为 5。你受到伤害后立刻进入濒死。',
      saying: '众神激怒了你',
    },
    {
      id: 'tuteng',
      name: '不死图腾',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Minecraft',
      count: 2,
      faces: [['♥', 'J'], ['♦', 'J']],
      effect: '你进入濒死时，弃置此牌并将血量回复至 4 点，并获得四张基础牌，一张功能牌。',
      saying: '超越生死',
    },
    {
      id: 'zhongchui',
      name: '重锤',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Minecraft',
      count: 1,
      faces: [['♠', '9']],
      effect: '某次拼点中你打出过 X 张牌，则你胜利时对对方造成的伤害额外 +X-1。',
      saying: '卑鄙的高版本玩家',
    },
    {
      id: 'shile',
      name: '失乐园',
      type: 'equipment',
      typeName: '装备牌',
      set: 'ProjectMoon',
      count: 1,
      faces: [['♦', 'Q']],
      effect: '你无法以常规方式恢复血量。受到不大于 2 点的伤害时将其吸收；大于 2 点时减免 1 点。拼点中你造成 X 点伤害后回复 X-1 点血量。当受到【直接进入濒死】词条的作用时，改为受 2 点真实伤害。',
      saying: '起来吧我的仆从，欢唱着迎接我的到来'
    },
    {
      id: 'xiaoye',
      name: '笑靥',
      type: 'equipment',
      typeName: '装备牌',
      set: 'ProjectMoon',
      count: 1,
      faces: [['♥', 'Q']],
      effect: '场上有人死亡时，你的血量回满；若该玩家由你淘汰，你的饱食度也回满。',
      saying: '那些阴森可怖的笑脸上弥漫着哀伤'
    },
    {
      id: 'modan',
      name: '魔弹',
      type: 'equipment',
      typeName: '装备牌',
      set: 'ProjectMoon',
      count: 1,
      faces: [['♠', 'K']],
      effect: '拼点时你不能以【杀】接【杀】。拼点胜利时，对目标及其后至多两名存活玩家各造成等量伤害。',
      saying: '队友杀手'
    },
    {
      id: 'awm',
      name: 'AWM',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeltaForce',
      count: 2,
      faces: [['♠', '8'], ['♦', '2']],
      effect: '本体无特殊效果；装备后，可在拼点前打出【.338马格南】。若你赢得该次拼点，对方直接进入濒死。',
      saying: '人民币武器，当然要人民币才能打'
    },
    {
      id: 'g18',
      name: 'G18',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeltaForce',
      count: 1,
      faces: [['♦', '7']],
      effect: '你拼点胜利时，获得对方装备区的一张装备牌，放入你的手牌。',
      saying: '一秒变异！'
    },
    {
      id: 'liutao',
      name: '六套',
      type: 'equipment',
      typeName: '装备牌',
      set: 'DeltaForce',
      count: 1,
      faces: [['♦', 'K']],
      effect: '你受到的每次伤害 -1（最低 0）。',
      saying: '六套！是六套！'
    },
    {
      id: 'gangguan',
      name: '钢管',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Meme-后现代',
      count: 1,
      faces: [['♣', 'J']],
      effect: '当它被弃置时，场上除你以外的所有人弃置所有基础牌。你在拼点中每打出一张【防】，对方都需要弃置一张手牌。',
      saying: '钢管落地'
    },
    {
      id: 'timi',
      name: '提米盔甲',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Undertale',
      count: 1,
      faces: [['♦', '9']],
      effect: '每个回合，你只会受到第一次伤害，此后的伤害均免疫。',
      saying: '上大鞋！'
    },
    {
      id: 'cisheng',
      name: '次声波氢弹',
      type: 'equipment',
      typeName: '装备牌',
      set: '三体',
      count: 1,
      faces: [['♠', '5']],
      effect: '你的伤害均为真实伤害，无视减伤与免疫效果；你获得被你杀死的人的所有手牌。',
      saying: '没关系的，都一样'
    },
    {
      id: 'shuidi',
      name: '水滴',
      type: 'equipment',
      typeName: '装备牌',
      set: '三体',
      count: 1,
      faces: [['♥', '6']],
      effect: '拼点时，你接牌没有点数大小限制。',
      saying: '攻击物是水滴！'
    },
    {
      id: 'jita',
      name: '无名歌者的吉他',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Vocaloid',
      count: 2,
      faces: [['♣', 'A'], ['♠', '6']],
      effect: '你在拼点中胜利时，可弃置自己手牌中点数和不小于 16 的任意张牌，令场上发生一件特殊事件。',
      saying: '用这双手，拨出残缺染了锈迹的弦音'
    },
    {
      id: 'langyabang',
      name: '狼牙棒',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Vocaloid',
      count: 1,
      faces: [['♥', '2']],
      effect: '在你的回合中，其他玩家打出的功能牌均失效。',
      saying: '如果风降临在春天，请与我相见'
    },
    {
      id: 'nugefu',
      name: '内格夫',
      type: 'equipment',
      typeName: '装备牌',
      set: 'CounterStrike',
      count: 1,
      faces: [['♠', 'K']],
      effect: '你可选择让自己下回合无法拼点，本回合所有基础牌均可当【杀】打出。',
      saying: '滚木'
    },
    {
      id: 'chaidanqi',
      name: '拆弹器',
      type: 'equipment',
      typeName: '装备牌',
      set: 'CounterStrike',
      count: 1,
      faces: [['♣', 'Q']],
      effect: '当有功能牌即将生效时，你可弃置点数之和至少为 13 的一个基础牌集合，令其失效。',
      saying: '滚木'
    },
    {
      id: 'shamozhiying',
      name: '沙漠之鹰',
      type: 'equipment',
      typeName: '装备牌',
      set: 'CounterStrike',
      count: 1,
      faces: [['♠', 'J']],
      effect: '你 1~10 的【杀】均只有 1 点伤害，但 JQK 有 5 点伤害。拼点时不能使打出的牌连续两张都是【杀】。',
      saying: '滚木'
    },
    {
      id: 'dianjiqiang',
      name: '电击枪',
      type: 'equipment',
      typeName: '装备牌',
      set: 'CounterStrike',
      count: 1,
      faces: [['♦', 'A']],
      effect: '拼点前打出，拼点时你只能使用一张杀；若你拼点胜利，则令对方进入濒死，并可弃置其装备或所有非基础手牌。',
      saying: '滚木'
    },
    {
      id: 'dayun',
      name: '大运',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Meme-后现代',
      count: 1,
      faces: [['♣', 'K']],
      effect: '拼点胜利时，你可选择令你造成的最终基础伤害为 X（X = W/4，向下取整），W 为你当前手牌权重，随后弃置权重和至少为 X 的一些牌。',
      saying: '滚木'
    },
    {
      id: 'wodedaodun',
      name: '我的刀盾',
      type: 'equipment',
      typeName: '装备牌',
      set: 'Meme-后现代',
      count: 1,
      faces: [['♦', '8']],
      effect: '拼点打出【防】后，你可选择视为立刻打出一张等点数的【杀】。',
      saying: '滚木'
    },
    {
      id: 'renwangdun',
      name: '仁王盾',
      type: 'equipment',
      typeName: '装备牌',
      set: '三国杀-军争',
      count: 1,
      faces: [['♣', '10']],
      effect: '拼点时，对方不能打出梅花【杀】。',
      saying: '滚木'
    },
    {
      id: 'muniuluma',
      name: '木牛流马',
      type: 'equipment',
      typeName: '装备牌',
      set: '三国杀-军争',
      count: 1,
      faces: [['♦', '5']],
      effect: '你的弃牌权重上限增加 2X，X为你的饱食度。',
      saying: '滚木'
    },
    {
      id: 'zhugelianu',
      name: '诸葛连弩',
      type: 'equipment',
      typeName: '装备牌',
      set: '三国杀-标准',
      count: 1,
      faces: [['♣', 'A']],
      effect: '你每回合对每名玩家拼点次数上限 +1。',
      saying: '滚木'
    }
  ];

  var eventCards = [
    {
      id: 'fengrao',
      name: '丰饶',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮。每名玩家回合开始时饱食度回复量 +1；通过扣除饱食度摸牌不再有次数限制；期间没有弃牌阶段。'
    },
    {
      id: 'qinshi',
      name: '侵蚀',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮。当有玩家打出功能牌或发起拼点时，其扣除一点血量上限，若归零则直接死亡；事件结束后上限恢复。'
    },
    {
      id: 'zhian',
      name: '治安',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮。期间不能进行拼点。'
    },
    {
      id: 'wenyi',
      name: '瘟疫',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮。每名玩家回合开始时扣除一点血量；期间进入濒死的玩家直接死亡。'
    },
    {
      id: 'cibao',
      name: '磁暴',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮。场上所有装备牌失效；期间打出的所有功能牌失效。'
    },
    {
      id: 'jihuang',
      name: '饥荒',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮。玩家回合开始时不再有饱食度回复。'
    },
    {
      id: 'facai',
      name: '发财',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮，回合开始时摸两张基础牌。'
    },
    {
      id: 'wuzhuang',
      name: '武装',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮，回合开始时，从牌堆摸一张装备。'
    },
    {
      id: 'chongzai',
      name: '虫灾',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-良性',
      count: 0,
      rounds: 2,
      durationLabel: '持续两轮',
      suit: '◇',
      rankLabel: '2轮',
      effect: '持续两轮，弃牌阶段，你的权重上限变为原本的一半。'
    },
    {
      id: 'dizhen',
      name: '地震',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮，回合结束时，玩家会随机失去一些手牌，与自己的装备。'
    },
    {
      id: 'benghuai',
      name: '崩坏',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮，当有人打出牌时，该牌会随机变成一张同类型的牌；若不合法，则视为不操作。'
    },
    {
      id: 'baoluan',
      name: '暴乱',
      type: 'event',
      typeName: '特殊事件',
      set: '基础事件-恶性',
      count: 0,
      rounds: 1,
      durationLabel: '持续一轮',
      suit: '◇',
      rankLabel: '1轮',
      effect: '持续一轮，拼点次数无限制。'
    }
  ];

  var TYPE_LABEL = { basic: '基本牌', function: '功能牌', equipment: '装备牌', event: '特殊事件' };

  var cards = basicCards.concat(functionCards, equipmentCards, eventCards);
  var basicDeckSize = 52;
  var functionDeckSize = functionCards.reduce(function (sum, c) { return sum + c.count; }, 0);
  var equipmentDeckSize = equipmentCards.reduce(function (sum, c) { return sum + c.count; }, 0);
  var deckSize = basicDeckSize + functionDeckSize + equipmentDeckSize;
  var handSize = 4;
  var handLimit = 6;
  var maxHp = 6;
  var maxSatiety = 6;

  function isRedSuit(suit) {
    return suit === '♥' || suit === '♦';
  }

  function pointForRank(rankLabel) {
    var found = RANKS.find(function (r) { return r.label === rankLabel; });
    return found ? found.point : 0;
  }

  function damageForPoint(point) {
    if (point <= 0) return 0;
    if (point <= 5) return 1;
    if (point <= 10) return 2;
    return 3;
  }

  function cardBadge(card) {
    if (card.type === 'event') return '事件';
    if (card.id === 'sha') return damageForPoint(card.point || pointForRank(card.rankLabel || card.sampleRank)) + ' 伤';
    if (card.id === 'shan') return '免伤';
    if (card.id === 'fang') return '夺先';
    if (card.id === 'wuxie') return '反制';
    if (card.id === 'guohe') return '拆牌';
    if (card.id === 'shunshou') return '取牌';
    if (card.id === 'wuzhong') return '摸牌';
    if (card.id === 'qinggang') return '封械';
    if (card.id === 'hanbing') return '弃牌';
    if (card.id === 'bingkai') return '挡伤';
    if (card.id === 'zuolian') return '封行';
    if (card.id === 'youlian') return '增伤';
    if (card.id === 'tujidun') return '闪化防';
    if (card.id === 'zuzhou') return '5 伤';
    if (card.id === 'tuteng') return '免死';
    if (card.id === 'zhongchui') return '增伤';
    if (card.id === 'liliang') return '增伤';
    if (card.id === 'gongzuotai') return '换装';
    if (card.id === 'zhiliao') return '回血';
    if (card.id === 'dangao') return '饱食';
    if (card.id === 'qiaolezi') return '回满';
    if (card.id === 'yanpai') return '看牌';
    if (card.id === 'pinhaofan') return '饱食';
    if (card.id === 'dengdua') return '夺牌';
    if (card.id === 'wugao') return '换牌';
    if (card.id === 'gangguan') return '弃基础';
    if (card.id === 'danshengbinggun') return '饱食';
    if (card.id === 'zhailongpaomian') return '随机';
    if (card.id === 'qinglvbinggun') return '回血';
    if (card.id === 'gousheng') return '自摸';
    if (card.id === 'shenqi') return '塞牌';
    if (card.id === 'timi') return '免伤';
    if (card.id === 'fanwuzi') return '点数+2';
    if (card.id === 'yinlibo') return '事件';
    if (card.id === 'sixiang') return '换花色';
    if (card.id === 'heiyu') return '免战';
    if (card.id === 'cisheng') return '真伤';
    if (card.id === 'shuidi') return '无限制';
    if (card.id === 'jingtangmu') return '跳回合';
    if (card.id === 'naoshi') return '封锁';
    if (card.id === 'shijian') return '明牌';
    if (card.id === 'shuimubing') return '回满';
    if (card.id === 'jita') return '触发事件';
    if (card.id === 'langyabang') return '封功能';
    if (card.id === 'youerdan') return '诱饵';
    if (card.id === 'shanguangdan') return '夺先';
    if (card.id === 'xitishi') return '强制拼点';
    if (card.id === 'yingbinjiu') return '增伤';
    if (card.id === 'tieshankao') return '反伤';
    if (card.id === 'jitang') return '毒汤';
    if (card.id === 'bingliangcunduan') return '断粮';
    if (card.id === 'kurou') return '卖血';
    if (card.id === 'taoyuanjieyi') return '结义';
    if (card.id === 'nugefu') return '万杀';
    if (card.id === 'chaidanqi') return '拆弹';
    if (card.id === 'shamozhiying') return '重狙';
    if (card.id === 'dianjiqiang') return '电击';
    if (card.id === 'dayun') return '重卡';
    if (card.id === 'wodedaodun') return '盾反';
    if (card.id === 'renwangdun') return '禁梅杀';
    if (card.id === 'muniuluma') return '扩上限';
    if (card.id === 'zhugelianu') return '连弩';
    return '';
  }

  function cardFace(card, rank) {
    var suit = card.suit || (card.suits && card.suits[0]) || (card.faces && card.faces[0] && card.faces[0][0]) || '◇';
    var rankText = card.rankLabel || rank || card.sampleRank || (card.faces && card.faces[0] && card.faces[0][1]) || '—';
    var long = card.name.length > 2 ? ' pcard--long' : '';
    var badge = cardBadge(card);
    return (
      '<div class="pcard pcard--' + card.type + ' pcard--' + card.id + long + '" data-suit="' + (isRedSuit(suit) ? 'red' : 'black') + '" title="' + card.effect + '">' +
        '<span class="pcard__corner"><b>' + suit + '</b><i>' + rankText + '</i></span>' +
        (badge ? '<span class="pcard__badge">' + badge + '</span>' : '') +
        '<span class="pcard__name">' + card.name + '</span>' +
        '<span class="pcard__kind">' + card.typeName + '</span>' +
      '</div>'
    );
  }

  function cardBack(type) {
    var tone = type === 'function' || type === 'equipment' ? type : 'basic';
    return '<span class="card-back card-back--' + tone + '" aria-hidden="true"></span>';
  }

  window.SGData = {
    cards: cards,
    basicCards: basicCards,
    functionCards: functionCards,
    equipmentCards: equipmentCards,
    eventCards: eventCards,
    deckSize: deckSize,
    basicDeckSize: basicDeckSize,
    functionDeckSize: functionDeckSize,
    equipmentDeckSize: equipmentDeckSize,
    handSize: handSize,
    handLimit: handLimit,
    maxHp: maxHp,
    maxSatiety: maxSatiety,
    RANKS: RANKS,
    SUITS: SUITS,
    TYPE_LABEL: TYPE_LABEL,
    isRedSuit: isRedSuit,
    pointForRank: pointForRank,
    damageForPoint: damageForPoint,
    cardFace: cardFace,
    cardBack: cardBack
  };
})();
