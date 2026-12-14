export const MAX_HP = 6;
export const MAX_SATIETY = 6;
export const DISCARD_BASE_WEIGHT = 6;
export const TURN_MS = 25000;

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
  | 'jingtangmu' | 'naoshi' | 'shijian' | 'shuimubing';
export type EquipId =
  | 'qinggang' | 'hanbing' | 'zuolian' | 'youlian' | 'tujidun' | 'zuzhou'
  | 'tuteng' | 'zhongchui' | 'shile' | 'xiaoye' | 'modan' | 'awm' | 'g18'
  | 'liutao' | 'gangguan' | 'timi' | 'cisheng' | 'shuidi' | 'jita' | 'langyabang';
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
  pendingExtraTurn: boolean;
  equipment: Card | null;
  offhand: Card | null;
  usedLeftThisTurn: boolean;
  skipNextPlay: boolean;
  timiTurn: number;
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
  taxedAttack: string | null;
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
  | { type: 'gongzuotai'; player: number; options: string[] }
  | { type: 'sixiang'; player: number; target: number }
  | { type: 'dengdua'; player: number; target: number; viewedUid: string; options: string[] }
  | { type: 'dying'; player: number; canHeal: boolean; canPotion: boolean; source: number | null; foe?: number | null }
  | { type: 'discard'; player: number; limit: number }
  | { type: 'weapon'; player: number; options: Array<'zuolian' | 'youlian'>; basics: string[] }
  | { type: 'tax'; player: number }
  | { type: 'hanbing'; player: number; target: number; need: number; picked: string[] }
  | { type: 'guitar'; player: number; options: string[] }
  | { type: 'convert'; player: number; options: string[] };

export interface GameLog {
  at: string;
  text: string;
}

export type EventId = 'fengrao' | 'qinshi' | 'zhian' | 'wenyi' | 'cibao' | 'jihuang';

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
  steps: number;
}

export type ResumeKind = 'play' | 'endTurn' | 'preTurn';

export interface RevealState {
  seat: number;
  cards: Card[];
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
  events: EventState[];
  turnStartEventsSeq: number;
  settings: { naturalEvents: boolean; eventChance: number; truce: boolean; truceRounds: number };
  deferredGuitar: { seat: number; other: number } | null;
}

export interface Move {
  type:
    | 'heal' | 'draw' | 'craft' | 'duel' | 'respond' | 'continue' | 'retake'
    | 'discard' | 'end' | 'timeout'
    | 'playFunction' | 'nullify' | 'preDuel' | 'preTurn' | 'extra'
    | 'pickCard' | 'gongzuotai' | 'sixiang' | 'dengdua' | 'dying'
    | 'equip' | 'weapon' | 'tax' | 'hanbing' | 'guitar' | 'convert';
  cardUid?: string;
  cardUids?: string[];
  targetSeat?: number;
  use?: boolean;
  point?: number;
  index?: number;
  suitFrom?: Suit;
  suitTo?: Suit;
  action?: 'heal' | 'potion' | 'giveup';
  weapon?: 'zuolian' | 'youlian' | null;
  slot?: 'equipment' | 'offhand';
  entry?: string;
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
  { id: 'bingkai', name: '冰铠甲', faces: [['♠', '5'], ['♣', '7']] },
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
  { id: 'shuimubing', name: '水母病', faces: [['♣', '3']] }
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
  { id: 'zuolian', name: '左镰刀爪', faces: [['♦', '6']] },
  { id: 'youlian', name: '右镰刀爪', faces: [['♠', '10']] },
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
  { id: 'langyabang', name: '狼牙棒', faces: [['♥', '2']] }
];

const EQUIP_BY_ID: Record<string, EquipDef> = {};
for (const def of EQUIP_DEFS) EQUIP_BY_ID[def.id] = def;

const CLAW_IDS: EquipId[] = ['zuolian', 'youlian'];

