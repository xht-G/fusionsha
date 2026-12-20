export const MAX_HP = 6;
export const MAX_SATIETY = 6;
export const DISCARD_BASE_WEIGHT = 6;
export const TURN_MS = 25000;

export type AchievementId = 'chuchu' | 'chaoyue' | 'yimiao' | 'heidong' | 'diyu' | 'nianzhang';
export const ACHIEVEMENT_NAMES: Record<AchievementId, string> = {
  chuchu: '初出茅庐',
  chaoyue: '超越生死',
  yimiao: '一秒变异',
  heidong: '黑洞头',
  diyu: '地狱绘图',
  nianzhang: '念张师'
};

export type Suit = '♠' | '♥' | '♣' | '♦' | '◇';
export type BasicId = 'sha' | 'shan' | 'fang';
export type FunctionId =
  | 'wuxie' | 'guohe' | 'shunshou' | 'wuzhong'
  | 'bingkai' | 'liliang' | 'gongzuotai' | 'zhiliao' | 'dangao' | 'juren'
  | 'tprot' | 'julie' | 'eluan'
  | 'lianlian' | 'dunpai' | 'magnum'
  | 'qiaolezi' | 'yanpai' | 'pinhaofan' | 'dengdua' | 'wugao'
  | 'danshengbinggun' | 'zhailongpaomian' | 'qinglvbinggun' | 'gousheng' | 'shenqi'
  | 'fanwuzi' | 'yinlibo' | 'sixiang' | 'heiyu'
  | 'jingtangmu' | 'naoshi' | 'shijian' | 'shuimubing'
  | 'youerdan' | 'shanguangdan' | 'xitishi' | 'yingbinjiu' | 'tieshankao' | 'jitang'
  | 'bingliangcunduan' | 'kurou' | 'taoyuanjieyi';
export type EquipId =
  | 'qinggang' | 'hanbing' | 'zuolian' | 'youlian' | 'tujidun' | 'zuzhou'
  | 'tuteng' | 'zhongchui' | 'shile' | 'xiaoye' | 'modan' | 'awm' | 'g18'
  | 'liutao' | 'gangguan' | 'timi' | 'cisheng' | 'shuidi' | 'jita' | 'langyabang'
  | 'nugefu' | 'chaidanqi' | 'shamozhiying' | 'dianjiqiang' | 'dayun' | 'wodedaodun'
  | 'renwangdun' | 'muniuluma' | 'zhugelianu';
export type CardId = BasicId | FunctionId | EquipId;
export type CardType = 'basic' | 'function' | 'equipment';

export interface Card {
  uid: string;
  id: CardId;
  name: string;
  type: CardType;
  suit: Suit;
  rankLabel: string;
  point: number;
  token?: boolean;
}

export interface Player {
  id: string;
  accountId: string;
  name: string;
  isBot?: boolean;
  seat: number;
  hp: number;
  maxHp: number;
  erosionLoss: number;
  satiety: number;
  hand: Card[];
  alive: boolean;
  drawsUsed: number;
  duelsUsed: number;
  dueled: number[];
  placement: number | null;
  duelDamageBonus: number;
  skipWholeTurn: boolean;
  noCraftNoSatDraw: boolean;
  revealHandTurn: boolean;
  blackDomain: boolean;
  suitMap: [Suit, Suit] | null;
  pebbleTurns: number;
  sweetCurse: boolean;
  jelly: boolean;
  frenzy: boolean;
  frenzyDeaths: number;
  equipment: Card | null;
  offhand: Card | null;
  usedLeftThisTurn: boolean;
  skipNextPlay: boolean;
  timiTurn: number;
  nugefuAsSha: boolean;
  duelBanNext: boolean;
  duelBanTurn: boolean;
  healBonus: number;
  hurtBonus: number;
  satietyBonus: number;
  noSatNextTurn: boolean;
  avatarUrl: string | null;
  achievements: string[];
  damageTaken: number;
  summonedSeq: number;
  summonedCount: number;
}

export interface Duel {
  lead: number;
  follow: number;
  attack: Card;
  reply: Card | null;
  chain: number;
  revealed: boolean;
  preRole: 'follow' | 'lead' | 'done';
  preDeclined: Record<string, boolean>;
  preCount: Record<string, number>;
  iceShield: Record<string, boolean>;
  noResponseBy: number | null;
  practiceBy: number | null;
  magnumBy: number | null;
  antimatterBy: number | null;
  weapon: 'zuolian' | 'youlian' | null;
  weaponOwner: number | null;
  weaponChosen: boolean;
  noShan: boolean;
  played: Record<string, number>;
  taxedFang: string | null;
  lastWasSha: boolean;
  shaCount: Record<string, number>;
  tieshanBy: number | null;
  soupBy: number | null;
  soupPoison: boolean;
  flashSwapBy: number | null;
  dayunAsked: boolean;
  dayunX: number | null;
  dayunFrozen: boolean;
}

export type Pending =
  | { type: 'respond'; player: number; forced: boolean }
  | { type: 'continue'; player: number; threshold: number }
  | { type: 'retake'; player: number; threshold: number }
  | { type: 'preDuel'; player: number; role: 'follow' | 'lead'; options: string[]; pointRequired: boolean }
  | { type: 'preTurn'; player: number; target: number }
  | { type: 'extra'; player: number }
  | { type: 'nullify'; player: number; cardName: string; nullified: boolean }
  | { type: 'pickCard'; player: number; target: number; mode: 'discard' | 'steal'; cardId: FunctionId }
  | { type: 'gongzuotai'; player: number; options: string[]; stage: 'basic' | 'discard'; need?: number }
  | { type: 'sixiang'; player: number; target: number }
  | { type: 'dengdua'; player: number; target: number; viewedUid: string; options: string[] }
  | { type: 'dying'; player: number; canHeal: boolean; source: number | null; foe?: number | null }
  | { type: 'discard'; player: number; limit: number }
  | { type: 'weapon'; player: number; options: Array<'zuolian' | 'youlian'>; basics: string[] }
  | { type: 'tax'; player: number; then: 'respond' | 'fang' }
  | { type: 'hanbing'; player: number; target: number; need: number; picked: string[] }
  | { type: 'guitar'; player: number; options: string[] }
  | { type: 'convert'; player: number; options: string[] }
  | { type: 'defuse'; player: number; cardName: string; options: string[] }
  | { type: 'taser'; player: number; target: number }
  | { type: 'daodun'; player: number; point: number; suit: Suit; rankLabel: string }
  | { type: 'dayun'; player: number; x: number; options: string[] };

export interface GameLog {
  at: string;
  text: string;
}

export type EventId = 'fengrao' | 'qinshi' | 'zhian' | 'wenyi' | 'cibao' | 'jihuang'
  | 'dizhen' | 'benghuai' | 'baoluan' | 'facai' | 'wuzhuang' | 'chongzai';

export interface EventState {
  id: EventId;
  name: string;
  expiresRound: number;
}

export interface Resolution {
  kind: 'function' | 'preTurn';
  card: Card;
  owner: number;
  target: number | null;
  nullified: boolean;
  nullifyFrom: number;
  asked: number[];
  defuseAsked: number[];
  steps: number;
}

export type ResumeKind = 'play' | 'endTurn' | 'preTurn';

export interface RevealState {
  seat: number;
  cards: Card[];
}

export interface TurnInterrupt {
  seat: number;
  extraSeats: number[];
  prev: TurnInterrupt | null;
}

export interface GameState {
  mode: 'function';
  players: Player[];
  basicDeck: Card[];
  functionDeck: Card[];
  equipmentDeck: Card[];
  discard: Card[];
  turn: number;
  round: number;
  turnSeq: number;
  phase: 'starting' | 'play' | 'respond' | 'discard' | 'over';
  duel: Duel | null;
  pending: Pending | null;
  resolution: Resolution | null;
  resume: ResumeKind;
  deadline: string | null;
  log: GameLog[];
  winnerId: string | null;
  startedAt: string;
  tokenSeq: number;
  reveal: RevealState | null;
  preTurnSeats: number[] | null;
  extraSeats: number[] | null;
  interrupt: TurnInterrupt | null;
  events: EventState[];
  turnStartEventsSeq: number;
  settings: { naturalEvents: boolean; eventChance: number; truce: boolean; truceRounds: number };
  deferredGuitar: { seat: number; other: number } | null;
  bait: { seat: number; owner: number } | null;
  baitOffTurn: number;
}

export interface Move {
  type:
    | 'heal' | 'draw' | 'craft' | 'duel' | 'respond' | 'continue' | 'retake'
    | 'discard' | 'end' | 'timeout'
    | 'playFunction' | 'nullify' | 'preDuel' | 'preTurn' | 'extra'
    | 'pickCard' | 'gongzuotai' | 'sixiang' | 'dengdua' | 'dying'
    | 'equip' | 'weapon' | 'tax' | 'hanbing' | 'guitar' | 'convert'
    | 'defuse' | 'taser' | 'daodun' | 'dayun' | 'baitOff';
  cardUid?: string;
  cardUids?: string[];
  targetSeat?: number;
  use?: boolean;
  point?: number;
  index?: number;
  suitFrom?: Suit;
  suitTo?: Suit;
  action?: 'heal' | 'giveup' | 'equip' | 'hand' | 'pass';
  weapon?: 'zuolian' | 'youlian' | null;
  slot?: 'equipment' | 'offhand';
  entry?: string;
  poison?: boolean;
}

const RANKS: Array<[string, number]> = [
  ['A', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7],
  ['8', 8], ['9', 9], ['10', 10], ['J', 11], ['Q', 12], ['K', 13]
];
const POINT_OF: Record<string, number> = {};
for (const [label, point] of RANKS) POINT_OF[label] = point;

const BASIC_SUITS: Array<[Suit, BasicId, string]> = [
  ['♠', 'sha', '杀'],
  ['♥', 'shan', '闪'],
  ['♣', 'sha', '杀'],
  ['♦', 'fang', '防']
];

interface FunctionDef {
  id: FunctionId;
  name: string;
  faces: Array<[Suit, string]>;
}

const FUNCTION_DEFS: FunctionDef[] = [
  { id: 'wuxie', name: '无懈可击', faces: [['♠', 'J'], ['♣', 'Q'], ['♥', 'K'], ['♦', 'A'], ['♠', '7'], ['♣', '8']] },
  { id: 'guohe', name: '过河拆桥', faces: [['♠', '3'], ['♣', '4'], ['♦', '5'], ['♥', '6']] },
  { id: 'shunshou', name: '顺手牵羊', faces: [['♠', '9'], ['♣', '10'], ['♦', 'J'], ['♥', 'Q']] },
  { id: 'wuzhong', name: '无中生有', faces: [['♥', '7'], ['♥', '8'], ['♦', '7'], ['♦', '8']] },
  { id: 'bingkai', name: '寒冰铠甲', faces: [['♠', '5'], ['♣', '7']] },
  { id: 'liliang', name: '力量药水', faces: [['♠', '6'], ['♥', '7']] },
  { id: 'gongzuotai', name: '工作台', faces: [['♣', '8'], ['♦', '8']] },
  { id: 'zhiliao', name: '治疗药水', faces: [['♥', '3'], ['♦', '4'], ['♥', '9']] },
  { id: 'dangao', name: '蛋糕', faces: [['♥', 'A'], ['♦', '5']] },
  { id: 'juren', name: '巨人口哨', faces: [['♣', '4']] },
  { id: 'tprot', name: 'T公司协议', faces: [['♠', '7']] },
  { id: 'julie', name: '剧烈搏动', faces: [['♥', '6']] },
  { id: 'eluan', name: '鹅卵石', faces: [['♣', '9'], ['♦', '3']] },
  { id: 'lianlian', name: '咱俩练练', faces: [['♣', '2']] },
  { id: 'dunpai', name: '防暴盾牌', faces: [['♥', '10'], ['♣', 'A']] },
  { id: 'magnum', name: '.338马格南', faces: [['♠', 'Q'], ['♠', '2']] },
  { id: 'qiaolezi', name: '巧乐兹', faces: [['♥', 'K']] },
  { id: 'yanpai', name: '我要验牌', faces: [['♠', '3'], ['♦', '9']] },
  { id: 'pinhaofan', name: '拼好饭', faces: [['♥', '4'], ['♣', '7']] },
  { id: 'dengdua', name: '登dua郎', faces: [['♣', '10']] },
  { id: 'wugao', name: '诬告', faces: [['♠', '6'], ['♦', 'J']] },
  { id: 'danshengbinggun', name: '单身冰棍', faces: [['♣', '3'], ['♥', '2'], ['♦', '10']] },
  { id: 'zhailongpaomian', name: '宅龙泡面', faces: [['♥', '5'], ['♠', '3']] },
  { id: 'qinglvbinggun', name: '情侣冰棍', faces: [['♦', '10'], ['♥', '2']] },
  { id: 'gousheng', name: '狗剩', faces: [] },
  { id: 'shenqi', name: '神器', faces: [['♠', '3'], ['♥', '2']] },
  { id: 'fanwuzi', name: '反物质子弹', faces: [['♠', '8']] },
  { id: 'yinlibo', name: '引力波天线', faces: [['♥', '4'], ['♦', '6']] },
  { id: 'sixiang', name: '思想钢印', faces: [['♣', '2'], ['♦', '10']] },
  { id: 'heiyu', name: '黑域', faces: [['♣', '9']] },
  { id: 'jingtangmu', name: '惊堂木', faces: [['♠', '10']] },
  { id: 'naoshi', name: '脑蚀', faces: [['♥', '10'], ['♦', '9']] },
  { id: 'shijian', name: '视奸', faces: [['♥', '5'], ['♦', '4']] },
  { id: 'shuimubing', name: '水母病', faces: [['♣', '3']] },
  { id: 'youerdan', name: '诱饵弹', faces: [['♣', '6'], ['♥', '3']] },
  { id: 'shanguangdan', name: '闪光弹', faces: [['♠', 'Q'], ['♦', '3']] },
  { id: 'xitishi', name: '吸铁石', faces: [['♣', 'A'], ['♦', '2']] },
  { id: 'yingbinjiu', name: '迎宾酒', faces: [['♥', 'K'], ['♣', '5']] },
  { id: 'tieshankao', name: '铁山靠', faces: [['♠', '2'], ['♦', '6']] },
  { id: 'jitang', name: '鸡汤', faces: [['♥', '6'], ['♠', '4']] },
  { id: 'bingliangcunduan', name: '兵粮寸断', faces: [['♠', 'K'], ['♣', '4']] },
  { id: 'kurou', name: '苦肉', faces: [['♥', '8'], ['♣', '6']] },
  { id: 'taoyuanjieyi', name: '桃园结义', faces: [['♥', 'A']] }
];

const FUNCTION_BY_ID: Record<string, FunctionDef> = {};
for (const def of FUNCTION_DEFS) FUNCTION_BY_ID[def.id] = def;

interface EquipDef {
  id: EquipId;
  name: string;
  faces: Array<[Suit, string]>;
}

const EQUIP_DEFS: EquipDef[] = [
  { id: 'qinggang', name: '青钢剑', faces: [['♠', 'A'], ['♠', '2'], ['♣', 'K']] },
  { id: 'hanbing', name: '寒冰剑', faces: [['♠', '4'], ['♣', '5'], ['♣', '6']] },
  { id: 'zuolian', name: '巨镰左爪', faces: [['♦', '6']] },
  { id: 'youlian', name: '巨镰右爪', faces: [['♠', '10']] },
  { id: 'tujidun', name: '突击盾', faces: [['♦', 'K']] },
  { id: 'zuzhou', name: '诅咒之刃', faces: [['♣', 'K']] },
  { id: 'tuteng', name: '不死图腾', faces: [['♥', 'J'], ['♦', 'J']] },
  { id: 'zhongchui', name: '重锤', faces: [['♠', '9']] },
  { id: 'shile', name: '失乐园', faces: [['♦', 'Q']] },
  { id: 'xiaoye', name: '笑靥', faces: [['♥', 'Q']] },
  { id: 'modan', name: '魔弹', faces: [['♠', 'K']] },
  { id: 'awm', name: 'AWM', faces: [['♠', '8'], ['♦', '2']] },
  { id: 'g18', name: 'G18', faces: [['♦', '7']] },
  { id: 'liutao', name: '六套', faces: [['♦', 'K']] },
  { id: 'gangguan', name: '钢管', faces: [['♣', 'J']] },
  { id: 'timi', name: '提米盔甲', faces: [['♦', '9']] },
  { id: 'cisheng', name: '次声波氢弹', faces: [['♠', '5']] },
  { id: 'shuidi', name: '水滴', faces: [['♥', '6']] },
  { id: 'jita', name: '无名歌者的吉他', faces: [['♣', 'A'], ['♠', '6']] },
  { id: 'langyabang', name: '狼牙棒', faces: [['♥', '2']] },
  { id: 'nugefu', name: '内格夫', faces: [['♠', 'K']] },
  { id: 'chaidanqi', name: '拆弹器', faces: [['♣', 'Q']] },
  { id: 'shamozhiying', name: '沙漠之鹰', faces: [['♠', 'J']] },
  { id: 'dianjiqiang', name: '电击枪', faces: [['♦', 'A']] },
  { id: 'dayun', name: '大运', faces: [['♣', 'K']] },
  { id: 'wodedaodun', name: '我的刀盾', faces: [['♦', '8']] },
  { id: 'renwangdun', name: '仁王盾', faces: [['♣', '10']] },
  { id: 'muniuluma', name: '木牛流马', faces: [['♦', '5']] },
  { id: 'zhugelianu', name: '诸葛连弩', faces: [['♣', 'A']] }
];

const EQUIP_BY_ID: Record<string, EquipDef> = {};
for (const def of EQUIP_DEFS) EQUIP_BY_ID[def.id] = def;

const CLAW_IDS: EquipId[] = ['zuolian', 'youlian'];

const PRE_TURN_IDS: FunctionId[] = ['jingtangmu', 'naoshi', 'shijian'];
const PRE_DUEL_ANY: FunctionId[] = ['bingkai', 'dunpai', 'fanwuzi', 'magnum', 'shanguangdan', 'tieshankao', 'jitang'];
const PRE_DUEL_ONLY_IDS: FunctionId[] = ['bingkai', 'dunpai', 'fanwuzi', 'lianlian', 'shanguangdan', 'tieshankao', 'jitang'];
const SELF_SERVE: FunctionId[] = [
  'wuzhong', 'liliang', 'gongzuotai', 'zhiliao', 'dangao', 'juren', 'julie',
  'eluan', 'magnum', 'qiaolezi', 'heiyu', 'yinlibo', 'danshengbinggun',
  'zhailongpaomian', 'gousheng', 'shuimubing', 'yingbinjiu', 'kurou', 'taoyuanjieyi'
];
const TARGET_ANY_ALIVE: FunctionId[] = ['qinglvbinggun', 'shenqi', 'sixiang', 'bingliangcunduan'];
const TARGET_OTHER: FunctionId[] = ['guohe', 'shunshou', 'yanpai', 'dengdua', 'wugao', 'pinhaofan', 'youerdan', 'xitishi'];

const SUIT_PAIRS: Array<[Suit, Suit]> = [
  ['♠', '♥'], ['♠', '♦'], ['♣', '♥'], ['♣', '♦'], ['♥', '♦'], ['♦', '♠']
];

const EVENT_DEFS: Record<EventId, { name: string; rounds: number; effect: string }> = {
  fengrao: {
    name: '丰饶',
    rounds: 1,
    effect: '每名玩家回合开始时饱食度回复量 +1；通过扣除饱食度摸牌不再有次数限制；期间没有弃牌阶段'
  },
  qinshi: {
    name: '侵蚀',
    rounds: 2,
    effect: '当有玩家打出功能牌或发起拼点时扣除 1 点血量上限，归零则直接死亡；事件结束后上限恢复'
  },
  zhian: { name: '治安', rounds: 2, effect: '期间不能进行拼点' },
  wenyi: { name: '瘟疫', rounds: 1, effect: '每名玩家回合开始时扣除 1 点血量；期间进入濒死的玩家直接死亡' },
  cibao: { name: '磁暴', rounds: 2, effect: '场上所有装备牌失效；期间打出的所有功能牌失效' },
  jihuang: { name: '饥荒', rounds: 2, effect: '玩家回合开始时不再有饱食度回复' },
  facai: { name: '发财', rounds: 2, effect: '回合开始时摸两张基础牌' },
  wuzhuang: { name: '武装', rounds: 1, effect: '回合开始时从牌堆摸一张装备' },
  chongzai: { name: '虫灾', rounds: 2, effect: '弃牌阶段，手牌权重上限变为原本的一半' },
  dizhen: { name: '地震', rounds: 1, effect: '回合结束时，玩家随机失去一些手牌与自己的装备' },
  benghuai: { name: '崩坏', rounds: 1, effect: '当有人打出牌时，该牌随机变成一张同类型的牌；若不合法，则视为不操作' },
  baoluan: { name: '暴乱', rounds: 1, effect: '拼点次数无限制' }
};
const EVENT_POOL: EventId[] = [
  'fengrao', 'qinshi', 'zhian', 'wenyi', 'cibao', 'jihuang',
  'facai', 'wuzhuang', 'chongzai', 'dizhen', 'benghuai', 'baoluan'
];
const DEFAULT_EVENT_CHANCE = 0.03;

export function damageForPoint(point: number): number {
  if (point <= 0) return 0;
  if (point <= 5) return 1;
  if (point <= 10) return 2;
  return 3;
}

function nowIso(): string {
  return new Date().toISOString();
}

function deadlineIso(): string {
  return new Date(Date.now() + TURN_MS).toISOString();
}

function shuffle<T>(input: T[]): T[] {
  const list = input.slice();
  const random = new Uint32Array(1);
  for (let i = list.length - 1; i > 0; i -= 1) {
    crypto.getRandomValues(random);
    const j = random[0] % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function pickRandom<T>(list: T[]): T | null {
  if (!list.length) return null;
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  return list[random[0] % list.length] || null;
}

function buildBasicDeck(): Card[] {
  const cards: Card[] = [];
  for (const [suit, id, name] of BASIC_SUITS) {
    for (const [rankLabel, point] of RANKS) {
      cards.push({
        uid: `basic-${suit}-${rankLabel}-${id}`,
        id,
        name,
        type: 'basic',
        suit,
        rankLabel,
        point
      });
    }
  }
  return shuffle(cards);
}

function buildFunctionDeck(): Card[] {
  const cards: Card[] = [];
  let seq = 0;
  for (const def of FUNCTION_DEFS) {
    for (const [suit, rankLabel] of def.faces) {
      seq += 1;
      cards.push({
        uid: `fn-${def.id}-${seq}`,
        id: def.id,
        name: def.name,
        type: 'function',
        suit,
        rankLabel,
        point: POINT_OF[rankLabel] || 0
      });
    }
  }
  return shuffle(cards);
}

function buildEquipmentDeck(): Card[] {
  const cards: Card[] = [];
  let seq = 0;
  for (const def of EQUIP_DEFS) {
    for (const [suit, rankLabel] of def.faces) {
      seq += 1;
      cards.push({
        uid: `eq-${def.id}-${seq}`,
        id: def.id,
        name: def.name,
        type: 'equipment',
        suit,
        rankLabel,
        point: POINT_OF[rankLabel] || 0
      });
    }
  }
  return shuffle(cards);
}

function log(state: GameState, text: string): void {
  state.log.push({ at: nowIso(), text });
  if (state.log.length > 220) state.log.shift();
}

function logCard(card: Card): string {
  return `【${card.name}${card.rankLabel && card.rankLabel !== '—' ? `·${card.rankLabel}` : ''}】`;
}

function playerAt(state: GameState, seat: number): Player | undefined {
  return state.players.find((p) => p.seat === seat);
}

function playerById(state: GameState, id: string): Player | undefined {
  return state.players.find((p) => p.id === id);
}

function aliveCount(state: GameState): number {
  return state.players.filter((p) => p.alive).length;
}

function hasCard(player: Player, uid: string): boolean {
  return player.hand.some((c) => c.uid === uid);
}

function takeCard(player: Player, uid: string): Card | null {
  const index = player.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  return player.hand.splice(index, 1)[0] || null;
}

function removeCardById(player: Player, id: CardId): Card | null {
  const index = player.hand.findIndex((c) => c.id === id);
  if (index < 0) return null;
  return player.hand.splice(index, 1)[0] || null;
}

const TYPE_NAME: Record<CardType, string> = { basic: '基本', function: '功能', equipment: '装备' };

function deckOf(state: GameState, type: CardType): Card[] {
  if (type === 'basic') return state.basicDeck;
  if (type === 'function') return state.functionDeck;
  return state.equipmentDeck;
}

function drawCards(state: GameState, player: Player, type: CardType, count: number): number {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    let deck = deckOf(state, type);
    if (!deck.length) {
      const reshuffled = state.discard.filter((c) => c.type === type && !c.token);
      if (!reshuffled.length) break;
      state.discard = state.discard.filter((c) => !(c.type === type && !c.token));
      const shuffled = shuffle(reshuffled);
      if (type === 'basic') state.basicDeck = shuffled;
      else if (type === 'function') state.functionDeck = shuffled;
      else state.equipmentDeck = shuffled;
      log(state, `${TYPE_NAME[type]}牌弃牌洗回牌堆。`);
      deck = deckOf(state, type);
    }
    const card = deck.pop();
    if (!card) break;
    player.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

function makeToken(state: GameState, id: 'gousheng' | 'danshengbinggun'): Card {
  state.tokenSeq += 1;
  const def = FUNCTION_BY_ID[id];
  return {
    uid: `token-${id}-${state.tokenSeq}`,
    id,
    name: def ? def.name : id,
    type: 'function',
    suit: '◇',
    rankLabel: '—',
    point: 0,
    token: true
  };
}

// 座位号是绝对位置（玩家的固定身份）；相对位置一律经由 nextSeat/playersFrom 推算，
// 便于以后加入换位机制时只改这里。
function nextSeat(state: GameState, from: number, step = 1): number {
  const total = state.players.length;
  return ((from + step) % total + total) % total;
}

function playersFrom(state: GameState, from: number): Player[] {
  const list: Player[] = [];
  for (let step = 1; step < state.players.length; step += 1) {
    const p = playerAt(state, nextSeat(state, from, step));
    if (p) list.push(p);
  }
  return list;
}

function nextAliveSeat(state: GameState, from: number): number {
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const p = playerAt(state, nextSeat(state, from, step));
    if (p && p.alive) return p.seat;
  }
  return from;
}

function effectiveSuit(player: Player, card: Card): Suit {
  if (player.suitMap && card.suit === player.suitMap[0]) return player.suitMap[1];
  return card.suit;
}

function finishGame(state: GameState): void {
  const alive = state.players.filter((p) => p.alive);
  if (alive.length > 1) return;
  const winner = alive[0] || null;
  if (winner) {
    winner.placement = 1;
    if ((winner.damageTaken || 0) === 0) awardAchievement(state, winner, 'heidong');
  }
  state.phase = 'over';
  state.deadline = null;
  state.duel = null;
  state.pending = null;
  state.resolution = null;
  state.deferredGuitar = null;
  state.winnerId = winner ? winner.id : null;
  log(state, winner ? `${winner.name} 成为最后的存活者。` : '对局结束。');
}

function eliminate(state: GameState, player: Player, source: Player | null = null, duelFoe: number | null = null): void {
  if (!player.alive) return;
  player.alive = false;
  player.hp = 0;
  const foeQinggang = hasEquipped(state, player, 'qinggang');
  const looted = player.hand.slice();
  const gear: Card[] = [];
  if (player.equipment) gear.push(player.equipment);
  if (player.offhand) gear.push(player.offhand);
  player.hand = [];
  player.equipment = null;
  player.offhand = null;
  const scavenger = !!source && source !== player && source.alive &&
    hasEquipped(state, source, 'cisheng') && !(duelFoe === source.seat && foeQinggang);
  if (scavenger && source && looted.length) {
    source.hand.push(...looted);
    log(state, `${source.name} 的【次声波氢弹】夺走了 ${player.name} 的 ${looted.length} 张手牌。`);
  } else {
    state.discard.push(...looted);
  }
  if (gear.length) state.discard.push(...gear);
  player.blackDomain = false;
  player.jelly = false;
  player.sweetCurse = false;
  for (const p of state.players) {
    if (p.alive && p !== player && p.frenzy) p.frenzyDeaths += 1;
  }
  player.frenzy = false;
  const remaining = state.players.filter((p) => p.alive).length;
  player.placement = remaining + 1;
  log(state, `${player.name} 被淘汰，获得第 ${player.placement} 名。`);
  for (const q of state.players) {
    if (!q.alive || q === player) continue;
    const active = hasEquipped(state, q, 'xiaoye') && !(duelFoe === q.seat && foeQinggang);
    if (!active) continue;
    q.hp = q.maxHp;
    if (source === q) q.satiety = MAX_SATIETY;
    log(state, `${q.name} 的【笑靥】绽放：血量回满${source === q ? '，饱食度也回满' : ''}。`);
  }
  finishGame(state);
}

function hasFrenzy(state: GameState, except: Player): Player | null {
  return state.players.find((p) => p.alive && p !== except && p.frenzy) || null;
}

function setDeadline(state: GameState): void {
  state.deadline = deadlineIso();
}

function eventActive(state: GameState, id: EventId): boolean {
  return state.events.some((e) => e.id === id);
}

function truceRoundsLeft(state: GameState): number {
  if (!state.settings.truce) return 0;
  return Math.max(0, state.settings.truceRounds - state.round + 1);
}

function truceActive(state: GameState): boolean {
  return truceRoundsLeft(state) > 0;
}

function expireEvents(state: GameState): void {
  if (!state.events.length) return;
  const kept: EventState[] = [];
  for (const e of state.events) {
    if (state.round <= e.expiresRound) {
      kept.push(e);
      continue;
    }
    if (e.id === 'qinshi') {
      for (const q of state.players) {
        if (!q.erosionLoss) continue;
        q.maxHp += q.erosionLoss;
        q.erosionLoss = 0;
        log(state, `${q.name} 的血量上限随【侵蚀】结束而恢复（${q.maxHp}）。`);
      }
    }
    log(state, `特殊事件【${e.name}】结束。`);
  }
  state.events = kept;
}

function spawnEvent(state: GameState, id: EventId, source: string | null): void {
  const def = EVENT_DEFS[id];
  if (!def) return;
  const existing = state.events.find((e) => e.id === id);
  if (existing) {
    existing.expiresRound = state.round + def.rounds - 1;
    log(state, `特殊事件【${def.name}】的持续时间被刷新（持续 ${def.rounds} 轮）。`);
    return;
  }
  state.events.push({ id, name: def.name, expiresRound: state.round + def.rounds - 1 });
  log(state, `${source ? source + '，' : ''}场上出现特殊事件【${def.name}】：${def.effect}。`);
}

function triggerRandomEvent(state: GameState, source: string, owner: Player | null = null): void {
  const inactive = EVENT_POOL.filter((id) => !eventActive(state, id));
  const pool = inactive.length ? inactive : EVENT_POOL;
  const id = pickRandom(pool);
  if (!id) return;
  spawnEvent(state, id, source);
  if (!owner || owner.isBot) return;
  if (owner.summonedSeq !== state.turnSeq) {
    owner.summonedSeq = state.turnSeq;
    owner.summonedCount = 0;
  }
  owner.summonedCount += 1;
  if (owner.summonedCount > 2) awardAchievement(state, owner, 'diyu');
}

function awardAchievement(state: GameState, player: Player | null | undefined, id: AchievementId): boolean {
  if (!player || player.isBot) return false;
  if (!Array.isArray(player.achievements)) player.achievements = [];
  if (player.achievements.includes(id)) return false;
  player.achievements.push(id);
  log(state, `${player.name} 达成成就【${ACHIEVEMENT_NAMES[id] || id}】。`);
  return true;
}

function addDamageTaken(player: Player, amount: number): void {
  if (amount <= 0) return;
  player.damageTaken = (player.damageTaken || 0) + amount;
}

function checkSweetFrenzy(state: GameState, player: Player): boolean {
  if (!player.alive || !player.sweetCurse || !player.frenzy) return false;
  awardAchievement(state, player, 'nianzhang');
  log(state, `${player.name} 同时受【巧乐兹】与【剧烈搏动】影响，隐藏效果触发，立刻死亡。`);
  eliminate(state, player);
  return true;
}

function chanceHit(chance: number): boolean {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  return random[0] / 0x100000000 < chance;
}

// 回合开始时先结算各类触发，之后才结算特殊事件到期与新事件生成。
function settleTurnStartEvents(state: GameState): void {
  if (state.turnStartEventsSeq === state.turnSeq) return;
  state.turnStartEventsSeq = state.turnSeq;
  expireEvents(state);
  if (state.settings.naturalEvents && state.round > 2 && chanceHit(state.settings.eventChance)) {
    triggerRandomEvent(state, '自然发生');
  }
}

function applyErosion(state: GameState, player: Player, what: string): void {
  if (!player.alive || !eventActive(state, 'qinshi')) return;
  player.maxHp -= 1;
  player.erosionLoss += 1;
  if (player.hp > player.maxHp) {
    addDamageTaken(player, player.hp - Math.max(0, player.maxHp));
    player.hp = Math.max(0, player.maxHp);
  }
  log(state, `${player.name} 因${what}触发【侵蚀】，扣除 1 点血量上限（上限 ${Math.max(0, player.maxHp)}，血量 ${Math.max(0, player.hp)}）。`);
  if (player.maxHp <= 0) {
    log(state, `${player.name} 的血量上限归零，被【侵蚀】直接抹除。`);
    eliminate(state, player);
    return;
  }
  if (player.hp <= 0) beginDying(state, player, '【侵蚀】', false);
}

function beginDying(state: GameState, target: Player, reason: string, direct: boolean, source: Player | null = null, duelFoe: number | null = null): void {
  if (!target.alive) return;
  if (direct) {
    addDamageTaken(target, target.hp);
    target.hp = 0;
    log(state, `${target.name} 被${reason}直接打入濒死。`);
  }
  if (target.hp > 0) return;
  const foe = duelFoe;
  const frenzy = hasFrenzy(state, target);
  if (frenzy) {
    log(state, `${target.name} 在【剧烈搏动】下无法被救治，直接死亡。`);
    eliminate(state, target, source, foe);
    return;
  }
  if (target.pebbleTurns > 0) {
    target.pebbleTurns = 0;
    log(state, `${target.name} 的【鹅卵石】效果结束：弃置其所有手牌与装备。`);
    const hand = target.hand.slice();
    const gear = equipmentList(target).map((entry) => entry.card);
    target.hand = [];
    target.equipment = null;
    target.offhand = null;
    state.discard.push(...hand, ...gear);
    if (gear.some((c) => c.id === 'gangguan')) gangguanBurst(state, target);
  }
  if (eventActive(state, 'wenyi')) {
    log(state, `${target.name} 在【瘟疫】期间进入濒死，直接死亡。`);
    eliminate(state, target, source, foe);
    return;
  }
  const totem = equipActiveVs(state, target, foe, 'tuteng')
    ? equipmentList(target).find((entry) => entry.card.id === 'tuteng')
    : null;
  if (totem) {
    if (totem.slot === 'offhand') target.offhand = null;
    else target.equipment = null;
    state.discard.push(totem.card);
    target.hp = 4;
    awardAchievement(state, target, 'chaoyue');
    const basics = drawCards(state, target, 'basic', 4);
    const functions = drawCards(state, target, 'function', 1);
    log(state, `${target.name} 的【不死图腾】碎裂，血量回复至 4 点，并获得 ${basics} 张基本牌、${functions} 张功能牌。`);
    return;
  }
  if (equipActiveVs(state, target, foe, 'shile')) {
    log(state, `${target.name} 的【失乐园】令其无法以常规方式回血，直接死亡。`);
    eliminate(state, target, source, foe);
    return;
  }
  const canHeal = target.satiety > 0;
  log(state, `${target.name} 进入濒死（血量 0）。`);
  state.pending = { type: 'dying', player: target.seat, canHeal, source: source ? source.seat : null, foe };
  state.duel = null;
  state.deadline = deadlineIso();
}

function dealDamage(
  state: GameState,
  target: Player,
  amount: number,
  reason: string,
  direct = false,
  source: Player | null = null,
  inDuel = false,
  duelFoe: number | null = null,
  forceTrue = false
): void {
  if (!target.alive || amount <= 0) return;
  const cishengActive = !!source && source !== target && source.alive && equipUsable(state, source, target, 'cisheng', inDuel);
  let trueDamage = cishengActive || forceTrue;
  let directDying = direct;
  if (directDying && equipUsable(state, target, source, 'shile', inDuel)) {
    log(state, `${target.name} 的【失乐园】将【直接进入濒死】改为 2 点真实伤害。`);
    directDying = false;
    amount = 2;
    trueDamage = true;
  }
  if (cishengActive) {
    log(state, `${source ? source.name : '对方'} 的【次声波氢弹】令本次伤害无法被减免或免疫。`);
  } else if (!trueDamage && equipUsable(state, target, source, 'timi', inDuel)) {
    if (target.timiTurn === state.turnSeq) {
      log(state, `${target.name} 的【提米盔甲】已经挡下了本回合的第一次伤害，其余伤害被免疫。`);
      return;
    }
    target.timiTurn = state.turnSeq;
  }
  if (!trueDamage && equipUsable(state, target, source, 'shile', inDuel)) {
    if (amount <= 2) {
      log(state, `${target.name} 的【失乐园】吸收了 ${amount} 点伤害。`);
      return;
    }
    amount -= 1;
    log(state, `${target.name} 的【失乐园】减免了 1 点伤害。`);
  }
  if (!trueDamage && equipUsable(state, target, source, 'liutao', inDuel)) amount -= 1;
  if (target.hurtBonus > 0) {
    amount = Math.max(0, amount) + target.hurtBonus;
  }
  if (amount <= 0) {
    log(state, `${target.name} 的装备抵挡了这次伤害。`);
    return;
  }
  const hpBefore = target.hp;
  target.hp = Math.max(0, target.hp - amount);
  addDamageTaken(target, hpBefore - target.hp);
  log(state, `${target.name} 受到 ${amount} 点伤害（${reason}），剩余 ${target.hp} 点血量。`);
  if (source && source.alive && source !== target && inDuel && equipUsable(state, source, target, 'shile', inDuel)) {
    const gained = Math.min(Math.max(0, amount - 1), source.maxHp - source.hp);
    if (gained > 0) {
      source.hp += gained;
      log(state, `${source.name} 的【失乐园】汲取了 ${gained} 点血量（${source.hp}/${source.maxHp}）。`);
    }
  }
  if (equipUsable(state, target, source, 'zuzhou', inDuel) && target.hp > 0) {
    addDamageTaken(target, target.hp);
    target.hp = 0;
    log(state, `${target.name} 的【诅咒之刃】反噬，立刻进入濒死。`);
  }
  if (target.hp <= 0 || directDying) beginDying(state, target, reason, directDying, source, duelFoe);
}

function healHp(target: Player, amount: number): number {
  const healed = Math.min(amount + (target.healBonus || 0), target.maxHp - target.hp);
  target.hp += healed;
  return healed;
}

function healSatiety(target: Player, amount: number): number {
  const healed = Math.min(amount + (target.satietyBonus || 0), MAX_SATIETY - target.satiety);
  target.satiety += healed;
  return healed;
}

interface EquipEntry {
  card: Card;
  slot: 'equipment' | 'offhand';
}

function equipmentList(player: Player): EquipEntry[] {
  const list: EquipEntry[] = [];
  if (player.equipment) list.push({ card: player.equipment, slot: 'equipment' });
  if (player.offhand) list.push({ card: player.offhand, slot: 'offhand' });
  return list;
}

function hasEquipped(state: GameState, player: Player | null | undefined, id: EquipId): boolean {
  if (!player) return false;
  if (eventActive(state, 'cibao')) return false;
  return equipmentList(player).some((entry) => entry.card.id === id);
}

function equipmentActive(
  state: GameState,
  owner: Player | null | undefined,
  opponent: Player | null | undefined,
  id: EquipId
): boolean {
  return hasEquipped(state, owner, id) && !hasEquipped(state, opponent, 'qinggang');
}

// 拼点中对方的【青钢剑】会令自己的装备失效；非拼点结算只看装备本身。
function equipUsable(
  state: GameState,
  owner: Player | null | undefined,
  other: Player | null | undefined,
  id: EquipId,
  inDuel: boolean
): boolean {
  return inDuel ? equipmentActive(state, owner, other, id) : hasEquipped(state, owner, id);
}

// 拼点伤害结算时按「对手是否装备青钢剑」判定装备，其他时候只看装备本身。
function equipActiveVs(
  state: GameState,
  owner: Player | null | undefined,
  foeSeat: number | null,
  id: EquipId
): boolean {
  if (!owner) return false;
  if (foeSeat === null) return hasEquipped(state, owner, id);
  return equipmentActive(state, owner, playerAt(state, foeSeat), id);
}

function canHealHp(state: GameState, player: Player): boolean {
  return !hasEquipped(state, player, 'shile');
}

function cardCountOf(player: Player): number {
  return player.hand.length + (player.equipment ? 1 : 0) + (player.offhand ? 1 : 0);
}

function isClawCard(card: Card | null): boolean {
  return !!card && CLAW_IDS.includes(card.id as EquipId);
}

function gangguanBurst(state: GameState, owner: Player): void {
  if (!owner.alive) return;
  for (const q of state.players) {
    if (q === owner || !q.alive) continue;
    const basics = q.hand.filter((c) => c.type === 'basic');
    if (!basics.length) continue;
    q.hand = q.hand.filter((c) => c.type !== 'basic');
    state.discard.push(...basics);
    log(state, `${q.name} 受【钢管】震动影响，弃置 ${basics.length} 张基本牌。`);
  }
}

function equipCard(state: GameState, player: Player, card: Card): void {
  const index = player.hand.findIndex((c) => c.uid === card.uid);
  if (index >= 0) player.hand.splice(index, 1);
  const replaced: Card[] = [];

  if (isClawCard(card)) {
    if (!player.equipment) {
      player.equipment = card;
    } else if (!isClawCard(player.equipment)) {
      replaced.push(player.equipment);
      player.equipment = card;
    } else if (player.equipment.id === card.id) {
      replaced.push(player.equipment);
      player.equipment = card;
    } else if (!player.offhand) {
      player.offhand = card;
    } else if (player.offhand.id === card.id) {
      replaced.push(player.offhand);
      player.offhand = card;
    } else {
      replaced.push(player.equipment);
      player.equipment = card;
    }
  } else {
    if (player.equipment) replaced.push(player.equipment);
    if (player.offhand) replaced.push(player.offhand);
    player.equipment = card;
    player.offhand = null;
  }

  state.discard.push(...replaced);
  log(state, `${player.name} 装备了${logCard(card)}${replaced.length ? `，替换下${replaced.map(logCard).join('、')}` : ''}。`);
  if (replaced.some((old) => old.id === 'gangguan')) gangguanBurst(state, player);
  if (card.id === 'nugefu') {
    player.nugefuAsSha = true;
    player.duelBanNext = true;
    log(state, `${player.name} 的【内格夫】生效：本回合所有基础牌均可当【杀】打出，下回合无法拼点。`);
  }
}

function takeEntry(state: GameState, target: Player, entry: string): Card | null {
  if (entry === 'equipment') {
    const card = target.equipment;
    target.equipment = null;
    return card;
  }
  if (entry === 'offhand') {
    const card = target.offhand;
    target.offhand = null;
    return card;
  }
  if (entry.startsWith('h:')) {
    const uid = entry.slice(2);
    return takeCard(target, uid);
  }
  return null;
}

function entryCards(target: Player): Array<{ entry: string; card: Card }> {
  const list: Array<{ entry: string; card: Card }> = target.hand.map((card) => ({ entry: `h:${card.uid}`, card }));
  for (const eq of equipmentList(target)) list.push({ entry: eq.slot, card: eq.card });
  return list;
}

function cardWeight(card: Card): number {
  if (card.type === 'equipment') return 4;
  if (card.type === 'function') return 2;
  return 1;
}

function handWeight(hand: Card[]): number {
  return hand.reduce((sum, card) => sum + cardWeight(card), 0);
}

function discardLimit(state: GameState, player: Player): number {
  let limit = Math.max(0, player.hp) + DISCARD_BASE_WEIGHT;
  if (hasEquipped(state, player, 'muniuluma')) limit += 2 * player.satiety;
  if (eventActive(state, 'chongzai')) limit = Math.floor(limit / 2);
  return limit;
}

function discardExcess(state: GameState, player: Player): number {
  return Math.max(0, handWeight(player.hand) - discardLimit(state, player));
}

function discardableExcess(state: GameState, player: Player): number {
  const disposableWeight = handWeight(player.hand.filter((c) => c.id !== 'gousheng'));
  return Math.min(discardExcess(state, player), disposableWeight);
}

function offerDeferredGuitar(state: GameState): boolean {
  const pending = state.deferredGuitar;
  if (!pending) return false;
  state.deferredGuitar = null;
  if (state.phase === 'over') return false;
  const player = playerAt(state, pending.seat);
  const other = playerAt(state, pending.other);
  if (!player || !player.alive || !equipmentActive(state, player, other, 'jita')) return false;
  const total = player.hand.reduce((sum, c) => sum + (c.point || 0), 0);
  if (total < 16) return false;
  state.pending = { type: 'guitar', player: player.seat, options: player.hand.map((c) => c.uid) };
  state.phase = 'play';
  state.resume = 'play';
  setDeadline(state);
  log(state, `${player.name} 可发动【无名歌者的吉他】。`);
  return true;
}

function resumeAfter(state: GameState, resume: ResumeKind): void {
  state.pending = null;
  state.resolution = null;
  state.duel = null;
  if (state.phase === 'over') return;
  if (offerDeferredGuitar(state)) return;
  if (resume === 'preTurn') {
    advancePreTurn(state);
    return;
  }
  if (resume === 'endTurn') {
    const current = playerAt(state, state.turn);
    if (current && current.alive) {
      endPlay(state);
    } else {
      advanceTurn(state);
    }
    return;
  }
  const current = playerAt(state, state.turn);
  if (current && current.alive) {
    settleTurnStartEvents(state);
    state.phase = 'play';
    setDeadline(state);
  } else {
    advanceTurn(state);
  }
}

/* ---------------- 回合流程 ---------------- */

function beginTurn(state: GameState, seat: number, extra = false): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, seat);
  if (!player || !player.alive) {
    beginTurn(state, nextAliveSeat(state, seat), extra);
    return;
  }
  if (!extra && seat === 0 && state.turn !== -1) state.round += 1;
  state.turnSeq += 1;
  state.turn = seat;
  if (state.bait && state.bait.owner === seat) {
    state.bait = null;
    state.baitOffTurn = -1;
    log(state, `【诱饵弹】的限制结束。`);
  }
  state.phase = 'starting';
  state.duel = null;
  state.pending = null;
  state.resolution = null;
  state.reveal = null;
  state.preTurnSeats = null;
  state.extraSeats = null;
  player.drawsUsed = 0;
  player.duelsUsed = 0;
  player.dueled = [];
  player.duelDamageBonus = 0;
  player.usedLeftThisTurn = false;
  player.skipWholeTurn = false;
  player.noCraftNoSatDraw = false;
  player.revealHandTurn = false;
  player.jelly = false;
  player.frenzy = false;
  player.frenzyDeaths = 0;
  player.duelBanTurn = player.duelBanNext;
  player.duelBanNext = false;
  player.nugefuAsSha = false;
  player.healBonus = 0;
  player.hurtBonus = 0;
  player.satietyBonus = 0;
  if (player.blackDomain) {
    player.blackDomain = false;
    log(state, `${player.name} 的【黑域】结束。`);
  }
  for (const p of state.players) {
    if (p.suitMap) {
      p.suitMap = null;
      log(state, `${p.name} 的【思想钢印】失效。`);
    }
  }
  setDeadline(state);
  const seats: number[] = [];
  for (const other of playersFrom(state, seat)) {
    if (!other.alive || other.seat === seat) continue;
    if (other.hand.some((c) => PRE_TURN_IDS.includes(c.id as FunctionId))) seats.push(other.seat);
  }
  if (seats.length) {
    state.preTurnSeats = seats;
    advancePreTurn(state);
    return;
  }
  startMainTurn(state);
}