const PRE_TURN_IDS: FunctionId[] = ['jingtangmu', 'naoshi', 'shijian'];
const PRE_DUEL_ANY: FunctionId[] = ['bingkai', 'dunpai', 'fanwuzi', 'magnum'];
const SELF_SERVE: FunctionId[] = [
  'wuzhong', 'liliang', 'gongzuotai', 'zhiliao', 'dangao', 'juren', 'julie',
  'eluan', 'magnum', 'qiaolezi', 'heiyu', 'yinlibo', 'danshengbinggun',
  'zhailongpaomian', 'gousheng', 'shuimubing'
];
const TARGET_ANY_ALIVE: FunctionId[] = ['qinglvbinggun', 'shenqi', 'sixiang'];
const TARGET_OTHER: FunctionId[] = ['guohe', 'shunshou', 'yanpai', 'dengdua', 'wugao', 'pinhaofan'];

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
  jihuang: { name: '饥荒', rounds: 2, effect: '玩家回合开始时不再有饱食度回复' }
};
const EVENT_POOL: EventId[] = ['fengrao', 'qinshi', 'zhian', 'wenyi', 'cibao', 'jihuang'];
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
  if (winner) winner.placement = 1;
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
  if (player.equipment) looted.push(player.equipment);
  if (player.offhand) looted.push(player.offhand);
  player.hand = [];
  player.equipment = null;
  player.offhand = null;
  const scavenger = !!source && source !== player && source.alive &&
    hasEquipped(state, source, 'cisheng') && !(duelFoe === source.seat && foeQinggang);
  if (scavenger && source && looted.length) {
    source.hand.push(...looted);
    log(state, `${source.name} 的【次声波氢弹】夺走了 ${player.name} 的 ${looted.length} 张牌。`);
  } else {
    state.discard.push(...looted);
  }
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