function advancePreTurn(state: GameState): void {
  if (state.phase === 'over') return;
  const target = playerAt(state, state.turn);
  if (!target || !target.alive) {
    startMainTurn(state);
    return;
  }
  if (target.skipWholeTurn) {
    state.preTurnSeats = null;
    startMainTurn(state);
    return;
  }
  const seats = state.preTurnSeats || [];
  while (seats.length) {
    const seat = seats.shift() as number;
    const p = playerAt(state, seat);
    if (!p || !p.alive) continue;
    if (!p.hand.some((c) => PRE_TURN_IDS.includes(c.id as FunctionId))) continue;
    state.pending = { type: 'preTurn', player: p.seat, target: target.seat };
    state.phase = 'starting';
    state.resume = 'preTurn';
    setDeadline(state);
    return;
  }
  state.preTurnSeats = null;
  startMainTurn(state);
}

function startMainTurn(state: GameState): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, state.turn);
  if (!player || !player.alive) {
    advanceTurn(state);
    return;
  }
  state.pending = null;
  state.resolution = null;
  state.phase = 'starting';
  if (player.skipWholeTurn) {
    player.skipWholeTurn = false;
    log(state, `—— 第 ${state.round} 轮 · ${player.name} 的回合 ——（被【惊堂木】跳过）`);
    advanceTurn(state);
    return;
  }
  if (eventActive(state, 'wenyi')) {
    player.hp -= 1;
    addDamageTaken(player, 1);
    log(state, `${player.name} 受【瘟疫】影响，失去 1 点血量（${Math.max(0, player.hp)}/${player.maxHp}）。`);
    if (player.hp <= 0) {
      beginDying(state, player, '【瘟疫】', false);
      if (isDyingPending(state)) {
        state.resume = 'play';
        return;
      }
      if (isOver(state)) return;
      if (!player.alive) {
        advanceTurn(state);
        return;
      }
    }
  }
  if (player.pebbleTurns > 0) {
    const healed = healHp(player, 2);
    player.pebbleTurns -= 1;
    log(state, `${player.name} 的【鹅卵石】回复 ${healed} 点血量${player.pebbleTurns === 0 ? '，效果结束' : ''}。`);
  }
  let satGain = 2;
  if (eventActive(state, 'fengrao')) satGain += 1;
  if (eventActive(state, 'jihuang')) satGain = 0;
  let noSat = false;
  if (player.noSatNextTurn) {
    player.noSatNextTurn = false;
    satGain = 0;
    noSat = true;
  }
  const gained = satGain > 0 ? healSatiety(player, satGain) : 0;
  state.phase = 'starting';
  setDeadline(state);
  log(state, `—— 第 ${state.round} 轮 · ${player.name} 的回合 ——`);
  if (gained > 0) log(state, `${player.name} 回复 ${gained} 点饱食度。`);
  else if (noSat) log(state, `${player.name} 受【兵粮寸断】影响，本回合开始时不回复饱食度。`);
  else if (satGain === 0) log(state, `${player.name} 受【饥荒】影响，没有饱食度回复。`);
  if (player.duelBanTurn) log(state, `${player.name} 受【内格夫】影响，本回合无法拼点。`);
  if (eventActive(state, 'facai')) {
    const n = drawCards(state, player, 'basic', 2);
    log(state, `${player.name} 受【发财】影响，摸了 ${n} 张基本牌。`);
  }
  if (eventActive(state, 'wuzhuang')) {
    const n = drawCards(state, player, 'equipment', 1);
    log(state, `${player.name} 受【武装】影响，摸了 ${n} 张装备牌。`);
  }
  settleTurnStartEvents(state);
  offerTurnConvert(state, player);
}

function offerTurnConvert(state: GameState, player: Player): void {
  if (state.phase === 'over') return;
  const basics = player.hand.filter((c) => c.type === 'basic' && c.id !== 'gousheng');
  const deck = deckOf(state, 'function');
  const hasFunction = deck.length > 0 || state.discard.some((c) => c.type === 'function' && !c.token);
  if (!basics.length || !hasFunction) {
    afterTurnStart(state);
    return;
  }
  state.pending = { type: 'convert', player: player.seat, options: basics.map((c) => c.uid) };
  state.phase = 'starting';
  setDeadline(state);
  log(state, `${player.name} 可以在开始阶段将一张基本牌变成随机功能牌。`);
}

function afterTurnStart(state: GameState): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, state.turn);
  if (!player || !player.alive) {
    advanceTurn(state);
    return;
  }
  state.pending = null;
  state.phase = 'starting';
  if (player.skipNextPlay) {
    player.skipNextPlay = false;
    log(state, `${player.name} 受【巨镰左爪】影响，行动阶段被跳过。`);
    endPlay(state);
    return;
  }
  const seats: number[] = [];
  for (const other of playersFrom(state, player.seat)) {
    if (!other.alive || !other.hand.some((c) => c.id === 'tprot')) continue;
    seats.push(other.seat);
  }
  if (seats.length) {
    state.extraSeats = seats;
    advanceExtraAsks(state);
    return;
  }
  state.phase = 'play';
  setDeadline(state);
}

function advanceExtraAsks(state: GameState): void {
  if (state.phase === 'over') return;
  const seats = state.extraSeats || [];
  while (seats.length) {
    const seat = seats.shift() as number;
    const p = playerAt(state, seat);
    if (!p || !p.alive) continue;
    if (!p.hand.some((c) => c.id === 'tprot')) continue;
    state.pending = { type: 'extra', player: p.seat };
    state.phase = 'starting';
    state.resume = 'play';
    setDeadline(state);
    return;
  }
  state.extraSeats = null;
  state.pending = null;
  state.phase = 'play';
  setDeadline(state);
}

function advanceTurn(state: GameState): void {
  if (state.phase === 'over') return;
  if (aliveCount(state) <= 1) {
    finishGame(state);
    return;
  }
  const intr = state.interrupt;
  if (intr) {
    state.interrupt = intr.prev;
    const player = playerAt(state, intr.seat);
    if (player && player.alive) {
      state.turn = intr.seat;
      state.duel = null;
      state.resolution = null;
      state.pending = null;
      state.resume = 'play';
      const rest = (intr.extraSeats || []).filter((seat) => {
        const p = playerAt(state, seat);
        return !!p && p.alive && p.seat !== intr.seat && p.hand.some((c) => c.id === 'tprot');
      });
      if (rest.length) {
        state.extraSeats = rest;
        state.phase = 'starting';
        setDeadline(state);
        advanceExtraAsks(state);
        return;
      }
      state.phase = 'play';
      setDeadline(state);
      log(state, `额外回合结束，回到 ${player.name} 的行动阶段。`);
      return;
    }
    beginTurn(state, nextAliveSeat(state, intr.seat), false);
    return;
  }
  beginTurn(state, nextAliveSeat(state, state.turn), false);
}

function dumpJellyHand(state: GameState, player: Player): boolean {
  if (!player.alive || !player.jelly) return false;
  const dumped = player.hand.slice();
  player.hand = [];
  player.jelly = false;
  if (dumped.length) {
    state.discard.push(...dumped);
    if (dumped.some((c) => c.id === 'gangguan')) gangguanBurst(state, player);
    log(state, `${player.name} 的【水母病】发作，弃置了全部 ${dumped.length} 张手牌。`);
  }
  return true;
}

function enterDiscard(state: GameState): void {
  const player = playerAt(state, state.turn);
  if (!player) return;
  if (eventActive(state, 'fengrao')) {
    finishTurnEffects(state);
    return;
  }
  dumpJellyHand(state, player);
  if (discardableExcess(state, player) <= 0) {
    finishTurnEffects(state);
    return;
  }
  const limit = discardLimit(state, player);
  state.phase = 'discard';
  state.pending = { type: 'discard', player: player.seat, limit };
  setDeadline(state);
  log(state, `${player.name} 需要在弃牌阶段将手牌权重弃至不超过 ${limit}（当前 ${handWeight(player.hand)}）。`);
}

function endPlay(state: GameState): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, state.turn);
  if (!player) return;
  state.duel = null;
  state.pending = null;
  state.resolution = null;
  if (discardableExcess(state, player) > 0) {
    enterDiscard(state);
    return;
  }
  finishTurnEffects(state);
}

function finishTurnEffects(state: GameState): void {
  const player = playerAt(state, state.turn);
  if (!player) {
    advanceTurn(state);
    return;
  }
  if (player.alive && player.jelly) {
    if (player.hand.length) {
      const dumped = player.hand.slice();
      state.discard.push(...dumped);
      player.hand = [];
      if (dumped.some((c) => c.id === 'gangguan')) gangguanBurst(state, player);
    }
    player.jelly = false;
    log(state, `${player.name} 的【水母病】发作，弃置了所有手牌。`);
  }
  if (player.alive && player.sweetCurse) {
    player.sweetCurse = false;
    if (player.hand.length > 0) {
      log(state, `${player.name} 回合结束时仍有手牌，【巧乐兹】的诅咒发作，直接死亡。`);
      eliminate(state, player);
      if (state.phase === 'over') return;
      advanceTurn(state);
      return;
    }
    log(state, `${player.name} 清空了手牌，摆脱了【巧乐兹】的诅咒。`);
  }
  if (player.alive && player.frenzy) {
    player.frenzy = false;
    if (player.frenzyDeaths === 0) {
      log(state, `${player.name} 的【剧烈搏动】无人死亡，反噬令其直接死亡。`);
      eliminate(state, player);
      if (state.phase === 'over') return;
      advanceTurn(state);
      return;
    }
  }
  player.frenzyDeaths = 0;
  if (player.alive && eventActive(state, 'dizhen')) {
    const gear: Card[] = [];
    if (player.equipment) gear.push(player.equipment);
    if (player.offhand) gear.push(player.offhand);
    player.equipment = null;
    player.offhand = null;
    if (gear.length) state.discard.push(...gear);
    if (gear.some((c) => c.id === 'gangguan')) gangguanBurst(state, player);
    const lost = shuffle(player.hand).slice(0, Math.min(2, player.hand.length));
    if (lost.length) {
      const lostUids = new Set(lost.map((c) => c.uid));
      player.hand = player.hand.filter((c) => !lostUids.has(c.uid));
      state.discard.push(...lost);
      if (lost.some((c) => c.id === 'gangguan')) gangguanBurst(state, player);
    }
    log(state, `${player.name} 遭遇【地震】：失去${gear.length ? `装备${gear.map(logCard).join('、')}` : '无装备'}${lost.length ? `${gear.length ? '，以及 ' : ''}${lost.length} 张手牌` : ''}。`);
  }
  advanceTurn(state);
}

function hasPending(state: GameState): boolean {
  return !!state.pending;
}

function isDyingPending(state: GameState): boolean {
  return !!state.pending && state.pending.type === 'dying';
}

function isOver(state: GameState): boolean {
  return state.phase === 'over';
}

function livingNeighbors(state: GameState, player: Player): Player[] {
  const alive = state.players.filter((p) => p.alive);
  const index = alive.indexOf(player);
  if (index < 0 || alive.length < 2) return [];
  const result: Player[] = [];
  for (const step of [-1, 1]) {
    const p = alive[(index + step + alive.length) % alive.length];
    if (p && p !== player && !result.includes(p)) result.push(p);
  }
  return result;
}

function functionTarget(state: GameState, actor: Player, id: FunctionId, targetSeat: number | undefined): Player | null {
  if (TARGET_OTHER.includes(id)) {
    if (typeof targetSeat !== 'number') throw new Error('TARGET_REQUIRED');
    const target = playerAt(state, targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    if (target.seat === actor.seat) throw new Error('TARGET_INVALID');
    if (id === 'shunshou' && !livingNeighbors(state, actor).includes(target)) throw new Error('TARGET_NOT_NEIGHBOR');
    if (id !== 'pinhaofan' && id !== 'youerdan' && cardCountOf(target) < 1) throw new Error('TARGET_NO_CARD');
    return target;
  }
  if (TARGET_ANY_ALIVE.includes(id)) {
    if (typeof targetSeat !== 'number') throw new Error('TARGET_REQUIRED');
    const target = playerAt(state, targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    return target;
  }
  if (id === 'juren') {
    if (!state.players.some((p) => p.alive && p !== actor)) throw new Error('NO_TARGET');
    return null;
  }
  return null;
}

/* ---------------- 权限 ---------------- */

function assertPlayingTurn(state: GameState, userId: string): Player {
  const player = playerById(state, userId);
  if (!player) throw new Error('NOT_IN_GAME');
  if (!player.alive) throw new Error('PLAYER_DEAD');
  if (state.phase === 'over') throw new Error('GAME_OVER');
  if (state.pending) throw new Error('WAIT_PENDING');
  if (state.phase !== 'play') throw new Error('NOT_PLAY_PHASE');
  if (state.turn !== player.seat) throw new Error('NOT_YOUR_TURN');
  if (state.duel) throw new Error('DUEL_IN_PROGRESS');
  return player;
}

function pendingActor(state: GameState, userId: string): Player {
  const player = playerById(state, userId);
  if (!player) throw new Error('NOT_IN_GAME');
  if (state.phase === 'over') throw new Error('GAME_OVER');
  if (!state.pending) throw new Error('NOT_YOUR_RESPONSE');
  if (state.pending.player !== player.seat) throw new Error('NOT_YOUR_RESPONSE');
  if (!player.alive && state.pending.type !== 'dying') throw new Error('PLAYER_DEAD');
  return player;
}

/* ---------------- 无懈可击 ---------------- */

function startResolution(
  state: GameState,
  card: Card,
  owner: Player,
  target: Player | null,
  kind: 'function' | 'preTurn'
): void {
  state.resolution = {
    kind,
    card,
    owner: owner.seat,
    target: target ? target.seat : null,
    nullified: false,
    nullifyFrom: owner.seat,
    asked: [],
    defuseAsked: [],
    steps: 0
  };
  state.resume = kind === 'function' ? 'play' : 'preTurn';
  state.reveal = null;
  log(state, `${owner.name} 打出${logCard(card)}${target ? `，目标为 ${target.name}` : ''}。`);
  if (kind === 'preTurn' && target) {
    log(state, `${owner.name} 对 ${target.name} 的回合前打出${logCard(card)}。`);
  }
  if (owner.jelly) {
    log(state, `${owner.name} 的【水母病】令${logCard(card)}无法被反制。`);
    resolveEffect(state, state.resolution);
    return;
  }
  if (!eventActive(state, 'cibao') && advanceDefuse(state)) return;
  advanceNullify(state);
}

function advanceDefuse(state: GameState): boolean {
  const res = state.resolution;
  if (!res) return false;
  if (state.phase === 'over') return true;
  const turnPlayer = playerAt(state, state.turn);
  const total = state.players.length;
  for (let step = 0; step < total; step += 1) {
    const seat = nextSeat(state, res.owner, step);
    const p = playerAt(state, seat);
    if (!p || !p.alive) continue;
    if (res.defuseAsked.includes(seat)) continue;
    if (!hasEquipped(state, p, 'chaidanqi')) continue;
    if (p !== turnPlayer && !p.jelly && hasEquipped(state, turnPlayer, 'langyabang')) {
      log(state, `${turnPlayer ? turnPlayer.name : '对方'} 的【狼牙棒】阻止了 ${p.name} 发动【拆弹器】。`);
      continue;
    }
    const basics = p.hand.filter((c) => c.type === 'basic');
    const sum = basics.reduce((acc, c) => acc + (c.point || 0), 0);
    if (sum < 13) continue;
    state.pending = { type: 'defuse', player: seat, cardName: res.card.name, options: basics.map((c) => c.uid) };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    return true;
  }
  return false;
}

function advanceNullify(state: GameState): void {
  const res = state.resolution;
  if (!res) return;
  if (state.phase === 'over') return;
  res.steps += 1;
  if (res.steps > 20) {
    log(state, '【无懈可击】询问次数过多，自动结束反制链。');
    finishNullify(state);
    return;
  }
  const owner = playerAt(state, res.owner);
  const turnPlayer = playerAt(state, state.turn);
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const seat = nextSeat(state, res.nullifyFrom, step);
    const p = playerAt(state, seat);
    if (!p || !p.alive) continue;
    if (res.asked.includes(seat)) continue;
    if (seat === res.owner && !res.nullified) continue;
    if (!p.hand.some((c) => c.id === 'wuxie')) continue;
    if (p !== turnPlayer && !p.jelly && hasEquipped(state, turnPlayer, 'langyabang')) {
      log(state, `${turnPlayer ? turnPlayer.name : '对方'} 的【狼牙棒】阻止了 ${p.name} 打出【无懈可击】。`);
      continue;
    }
    state.pending = { type: 'nullify', player: seat, cardName: res.card.name, nullified: res.nullified };
    state.deadline = deadlineIso();
    return;
  }
  finishNullify(state);
}

function finishNullify(state: GameState): void {
  const res = state.resolution;
  if (!res) return;
  state.pending = null;
  if (res.nullified) {
    log(state, `${logCard(res.card)} 被【无懈可击】抵消。`);
    resumeAfter(state, state.resume);
    return;
  }
  resolveEffect(state, res);
}

function finishResolution(state: GameState): void {
  resumeAfter(state, state.resume);
}

/* ---------------- 功能牌结算 ---------------- */

function resolveEffect(state: GameState, res: Resolution): void {
  if (state.phase === 'over') return;
  const owner = playerAt(state, res.owner);
  if (!owner || !owner.alive) {
    finishResolution(state);
    return;
  }
  const target = res.target === null ? null : playerAt(state, res.target);
  const card = res.card;

  if (eventActive(state, 'cibao')) {
    log(state, `【磁暴】干扰了${logCard(card)}，效果失效。`);
    finishResolution(state);
    return;
  }

  if (card.id === 'wuzhong') {
    const fn = drawCards(state, owner, 'function', 2);
    log(state, `${owner.name} 摸了 ${fn} 张功能牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'gongzuotai') {
    const options = owner.hand.filter((c) => c.type === 'basic').map((c) => c.uid);
    state.pending = { type: 'gongzuotai', player: owner.seat, options, stage: 'basic' };
    state.deadline = deadlineIso();
    return;
  }
  if (card.id === 'liliang') {
    owner.duelDamageBonus += 1;
    log(state, `${owner.name} 喝下【力量药水】，本回合拼点伤害 +1。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'zhiliao') {
    const healed = healHp(owner, 3);
    log(state, `${owner.name} 使用【治疗药水】，回复 ${healed} 点血量（${owner.hp}/${owner.maxHp}）。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'dangao') {
    const self = healSatiety(owner, 3);
    let others = 0;
    for (const p of state.players) {
      if (p === owner || !p.alive) continue;
      if (healSatiety(p, 1) > 0) others += 1;
    }
    log(state, `${owner.name} 吃下【蛋糕】，回复 ${self} 点饱食度；${others} 名其他玩家各回复 1 点饱食度。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'juren') {
    const rivals = state.players.filter((p) => p.alive && p !== owner);
    rivals.sort((a, b) => (b.hp + b.satiety) - (a.hp + a.satiety) || b.hand.length - a.hand.length);
    const victim = rivals[0];
    if (!victim) {
      finishResolution(state);
      return;
    }
    log(state, `${owner.name} 吹响【巨人口哨】，巨人选中了 ${victim.name}。`);
    dealDamage(state, victim, 4, '【巨人口哨】');
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
    finishResolution(state);
    return;
  }
  if (card.id === 'julie') {
    owner.frenzy = true;
    owner.frenzyDeaths = 0;
    log(state, `${owner.name} 的【剧烈搏动】开始：本回合拼点不限次数、伤害 +2；其他玩家濒死即死。`);
    checkSweetFrenzy(state, owner);
    finishResolution(state);
    return;
  }
  if (card.id === 'eluan') {
    owner.pebbleTurns = 2;
    log(state, `${owner.name} 握住【鹅卵石】：接下来两个自己的回合开始时回复 2 点血量，效果结束前濒死时结束效果并弃置所有手牌与装备。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'magnum') {
    const drawn = drawCards(state, owner, 'function', 1);
    log(state, `${owner.name} 弃置【.338马格南】，摸了 ${drawn} 张功能牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'qiaolezi') {
    owner.hp = owner.maxHp;
    owner.satiety = MAX_SATIETY;
    owner.sweetCurse = true;
    log(state, `${owner.name} 吃下【巧乐兹】，血量与饱食度回满；回合结束时若仍有手牌将直接死亡。`);
    checkSweetFrenzy(state, owner);
    finishResolution(state);
    return;
  }
  if (card.id === 'shuimubing') {
    owner.hp = owner.maxHp;
    owner.jelly = true;
    log(state, `${owner.name} 患上【水母病】：血量回满，本回合行动不受限制，回合结束时弃置所有手牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'yanpai' && target) {
    state.reveal = { seat: target.seat, cards: target.hand.slice() };
    const doomed = target.hand.filter((c) => c.point > 10);
    target.hand = target.hand.filter((c) => c.point <= 10);
    state.discard.push(...doomed);
    log(state, `${owner.name} 打出【我要验牌】，展示了 ${target.name} 的全部手牌${doomed.length ? `，${target.name} 弃置了其中 ${doomed.length} 张点数大于 10 的牌` : ''}。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'pinhaofan' && target) {
    const mine = healSatiety(owner, 3);
    const theirs = healSatiety(target, 3);
    log(state, `${owner.name} 与 ${target.name} 拼好饭，各回复 ${mine}/${theirs} 点饱食度。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'dengdua' && target) {
    if (!target.hand.length) {
      finishResolution(state);
      return;
    }
    const viewed = pickRandom(target.hand);
    if (!viewed) {
      finishResolution(state);
      return;
    }
    state.reveal = { seat: target.seat, cards: [viewed] };
    log(state, `${owner.name} 观看了 ${target.name} 的一张${viewed.type === 'basic' ? '基本牌' : '功能牌'}${logCard(viewed)}。`);
    const options = owner.hand.filter((c) => c.id === 'sha').map((c) => c.uid);
    state.pending = { type: 'dengdua', player: owner.seat, target: target.seat, viewedUid: viewed.uid, options };
    state.deadline = deadlineIso();
    return;
  }
  if (card.id === 'wugao' && target) {
    const count = target.hand.length;
    const discarded = target.hand.slice();
    state.discard.push(...discarded);
    target.hand = [];
    if (discarded.some((c) => c.id === 'gangguan')) gangguanBurst(state, target);
    const drawn = drawCards(state, target, 'basic', count);
    log(state, `${target.name} 受到【诬告】，弃置全部 ${count} 张手牌，随后摸了 ${drawn} 张基本牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'danshengbinggun') {
    const gained = healSatiety(owner, 2);
    log(state, `${owner.name} 吃掉【单身冰棍】，回复 ${gained} 点饱食度。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'zhailongpaomian') {
    const dry = Math.random() < 0.5;
    const gained = healSatiety(owner, dry ? 4 : 1);
    log(state, `${owner.name} ${dry ? '干吃' : '泡'}【宅龙泡面】，回复 ${gained} 点饱食度。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'qinglvbinggun' && target) {
    const healed = healHp(owner, 2);
    target.hand.push(makeToken(state, 'danshengbinggun'));
    log(state, `${owner.name} 分享【情侣冰棍】，回复 ${healed} 点血量，并将一张【单身冰棍】交给 ${target.name}。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'gousheng') {
    owner.hand.push(makeToken(state, 'gousheng'));
    owner.hand.push(makeToken(state, 'gousheng'));
    const count = owner.hand.filter((c) => c.id === 'gousheng').length;
    log(state, `${owner.name} 打出【狗剩】，再摸两张【狗剩】（手中共 ${count} 张）。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'shenqi' && target) {
    target.hand.push(makeToken(state, 'gousheng'));
    log(state, `${owner.name} 使用【神器】，将一张【狗剩】塞进 ${target.name} 的手牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'heiyu') {
    owner.blackDomain = true;
    log(state, `${owner.name} 展开【黑域】：直到其下个回合开始前，无法成为拼点目标，也不能发起拼点。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'yinlibo') {
    triggerRandomEvent(state, `【引力波天线】`, owner);
    finishResolution(state);
    return;
  }
  if (card.id === 'sixiang' && target) {
    state.pending = { type: 'sixiang', player: owner.seat, target: target.seat };
    state.deadline = deadlineIso();
    return;
  }
  if (card.id === 'guohe' && target) {
    state.pending = { type: 'pickCard', player: owner.seat, target: target.seat, mode: 'discard', cardId: 'guohe' };
    state.deadline = deadlineIso();
    return;
  }
  if (card.id === 'shunshou' && target) {
    state.pending = { type: 'pickCard', player: owner.seat, target: target.seat, mode: 'steal', cardId: 'shunshou' };
    state.deadline = deadlineIso();
    return;
  }
  if (card.id === 'jingtangmu' && target) {
    target.skipWholeTurn = true;
    log(state, `${owner.name} 打出【惊堂木】，${target.name} 的回合被跳过。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'naoshi' && target) {
    target.noCraftNoSatDraw = true;
    log(state, `${owner.name} 打出【脑蚀】，${target.name} 本回合无法整备，也不能消耗饱食度摸牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'shijian' && target) {
    target.revealHandTurn = true;
    log(state, `${owner.name} 打出【视奸】，${target.name} 本回合手牌公开。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'youerdan' && target) {
    state.bait = { seat: target.seat, owner: owner.seat };
    state.baitOffTurn = -1;
    log(state, `${owner.name} 打出【诱饵弹】：直到 ${owner.name} 的下个回合开始前，所有拼点的目标只能是 ${target.name}。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'xitishi' && target) {
    const sha = target.hand.filter((c) => c.id === 'sha').sort((a, b) => b.point - a.point)[0];
    if (!sha) {
      log(state, `${target.name} 没有【杀】，【吸铁石】未能生效。`);
      finishResolution(state);
      return;
    }
    log(state, `${owner.name} 的【吸铁石】吸引 ${target.name} 以${logCard(sha)}发起拼点。`);
    applyErosion(state, target, '发起拼点');
    if (state.phase === 'over') return;
    if (isDyingPending(state)) return;
    if (!target.alive) {
      finishResolution(state);
      return;
    }
    takeCard(target, sha.uid);
    state.resolution = null;
    state.pending = null;
    startDuel(state, target, owner, sha);
    return;
  }
  if (card.id === 'yingbinjiu') {
    owner.hurtBonus += 1;
    owner.healBonus += 2;
    owner.satietyBonus += 2;
    log(state, `${owner.name} 喝下【迎宾酒】：本回合受伤 +1，其他回复量均 +2（饱食度回血除外）。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'bingliangcunduan' && target) {
    target.noSatNextTurn = true;
    log(state, `${owner.name} 对 ${target.name} 使用【兵粮寸断】，其下个回合开始时不再回复饱食度。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'kurou') {
    const before = owner.hp;
    owner.hp = Math.max(0, owner.hp - 1);
    addDamageTaken(owner, before - owner.hp);
    log(state, `${owner.name} 发动【苦肉】，扣除 1 点血量（${owner.hp}/${owner.maxHp}）。`);
    const drawn = drawCards(state, owner, 'basic', 4);
    log(state, `${owner.name} 摸了 ${drawn} 张基本牌。`);
    if (owner.hp <= 0) {
      beginDying(state, owner, '【苦肉】', false);
      if (isDyingPending(state)) return;
      if (isOver(state)) return;
      if (!owner.alive) {
        finishResolution(state);
        return;
      }
    }
    finishResolution(state);
    return;
  }
  if (card.id === 'taoyuanjieyi') {
    const parts: string[] = [];
    for (const p of state.players) {
      if (!p.alive) continue;
      const healed = canHealHp(state, p) ? healHp(p, 2) : 0;
      const drawn = drawCards(state, p, 'basic', 2);
      const bits: string[] = [];
      if (healed > 0) bits.push(`回复 ${healed} 点血量`);
      if (drawn > 0) bits.push(`摸 ${drawn} 张基本牌`);
      parts.push(`${p.name}${bits.length ? ` ${bits.join('、')}` : ''}`);
    }
    log(state, `${owner.name} 打出【桃园结义】：${parts.join('；')}。`);
    finishResolution(state);
    return;
  }
  finishResolution(state);
}

/* ---------------- 拼点 ---------------- */

function duelCardPoint(state: GameState, duel: Duel, player: Player, card: Card): number {
  let point = card.point;
  if (card.id !== 'sha' || card.token) return point;
  if (duel.weapon === 'zuolian' && duel.weaponOwner === duel.lead && player.seat === duel.lead) {
    point = Math.max(point, 11);
  }
  if (duel.antimatterBy === player.seat && effectiveSuit(player, card) === '♠') {
    point += 2;
  }
  return point;
}

function duelAttackPoint(state: GameState, duel: Duel): number {
  const lead = playerAt(state, duel.lead);
  if (!lead) return duel.attack.point;
  return duelCardPoint(state, duel, lead, duel.attack);
}

function markDuelPlayed(duel: Duel, player: Player, card?: Card): void {
  const key = String(player.seat);
  duel.played[key] = (duel.played[key] || 0) + 1;
  if (!card) return;
  const isSha = card.type === 'basic' && card.id === 'sha';
  if (isSha) duel.shaCount[key] = (duel.shaCount[key] || 0) + 1;
  duel.lastWasSha = isSha;
}

function zhongchuiBonus(state: GameState, duel: Duel): number {
  const attacker = playerAt(state, duel.lead);
  const defender = playerAt(state, duel.follow);
  if (!attacker || !defender) return 0;
  if (!equipmentActive(state, attacker, defender, 'zhongchui')) return 0;
  return Math.max(0, (duel.played[String(attacker.seat)] || 0) - 1);
}

function duelDamageAmount(state: GameState, duel: Duel, baseOverride: number | null = null): number {
  const attacker = playerAt(state, duel.lead);
  const defender = playerAt(state, duel.follow);
  if (!attacker) return baseOverride !== null ? baseOverride : damageForPoint(duelAttackPoint(state, duel));
  let base: number;
  if (baseOverride !== null) base = baseOverride;
  else if (defender && equipmentActive(state, attacker, defender, 'zuzhou')) base = 5;
  else if (defender && equipmentActive(state, attacker, defender, 'shamozhiying')) {
    base = duelAttackPoint(state, duel) >= 11 ? 5 : 1;
  } else base = damageForPoint(duelAttackPoint(state, duel));
  let bonus = 0;
  if (duel.weapon === 'youlian' && duel.weaponOwner === attacker.seat) {
    bonus += 1;
    if (attacker.usedLeftThisTurn) bonus += 1;
  }
  bonus += attacker.duelDamageBonus;
  if (attacker.frenzy) bonus += 2;
  bonus += zhongchuiBonus(state, duel);
  return base + bonus;
}

function duelBlockReason(state: GameState, player: Player): string | null {
  if (eventActive(state, 'zhian')) return '【治安】期间不能进行拼点';
  if (truceActive(state)) return '开局休战期间不能进行拼点';
  if (player.blackDomain) return '【黑域】期间不能发起拼点';
  if (player.duelBanTurn) return '【内格夫】影响下本回合不能进行拼点';
  return null;
}

function baitBlocksTarget(state: GameState, targetSeat: number): boolean {
  if (!state.bait) return false;
  if (state.baitOffTurn === state.turnSeq) return false;
  return targetSeat !== state.bait.seat;
}

function canBeDuelTarget(state: GameState, target: Player): boolean {
  if (!target.alive) return false;
  if (eventActive(state, 'zhian')) return false;
  return !target.blackDomain;
}

function startDuel(state: GameState, actor: Player, target: Player, card: Card): void {
  state.discard.push(card);
  actor.dueled.push(target.seat);
  actor.duelsUsed += 1;
  state.duel = {
    lead: actor.seat,
    follow: target.seat,
    attack: card,
    reply: null,
    chain: 0,
    revealed: false,
    preRole: 'follow',
    preDeclined: {},
    preCount: {},
    iceShield: {},
    noResponseBy: null,
    practiceBy: null,
    magnumBy: null,
    antimatterBy: null,
    weapon: null,
    weaponOwner: null,
    weaponChosen: false,
    noShan: false,
    played: {},
    taxedFang: null,
    lastWasSha: false,
    shaCount: {},
    tieshanBy: null,
    soupBy: null,
    soupPoison: false,
    flashSwapBy: null,
    dayunAsked: false,
    dayunX: null,
    dayunFrozen: false
  };
  markDuelPlayed(state.duel, actor, card);
  state.phase = 'respond';
  state.resume = 'play';
  state.reveal = null;
  setDeadline(state);
  log(state, `${actor.name} 对 ${target.name} 发起拼点，先手打出${logCard(card)}。`);
  advanceWeapon(state);
}

function advanceWeapon(state: GameState): void {
  const duel = state.duel;
  if (!duel || state.phase === 'over') return;
  if (duel.weaponChosen) {
    advancePreDuel(state);
    return;
  }
  const attacker = playerAt(state, duel.lead);
  if (!attacker || !attacker.alive) {
    duel.weaponChosen = true;
    advancePreDuel(state);
    return;
  }
  const defender = playerAt(state, duel.follow);
  const hasLeft = equipmentActive(state, attacker, defender, 'zuolian');
  const hasRight = equipmentActive(state, attacker, defender, 'youlian');
  const basics = attacker.hand.filter((c) => c.type === 'basic');
  const options: Array<'zuolian' | 'youlian'> = [];
  if (hasRight) options.push('youlian');
  if (hasLeft && basics.length >= 2) options.push('zuolian');
  if (!options.length) {
    duel.weapon = null;
    duel.weaponChosen = true;
    advancePreDuel(state);
    return;
  }
  state.pending = { type: 'weapon', player: attacker.seat, options, basics: basics.map((c) => c.uid) };
  state.phase = 'respond';
  state.resume = 'play';
  setDeadline(state);
}

function preDuelOptions(state: GameState, duel: Duel, player: Player, role: 'follow' | 'lead'): string[] {
  if (eventActive(state, 'cibao')) return [];
  const opponent = playerAt(state, role === 'follow' ? duel.lead : duel.follow);
  const ids: FunctionId[] = role === 'follow' ? [...PRE_DUEL_ANY, 'lianlian'] : PRE_DUEL_ANY;
  return player.hand
    .filter((c) => ids.includes(c.id as FunctionId) || c.id === 'dianjiqiang')
    .filter((c) => c.id !== 'magnum' || equipmentActive(state, player, opponent, 'awm'))
    .map((c) => c.uid);
}

function advancePreDuel(state: GameState): void {
  const duel = state.duel;
  if (!duel || state.phase === 'over') return;
  const role = duel.preRole;
  if (role === 'done') {
    startDuelResponse(state);
    return;
  }
  const seat = role === 'follow' ? duel.follow : duel.lead;
  const player = playerAt(state, seat);
  if (!player || !player.alive) {
    duel.preRole = role === 'follow' ? 'lead' : 'done';
    advancePreDuel(state);
    return;
  }
  if (duel.preDeclined[role]) {
    duel.preRole = role === 'follow' ? 'lead' : 'done';
    advancePreDuel(state);
    return;
  }
  const used = duel.preCount[role] || 0;
  const options = used >= 1 ? [] : preDuelOptions(state, duel, player, role);
  if (!options.length) {
    duel.preRole = role === 'follow' ? 'lead' : 'done';
    advancePreDuel(state);
    return;
  }
  state.pending = {
    type: 'preDuel',
    player: player.seat,
    role,
    options,
    pointRequired: role === 'follow' && options.some((uid) => {
      const card = player.hand.find((c) => c.uid === uid);
      return !!card && card.id === 'dunpai';
    })
  };
  state.phase = 'respond';
  state.resume = 'play';
  setDeadline(state);
}

function applyPreDuelCard(
  state: GameState,
  actor: Player,
  card: Card,
  role: 'follow' | 'lead',
  point: number | undefined,
  poison?: boolean
): boolean {
  const duel = state.duel;
  if (!duel) return false;
  takeCard(actor, card.uid);
  if (card.id === 'dianjiqiang') {
    const replaced: Card[] = [];
    if (actor.equipment) replaced.push(actor.equipment);
    if (actor.offhand) replaced.push(actor.offhand);
    actor.equipment = card;
    actor.offhand = null;
    if (replaced.length) state.discard.push(...replaced);
    if (replaced.some((old) => old.id === 'gangguan')) gangguanBurst(state, actor);
    log(state, `${actor.name} 拼点前装备了${logCard(card)}${replaced.length ? `，替换下${replaced.map(logCard).join('、')}` : ''}。`);
  } else {
    state.discard.push(card);
  }
  duel.preCount[role] = (duel.preCount[role] || 0) + 1;
  markDuelPlayed(duel, actor);
  if (card.id === 'lianlian') {
    duel.practiceBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【咱俩练练】：若其赢得本次拼点，对方行动阶段立即结束。`);
  } else if (card.id === 'bingkai') {
    duel.iceShield[String(actor.seat)] = true;
    log(state, `${actor.name} 拼点前打出【寒冰铠甲】：首次将受伤时免伤并夺取先手。`);
  } else if (card.id === 'shanguangdan') {
    if (role === 'follow') {
      duel.flashSwapBy = actor.seat;
      log(state, `${actor.name} 拼点前打出【闪光弹】：对方为先手，其获得先手。`);
    } else {
      duel.noResponseBy = actor.seat;
      log(state, `${actor.name} 拼点前打出【闪光弹】：对方为先手，对方不可响应其打出的这张【杀】。`);
    }
  } else if (card.id === 'tieshankao') {
    duel.tieshanBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【铁山靠】：拼点时以【杀】接【杀】改为让对方受 1 点伤害。`);
  } else if (card.id === 'jitang') {
    duel.soupBy = actor.seat;
    duel.soupPoison = !!poison;
    log(state, `${actor.name} 拼点前打出${logCard(card)}，声明为${duel.soupPoison ? '毒汤' : '清汤'}。`);
  } else if (card.id === 'dunpai') {
    if (role === 'lead') {
      duel.noResponseBy = actor.seat;
      log(state, `${actor.name} 拼点前打出【防暴盾牌】：对方无法响应首张【杀】。`);
    } else {
      const p = typeof point === 'number' ? point : 0;
      if (!p) throw new Error('POINT_REQUIRED');
      const opponent = playerAt(state, duel.lead);
      log(state, `${actor.name} 拼点前打出【防暴盾牌】，声明 ${p} 点。`);
      const index = opponent ? opponent.hand.findIndex((c) => c.id === 'sha' && c.point === p) : -1;
      if (!opponent || index < 0) {
        log(state, `${opponent ? opponent.name : '对方'} 未能先打出 ${p} 点的【杀】，本次拼点失效。`);
        state.duel = null;
        state.pending = null;
        state.phase = 'play';
        state.resume = 'play';
        setDeadline(state);
        return true;
      }
      const paid = opponent.hand.splice(index, 1)[0];
      state.discard.push(paid);
      log(state, `${opponent.name} 先打出 ${p} 点的${logCard(paid)}，拼点照常进行。`);
    }
  } else if (card.id === 'magnum') {
    duel.magnumBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【.338马格南】：若其赢得本次拼点，对方直接进入濒死。`);
  } else if (card.id === 'fanwuzi') {
    duel.antimatterBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【反物质子弹】：本次拼点中其黑桃【杀】点数 +2。`);
  }
  return false;
}

function continueAfterTax(state: GameState, then: 'respond' | 'fang'): void {
  if (then === 'fang') {
    const duel = state.duel;
    const actor = duel ? playerAt(state, duel.lead) : null;
    const retaker = duel ? playerAt(state, duel.follow) : null;
    if (duel && actor && retaker && duel.reply) {
      finishDuelFangResponse(state, actor, duel.reply, retaker);
    } else {
      endDuel(state, false);
    }
    return;
  }
  startDuelResponse(state);
}

function startDuelResponse(state: GameState): void {
  const duel = state.duel;
  if (!duel) return;
  duel.revealed = true;
  duel.chain += 1;
  if (duel.chain > 60) {
    log(state, '本次拼点过长，自动结束。');
    endDuel(state, false);
    return;
  }
  if (duel.flashSwapBy !== null) {
    const flasher = playerAt(state, duel.flashSwapBy);
    duel.flashSwapBy = null;
    swapDuelSides(duel);
    log(state, `${flasher ? flasher.name : '对方'} 的【闪光弹】生效，获得先手。`);
    startDuelContinue(state);
    return;
  }
  const follow = playerAt(state, duel.follow);
  const lead = playerAt(state, duel.lead);
  if (!follow || !follow.alive) {
    endDuel(state, false);
    return;
  }
  let forced = false;
  if (duel.noResponseBy === duel.lead) {
    duel.noResponseBy = null;
    forced = true;
    log(state, `${follow.name} 受【防暴盾牌】/【闪光弹】影响，无法响应${logCard(duel.attack)}。`);
  }
  state.pending = { type: 'respond', player: follow.seat, forced };
  state.phase = 'respond';
  state.resume = 'play';
  setDeadline(state);
}

function applySoup(state: GameState, duel: Duel, loserSeat: number): void {
  if (duel.soupBy === null) return;
  const loser = playerAt(state, loserSeat);
  if (!loser || !loser.alive) return;
  const declarer = playerAt(state, duel.soupBy);
  if (duel.soupPoison) {
    loser.skipWholeTurn = true;
    log(state, `${declarer ? declarer.name + ' 的' : ''}【鸡汤】是毒汤：${loser.name} 受 2 点真实伤害，并跳过其下个回合。`);
    dealDamage(state, loser, 2, '【鸡汤】', false, null, true, null, true);
  } else {
    const healed = healSatiety(loser, 2);
    log(state, `${declarer ? declarer.name + ' 的' : ''}【鸡汤】是清汤：${loser.name} 回复 ${healed} 点饱食度。`);
  }
}

function endDuel(state: GameState, practiceWin: boolean, loserSeat: number | null = null): void {
  const duel = state.duel;
  const rightClaw = !!duel && duel.weapon === 'youlian';
  state.duel = null;
  state.pending = null;
  state.phase = state.phase === 'over' ? 'over' : 'play';
  const endTurnNow = practiceWin || rightClaw;
  state.resume = endTurnNow ? 'endTurn' : 'play';
  if (state.phase !== 'over') setDeadline(state);
  if (!practiceWin && loserSeat !== null && duel && duel.soupBy !== null && state.phase !== 'over') {
    applySoup(state, duel, loserSeat);
    if (state.phase === 'over' || state.pending) return;
  }
  if (endTurnNow) {
    const current = playerAt(state, state.turn);
    if (current) {
      if (practiceWin) log(state, `${current.name} 被【咱俩练练】拖住，行动阶段结束。`);
      else log(state, `${current.name} 使用【巨镰右爪】后行动阶段结束。`);
    }
    if (current && current.alive) endPlay(state);
  }
}

function swapDuelSides(duel: Duel): void {
  const lead = duel.lead;
  duel.lead = duel.follow;
  duel.follow = lead;
  duel.reply = null;
}

function tryIceShield(state: GameState, duel: Duel, victim: Player, source: Player): boolean {
  if (!duel.iceShield[String(victim.seat)]) return false;
  delete duel.iceShield[String(victim.seat)];
  duel.lead = victim.seat;
  duel.follow = source.seat;
  duel.reply = null;
  duel.noResponseBy = victim.seat;
  log(state, `${victim.name} 的【寒冰铠甲】防止了这次伤害，并获得先手；${source.name} 无法响应其下一张牌。`);
  return true;
}

function markLeftClawHit(state: GameState, duel: Duel, target: Player): void {
  if (duel.weapon !== 'zuolian' || duel.weaponOwner !== duel.lead) return;
  target.skipNextPlay = true;
  log(state, `${target.name} 在拼点中落败于【巨镰左爪】，下个行动阶段将被跳过。`);
}

function applyDuelHit(state: GameState, duel: Duel, follow: Player, lead: Player, frozen: boolean): void {
  if (!frozen && !duel.dayunAsked && equipmentActive(state, lead, follow, 'dayun')) {
    const x = Math.floor(handWeight(lead.hand) / 4);
    if (x >= 1) {
      duel.dayunAsked = true;
      duel.dayunFrozen = frozen;
      state.pending = { type: 'dayun', player: lead.seat, x, options: lead.hand.map((c) => c.uid) };
      state.phase = 'respond';
      state.resume = 'play';
      setDeadline(state);
      log(state, `${lead.name} 的【大运】发动：可弃置权重合计至少为 ${x} 的牌，令本次最终基础伤害变为 ${x}。`);
      return;
    }
  }
  const taser = equipmentActive(state, lead, follow, 'dianjiqiang');
  const magnum = duel.magnumBy === lead.seat || taser;
  const practiceWin = duel.practiceBy === duel.lead;
  const rightClaw = duel.weapon === 'youlian';
  const amount = duelDamageAmount(state, duel, duel.dayunX);

  if (equipmentActive(state, lead, follow, 'g18')) {
    const stolen = follow.equipment ? { card: follow.equipment, slot: 'equipment' as const }
      : (follow.offhand ? { card: follow.offhand, slot: 'offhand' as const } : null);
    if (stolen) {
      if (stolen.slot === 'offhand') follow.offhand = null;
      else follow.equipment = null;
      lead.hand.push(stolen.card);
      log(state, `${lead.name} 的【G18】夺取了 ${follow.name} 的【${stolen.card.name}】，收入手牌。`);
      if (stolen.card.id === 'awm' || stolen.card.id === 'liutao') {
        awardAchievement(state, lead, 'yimiao');
      }
    }
  }

  state.duel = null;
  state.pending = null;
  state.phase = 'play';
  state.resume = practiceWin || rightClaw ? 'endTurn' : 'play';

  if (equipmentActive(state, lead, follow, 'jita')) {
    const total = lead.hand.reduce((sum, c) => sum + (c.point || 0), 0);
    if (total >= 16) state.deferredGuitar = { seat: lead.seat, other: follow.seat };
  }

  if (duel.weapon === 'zuolian' && duel.weaponOwner === duel.lead && follow.alive) {
    markLeftClawHit(state, duel, follow);
  }

  if (frozen) {
    log(state, `${lead.name} 的【寒冰剑】防止了本次伤害。`);
  } else if (equipmentActive(state, lead, follow, 'modan')) {
    const victims: Player[] = [follow];
    for (const q of playersFrom(state, follow.seat)) {
      if (victims.length >= 3) break;
      if (q.alive && q !== follow && q !== lead) victims.push(q);
    }
    log(state, `${lead.name} 的【魔弹】爆发，波及 ${victims.map((q) => q.name).join('、')}。`);
    victims.forEach((victim, index) => {
      if (!victim.alive) return;
      dealDamage(state, victim, amount, `${logCard(duel.attack)}`, index === 0 && magnum, lead, true, index === 0 ? lead.seat : null);
    });
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
  } else {
    dealDamage(state, follow, amount, `${logCard(duel.attack)}`, magnum, lead, true, lead.seat);
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
  }

  if (equipmentActive(state, lead, follow, 'jita') && !state.deferredGuitar) {
    const total = lead.hand.reduce((sum, c) => sum + (c.point || 0), 0);
    if (total >= 16) state.deferredGuitar = { seat: lead.seat, other: follow.seat };
  }
  if (follow.alive && duel.soupBy !== null) {
    applySoup(state, duel, follow.seat);
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
  }
  resumeAfter(state, state.resume);
}

function duelNoResponse(state: GameState): void {
  const duel = state.duel;
  if (!duel) return;
  const follow = playerAt(state, duel.follow);
  const lead = playerAt(state, duel.lead);
  if (!follow || !lead) {
    endDuel(state, false);
    return;
  }
  log(state, `${follow.name} 未能接牌。`);
  if (tryIceShield(state, duel, follow, lead)) {
    state.pending = null;
    startDuelContinue(state);
    return;
  }
  if (equipmentActive(state, lead, follow, 'dianjiqiang') &&
    (equipmentList(follow).length > 0 || follow.hand.some((c) => c.type !== 'basic'))) {
    state.pending = { type: 'taser', player: lead.seat, target: follow.seat };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    log(state, `${lead.name} 的【电击枪】发动：可弃置 ${follow.name} 的装备或所有非基础手牌。`);
    return;
  }
  if (equipmentActive(state, lead, follow, 'hanbing') && cardCountOf(follow) > 0) {
    state.pending = {
      type: 'hanbing',
      player: lead.seat,
      target: follow.seat,
      need: Math.min(2, cardCountOf(follow)),
      picked: []
    };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    log(state, `${lead.name} 可以发动【寒冰剑】，防止伤害并弃置 ${follow.name} 的牌。`);
    return;
  }
  applyDuelHit(state, duel, follow, lead, false);
}

function duelShaResponse(state: GameState, actor: Player, card: Card): void {
  const duel = state.duel;
  if (!duel) return;
  const lead = playerAt(state, duel.lead);
  if (!lead) {
    endDuel(state, false);
    return;
  }
  if (duel.tieshanBy === actor.seat) {
    log(state, `${actor.name} 的【铁山靠】发动：以${logCard(card)}接【杀】，改为令 ${lead.name} 受 1 点伤害。`);
    swapDuelSides(duel);
    duel.attack = card;
    dealDamage(state, lead, 1, '【铁山靠】', false, actor, true, actor.seat);
    if (state.pending && state.pending.type === 'dying') return;
    if (state.phase === 'over') return;
    if (!actor.alive || !lead.alive) {
      endDuel(state, false);
      return;
    }
    startDuelResponse(state);
    return;
  }
  log(state, `${actor.name} 以${logCard(card)}接杀，受到 1 点伤害并获得先手。`);
  const shielded = tryIceShield(state, duel, actor, lead);
  if (shielded) {
    duel.attack = card;
    duel.reply = null;
    log(state, `${actor.name} 的【寒冰铠甲】免除了接杀伤害，并获得先手。`);
    startDuelResponse(state);
    return;
  }
  swapDuelSides(duel);
  duel.attack = card;
  dealDamage(state, actor, 1, '接杀', false, lead, true, lead ? lead.seat : null);
  if (state.pending && state.pending.type === 'dying') return;
  if (state.phase === 'over') return;
  if (!actor.alive) {
    endDuel(state, false);
    return;
  }
  startDuelResponse(state);
}

function duelFangResponse(state: GameState, actor: Player, card: Card): void {
  const duel = state.duel;
  if (!duel) return;
  const dodgeAsFang = card.id === 'shan';
  log(state, `${actor.name} 以${logCard(card)}${dodgeAsFang ? '（视为【防】）' : ''}接防，免除伤害并获得先手。`);
  swapDuelSides(duel);
  const retaker = playerAt(state, duel.follow);
  if (!retaker) {
    endDuel(state, false);
    return;
  }
  if (retaker.alive && retaker.hand.length && equipmentActive(state, actor, retaker, 'gangguan')) {
    log(state, `${actor.name} 的【钢管】震响，${retaker.name} 须弃置一张手牌。`);
    state.pending = { type: 'tax', player: retaker.seat, then: 'fang' };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    return;
  }
  finishDuelFangResponse(state, actor, card, retaker);
}

function finishDuelFangResponse(state: GameState, actor: Player, card: Card, retaker: Player): void {
  const duel = state.duel;
  if (!duel) return;
  if (equipmentActive(state, actor, retaker, 'tujidun')) {
    duel.noShan = true;
    log(state, `${actor.name} 的【突击盾】令对方本次拼点不能再以【闪】响应。`);
  }
  if (card.id === 'fang' && equipmentActive(state, actor, retaker, 'wodedaodun')) {
    state.pending = { type: 'daodun', player: actor.seat, point: card.point, suit: card.suit, rankLabel: card.rankLabel };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    log(state, `${actor.name} 的【我的刀盾】发动：可选择视为立刻打出一张 ${card.point} 点的【杀】。`);
    return;
  }
  offerRetakeAfterFang(state, actor, card.point, retaker);
}

function offerRetakeAfterFang(state: GameState, actor: Player, threshold: number, retaker: Player): void {
  const duel = state.duel;
  if (!duel) return;
  const noShan = duel.noShan;
  const noLimit = equipmentActive(state, retaker, actor, 'shuidi');
  const options = noShan ? [] : retaker.hand
    .filter((c) => c.id === 'shan' && (noLimit || c.point > threshold))
    .map((c) => c.uid);
  if (!options.length) {
    startDuelContinue(state);
    return;
  }
  state.pending = { type: 'retake', player: retaker.seat, threshold };
  state.phase = 'respond';
  state.deadline = deadlineIso();
  log(state, `${retaker.name} 可以打出点数更大的【闪】夺回先手。`);
}

function duelShanResponse(state: GameState): void {
  const duel = state.duel;
  if (!duel) return;
  log(state, `${duel.follow >= 0 ? (playerAt(state, duel.follow)?.name || '后手') : '后手'} 以【闪】免除伤害，先手仍为 ${playerAt(state, duel.lead)?.name || '先手'}。`);
  startDuelContinue(state);
}

function respondError(state: GameState, duel: Duel, actor: Player, card: Card): string | null {
  if (card.type !== 'basic') return 'WRONG_RESPONSE_CARD';
  const lead = playerAt(state, duel.lead);
  const noFang = duel.weapon === 'youlian' && duel.weaponOwner === duel.lead;
  const isFang = card.id === 'fang' || (card.id === 'shan' && equipmentActive(state, actor, lead, 'tujidun'));
  if (noFang && isFang) return 'FANG_BLOCKED';
  if (duel.noShan && card.id === 'shan') return 'SHAN_BLOCKED';
  if (card.id === 'sha') {
    if (equipmentActive(state, actor, lead, 'modan')) return 'SHA_BLOCKED';
    if (effectiveSuit(actor, card) === '♣' && equipmentActive(state, lead, actor, 'renwangdun')) return 'RENWANG_BLOCKED';
    if (equipmentActive(state, actor, lead, 'dianjiqiang') && (duel.shaCount[String(actor.seat)] || 0) >= 1) return 'SHA_LIMIT';
    if (equipmentActive(state, actor, lead, 'shamozhiying') && duel.lastWasSha) return 'SHA_STREAK';
  }
  const noLimit = equipmentActive(state, actor, lead, 'shuidi');
  const attackPoint = duelAttackPoint(state, duel);
  const cardPoint = duelCardPoint(state, duel, actor, card);
  if (!noLimit && cardPoint <= attackPoint) {
    const equalFang = isFang && duel.attack.id === 'sha' && cardPoint === attackPoint;
    if (!equalFang) return 'POINT_TOO_LOW';
  }
  return null;
}

function continueError(state: GameState, duel: Duel, actor: Player, card: Card): string | null {
  if (card.type !== 'basic' || card.id !== 'sha') return 'NOT_SHA';
  const lead = playerAt(state, duel.lead);
  const follow = playerAt(state, duel.follow);
  if (equipmentActive(state, actor, follow, 'dianjiqiang') && (duel.shaCount[String(actor.seat)] || 0) >= 1) return 'SHA_LIMIT';
  if (equipmentActive(state, actor, follow, 'shamozhiying') && duel.lastWasSha) return 'SHA_STREAK';
  if (lead && follow && effectiveSuit(actor, card) === '♣' && equipmentActive(state, follow, lead, 'renwangdun')) return 'RENWANG_BLOCKED';
  return null;
}

function startDuelContinue(state: GameState): void {
  const duel = state.duel;
  if (!duel) return;
  const lead = playerAt(state, duel.lead);
  const follow = playerAt(state, duel.follow);
  if (!lead || !follow || !lead.alive || !follow.alive) {
    endDuel(state, false);
    return;
  }
  const current = duel.reply || duel.attack;
  const threshold = current ? current.point : 0;
  const options = lead.hand
    .filter((c) => !continueError(state, duel, lead, c) && duelCardPoint(state, duel, lead, c) > threshold)
    .map((c) => c.uid);
  if (!options.length) {
    log(state, '本次拼点结束。');
    endDuel(state, false, duel.lead);
    return;
  }
  state.pending = { type: 'continue', player: lead.seat, threshold };
  state.phase = 'respond';
  setDeadline(state);
}

/* ---------------- 崩坏 ---------------- */

function benghuaiTransform(state: GameState, card: Card): void {
  if (card.type === 'basic') {
    const suit = pickRandom<Suit>(['♠', '♥', '♣', '♦']) || '♠';
    const rank = pickRandom(RANKS) || RANKS[0];
    const id: BasicId = suit === '♥' ? 'shan' : suit === '♦' ? 'fang' : 'sha';
    card.id = id;
    card.name = id === 'sha' ? '杀' : id === 'shan' ? '闪' : '防';
    card.suit = suit;
    card.rankLabel = rank[0];
    card.point = rank[1];
  } else if (card.type === 'function') {
    const pool = FUNCTION_DEFS.filter((d) => d.faces.length > 0 && d.id !== card.id);
    const def = pickRandom(pool);
    if (def) {
      card.id = def.id;
      card.name = def.name;
    }
  } else {
    const pool = EQUIP_DEFS.filter((d) => d.faces.length > 0 && d.id !== card.id);
    const def = pickRandom(pool);
    if (def) {
      card.id = def.id;
      card.name = def.name;
    }
  }
}

function xitishiReason(state: GameState, actor: Player, target: Player): string | null {
  if (eventActive(state, 'zhian')) return 'DUEL_BLOCKED';
  if (truceActive(state)) return 'TRUCE_BLOCKED';
  if (actor.blackDomain || actor.duelBanTurn) return 'DUEL_BLOCKED';
  if (!canBeDuelTarget(state, target) || target.duelBanTurn) return 'TARGET_BLOCKED';
  if (baitBlocksTarget(state, target.seat)) return 'BAIT_RESTRICTED';
  if (!target.hand.some((c) => c.id === 'sha')) return 'TARGET_NO_SHA';
  return null;
}

/* ---------------- 主流程 ---------------- */

function applyMove(state: GameState, userId: string, move: Move): GameState {
  if (!move || typeof move.type !== 'string') throw new Error('INVALID_MOVE');

  if (move.type === 'timeout') {
    if (!state.deadline || Date.now() < new Date(state.deadline).getTime() - 300) {
      throw new Error('TIMER_NOT_EXPIRED');
    }
    if (state.pending) {
      handleTimeout(state, state.pending);
      return state;
    }
    if (state.phase === 'play') {
      const player = playerAt(state, state.turn);
      if (player) {
        log(state, `${player.name} 超时，行动阶段结束。`);
        endPlay(state);
      }
      return state;
    }
    throw new Error('NOTHING_TO_TIMEOUT');
  }

  if (state.pending) {
    handlePendingMove(state, userId, move);
    return state;
  }

  const actor = assertPlayingTurn(state, userId);

  if (move.type === 'end') {
    log(state, `${actor.name} 结束了行动阶段。`);
    endPlay(state);
    return state;
  }

  if (move.type === 'heal') {
    if (!canHealHp(state, actor)) throw new Error('CANNOT_HEAL');
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.hp >= actor.maxHp) throw new Error('HP_FULL');
    actor.satiety -= 1;
    actor.hp = Math.min(actor.maxHp, actor.hp + 1);
    log(state, `${actor.name} 消耗 1 点饱食度，回复 1 点血量。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'equip') {
    const card = move.cardUid ? actor.hand.find((c) => c.uid === move.cardUid) : null;
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.type !== 'equipment') throw new Error('NOT_EQUIPMENT');
    if (eventActive(state, 'benghuai')) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 准备装备的牌受【崩坏】影响，变成了${logCard(card)}。`);
    }
    equipCard(state, actor, card);
    setDeadline(state);
    return state;
  }

  if (move.type === 'baitOff') {
    if (!state.bait) throw new Error('NO_BAIT');
    if (state.baitOffTurn === state.turnSeq) throw new Error('BAIT_OFF_USED');
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    actor.satiety -= 1;
    state.baitOffTurn = state.turnSeq;
    log(state, `${actor.name} 失去 1 点饱食度，本回合【诱饵弹】的限制失效。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'draw') {
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.drawsUsed >= 2 && !actor.jelly && !eventActive(state, 'fengrao')) throw new Error('DRAW_LIMIT');
    if (actor.noCraftNoSatDraw && !actor.jelly) throw new Error('BRAIN_EROSION');
    actor.satiety -= 1;
    actor.drawsUsed += 1;
    const count = drawCards(state, actor, 'basic', 2);
    log(state, `${actor.name} 消耗 1 点饱食度，摸了 ${count} 张基本牌（本回合第 ${actor.drawsUsed} 次）。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'craft') {
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.noCraftNoSatDraw && !actor.jelly) throw new Error('BRAIN_EROSION');
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (uids.length !== 2) throw new Error('WRONG_CRAFT_COUNT');
    const cards: Card[] = [];
    for (const uid of uids) {
      const card = actor.hand.find((c) => c.uid === uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      if (card.id === 'gousheng') throw new Error('CRAFT_MATERIAL_INVALID');
      cards.push(card);
    }
    const first = cards[0];
    const second = cards[1];
    let kind: CardType;
    if (first.type === 'basic' && second.type === 'basic') kind = 'function';
    else if (first.type === 'function' && second.type === 'function') kind = 'equipment';
    else throw new Error('CRAFT_PAIR_INVALID');
    for (const card of cards) takeCard(actor, card.uid);
    state.discard.push(...cards);
    actor.satiety -= 1;
    const drawn = drawCards(state, actor, kind, 1);
    log(state, `${actor.name} 整备了两张${TYPE_NAME[first.type]}牌，消耗 1 点饱食度，摸了 ${drawn} 张${TYPE_NAME[kind]}牌。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'duel') {
    if (typeof move.targetSeat !== 'number') throw new Error('TARGET_REQUIRED');
    const unlimited = actor.frenzy || actor.jelly || eventActive(state, 'baoluan');
    if (!unlimited && actor.duelsUsed >= 3) throw new Error('DUEL_LIMIT');
    const perTarget = hasEquipped(state, actor, 'zhugelianu') ? 2 : 1;
    if (!unlimited && actor.dueled.filter((s) => s === move.targetSeat).length >= perTarget) throw new Error('TARGET_ALREADY_DUELED');
    const blocked = duelBlockReason(state, actor);
    if (blocked) throw new Error(truceActive(state) ? 'TRUCE_BLOCKED' : 'DUEL_BLOCKED');
    const target = playerAt(state, move.targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    if (target.seat === actor.seat) throw new Error('TARGET_INVALID');
    if (!canBeDuelTarget(state, target) || target.duelBanTurn) throw new Error('TARGET_BLOCKED');
    if (baitBlocksTarget(state, target.seat)) throw new Error('BAIT_RESTRICTED');
    const card = takeCard(actor, move.cardUid || '');
    if (!card) throw new Error('CARD_NOT_FOUND');
    const shattered = eventActive(state, 'benghuai');
    if (shattered) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 打出的牌受【崩坏】影响，变成了${logCard(card)}。`);
    }
    if (card.id !== 'sha' && !(actor.nugefuAsSha && card.type === 'basic')) {
      if (shattered) {
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}不能用于发起拼点，视为不操作。`);
        setDeadline(state);
        return state;
      }
      actor.hand.push(card);
      throw new Error('NOT_SHA');
    }
    if (effectiveSuit(actor, card) === '♣' && equipmentActive(state, target, actor, 'renwangdun')) {
      if (shattered) {
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}被【仁王盾】克制，视为不操作。`);
        setDeadline(state);
        return state;
      }
      actor.hand.push(card);
      throw new Error('RENWANG_BLOCKED');
    }
    applyErosion(state, actor, '发起拼点');
    if (!actor.alive || isDyingPending(state)) {
      state.discard.push(card);
      if (!actor.alive && state.phase !== 'over') advanceTurn(state);
      return state;
    }
    startDuel(state, actor, target, card);
    return state;
  }

  if (move.type === 'playFunction') {
    const card = takeCard(actor, move.cardUid || '');
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.type !== 'function') {
      actor.hand.push(card);
      throw new Error('NOT_FUNCTION');
    }
    const shattered = eventActive(state, 'benghuai');
    if (shattered) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 打出的牌受【崩坏】影响，变成了${logCard(card)}。`);
    }
    const id = card.id as FunctionId;
    let target: Player | null = null;
    try {
      if (id === 'wuxie') throw new Error('WUXIE_ONLY_RESPONSE');
      if (id === 'tprot') throw new Error('TPROT_ONLY_REACTION');
      if (PRE_TURN_IDS.includes(id)) throw new Error('PRETURN_ONLY');
      if (PRE_DUEL_ONLY_IDS.includes(id)) throw new Error('PREDUEL_ONLY');
      if (truceActive(state) && (TARGET_OTHER.includes(id) || TARGET_ANY_ALIVE.includes(id))) throw new Error('TRUCE_BLOCKED');
      if (id === 'gousheng' && actor.hand.filter((c) => c.id === 'gousheng').length >= 8) throw new Error('TOKEN_LIMIT');
      if (id === 'gongzuotai' && !actor.hand.some((c) => c.type === 'basic')) throw new Error('NEED_BASIC');
      if (id === 'zhiliao' && actor.hp >= actor.maxHp) throw new Error('HP_FULL');
      if (id === 'zhiliao' && !canHealHp(state, actor)) throw new Error('CANNOT_HEAL');
      target = functionTarget(state, actor, id, move.targetSeat);
      if (id === 'xitishi' && target) {
        const reason = xitishiReason(state, actor, target);
        if (reason) throw new Error(reason);
      }
    } catch (err) {
      if (shattered) {
        actor.hand = actor.hand.filter((c) => c.uid !== card.uid);
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}不合法，视为不操作。`);
        setDeadline(state);
        return state;
      }
      actor.hand.push(card);
      throw err;
    }
    state.discard.push(card);
    applyErosion(state, actor, '打出功能牌');
    if (!actor.alive) {
      if (state.phase !== 'over') advanceTurn(state);
      return state;
    }
    if (isDyingPending(state)) return state;
    startResolution(state, card, actor, target, 'function');
    return state;
  }

  if (move.type === 'discard') {
    throw new Error('NOT_DISCARD_PHASE');
  }

  throw new Error('UNKNOWN_MOVE');
}

function handlePendingMove(state: GameState, userId: string, move: Move): void {
  const actor = pendingActor(state, userId);
  const pending = state.pending;
  if (!pending) return;

  if (pending.type === 'convert') {
    if (move.type !== 'convert') throw new Error('CONVERT_REQUIRED');
    if (move.cardUid) {
      if (!pending.options.includes(move.cardUid)) throw new Error('CARD_NOT_OPTION');
      const card = takeCard(actor, move.cardUid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      const drawn = drawCards(state, actor, 'function', 1);
      if (drawn) {
        state.discard.push(card);
        log(state, `${actor.name} 在开始阶段将${logCard(card)}变成了 ${drawn} 张功能牌。`);
      } else {
        actor.hand.push(card);
        log(state, '功能牌堆已空，变牌没有生效。');
      }
    } else {
      log(state, `${actor.name} 跳过了开始阶段的变牌。`);
    }
    state.pending = null;
    afterTurnStart(state);
    return;
  }

  if (pending.type === 'dying') {
    if (move.type !== 'dying') throw new Error('DYING_REQUIRED');
    const action = move.action || 'giveup';
    const source = pending.source === null ? null : playerAt(state, pending.source);
    if (action === 'heal') {
      if (!pending.canHeal) throw new Error('CANNOT_HEAL');
      if (actor.satiety < 1) throw new Error('NO_SATIETY');
      actor.satiety -= 1;
      actor.hp += 1;
      log(state, `${actor.name} 消耗 1 点饱食度自救，血量恢复至 ${actor.hp}。`);
      if (actor.hp > 0) {
        log(state, `${actor.name} 脱离濒死。`);
        state.pending = null;
        resumeAfter(state, state.resume);
      } else {
        state.deadline = deadlineIso();
      }
      return;
    }
    log(state, `${actor.name} 放弃自救。`);
    eliminate(state, actor, source, pending.foe ?? null);
    if (state.phase !== 'over') resumeAfter(state, state.resume);
    return;
  }

  if (pending.type === 'defuse') {
    if (move.type !== 'defuse') throw new Error('DEFUSE_REQUIRED');
    const res = state.resolution;
    if (!res) throw new Error('NOTHING_TO_DEFUSE');
    if (move.use) {
      const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
      if (!uids.length) throw new Error('WRONG_PAY_COUNT');
      const paid: Card[] = [];
      let sum = 0;
      for (const uid of uids) {
        if (!pending.options.includes(uid)) throw new Error('CARD_NOT_OPTION');
        const card = takeCard(actor, uid);
        if (!card || card.type !== 'basic') throw new Error('CARD_NOT_FOUND');
        sum += card.point || 0;
        paid.push(card);
      }
      if (sum < 13) throw new Error('DEFUSE_SUM_LOW');
      state.discard.push(...paid);
      log(state, `${actor.name} 发动【拆弹器】，弃置点数合计 ${sum} 的 ${paid.length} 张基本牌，令${logCard(res.card)}失效。`);
      state.pending = null;
      state.resolution = null;
      resumeAfter(state, state.resume);
      return;
    }
    res.defuseAsked.push(actor.seat);
    state.pending = null;
    if (!advanceDefuse(state)) advanceNullify(state);
    return;
  }

  if (pending.type === 'nullify') {
    if (move.type !== 'nullify') throw new Error('NULLIFY_REQUIRED');
    const res = state.resolution;
    if (!res) throw new Error('NOTHING_TO_NULLIFY');
    if (move.use) {
      const card = removeCardById(actor, 'wuxie');
      if (!card) throw new Error('CARD_NOT_FOUND');
      state.discard.push(card);
      res.nullified = !res.nullified;
      res.asked = [];
      res.nullifyFrom = actor.seat;
      log(state, `${actor.name} 打出【无懈可击】，${res.nullified ? '抵消' : '恢复'}了${logCard(res.card)}的结算。`);
      state.pending = null;
      advanceNullify(state);
      return;
    }
    res.asked.push(actor.seat);
    res.nullifyFrom = actor.seat;
    state.pending = null;
    advanceNullify(state);
    return;
  }

  if (pending.type === 'preTurn') {
    if (move.type !== 'preTurn') throw new Error('PRETURN_REQUIRED');
    const target = playerAt(state, pending.target);
    if (!target) {
      state.pending = null;
      advancePreTurn(state);
      return;
    }
    if (!move.cardUid) {
      state.pending = null;
      advancePreTurn(state);
      return;
    }
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (!PRE_TURN_IDS.includes(card.id as FunctionId)) throw new Error('WRONG_PRETURN_CARD');
    state.discard.push(card);
    state.pending = null;
    startResolution(state, card, actor, target, 'preTurn');
    return;
  }

  if (pending.type === 'extra') {
    if (move.type !== 'extra') throw new Error('EXTRA_REQUIRED');
    if (move.use) {
      const card = removeCardById(actor, 'tprot');
      if (!card) throw new Error('CARD_NOT_FOUND');
      state.discard.push(card);
      const rest = (state.extraSeats || []).slice();
      const interrupted = state.turn;
      state.pending = null;
      state.extraSeats = null;
      state.interrupt = { seat: interrupted, extraSeats: rest, prev: state.interrupt };
      log(state, `${actor.name} 在其他玩家的行动阶段开始前打出【T公司协议】，立刻获得一个完整的额外回合。`);
      beginTurn(state, actor.seat, true);
      return;
    }
    state.pending = null;
    advanceExtraAsks(state);
    return;
  }

  if (pending.type === 'weapon') {
    if (move.type !== 'weapon') throw new Error('WEAPON_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    const choice = move.weapon || null;
    if (choice === 'zuolian') {
      if (!pending.options.includes('zuolian')) throw new Error('WEAPON_NOT_OPTION');
      const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
      if (uids.length !== 2) throw new Error('WRONG_PAY_COUNT');
      const paid: Card[] = [];
      for (const uid of uids) {
        if (!pending.basics.includes(uid)) throw new Error('CARD_NOT_OPTION');
        const card = takeCard(actor, uid);
        if (!card || card.type !== 'basic') throw new Error('CARD_NOT_FOUND');
        paid.push(card);
      }
      state.discard.push(...paid);
      actor.usedLeftThisTurn = true;
      duel.weapon = 'zuolian';
      duel.weaponOwner = actor.seat;
      log(state, `${actor.name} 弃置 ${paid.length} 张基本牌，使用【巨镰左爪】发起拼点。`);
    } else if (choice === 'youlian') {
      if (!pending.options.includes('youlian')) throw new Error('WEAPON_NOT_OPTION');
      duel.weapon = 'youlian';
      duel.weaponOwner = actor.seat;
      log(state, `${actor.name} 使用【巨镰右爪】发起拼点。`);
    } else {
      duel.weapon = null;
    }
    duel.weaponChosen = true;
    state.pending = null;
    advancePreDuel(state);
    return;
  }

  if (pending.type === 'tax') {
    if (move.type !== 'tax') throw new Error('TAX_REQUIRED');
    const card = move.cardUid ? takeCard(actor, move.cardUid) : null;
    if (!card) throw new Error('CARD_NOT_FOUND');
    state.discard.push(card);
    if (card.id === 'gangguan') gangguanBurst(state, actor);
    log(state, `${actor.name} 受【钢管】影响，弃置了${logCard(card)}。`);
    state.pending = null;
    continueAfterTax(state, pending.then);
    return;
  }

  if (pending.type === 'hanbing') {
    if (move.type !== 'hanbing') throw new Error('HANBING_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    const target = playerAt(state, pending.target);
    const follow = playerAt(state, duel.follow);
    const lead = playerAt(state, duel.lead);
    if (!target || !follow || !lead) {
      state.pending = null;
      endDuel(state, false);
      return;
    }
    const entries = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (!entries.length) {
      state.pending = null;
      applyDuelHit(state, duel, follow, lead, false);
      return;
    }
    const validEntries = new Set(entryCards(target).map((e) => e.entry));
    const taken: Card[] = [];
    for (const entry of entries) {
      if (taken.length >= pending.need) throw new Error('WRONG_PICK_COUNT');
      if (!validEntries.has(entry)) throw new Error('CARD_NOT_OPTION');
      const card = takeEntry(state, target, entry);
      if (!card) throw new Error('CARD_NOT_FOUND');
      taken.push(card);
    }
    if (!taken.length) throw new Error('WRONG_PICK_COUNT');
    state.discard.push(...taken);
    if (taken.some((c) => c.id === 'gangguan')) gangguanBurst(state, target);
    log(state, `${actor.name} 发动【寒冰剑】，弃置了 ${target.name} 的 ${taken.length} 张牌。`);
    state.pending = null;
    applyDuelHit(state, duel, follow, lead, true);
    return;
  }

  if (pending.type === 'guitar') {
    if (move.type !== 'guitar') throw new Error('GUITAR_REQUIRED');
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (!uids.length) {
      state.pending = null;
      resumeAfter(state, state.resume);
      return;
    }
    const cards: Card[] = [];
    let sum = 0;
    for (const uid of uids) {
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      sum += card.point || 0;
      cards.push(card);
    }
    if (sum < 16) throw new Error('GUITAR_SUM_LOW');
    state.discard.push(...cards);
    if (cards.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
    log(state, `${actor.name} 拨响【无名歌者的吉他】，弃置点数合计 ${sum} 的牌，令场上发生一件特殊事件。`);
    state.pending = null;
    triggerRandomEvent(state, '【无名歌者的吉他】', actor);
    resumeAfter(state, state.resume);
    return;
  }

  if (pending.type === 'preDuel') {
    if (move.type !== 'preDuel') throw new Error('PREDUEL_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    if (!move.cardUid) {
      duel.preDeclined[pending.role] = true;
      state.pending = null;
      advancePreDuel(state);
      return;
    }
    if (!pending.options.includes(move.cardUid)) throw new Error('CARD_NOT_OPTION');
    const card = actor.hand.find((c) => c.uid === move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id === 'dunpai' && pending.role === 'follow') {
      if (typeof move.point !== 'number' || move.point < 1 || move.point > 13) throw new Error('POINT_REQUIRED');
    }
    if (card.id === 'jitang' && typeof move.poison !== 'boolean') throw new Error('DECLARE_REQUIRED');
    state.pending = null;
    const cancelled = applyPreDuelCard(state, actor, card, pending.role, move.point, move.poison);
    if (cancelled || !state.duel) return;
    duel.preDeclined[pending.role] = false;
    advancePreDuel(state);
    return;
  }

  if (pending.type === 'respond') {
    if (move.type !== 'respond') throw new Error('NOT_RESPONDING');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_RESPONDING');
    if (!move.cardUid) {
      state.pending = null;
      duelNoResponse(state);
      return;
    }
    if (pending.forced) throw new Error('FORCED_NO_RESPONSE');
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.type !== 'basic') {
      actor.hand.push(card);
      throw new Error('WRONG_RESPONSE_CARD');
    }
    if (eventActive(state, 'benghuai')) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 打出的牌受【崩坏】影响，变成了${logCard(card)}。`);
      const err = respondError(state, duel, actor, card);
      if (err) {
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}不能用于接牌，视为不操作。`);
        state.pending = null;
        duelNoResponse(state);
        return;
      }
    } else {
      const err = respondError(state, duel, actor, card);
      if (err) {
        actor.hand.push(card);
        throw new Error(err);
      }
    }
    const lead = playerAt(state, duel.lead);
    const isFang = card.id === 'fang' || (card.id === 'shan' && equipmentActive(state, actor, lead, 'tujidun'));
    state.discard.push(card);
    duel.reply = card;
    markDuelPlayed(duel, actor, card);
    state.pending = null;
    if (card.id === 'sha') {
      duelShaResponse(state, actor, card);
      return;
    }
    if (isFang) {
      duelFangResponse(state, actor, card);
      return;
    }
    duelShanResponse(state);
    return;
  }

  if (pending.type === 'continue') {
    if (move.type !== 'continue') throw new Error('CONTINUE_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    if (!move.cardUid) {
      log(state, '本次拼点结束。');
      state.pending = null;
      endDuel(state, false, duel.lead);
      return;
    }
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    const judgeContinue = (): string | null => {
      const err = continueError(state, duel, actor, card);
      if (err) return err;
      if (duelCardPoint(state, duel, actor, card) <= pending.threshold) return 'POINT_TOO_LOW';
      return null;
    };
    if (eventActive(state, 'benghuai')) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 打出的牌受【崩坏】影响，变成了${logCard(card)}。`);
      if (judgeContinue()) {
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}不能继续拼点，视为不操作。`);
        state.pending = null;
        endDuel(state, false, duel.lead);
        return;
      }
    } else {
      const err = judgeContinue();
      if (err) {
        actor.hand.push(card);
        throw new Error(err);
      }
    }
    state.discard.push(card);
    duel.attack = card;
    duel.reply = null;
    duel.taxedFang = null;
    markDuelPlayed(duel, actor, card);
    state.pending = null;
    log(state, `${actor.name} 继续打出${logCard(card)}。`);
    startDuelResponse(state);
    return;
  }

  if (pending.type === 'retake') {
    if (move.type !== 'retake') throw new Error('RETAKE_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    if (!move.cardUid) {
      state.pending = null;
      startDuelContinue(state);
      return;
    }
    if (duel.noShan) throw new Error('SHAN_BLOCKED');
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    const other = playerAt(state, duel.follow);
    const noLimit = equipmentActive(state, actor, other, 'shuidi');
    const judgeRetake = (): string | null => {
      if (card.id !== 'shan') return 'WRONG_RETAKE_CARD';
      if (!noLimit && card.point <= pending.threshold) return 'POINT_TOO_LOW';
      return null;
    };
    if (eventActive(state, 'benghuai')) {
      benghuaiTransform(state, card);
      log(state, `${actor.name} 打出的牌受【崩坏】影响，变成了${logCard(card)}。`);
      if (judgeRetake()) {
        state.discard.push(card);
        log(state, `【崩坏】后的${logCard(card)}不能用于夺回先手，视为不操作。`);
        state.pending = null;
        startDuelContinue(state);
        return;
      }
    } else {
      const err = judgeRetake();
      if (err) {
        actor.hand.push(card);
        throw new Error(err);
      }
    }
    state.discard.push(card);
    swapDuelSides(duel);
    duel.attack = card;
    duel.reply = null;
    markDuelPlayed(duel, actor, card);
    state.pending = null;
    log(state, `${actor.name} 以${logCard(card)}夺回先手。`);
    startDuelContinue(state);
    return;
  }

  if (pending.type === 'taser') {
    if (move.type !== 'taser') throw new Error('TASER_REQUIRED');
    const duel = state.duel;
    const target = playerAt(state, pending.target);
    if (!duel) {
      state.pending = null;
      return;
    }
    const follow = playerAt(state, duel.follow);
    const lead = playerAt(state, duel.lead);
    if (!target || !follow || !lead) {
      state.pending = null;
      endDuel(state, false);
      return;
    }
    const action = move.action || 'pass';
    if (action === 'equip') {
      const gear = equipmentList(target).map((e) => e.card);
      target.equipment = null;
      target.offhand = null;
      if (gear.length) {
        state.discard.push(...gear);
        log(state, `${actor.name} 的【电击枪】弃置了 ${target.name} 的${gear.map(logCard).join('、')}。`);
      }
    } else if (action === 'hand') {
      const thrown = target.hand.filter((c) => c.type !== 'basic');
      target.hand = target.hand.filter((c) => c.type === 'basic');
      if (thrown.length) {
        state.discard.push(...thrown);
        log(state, `${actor.name} 的【电击枪】弃置了 ${target.name} 的 ${thrown.length} 张非基础手牌。`);
      }
    }
    state.pending = null;
    applyDuelHit(state, duel, follow, lead, false);
    return;
  }

  if (pending.type === 'daodun') {
    if (move.type !== 'daodun') throw new Error('DAODUN_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    if (move.use) {
      const virtual: Card = {
        uid: `virtual-sha-${++state.tokenSeq}`,
        id: 'sha',
        name: '杀',
        type: 'basic',
        suit: pending.suit,
        rankLabel: pending.rankLabel,
        point: pending.point,
        token: true
      };
      duel.attack = virtual;
      duel.reply = null;
      markDuelPlayed(duel, actor, virtual);
      state.pending = null;
      log(state, `${actor.name} 的【我的刀盾】视为打出了 ${pending.point} 点的【杀】。`);
      startDuelResponse(state);
      return;
    }
    state.pending = null;
    const retaker = playerAt(state, duel.follow);
    if (!retaker) {
      endDuel(state, false);
      return;
    }
    offerRetakeAfterFang(state, actor, pending.point, retaker);
    return;
  }

  if (pending.type === 'dayun') {
    if (move.type !== 'dayun') throw new Error('DAYUN_REQUIRED');
    const duel = state.duel;
    if (!duel) throw new Error('NOT_IN_DUEL');
    const follow = playerAt(state, duel.follow);
    const lead = playerAt(state, duel.lead);
    if (!follow || !lead) {
      state.pending = null;
      endDuel(state, false);
      return;
    }
    if (!move.use) {
      duel.dayunX = null;
      state.pending = null;
      log(state, `${actor.name} 放弃发动【大运】。`);
      applyDuelHit(state, duel, follow, lead, duel.dayunFrozen);
      return;
    }
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (!uids.length) throw new Error('WRONG_PAY_COUNT');
    const cards: Card[] = [];
    let weight = 0;
    for (const uid of uids) {
      if (!pending.options.includes(uid)) throw new Error('CARD_NOT_OPTION');
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      weight += cardWeight(card);
      cards.push(card);
    }
    if (weight < pending.x) throw new Error('DAYUN_WEIGHT_LOW');
    state.discard.push(...cards);
    if (cards.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
    duel.dayunX = pending.x;
    state.pending = null;
    log(state, `${actor.name} 发动【大运】，弃置权重合计 ${weight} 的 ${cards.length} 张牌，令本次最终基础伤害变为 ${pending.x}。`);
    applyDuelHit(state, duel, follow, lead, duel.dayunFrozen);
    return;
  }

  if (pending.type === 'discard') {
    if (move.type !== 'discard') throw new Error('DISCARD_REQUIRED');
    const limit = pending.limit;
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    const cards: Card[] = [];
    for (const uid of uids) {
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      if (card.id === 'gousheng') throw new Error('CANNOT_DISCARD_TOKEN');
      cards.push(card);
    }
    const remainingDisposable = actor.hand.some((c) => c.id !== 'gousheng');
    if (handWeight(actor.hand) > limit && remainingDisposable) throw new Error('DISCARD_WEIGHT_TOO_HIGH');
    state.discard.push(...cards);
    if (cards.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
    log(state, `${actor.name} 弃置了 ${cards.length} 张牌，手牌权重降至 ${handWeight(actor.hand)}/${limit}。`);
    state.pending = null;
    finishTurnEffects(state);
    return;
  }

  if (pending.type === 'pickCard') {
    if (move.type !== 'pickCard') throw new Error('PICK_REQUIRED');
    const target = playerAt(state, pending.target);
    if (!target) throw new Error('TARGET_INVALID');
    let card: Card | null = null;
    if (move.entry) {
      card = takeEntry(state, target, move.entry);
    } else if (typeof move.index === 'number') {
      card = target.hand.splice(move.index, 1)[0] || null;
    }
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (pending.mode === 'steal') {
      actor.hand.push(card);
      log(state, `${actor.name} 获得了 ${target.name} 的${logCard(card)}。`);
    } else {
      state.discard.push(card);
      log(state, `${actor.name} 弃置了 ${target.name} 的${logCard(card)}。`);
      if (card.id === 'gangguan') gangguanBurst(state, target);
    }
    state.pending = null;
    finishResolution(state);
    return;
  }

  if (pending.type === 'gongzuotai') {
    if (move.type !== 'gongzuotai') throw new Error('CRAFT_PICK_REQUIRED');
    if (pending.stage === 'discard') {
      const need = pending.need ?? Math.min(2, pending.options.length);
      const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
      if (uids.length !== need) throw new Error('WRONG_PICK_COUNT');
      const cards: Card[] = [];
      for (const uid of uids) {
        if (!pending.options.includes(uid)) throw new Error('CARD_NOT_OPTION');
        const card = takeCard(actor, uid);
        if (!card) throw new Error('CARD_NOT_FOUND');
        cards.push(card);
      }
      state.discard.push(...cards);
      if (cards.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
      log(state, `${actor.name} 弃置了刚摸到的 ${cards.length} 张装备牌。`);
      state.pending = null;
      finishResolution(state);
      return;
    }
    if (!move.cardUid || !pending.options.includes(move.cardUid)) throw new Error('CARD_NOT_OPTION');
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    state.discard.push(card);
    if (card.id === 'gangguan') gangguanBurst(state, actor);
    const before = new Set(actor.hand.map((c) => c.uid));
    const drawn = drawCards(state, actor, 'equipment', 3);
    const drawnUids = actor.hand.filter((c) => !before.has(c.uid)).map((c) => c.uid);
    log(state, `${actor.name} 弃置${logCard(card)}，摸了 ${drawn} 张装备牌。`);
    if (!drawnUids.length) {
      state.pending = null;
      finishResolution(state);
      return;
    }
    state.pending = {
      type: 'gongzuotai',
      player: actor.seat,
      options: drawnUids,
      stage: 'discard',
      need: Math.min(2, drawnUids.length)
    };
    state.deadline = deadlineIso();
    return;
  }

  if (pending.type === 'sixiang') {
    if (move.type !== 'sixiang') throw new Error('SIXIANG_REQUIRED');
    const target = playerAt(state, pending.target);
    if (!target) throw new Error('TARGET_INVALID');
    let pair = SUIT_PAIRS.find((p) => p[0] === move.suitFrom && p[1] === move.suitTo);
    if (!pair) pair = pickRandom(SUIT_PAIRS) || SUIT_PAIRS[0];
    target.suitMap = pair;
    log(state, `${target.name} 受到【思想钢印】：${pair[0]} 视为 ${pair[1]}，直到回合结束。`);
    state.pending = null;
    finishResolution(state);
    return;
  }

  if (pending.type === 'dengdua') {
    if (move.type !== 'dengdua') throw new Error('DENGDUA_REQUIRED');
    const target = playerAt(state, pending.target);
    if (!target) throw new Error('TARGET_INVALID');
    if (!move.cardUid) {
      state.pending = null;
      finishResolution(state);
      return;
    }
    if (!pending.options.includes(move.cardUid)) throw new Error('CARD_NOT_OPTION');
    const sha = takeCard(actor, move.cardUid);
    if (!sha) throw new Error('CARD_NOT_FOUND');
    state.discard.push(sha);
    const viewedIndex = target.hand.findIndex((c) => c.uid === pending.viewedUid);
    if (viewedIndex >= 0) {
      const viewed = target.hand.splice(viewedIndex, 1)[0];
      actor.hand.push(viewed);
      log(state, `${actor.name} 获得观看的${logCard(viewed)}。`);
    }
    const damage = damageForPoint(sha.point);
    log(state, `${actor.name} 打出${logCard(sha)}，对 ${target.name} 造成 ${damage} 点伤害。`);
    state.pending = null;
    state.resume = 'play';
    dealDamage(state, target, damage, '【登dua郎】');
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
    finishResolution(state);
    return;
  }

  throw new Error('UNKNOWN_MOVE');
}

function handleTimeout(state: GameState, pending: Pending): void {
  switch (pending.type) {
    case 'dying': {
      const actor = playerAt(state, pending.player);
      if (actor) {
        const source = pending.source === null ? null : playerAt(state, pending.source);
        if (pending.canHeal) {
          while (actor.hp <= 0 && actor.satiety > 0) {
            actor.satiety -= 1;
            actor.hp += 1;
          }
        }
        if (actor.hp > 0) {
          log(state, `${actor.name} 脱离濒死。`);
          state.pending = null;
          resumeAfter(state, state.resume);
        } else {
          log(state, `${actor.name} 没有回血手段，濒死失败。`);
          eliminate(state, actor, source);
          if (state.phase !== 'over') resumeAfter(state, state.resume);
        }
      }
      return;
    }
    case 'nullify': {
      const res = state.resolution;
      if (res) {
        res.asked.push(pending.player);
        res.nullifyFrom = pending.player;
        state.pending = null;
        advanceNullify(state);
      }
      return;
    }
    case 'preTurn': {
      state.pending = null;
      advancePreTurn(state);
      return;
    }
    case 'extra': {
      state.pending = null;
      advanceExtraAsks(state);
      return;
    }
    case 'preDuel': {
      const duel = state.duel;
      state.pending = null;
      if (duel) {
        duel.preDeclined[pending.role] = true;
        advancePreDuel(state);
      }
      return;
    }
    case 'respond': {
      state.pending = null;
      const actor = playerAt(state, pending.player);
      if (actor) log(state, `${actor.name} 超时，未能接牌。`);
      duelNoResponse(state);
      return;
    }
    case 'continue': {
      const duel = state.duel;
      const loser = duel ? duel.lead : null;
      state.pending = null;
      log(state, '本次拼点超时结束。');
      endDuel(state, false, loser);
      return;
    }
    case 'retake': {
      state.pending = null;
      startDuelContinue(state);
      return;
    }
    case 'discard': {
      const actor = playerAt(state, pending.player);
      if (actor) {
        const pool = actor.hand.filter((c) => c.id !== 'gousheng')
          .sort((a, b) => cardWeight(b) - cardWeight(a) || a.point - b.point);
        const removed: Card[] = [];
        for (const card of pool) {
          if (handWeight(actor.hand) <= pending.limit) break;
          actor.hand = actor.hand.filter((c) => c.uid !== card.uid);
          removed.push(card);
        }
        state.discard.push(...removed);
        if (removed.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
        log(state, `${actor.name} 超时，自动弃置了 ${removed.length} 张牌，手牌权重 ${handWeight(actor.hand)}/${pending.limit}。`);
      }
      state.pending = null;
      finishTurnEffects(state);
      return;
    }
    case 'pickCard': {
      const target = playerAt(state, pending.target);
      if (target) {
        const entries = entryCards(target);
        if (entries.length) {
          const pick = entries[Math.floor(Math.random() * entries.length)];
          const card = takeEntry(state, target, pick.entry);
          if (card) {
            if (pending.mode === 'steal') {
              const actor = playerAt(state, pending.player);
              if (actor) actor.hand.push(card);
              else state.discard.push(card);
            } else {
              state.discard.push(card);
              if (card.id === 'gangguan') gangguanBurst(state, target);
            }
            log(state, `${target.name} 的${logCard(card)}被自动选中。`);
          }
        }
      }
      state.pending = null;
      finishResolution(state);
      return;
    }
    case 'gongzuotai': {
      const actor = playerAt(state, pending.player);
      if (actor && pending.stage === 'discard') {
        const need = pending.need ?? Math.min(2, pending.options.length);
        const cards: Card[] = [];
        for (const uid of pending.options.slice(0, need)) {
          const card = takeCard(actor, uid);
          if (card) cards.push(card);
        }
        state.discard.push(...cards);
        if (cards.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
        log(state, `${actor.name} 超时，自动弃置了刚摸到的 ${cards.length} 张装备牌。`);
      } else if (actor && pending.options[0]) {
        const card = takeCard(actor, pending.options[0]);
        if (card) {
          state.discard.push(card);
          if (card.id === 'gangguan') gangguanBurst(state, actor);
        }
        const before = new Set(actor.hand.map((c) => c.uid));
        const drawn = drawCards(state, actor, 'equipment', 3);
        const drawnUids = actor.hand.filter((c) => !before.has(c.uid)).map((c) => c.uid);
        const thrown: Card[] = [];
        for (const uid of drawnUids.slice(0, Math.min(2, drawnUids.length))) {
          const extra = takeCard(actor, uid);
          if (extra) thrown.push(extra);
        }
        state.discard.push(...thrown);
        if (thrown.some((c) => c.id === 'gangguan')) gangguanBurst(state, actor);
        log(state, `${actor.name} 超时，自动使用【工作台】：摸了 ${drawn} 张装备牌并弃置其中 ${thrown.length} 张。`);
      }
      state.pending = null;
      finishResolution(state);
      return;
    }
    case 'sixiang': {
      const target = playerAt(state, pending.target);
      const pair = SUIT_PAIRS[0];
      if (target) {
        target.suitMap = pair;
        log(state, `${target.name} 的【思想钢印】自动选择：${pair[0]} 视为 ${pair[1]}。`);
      }
      state.pending = null;
      finishResolution(state);
      return;
    }
    case 'dengdua': {
      state.pending = null;
      finishResolution(state);
      return;
    }
    case 'weapon': {
      const duel = state.duel;
      state.pending = null;
      if (duel) {
        duel.weapon = null;
        duel.weaponChosen = true;
        log(state, '拼点前超时，未使用镰刀爪。');
        advancePreDuel(state);
      }
      return;
    }
    case 'tax': {
      const actor = playerAt(state, pending.player);
      if (actor && actor.hand.length) {
        const index = Math.floor(Math.random() * actor.hand.length);
        const card = actor.hand.splice(index, 1)[0];
        state.discard.push(card);
        if (card.id === 'gangguan') gangguanBurst(state, actor);
        log(state, `${actor.name} 超时，受【钢管】影响自动弃置了${logCard(card)}。`);
      }
      state.pending = null;
      continueAfterTax(state, pending.then);
      return;
    }
    case 'hanbing': {
      const duel = state.duel;
      state.pending = null;
      const follow = duel ? playerAt(state, duel.follow) : null;
      const lead = duel ? playerAt(state, duel.lead) : null;
      if (duel && follow && lead) {
        applyDuelHit(state, duel, follow, lead, false);
      } else if (duel) {
        endDuel(state, false);
      }
      return;
    }
    case 'guitar': {
      state.pending = null;
      log(state, '【无名歌者的吉他】超时未发动。');
      resumeAfter(state, state.resume);
      return;
    }
    case 'convert': {
      const actor = playerAt(state, pending.player);
      if (actor) log(state, `${actor.name} 超时，跳过开始阶段的变牌。`);
      state.pending = null;
      afterTurnStart(state);
      return;
    }
    case 'defuse': {
      const res = state.resolution;
      state.pending = null;
      if (res) {
        res.defuseAsked.push(pending.player);
        if (!advanceDefuse(state)) advanceNullify(state);
      }
      return;
    }
    case 'taser': {
      const duel = state.duel;
      state.pending = null;
      const follow = duel ? playerAt(state, duel.follow) : null;
      const lead = duel ? playerAt(state, duel.lead) : null;
      if (duel && follow && lead) applyDuelHit(state, duel, follow, lead, false);
      else if (duel) endDuel(state, false);
      return;
    }
    case 'daodun': {
      const duel = state.duel;
      state.pending = null;
      if (!duel) return;
      const actor = playerAt(state, pending.player);
      const retaker = playerAt(state, duel.follow);
      if (!actor || !retaker) {
        endDuel(state, false);
        return;
      }
      offerRetakeAfterFang(state, actor, pending.point, retaker);
      return;
    }
    case 'dayun': {
      const duel = state.duel;
      state.pending = null;
      if (!duel) return;
      const follow = playerAt(state, duel.follow);
      const lead = playerAt(state, duel.lead);
      duel.dayunX = null;
      if (follow && lead) applyDuelHit(state, duel, follow, lead, duel.dayunFrozen);
      else endDuel(state, false);
      return;
    }
  }
}

/* ---------------- 视图 ---------------- */

export interface PublicCard {
  uid: string;
  id: string;
  name: string;
  type: CardType;
  suit: Suit;
  rankLabel: string;
  point: number;
  token?: boolean;
}

export interface PublicSlot {
  index: number;
  type: CardType;
  entry?: string;
  slot?: 'equipment' | 'offhand';
}

export interface PublicPlayer {
  id: string;
  name: string;
  isBot: boolean;
  seat: number;
  hp: number;
  maxHp: number;
  satiety: number;
  handCount: number;
  alive: boolean;
  isTurn: boolean;
  drawsUsed: number;
  duelsUsed: number;
  placement: number | null;
  statuses: string[];
  revealHand: PublicCard[] | null;
  equipment: PublicCard | null;
  offhand: PublicCard | null;
  avatarUrl: string | null;
}

export interface PublicPending {
  type: Pending['type'];
  player: number;
  targetSeat?: number;
  role?: 'follow' | 'lead';
  options?: string[];
  pointRequired?: boolean;
  cardName?: string;
  nullified?: boolean;
  threshold?: number;
  forced?: boolean;
  slots?: PublicSlot[];
  viewed?: PublicCard | null;
  discardLimit?: number;
  discardWeight?: number;
  canHeal?: boolean;
  stage?: 'basic' | 'discard';
  weaponOptions?: Array<'zuolian' | 'youlian'>;
  basics?: string[];
  need?: number;
  noFang?: boolean;
  noShan?: boolean;
  noSha?: boolean;
  noLimit?: boolean;
  fangEqual?: boolean;
  noClubSha?: boolean;
  noShaLimit?: boolean;
  noShaStreak?: boolean;
  point?: number;
  x?: number;
}

export interface GameView {
  id: string;
  version: number;
  status: string;
  roomId: string;
  phase: string;
  turn: number;
  round: number;
  deadline: string | null;
  players: PublicPlayer[];
  you: { id: string; seat: number; hand: PublicCard[]; canAct: boolean; nugefuAsSha: boolean };
  duel: {
    lead: number;
    follow: number;
    attack: PublicCard | null;
    attackHidden: boolean;
    reply: PublicCard | null;
    practiceBy: number | null;
    magnumBy: number | null;
    antimatterBy: number | null;
    iceShield: number[];
    weapon: 'zuolian' | 'youlian' | null;
    weaponOwner: number | null;
    noShan: boolean;
    attackPoint: number | null;
  } | null;
  pending: PublicPending | null;
  basicCount: number;
  functionCount: number;
  equipmentCount: number;
  discardCount: number;
  event: { id: string; name: string; expiresRound: number } | null;
  events: Array<{ id: string; name: string; expiresRound: number; remaining: number }>;
  truce: number;
  reveal: { seat: number; cards: PublicCard[] } | null;
  bait: { seat: number; owner: number; lifted: boolean } | null;
  log: GameLog[];
  winnerId: string | null;
}

function publicCard(card: Card): PublicCard {
  return {
    uid: card.uid,
    id: card.id,
    name: card.name,
    type: card.type,
    suit: card.suit,
    rankLabel: card.rankLabel,
    point: card.point,
    ...(card.token ? { token: true } : {})
  };
}

function statusesFor(state: GameState, p: Player): string[] {
  const out: string[] = [];
  if (p.blackDomain) out.push('黑域');
  if (p.pebbleTurns > 0) out.push('鹅卵石');
  if (p.frenzy) out.push('剧烈搏动');
  if (p.sweetCurse) out.push('巧乐兹');
  if (p.jelly) out.push('水母病');
  if (p.noCraftNoSatDraw) out.push('脑蚀');
  if (p.revealHandTurn) out.push('明牌');
  if (p.suitMap) out.push('思想钢印');
  if (p.skipNextPlay) out.push('将跳行动');
  if (p.noSatNextTurn) out.push('兵粮');
  if (p.nugefuAsSha) out.push('内格夫');
  if (p.duelBanTurn) out.push('禁拼');
  if (p.hp <= 0 && p.alive) out.push('濒死');
  return out;
}

function publicPending(state: GameState, pending: Pending): PublicPending {
  const base: PublicPending = { type: pending.type, player: pending.player };
  if (pending.type === 'preDuel') {
    base.role = pending.role;
    base.options = pending.options;
    base.pointRequired = pending.pointRequired;
  } else if (pending.type === 'preTurn') {
    base.targetSeat = pending.target;
  } else if (pending.type === 'nullify') {
    base.cardName = pending.cardName;
    base.nullified = pending.nullified;
  } else if (pending.type === 'respond') {
    const duel = state.duel;
    base.forced = pending.forced;
    base.threshold = duel ? duelAttackPoint(state, duel) : 0;
    if (duel) {
      const lead = playerAt(state, duel.lead);
      const me = playerAt(state, pending.player);
      base.noFang = duel.weapon === 'youlian' && duel.weaponOwner === duel.lead;
      base.noShan = duel.noShan;
      base.noLimit = equipmentActive(state, me, lead, 'shuidi');
      base.noSha = equipmentActive(state, me, lead, 'modan');
      base.noClubSha = equipmentActive(state, lead, me, 'renwangdun');
      base.noShaLimit = equipmentActive(state, me, lead, 'dianjiqiang') && (duel.shaCount[String(pending.player)] || 0) >= 1;
      base.noShaStreak = equipmentActive(state, me, lead, 'shamozhiying') && duel.lastWasSha;
      base.fangEqual = duel.attack.id === 'sha';
    }
  } else if (pending.type === 'continue') {
    base.threshold = pending.threshold;
    const duel = state.duel;
    if (duel) {
      const me = playerAt(state, pending.player);
      const follow = playerAt(state, duel.follow);
      base.noClubSha = equipmentActive(state, follow, me, 'renwangdun');
      base.noShaLimit = equipmentActive(state, me, follow, 'dianjiqiang') && (duel.shaCount[String(pending.player)] || 0) >= 1;
      base.noShaStreak = equipmentActive(state, me, follow, 'shamozhiying') && duel.lastWasSha;
    }
  } else if (pending.type === 'retake') {
    const duel = state.duel;
    base.threshold = pending.threshold;
    base.noShan = !!duel && duel.noShan;
    base.noLimit = !!duel && equipmentActive(
      state,
      playerAt(state, pending.player),
      playerAt(state, duel.lead),
      'shuidi'
    );
  } else if (pending.type === 'pickCard') {
    base.targetSeat = pending.target;
    const target = playerAt(state, pending.target);
    base.slots = target
      ? [
        ...target.hand.map((c, index) => ({ index, type: c.type, entry: `h:${c.uid}` })),
        ...equipmentList(target).map((eq) => ({ index: -1, type: eq.card.type, entry: eq.slot, slot: eq.slot }))
      ]
      : [];
  } else if (pending.type === 'sixiang') {
    base.targetSeat = pending.target;
  } else if (pending.type === 'dengdua') {
    base.targetSeat = pending.target;
    base.options = pending.options;
    const target = playerAt(state, pending.target);
    const viewed = target ? target.hand.find((c) => c.uid === pending.viewedUid) : null;
    base.viewed = viewed ? publicCard(viewed) : null;
  } else if (pending.type === 'dying') {
    base.canHeal = pending.canHeal;
  } else if (pending.type === 'discard') {
    base.discardLimit = pending.limit;
    const actor = playerAt(state, pending.player);
    base.discardWeight = actor ? handWeight(actor.hand) : 0;
  } else if (pending.type === 'gongzuotai') {
    base.options = pending.options;
    base.stage = pending.stage;
    base.need = pending.need;
  } else if (pending.type === 'weapon') {
    base.weaponOptions = pending.options;
    base.basics = pending.basics;
  } else if (pending.type === 'hanbing') {
    base.targetSeat = pending.target;
    base.need = pending.need;
    const target = playerAt(state, pending.target);
    base.slots = target
      ? [
        ...target.hand.map((c, index) => ({ index, type: c.type, entry: `h:${c.uid}` })),
        ...equipmentList(target).map((eq) => ({ index: -1, type: eq.card.type, entry: eq.slot, slot: eq.slot }))
      ]
      : [];
  } else if (pending.type === 'guitar') {
    base.options = pending.options;
  } else if (pending.type === 'convert') {
    base.options = pending.options;
  } else if (pending.type === 'defuse') {
    base.cardName = pending.cardName;
    base.options = pending.options;
  } else if (pending.type === 'taser') {
    base.targetSeat = pending.target;
  } else if (pending.type === 'daodun') {
    base.point = pending.point;
  } else if (pending.type === 'dayun') {
    base.x = pending.x;
    base.options = pending.options;
  }
  return base;
}

export function createGame(
  members: Array<{ id: string; accountId: string; name: string; isBot?: boolean; avatarUrl?: string | null }>,
  options?: { naturalEvents?: boolean; eventChance?: number; truce?: boolean; truceRounds?: number }
): GameState {
  if (members.length < 2 || members.length > 8) throw new Error('INVALID_PLAYER_COUNT');
  const chance = Number(options && options.eventChance);
  const truceRounds = Math.round(Number(options && options.truceRounds));
  const settings = {
    naturalEvents: !!(options && options.naturalEvents),
    eventChance: Number.isFinite(chance) ? Math.min(1, Math.max(0, chance)) : DEFAULT_EVENT_CHANCE,
    truce: !!(options && options.truce),
    truceRounds: Number.isFinite(truceRounds) ? Math.min(9, Math.max(1, truceRounds)) : 1
  };
  const state: GameState = {
    mode: 'function',
    players: members.map((m, index) => ({
      id: m.id,
      accountId: m.accountId,
      name: m.name,
      isBot: !!m.isBot,
      seat: index,
      hp: MAX_HP,
      maxHp: MAX_HP,
      erosionLoss: 0,
      satiety: MAX_SATIETY,
      hand: [],
      alive: true,
      drawsUsed: 0,
      duelsUsed: 0,
      dueled: [],
      placement: null,
      duelDamageBonus: 0,
      skipWholeTurn: false,
      noCraftNoSatDraw: false,
      revealHandTurn: false,
      blackDomain: false,
      suitMap: null,
      pebbleTurns: 0,
      sweetCurse: false,
      jelly: false,
      frenzy: false,
      frenzyDeaths: 0,
      equipment: null,
      offhand: null,
      usedLeftThisTurn: false,
      skipNextPlay: false,
      timiTurn: -1,
      nugefuAsSha: false,
      duelBanNext: false,
      duelBanTurn: false,
      healBonus: 0,
      hurtBonus: 0,
      satietyBonus: 0,
      noSatNextTurn: false,
      avatarUrl: m.avatarUrl || null,
      achievements: [],
      damageTaken: 0,
      summonedSeq: -1,
      summonedCount: 0
    })),
    basicDeck: buildBasicDeck(),
    functionDeck: buildFunctionDeck(),
    equipmentDeck: buildEquipmentDeck(),
    discard: [],
    turn: -1,
    round: 1,
    turnSeq: 0,
    phase: 'play',
    duel: null,
    pending: null,
    resolution: null,
    resume: 'play',
    deadline: null,
    log: [],
    winnerId: null,
    startedAt: nowIso(),
    tokenSeq: 0,
    reveal: null,
    preTurnSeats: null,
    extraSeats: null,
    interrupt: null,
    events: [],
    turnStartEventsSeq: 0,
    settings,
    deferredGuitar: null,
    bait: null,
    baitOffTurn: -1
  };
  for (const player of state.players) {
    drawCards(state, player, 'basic', 4);
  }
  log(state, `${members.length} 人融合杀开局：6 点血量、6 点饱食度、4 张基本牌。`);
  if (settings.truce) log(state, `开局休战：前 ${settings.truceRounds} 轮不能进行需要选定目标的行动。`);
  if (settings.naturalEvents) {
    log(state, `特殊事件自动生成已开启：第 3 轮起每回合有 ${Math.round(settings.eventChance * 100)}% 概率自然发生。`);
  }
  beginTurn(state, 0);
  return state;
}

/* ---------------- 人机 ---------------- */

function botRespondCard(state: GameState, bot: Player): Card | null {
  const duel = state.duel;
  if (!duel) return null;
  const priority = (card: Card): number => (card.id === 'shan' ? 0 : card.id === 'fang' ? 1 : 2);
  const valid = bot.hand.filter((c) => respondError(state, duel, bot, c) === null);
  valid.sort((a, b) => priority(a) - priority(b) || a.point - b.point);
  return valid[0] || null;
}

function botPendingMove(state: GameState, bot: Player, pending: Pending): Move {
  if (pending.type === 'convert') {
    return { type: 'convert', cardUid: pending.options[0] };
  }
  if (pending.type === 'dying') {
    const action = pending.canHeal ? 'heal' : 'giveup';
    return { type: 'dying', action };
  }
  if (pending.type === 'nullify') return { type: 'nullify', use: false };
  if (pending.type === 'preTurn') return { type: 'preTurn' };
  if (pending.type === 'extra') return { type: 'extra' };
  if (pending.type === 'weapon') return { type: 'weapon', weapon: null };
  if (pending.type === 'tax') {
    const card = bot.hand[bot.hand.length - 1];
    return { type: 'tax', cardUid: card ? card.uid : undefined };
  }
  if (pending.type === 'hanbing') {
    const target = playerAt(state, pending.target);
    const entries = target ? entryCards(target) : [];
    return { type: 'hanbing', cardUids: entries.slice(0, pending.need).map((e) => e.entry) };
  }
  if (pending.type === 'guitar') return { type: 'guitar' };
  if (pending.type === 'preDuel') return { type: 'preDuel' };
  if (pending.type === 'respond') {
    const card = botRespondCard(state, bot);
    return card ? { type: 'respond', cardUid: card.uid } : { type: 'respond' };
  }
  if (pending.type === 'continue') return { type: 'continue' };
  if (pending.type === 'retake') return { type: 'retake' };
  if (pending.type === 'discard') {
    const pool = bot.hand.filter((c) => c.id !== 'gousheng')
      .sort((a, b) => cardWeight(b) - cardWeight(a) || a.point - b.point);
    const uids: string[] = [];
    let weight = handWeight(bot.hand);
    for (const card of pool) {
      if (weight <= pending.limit) break;
      weight -= cardWeight(card);
      uids.push(card.uid);
    }
    return { type: 'discard', cardUids: uids };
  }
  if (pending.type === 'pickCard') {
    const target = playerAt(state, pending.target);
    if (!target) return { type: 'pickCard' };
    if (target.hand.length) return { type: 'pickCard', index: 0 };
    const entries = entryCards(target);
    return entries.length ? { type: 'pickCard', entry: entries[0].entry } : { type: 'pickCard' };
  }
  if (pending.type === 'gongzuotai') {
    if (pending.stage === 'discard') {
      const need = pending.need ?? Math.min(2, pending.options.length);
      return { type: 'gongzuotai', cardUids: pending.options.slice(0, need) };
    }
    return { type: 'gongzuotai', cardUid: pending.options[0] };
  }
  if (pending.type === 'sixiang') return { type: 'sixiang', suitFrom: SUIT_PAIRS[0][0], suitTo: SUIT_PAIRS[0][1] };
  if (pending.type === 'dengdua') return { type: 'dengdua' };
  if (pending.type === 'defuse') return { type: 'defuse', use: false };
  if (pending.type === 'taser') {
    const target = playerAt(state, pending.target);
    if (target && target.hand.some((c) => c.type !== 'basic')) return { type: 'taser', action: 'hand' };
    if (target && equipmentList(target).length) return { type: 'taser', action: 'equip' };
    return { type: 'taser', action: 'pass' };
  }
  if (pending.type === 'daodun') return { type: 'daodun', use: false };
  if (pending.type === 'dayun') return { type: 'dayun', use: false };
  return { type: 'end' };
}

function botPlayMove(state: GameState, bot: Player): Move {
  if (bot.hp < bot.maxHp && bot.satiety > 0 && canHealHp(state, bot)) return { type: 'heal' };
  const equip = bot.hand.find((c) => c.type === 'equipment');
  if (equip) return { type: 'equip', cardUid: equip.uid };
  const sha = bot.hand.find((c) => c.id === 'sha') ||
    (bot.nugefuAsSha ? bot.hand.find((c) => c.type === 'basic') : undefined);
  const unlimited = bot.frenzy || bot.jelly || eventActive(state, 'baoluan');
  const perTarget = hasEquipped(state, bot, 'zhugelianu') ? 2 : 1;
  const canDuel = !!sha && !duelBlockReason(state, bot) && (unlimited || bot.duelsUsed < 3);
  if (canDuel) {
    const targets = state.players
      .filter((p) => p.alive && p.seat !== bot.seat && canBeDuelTarget(state, p) && !p.duelBanTurn &&
        !baitBlocksTarget(state, p.seat) &&
        (unlimited || bot.dueled.filter((s) => s === p.seat).length < perTarget) &&
        !(effectiveSuit(bot, sha!) === '♣' && equipmentActive(state, p, bot, 'renwangdun')))
      .sort((a, b) => a.hp - b.hp);
    if (targets.length) return { type: 'duel', cardUid: sha!.uid, targetSeat: targets[0].seat };
  }
  const canDraw = bot.satiety > 0 &&
    (bot.drawsUsed < 2 || bot.jelly || eventActive(state, 'fengrao')) &&
    (!bot.noCraftNoSatDraw || bot.jelly);
  if (canDraw) return { type: 'draw' };
  return { type: 'end' };
}

export function hasBotActor(state: GameState): boolean {
  if (state.phase === 'over') return false;
  const seat = state.pending ? state.pending.player : state.phase === 'play' ? state.turn : -1;
  if (seat < 0) return false;
  const player = playerAt(state, seat);
  return !!(player && player.isBot);
}

// 服务端驱动人机：一次请求里把连续属于人机的操作全部推进完。
export function runBotTurns(state: GameState, maxSteps = 400): boolean {
  let acted = false;
  for (let step = 0; step < maxSteps; step += 1) {
    if (state.phase === 'over') break;
    const seat = state.pending ? state.pending.player : state.phase === 'play' ? state.turn : -1;
    if (seat < 0) break;
    const bot = playerAt(state, seat);
    if (!bot || !bot.isBot) break;
    let move: Move;
    try {
      move = state.pending ? botPendingMove(state, bot, state.pending) : botPlayMove(state, bot);
    } catch (err) {
      move = state.pending ? { type: 'respond' } : { type: 'end' };
    }
    try {
      applyMove(state, bot.id, move);
      acted = true;
    } catch (err) {
      // 兜底：按超时规则推进，保证人机不会把对局卡住
      if (state.pending) {
        handleTimeout(state, state.pending);
      } else if (state.phase === 'play') {
        endPlay(state);
      } else {
        break;
      }
      acted = true;
    }
  }
  return acted;
}

function ensureState(state: GameState): void {
  const legacy = state as GameState & { event?: EventState | null };
  if (!Array.isArray(state.events)) {
    state.events = legacy.event ? [legacy.event] : [];
    delete legacy.event;
  }
  if (!state.settings) state.settings = { naturalEvents: false, eventChance: DEFAULT_EVENT_CHANCE, truce: false, truceRounds: 1 };
  if (typeof state.settings.truce !== 'boolean') state.settings.truce = false;
  if (typeof state.settings.truceRounds !== 'number') state.settings.truceRounds = 1;
  if (typeof state.turnStartEventsSeq !== 'number') state.turnStartEventsSeq = 0;
  if (state.bait === undefined) state.bait = null;
  if (typeof state.baitOffTurn !== 'number') state.baitOffTurn = -1;
  if (state.duel) {
    if (typeof state.duel.revealed !== 'boolean') state.duel.revealed = true;
    if (state.duel.taxedFang === undefined) state.duel.taxedFang = null;
    if (typeof state.duel.lastWasSha !== 'boolean') state.duel.lastWasSha = false;
    if (!state.duel.shaCount || typeof state.duel.shaCount !== 'object') state.duel.shaCount = {};
    if (state.duel.tieshanBy === undefined) state.duel.tieshanBy = null;
    if (state.duel.soupBy === undefined) state.duel.soupBy = null;
    if (typeof state.duel.soupPoison !== 'boolean') state.duel.soupPoison = false;
    if (state.duel.flashSwapBy === undefined) state.duel.flashSwapBy = null;
    if (typeof state.duel.dayunAsked !== 'boolean') state.duel.dayunAsked = false;
    if (state.duel.dayunX === undefined) state.duel.dayunX = null;
    if (typeof state.duel.dayunFrozen !== 'boolean') state.duel.dayunFrozen = false;
  }
  if (state.resolution && !Array.isArray(state.resolution.defuseAsked)) state.resolution.defuseAsked = [];
  if (state.interrupt === undefined) state.interrupt = null;
  if (state.pending && state.pending.type === 'gongzuotai' && !state.pending.stage) state.pending.stage = 'basic';
  if (state.pending && state.pending.type === 'tax' && !state.pending.then) state.pending.then = 'respond';
  for (const p of state.players) {
    if (typeof p.isBot !== 'boolean') p.isBot = false;
    if (typeof p.maxHp !== 'number') p.maxHp = MAX_HP;
    if (typeof p.erosionLoss !== 'number') p.erosionLoss = 0;
    if (typeof p.nugefuAsSha !== 'boolean') p.nugefuAsSha = false;
    if (typeof p.duelBanNext !== 'boolean') p.duelBanNext = false;
    if (typeof p.duelBanTurn !== 'boolean') p.duelBanTurn = false;
    if (typeof p.healBonus !== 'number') p.healBonus = 0;
    if (typeof p.hurtBonus !== 'number') p.hurtBonus = 0;
    if (typeof p.satietyBonus !== 'number') p.satietyBonus = 0;
    if (typeof p.noSatNextTurn !== 'boolean') p.noSatNextTurn = false;
    if (p.avatarUrl === undefined) p.avatarUrl = null;
    if (!Array.isArray(p.achievements)) p.achievements = [];
    if (typeof p.damageTaken !== 'number') p.damageTaken = 0;
    if (typeof p.summonedSeq !== 'number') p.summonedSeq = -1;
    if (typeof p.summonedCount !== 'number') p.summonedCount = 0;
  }
}

export function applyGameMove(state: GameState, userId: string, move: Move): GameState {
  ensureState(state);
  return applyMove(state, userId, move);
}

export function toGameView(
  state: GameState,
  gameId: string,
  version: number,
  status: string,
  roomId: string,
  viewerId: string
): GameView {
  ensureState(state);
  const viewer = playerById(state, viewerId);
  const canAct = !!viewer && viewer.alive && state.phase !== 'over' && (
    (!!state.pending && state.pending.player === viewer.seat) ||
    (!state.pending && state.phase === 'play' && state.turn === viewer.seat)
  );
  const duel = state.duel;
  return {
    id: gameId,
    version,
    status,
    roomId,
    phase: state.phase,
    turn: state.turn,
    round: state.round,
    deadline: state.deadline,
    players: state.players.map((p) => ({
      id: p.id,
      name: p.name,
      isBot: !!p.isBot,
      seat: p.seat,
      hp: p.hp,
      maxHp: p.maxHp,
      satiety: p.satiety,
      handCount: p.hand.length,
      alive: p.alive,
      isTurn: state.turn === p.seat && state.phase !== 'over',
      drawsUsed: p.drawsUsed,
      duelsUsed: p.duelsUsed,
      placement: p.placement,
      statuses: statusesFor(state, p),
      revealHand: p.revealHandTurn ? p.hand.map(publicCard) : null,
      equipment: p.equipment ? publicCard(p.equipment) : null,
      offhand: p.offhand ? publicCard(p.offhand) : null,
      avatarUrl: p.avatarUrl || null
    })),
    you: {
      id: viewerId,
      seat: viewer ? viewer.seat : -1,
      hand: viewer ? viewer.hand.map(publicCard) : [],
      canAct,
      nugefuAsSha: !!viewer && viewer.nugefuAsSha
    },
    duel: duel ? (() => {
      const attackVisible = duel.revealed || (!!viewer && viewer.seat === duel.lead);
      return {
        lead: duel.lead,
        follow: duel.follow,
        attack: attackVisible ? publicCard(duel.attack) : null,
        attackHidden: !attackVisible,
        reply: duel.reply ? publicCard(duel.reply) : null,
        practiceBy: duel.practiceBy,
        magnumBy: duel.magnumBy,
        antimatterBy: duel.antimatterBy,
        iceShield: Object.keys(duel.iceShield).filter((k) => duel.iceShield[k]).map((k) => Number(k)),
        weapon: duel.weapon,
        weaponOwner: duel.weaponOwner,
        noShan: duel.noShan,
        attackPoint: attackVisible ? duelAttackPoint(state, duel) : null
      };
    })() : null,
    pending: state.pending ? publicPending(state, state.pending) : null,
    basicCount: state.basicDeck.length,
    functionCount: state.functionDeck.length,
    equipmentCount: state.equipmentDeck.length,
    discardCount: state.discard.length,
    event: state.events.length ? { id: state.events[0].id, name: state.events[0].name, expiresRound: state.events[0].expiresRound } : null,
    events: state.events.map((e) => ({
      id: e.id,
      name: e.name,
      expiresRound: e.expiresRound,
      remaining: Math.max(0, e.expiresRound - state.round + 1)
    })),
    truce: truceRoundsLeft(state),
    reveal: state.reveal ? { seat: state.reveal.seat, cards: state.reveal.cards.map(publicCard) } : null,
    bait: state.bait ? { seat: state.bait.seat, owner: state.bait.owner, lifted: state.baitOffTurn === state.turnSeq } : null,
    log: state.log.slice(-90),
    winnerId: state.winnerId
  };
}