function triggerRandomEvent(state: GameState, source: string): void {
  const inactive = EVENT_POOL.filter((id) => !eventActive(state, id));
  const pool = inactive.length ? inactive : EVENT_POOL;
  const id = pickRandom(pool);
  if (!id) return;
  spawnEvent(state, id, source);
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
  if (player.hp > player.maxHp) player.hp = player.maxHp;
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
    log(state, `${target.name} 受【鹅卵石】影响，濒死时直接死亡。`);
    eliminate(state, target, source, foe);
    return;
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
    log(state, `${target.name} 的【不死图腾】碎裂，血量回复至 4 点。`);
    return;
  }
  if (equipActiveVs(state, target, foe, 'shile')) {
    log(state, `${target.name} 的【失乐园】令其无法以常规方式回血，直接死亡。`);
    eliminate(state, target, source, foe);
    return;
  }
  const canHeal = target.satiety > 0;
  const canPotion = target.hand.some((c) => c.id === 'zhiliao');
  log(state, `${target.name} 进入濒死（血量 0）。`);
  state.pending = { type: 'dying', player: target.seat, canHeal, canPotion, source: source ? source.seat : null, foe };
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
  duelFoe: number | null = null
): void {
  if (!target.alive || amount <= 0) return;
  const trueDamage = !!source && source !== target && source.alive && equipUsable(state, source, target, 'cisheng', inDuel);
  if (trueDamage) {
    log(state, `${source ? source.name : '对方'} 的【次声波氢弹】令本次伤害无法被减免或免疫。`);
  } else if (equipUsable(state, target, source, 'timi', inDuel)) {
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
  if (amount <= 0) {
    log(state, `${target.name} 的装备抵挡了这次伤害。`);
    return;
  }
  target.hp = Math.max(0, target.hp - amount);
  log(state, `${target.name} 受到 ${amount} 点伤害（${reason}），剩余 ${target.hp} 点血量。`);
  if (source && source.alive && source !== target && inDuel && equipUsable(state, source, target, 'shile', inDuel)) {
    const gained = Math.min(Math.max(0, amount - 1), source.maxHp - source.hp);
    if (gained > 0) {
      source.hp += gained;
      log(state, `${source.name} 的【失乐园】汲取了 ${gained} 点血量（${source.hp}/${source.maxHp}）。`);
    }
  }
  if (equipUsable(state, target, source, 'zuzhou', inDuel) && target.hp > 0) {
    target.hp = 0;
    log(state, `${target.name} 的【诅咒之刃】反噬，立刻进入濒死。`);
  }
  if (target.hp <= 0 || direct) beginDying(state, target, reason, direct, source, duelFoe);
}

function healHp(target: Player, amount: number): number {
  const healed = Math.min(amount, target.maxHp - target.hp);
  target.hp += healed;
  return healed;
}

function healSatiety(target: Player, amount: number): number {
  const healed = Math.min(amount, MAX_SATIETY - target.satiety);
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
  if (card.id === 'gangguan' || replaced.some((old) => old.id === 'gangguan')) gangguanBurst(state, player);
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

function discardLimit(player: Player): number {
  return Math.max(0, player.hp) + DISCARD_BASE_WEIGHT;
}

function discardExcess(player: Player): number {
  return Math.max(0, handWeight(player.hand) - discardLimit(player));
}

function discardableExcess(player: Player): number {
  const disposableWeight = handWeight(player.hand.filter((c) => c.id !== 'gousheng'));
  return Math.min(discardExcess(player), disposableWeight);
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
  player.pendingExtraTurn = false;
  player.skipWholeTurn = false;
  player.noCraftNoSatDraw = false;
  player.revealHandTurn = false;
  player.jelly = false;
  player.frenzy = false;
  player.frenzyDeaths = 0;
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
  const gained = satGain > 0 ? healSatiety(player, satGain) : 0;
  state.phase = 'starting';
  setDeadline(state);
  log(state, `—— 第 ${state.round} 轮 · ${player.name} 的回合 ——`);
  if (gained > 0) log(state, `${player.name} 回复 ${gained} 点饱食度。`);
  else if (satGain === 0) log(state, `${player.name} 受【饥荒】影响，没有饱食度回复。`);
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
    log(state, `${player.name} 受【左镰刀爪】影响，行动阶段被跳过。`);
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
  const extra = state.players.find((p) => p.alive && p.pendingExtraTurn);
  if (extra) {
    extra.pendingExtraTurn = false;
    log(state, `${extra.name} 的【T公司协议】生效，立即获得额外回合。`);
    beginTurn(state, extra.seat, true);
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
  if (discardableExcess(player) <= 0) {
    finishTurnEffects(state);
    return;
  }
  const limit = discardLimit(player);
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
  if (discardableExcess(player) > 0) {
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
      state.discard.push(...player.hand);
      player.hand = [];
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
    if (id !== 'pinhaofan' && cardCountOf(target) < 1) throw new Error('TARGET_NO_CARD');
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
  advanceNullify(state);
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
    const fn = drawCards(state, owner, 'function', 1);
    const bs = drawCards(state, owner, 'basic', 1);
    log(state, `${owner.name} 摸了 ${fn} 张功能牌和 ${bs} 张基本牌。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'gongzuotai') {
    const options = owner.hand.filter((c) => c.type === 'basic').map((c) => c.uid);
    state.pending = { type: 'gongzuotai', player: owner.seat, options };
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
    const healed = healHp(owner, 2);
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
    dealDamage(state, victim, 5, '【巨人口哨】');
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
    finishResolution(state);
    return;
  }
  if (card.id === 'julie') {
    owner.frenzy = true;
    owner.frenzyDeaths = 0;
    log(state, `${owner.name} 的【剧烈搏动】开始：本回合拼点不限次数、伤害 +2；其他玩家濒死即死。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'eluan') {
    owner.pebbleTurns = 2;
    log(state, `${owner.name} 握住【鹅卵石】：接下来两个回合开始时回复 2 点血量，效果结束前濒死即死。`);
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
    log(state, `${owner.name} 打出【我要验牌】，展示了 ${target.name} 的全部手牌。`);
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
    state.discard.push(...target.hand);
    target.hand = [];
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
    const gained = healSatiety(owner, dry ? 3 : 1);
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
    triggerRandomEvent(state, `【引力波天线】`);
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
  finishResolution(state);
}

/* ---------------- 拼点 ---------------- */

function duelAttackPoint(duel: Duel): number {
  if (duel.weapon === 'zuolian' && duel.weaponOwner === duel.lead && duel.attack.id === 'sha') {
    return Math.max(duel.attack.point, 11);
  }
  return duel.attack.point;
}

function markDuelPlayed(duel: Duel, player: Player): void {
  const key = String(player.seat);
  duel.played[key] = (duel.played[key] || 0) + 1;
}

function zhongchuiBonus(state: GameState, duel: Duel): number {
  const attacker = playerAt(state, duel.lead);
  const defender = playerAt(state, duel.follow);
  if (!attacker || !defender) return 0;
  if (!equipmentActive(state, attacker, defender, 'zhongchui')) return 0;
  return Math.max(0, (duel.played[String(attacker.seat)] || 0) - 1);
}

function duelDamageAmount(state: GameState, duel: Duel): number {
  const attacker = playerAt(state, duel.lead);
  const defender = playerAt(state, duel.follow);
  if (!attacker) return damageForPoint(duelAttackPoint(duel));
  let amount = damageForPoint(duelAttackPoint(duel));
  if (duel.antimatterBy === attacker.seat && duel.attack.id === 'sha' && effectiveSuit(attacker, duel.attack) === '♠') {
    amount = 3;
  }
  if (duel.weapon === 'youlian' && duel.weaponOwner === attacker.seat) {
    amount += 1;
    if (attacker.usedLeftThisTurn) amount += 1;
  }
  amount += attacker.duelDamageBonus;
  if (attacker.frenzy) amount += 2;
  amount += zhongchuiBonus(state, duel);
  if (defender && equipmentActive(state, attacker, defender, 'zuzhou')) amount = 5;
  return amount;
}

function duelBlockReason(state: GameState, player: Player): string | null {
  if (eventActive(state, 'zhian')) return '【治安】期间不能进行拼点';
  if (truceActive(state)) return '开局休战期间不能进行拼点';
  if (player.blackDomain) return '【黑域】期间不能发起拼点';
  return null;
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
    taxedAttack: null
  };
  markDuelPlayed(state.duel, actor);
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
    .filter((c) => ids.includes(c.id as FunctionId))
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
  point: number | undefined
): boolean {
  const duel = state.duel;
  if (!duel) return false;
  takeCard(actor, card.uid);
  state.discard.push(card);
  duel.preCount[role] = (duel.preCount[role] || 0) + 1;
  markDuelPlayed(duel, actor);
  if (card.id === 'lianlian') {
    duel.practiceBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【咱俩练练】：若其赢得本次拼点，对方行动阶段立即结束。`);
  } else if (card.id === 'bingkai') {
    duel.iceShield[String(actor.seat)] = true;
    log(state, `${actor.name} 拼点前打出【冰铠甲】：首次将受伤时免伤并夺取先手。`);
  } else if (card.id === 'dunpai') {
    if (role === 'lead') {
      duel.noResponseBy = actor.seat;
      log(state, `${actor.name} 拼点前打出【防暴盾牌】：对方无法响应首张【杀】。`);
    } else {
      const p = typeof point === 'number' ? point : 0;
      if (!p) throw new Error('POINT_REQUIRED');
      const opponent = playerAt(state, duel.lead);
      const blocked = !opponent || !opponent.hand.some((c) => c.id === 'sha' && c.point === p);
      log(state, `${actor.name} 拼点前打出【防暴盾牌】，声明 ${p} 点。`);
      if (blocked) {
        log(state, `${opponent ? opponent.name : '对方'} 手中没有 ${p} 点的【杀】，本次拼点失效。`);
        state.duel = null;
        state.pending = null;
        state.phase = 'play';
        state.resume = 'play';
        setDeadline(state);
        return true;
      }
      log(state, `${opponent ? opponent.name : '对方'} 手中存在 ${p} 点的【杀】，拼点照常进行。`);
    }
  } else if (card.id === 'magnum') {
    duel.magnumBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【.338马格南】：若其赢得本次拼点，对方直接进入濒死。`);
  } else if (card.id === 'fanwuzi') {
    duel.antimatterBy = actor.seat;
    log(state, `${actor.name} 拼点前打出【反物质子弹】：本次拼点中其黑桃【杀】造成 3 点伤害。`);
  }
  return false;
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
  const follow = playerAt(state, duel.follow);
  const lead = playerAt(state, duel.lead);
  if (!follow || !follow.alive) {
    endDuel(state, false);
    return;
  }
  if (lead && duel.attack.id === 'sha' && duel.taxedAttack !== duel.attack.uid &&
    equipmentActive(state, lead, follow, 'gangguan') && follow.hand.length) {
    duel.taxedAttack = duel.attack.uid;
    log(state, `${lead.name} 的【钢管】震响，${follow.name} 须弃置一张手牌。`);
    state.pending = { type: 'tax', player: follow.seat };
    state.phase = 'respond';
    state.resume = 'play';
    setDeadline(state);
    return;
  }
  let forced = false;
  if (duel.noResponseBy === duel.lead) {
    duel.noResponseBy = null;
    forced = true;
    log(state, `${follow.name} 受【防暴盾牌】影响，无法响应${logCard(duel.attack)}。`);
  }
  state.pending = { type: 'respond', player: follow.seat, forced };
  state.phase = 'respond';
  state.resume = 'play';
  setDeadline(state);
}

function endDuel(state: GameState, practiceWin: boolean): void {
  const duel = state.duel;
  const rightClaw = !!duel && duel.weapon === 'youlian';
  state.duel = null;
  state.pending = null;
  state.phase = state.phase === 'over' ? 'over' : 'play';
  const endTurnNow = practiceWin || rightClaw;
  state.resume = endTurnNow ? 'endTurn' : 'play';
  if (state.phase !== 'over') setDeadline(state);
  if (endTurnNow) {
    const current = playerAt(state, state.turn);
    if (current) {
      if (practiceWin) log(state, `${current.name} 被【咱俩练练】拖住，行动阶段结束。`);
      else log(state, `${current.name} 使用【右镰刀爪】后行动阶段结束。`);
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
  log(state, `${victim.name} 的【冰铠甲】防止了这次伤害，并获得先手；${source.name} 无法响应其下一张牌。`);
  return true;
}

function markLeftClawHit(state: GameState, duel: Duel, target: Player): void {
  if (duel.weapon !== 'zuolian' || duel.weaponOwner !== duel.lead) return;
  target.skipNextPlay = true;
  log(state, `${target.name} 被【左镰刀爪】击中，下个行动阶段将被跳过。`);
}

function applyDuelHit(state: GameState, duel: Duel, follow: Player, lead: Player, frozen: boolean): void {
  const magnum = duel.magnumBy === lead.seat;
  const practiceWin = duel.practiceBy === duel.lead;
  const rightClaw = duel.weapon === 'youlian';
  const amount = duelDamageAmount(state, duel);

  if (equipmentActive(state, lead, follow, 'g18')) {
    const stolen = follow.equipment ? { card: follow.equipment, slot: 'equipment' as const }
      : (follow.offhand ? { card: follow.offhand, slot: 'offhand' as const } : null);
    if (stolen) {
      if (stolen.slot === 'offhand') follow.offhand = null;
      else follow.equipment = null;
      lead.hand.push(stolen.card);
      log(state, `${lead.name} 的【G18】夺取了 ${follow.name} 的【${stolen.card.name}】，收入手牌。`);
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
    if (follow.alive) markLeftClawHit(state, duel, follow);
  } else {
    dealDamage(state, follow, amount, `${logCard(duel.attack)}`, magnum, lead, true, lead.seat);
    if (isDyingPending(state)) return;
    if (isOver(state)) return;
    if (follow.alive) markLeftClawHit(state, duel, follow);
  }

  if (equipmentActive(state, lead, follow, 'jita') && !state.deferredGuitar) {
    const total = lead.hand.reduce((sum, c) => sum + (c.point || 0), 0);
    if (total >= 16) state.deferredGuitar = { seat: lead.seat, other: follow.seat };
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
  log(state, `${actor.name} 以${logCard(card)}接杀，受到 1 点伤害并获得先手。`);
  const shielded = tryIceShield(state, duel, actor, lead);
  if (shielded) {
    duel.attack = card;
    duel.reply = null;
    log(state, `${actor.name} 的【冰铠甲】免除了接杀伤害，并获得先手。`);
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
  if (equipmentActive(state, actor, retaker, 'tujidun')) {
    duel.noShan = true;
    log(state, `${actor.name} 的【突击盾】令对方本次拼点不能再以【闪】响应。`);
  }
  const noShan = duel.noShan;
  const noLimit = equipmentActive(state, retaker, actor, 'shuidi');
  const options = noShan ? [] : retaker.hand
    .filter((c) => c.id === 'shan' && (noLimit || c.point > card.point))
    .map((c) => c.uid);
  if (!options.length) {
    startDuelContinue(state);
    return;
  }
  state.pending = { type: 'retake', player: retaker.seat, threshold: card.point };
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
  const options = lead.hand.filter((c) => c.id === 'sha' && c.point > threshold).map((c) => c.uid);
  if (!options.length) {
    log(state, '本次拼点结束。');
    endDuel(state, false);
    return;
  }
  state.pending = { type: 'continue', player: lead.seat, threshold };
  state.phase = 'respond';
  setDeadline(state);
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
    equipCard(state, actor, card);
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
    if (!actor.frenzy && !actor.jelly && actor.duelsUsed >= 3) throw new Error('DUEL_LIMIT');
    if (!actor.frenzy && !actor.jelly && actor.dueled.includes(move.targetSeat)) throw new Error('TARGET_ALREADY_DUELED');
    const blocked = duelBlockReason(state, actor);
    if (blocked) throw new Error(truceActive(state) ? 'TRUCE_BLOCKED' : 'DUEL_BLOCKED');
    const target = playerAt(state, move.targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    if (target.seat === actor.seat) throw new Error('TARGET_INVALID');
    if (!canBeDuelTarget(state, target)) throw new Error('TARGET_BLOCKED');
    const card = takeCard(actor, move.cardUid || '');
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'sha') throw new Error('NOT_SHA');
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
    if (card.type !== 'function') throw new Error('NOT_FUNCTION');
    const id = card.id as FunctionId;
    if (id === 'wuxie') {
      actor.hand.push(card);
      throw new Error('WUXIE_ONLY_RESPONSE');
    }
    if (id === 'tprot') {
      actor.hand.push(card);
      throw new Error('TPROT_ONLY_REACTION');
    }
    if (PRE_TURN_IDS.includes(id)) {
      actor.hand.push(card);
      throw new Error('PRETURN_ONLY');
    }
    if (['bingkai', 'dunpai', 'fanwuzi', 'lianlian'].includes(id)) {
      actor.hand.push(card);
      throw new Error('PREDUEL_ONLY');
    }
    if (truceActive(state) && (TARGET_OTHER.includes(id) || TARGET_ANY_ALIVE.includes(id))) {
      actor.hand.push(card);
      throw new Error('TRUCE_BLOCKED');
    }
    if (id === 'gousheng' && actor.hand.filter((c) => c.id === 'gousheng').length >= 8) {
      actor.hand.push(card);
      throw new Error('TOKEN_LIMIT');
    }
    if (id === 'gongzuotai' && !actor.hand.some((c) => c.type === 'basic')) {
      actor.hand.push(card);
      throw new Error('NEED_BASIC');
    }
    if (id === 'zhiliao' && actor.hp >= actor.maxHp) {
      actor.hand.push(card);
      throw new Error('HP_FULL');
    }
    if (id === 'zhiliao' && !canHealHp(state, actor)) {
      actor.hand.push(card);
      throw new Error('CANNOT_HEAL');
    }
    let target: Player | null = null;
    try {
      target = functionTarget(state, actor, id, move.targetSeat);
    } catch (err) {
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
    if (action === 'potion') {
      if (!pending.canPotion) throw new Error('CANNOT_HEAL');
      const potion = removeCardById(actor, 'zhiliao');
      if (!potion) throw new Error('CARD_NOT_FOUND');
      state.discard.push(potion);
      const healed = healHp(actor, 2);
      log(state, `${actor.name} 使用【治疗药水】自救，回复 ${healed} 点血量。`);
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
      actor.pendingExtraTurn = true;
      log(state, `${actor.name} 在其他玩家的回合打出【T公司协议】，将在当前回合结束后获得额外回合。`);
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
      log(state, `${actor.name} 弃置 ${paid.length} 张基本牌，使用【左镰刀爪】发起拼点。`);
    } else if (choice === 'youlian') {
      if (!pending.options.includes('youlian')) throw new Error('WEAPON_NOT_OPTION');
      duel.weapon = 'youlian';
      duel.weaponOwner = actor.seat;
      log(state, `${actor.name} 使用【右镰刀爪】发起拼点。`);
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
    log(state, `${actor.name} 受【钢管】影响，弃置了${logCard(card)}。`);
    state.pending = null;
    startDuelResponse(state);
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
    log(state, `${actor.name} 拨响【无名歌者的吉他】，弃置点数合计 ${sum} 的牌，令场上发生一件特殊事件。`);
    state.pending = null;
    triggerRandomEvent(state, '【无名歌者的吉他】');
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
    state.pending = null;
    const cancelled = applyPreDuelCard(state, actor, card, pending.role, move.point);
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
    if (card.type !== 'basic') throw new Error('WRONG_RESPONSE_CARD');
    const lead = playerAt(state, duel.lead);
    const noFang = duel.weapon === 'youlian' && duel.weaponOwner === duel.lead;
    const isFang = card.id === 'fang' || (card.id === 'shan' && equipmentActive(state, actor, lead, 'tujidun'));
    if (noFang && isFang) throw new Error('FANG_BLOCKED');
    if (duel.noShan && card.id === 'shan') throw new Error('SHAN_BLOCKED');
    if (card.id === 'sha' && equipmentActive(state, actor, lead, 'modan')) throw new Error('SHA_BLOCKED');
    const noLimit = equipmentActive(state, actor, lead, 'shuidi');
    if (!noLimit && card.point <= duelAttackPoint(duel)) {
      const equalFang = isFang && duel.attack.id === 'sha' && card.point === duelAttackPoint(duel);
      if (!equalFang) throw new Error('POINT_TOO_LOW');
    }
    state.discard.push(card);
    duel.reply = card;
    markDuelPlayed(duel, actor);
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
      endDuel(state, false);
      return;
    }
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'sha') throw new Error('NOT_SHA');
    if (card.point <= pending.threshold) throw new Error('POINT_TOO_LOW');
    state.discard.push(card);
    duel.attack = card;
    duel.reply = null;
    duel.taxedAttack = null;
    markDuelPlayed(duel, actor);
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
    if (card.id !== 'shan') throw new Error('WRONG_RETAKE_CARD');
    const other = playerAt(state, duel.follow);
    const noLimit = equipmentActive(state, actor, other, 'shuidi');
    if (!noLimit && card.point <= pending.threshold) throw new Error('POINT_TOO_LOW');
    state.discard.push(card);
    swapDuelSides(duel);
    duel.attack = card;
    duel.reply = null;
    markDuelPlayed(duel, actor);
    state.pending = null;
    log(state, `${actor.name} 以${logCard(card)}夺回先手。`);
    startDuelContinue(state);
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
    const fromEquip = move.entry === 'equipment' || move.entry === 'offhand';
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
    }
    if (fromEquip && card.id === 'gangguan') gangguanBurst(state, target);
    state.pending = null;
    finishResolution(state);
    return;
  }

  if (pending.type === 'gongzuotai') {
    if (move.type !== 'gongzuotai') throw new Error('CRAFT_PICK_REQUIRED');
    if (!move.cardUid || !pending.options.includes(move.cardUid)) throw new Error('CARD_NOT_OPTION');
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    state.discard.push(card);
    const drawn = drawCards(state, actor, 'equipment', 1);
    log(state, `${actor.name} 弃置${logCard(card)}，摸了 ${drawn} 张装备牌。`);
    state.pending = null;
    finishResolution(state);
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
          const potion = removeCardById(actor, 'zhiliao');
          if (potion) {
            state.discard.push(potion);
            healHp(actor, 2);
            log(state, `${actor.name} 超时，自动使用【治疗药水】自救。`);
          }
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
      state.pending = null;
      log(state, '本次拼点超时结束。');
      endDuel(state, false);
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
      const uid = pending.options[0];
      if (actor && uid) {
        const card = takeCard(actor, uid);
        if (card) state.discard.push(card);
        const drawn = drawCards(state, actor, 'equipment', 1);
        log(state, `${actor.name} 超时，自动整备并摸了 ${drawn} 张装备牌。`);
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
        log(state, `${actor.name} 超时，受【钢管】影响自动弃置了${logCard(card)}。`);
      }
      state.pending = null;
      startDuelResponse(state);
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
  canPotion?: boolean;
  weaponOptions?: Array<'zuolian' | 'youlian'>;
  basics?: string[];
  need?: number;
  noFang?: boolean;
  noShan?: boolean;
  noSha?: boolean;
  noLimit?: boolean;
  fangEqual?: boolean;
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
  you: { id: string; seat: number; hand: PublicCard[]; canAct: boolean };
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
  if (p.pendingExtraTurn) out.push('额外回合');
  if (p.skipNextPlay) out.push('将跳行动');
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
    base.threshold = duel ? duelAttackPoint(duel) : 0;
    if (duel) {
      const lead = playerAt(state, duel.lead);
      base.noFang = duel.weapon === 'youlian' && duel.weaponOwner === duel.lead;
      base.noShan = duel.noShan;
      base.noLimit = equipmentActive(state, playerAt(state, pending.player), lead, 'shuidi');
      base.noSha = equipmentActive(state, playerAt(state, pending.player), lead, 'modan');
      base.fangEqual = duel.attack.id === 'sha';
    }
  } else if (pending.type === 'continue') {
    base.threshold = pending.threshold;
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
    base.canPotion = pending.canPotion;
  } else if (pending.type === 'discard') {
    base.discardLimit = pending.limit;
    const actor = playerAt(state, pending.player);
    base.discardWeight = actor ? handWeight(actor.hand) : 0;
  } else if (pending.type === 'gongzuotai') {
    base.options = pending.options;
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
  }
  return base;
}

export function createGame(
  members: Array<{ id: string; accountId: string; name: string; isBot?: boolean }>,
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
      pendingExtraTurn: false,
      equipment: null,
      offhand: null,
      usedLeftThisTurn: false,
      skipNextPlay: false,
      timiTurn: -1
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
    events: [],
    turnStartEventsSeq: 0,
    settings,
    deferredGuitar: null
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
  const lead = playerAt(state, duel.lead);
  const point = duelAttackPoint(duel);
  const noFang = duel.weapon === 'youlian' && duel.weaponOwner === duel.lead;
  const noLimit = equipmentActive(state, bot, lead, 'shuidi');
  const priority = (card: Card): number => (card.id === 'shan' ? 0 : card.id === 'fang' ? 1 : 2);
  const valid = bot.hand.filter((c) => {
    if (c.type !== 'basic') return false;
    if (c.id === 'sha' && equipmentActive(state, bot, lead, 'modan')) return false;
    if (c.id === 'shan' && duel.noShan) return false;
    const isFang = c.id === 'fang' || (c.id === 'shan' && equipmentActive(state, bot, lead, 'tujidun'));
    if (noFang && isFang) return false;
    if (!noLimit && c.point <= point) {
      const equalFang = isFang && duel.attack.id === 'sha' && c.point === point;
      if (!equalFang) return false;
    }
    return true;
  });
  valid.sort((a, b) => priority(a) - priority(b) || a.point - b.point);
  return valid[0] || null;
}

function botPendingMove(state: GameState, bot: Player, pending: Pending): Move {
  if (pending.type === 'convert') {
    return { type: 'convert', cardUid: pending.options[0] };
  }
  if (pending.type === 'dying') {
    const action = pending.canPotion ? 'potion' : pending.canHeal ? 'heal' : 'giveup';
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
  if (pending.type === 'gongzuotai') return { type: 'gongzuotai', cardUid: pending.options[0] };
  if (pending.type === 'sixiang') return { type: 'sixiang', suitFrom: SUIT_PAIRS[0][0], suitTo: SUIT_PAIRS[0][1] };
  if (pending.type === 'dengdua') return { type: 'dengdua' };
  return { type: 'end' };
}

function botPlayMove(state: GameState, bot: Player): Move {
  if (bot.hp < bot.maxHp && bot.satiety > 0 && canHealHp(state, bot)) return { type: 'heal' };
  const equip = bot.hand.find((c) => c.type === 'equipment');
  if (equip) return { type: 'equip', cardUid: equip.uid };
  const sha = bot.hand.find((c) => c.id === 'sha');
  const canDuel = !!sha && !duelBlockReason(state, bot) &&
    (bot.frenzy || bot.jelly || (bot.duelsUsed < 3));
  if (canDuel) {
    const targets = state.players
      .filter((p) => p.alive && p.seat !== bot.seat && !bot.dueled.includes(p.seat) && canBeDuelTarget(state, p))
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
  if (state.duel && typeof state.duel.revealed !== 'boolean') state.duel.revealed = true;
  for (const p of state.players) {
    if (typeof p.isBot !== 'boolean') p.isBot = false;
    if (typeof p.maxHp !== 'number') p.maxHp = MAX_HP;
    if (typeof p.erosionLoss !== 'number') p.erosionLoss = 0;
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
      offhand: p.offhand ? publicCard(p.offhand) : null
    })),
    you: {
      id: viewerId,
      seat: viewer ? viewer.seat : -1,
      hand: viewer ? viewer.hand.map(publicCard) : [],
      canAct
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
        attackPoint: attackVisible ? duelAttackPoint(duel) : null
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
    log: state.log.slice(-90),
    winnerId: state.winnerId
  };
}
