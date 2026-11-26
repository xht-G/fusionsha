export const MAX_HP = 6;
export const MAX_SATIETY = 6;
export const HAND_LIMIT = 6;
export const TURN_MS = 15000;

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
export type CardId = BasicId | FunctionId;
export type CardType = 'basic' | 'function';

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
  seat: number;
  hp: number;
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
}

export interface Duel {
  lead: number;
  follow: number;
  attack: Card;
  reply: Card | null;
  chain: number;
  preRole: 'follow' | 'lead' | 'done';
  preDeclined: Record<string, boolean>;
  preCount: Record<string, number>;
  iceShield: Record<string, boolean>;
  noResponseBy: number | null;
  practiceBy: number | null;
  magnumBy: number | null;
  antimatterBy: number | null;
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
  | { type: 'dying'; player: number; canHeal: boolean; canPotion: boolean }
  | { type: 'discard'; player: number; need: number };

export interface GameLog {
  at: string;
  text: string;
}

export interface EventState {
  id: 'fengrao' | 'jihuang' | 'zhian' | 'wenyi' | 'cibao';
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
  discard: Card[];
  turn: number;
  round: number;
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
  event: EventState | null;
}

export interface Move {
  type:
    | 'heal' | 'draw' | 'craft' | 'duel' | 'respond' | 'continue' | 'retake'
    | 'discard' | 'end' | 'timeout'
    | 'playFunction' | 'nullify' | 'preDuel' | 'preTurn' | 'extra'
    | 'pickCard' | 'gongzuotai' | 'sixiang' | 'dengdua' | 'dying';
  cardUid?: string;
  cardUids?: string[];
  targetSeat?: number;
  use?: boolean;
  point?: number;
  index?: number;
  suitFrom?: Suit;
  suitTo?: Suit;
  action?: 'heal' | 'potion' | 'giveup';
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

const EVENT_POOL: Array<{ id: EventState['id']; name: string; rounds: number }> = [
  { id: 'fengrao', name: '丰收', rounds: 2 },
  { id: 'jihuang', name: '饥荒', rounds: 2 },
  { id: 'zhian', name: '治安', rounds: 2 },
  { id: 'wenyi', name: '瘟疫', rounds: 2 },
  { id: 'cibao', name: '磁暴', rounds: 2 }
];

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

function drawCards(state: GameState, player: Player, type: CardType, count: number): number {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    let deck = type === 'basic' ? state.basicDeck : state.functionDeck;
    if (!deck.length) {
      const reshuffled = state.discard.filter((c) => c.type === type && !c.token);
      if (!reshuffled.length) break;
      state.discard = state.discard.filter((c) => !(c.type === type && !c.token));
      const shuffled = shuffle(reshuffled);
      if (type === 'basic') state.basicDeck = shuffled;
      else state.functionDeck = shuffled;
      log(state, `${type === 'basic' ? '基本' : '功能'}牌弃牌洗回牌堆。`);
      deck = type === 'basic' ? state.basicDeck : state.functionDeck;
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

function nextAliveSeat(state: GameState, from: number): number {
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const seat = (from + step) % total;
    const p = playerAt(state, seat);
    if (p && p.alive) return seat;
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
  state.winnerId = winner ? winner.id : null;
  log(state, winner ? `${winner.name} 成为最后的存活者。` : '对局结束。');
}

function eliminate(state: GameState, player: Player): void {
  if (!player.alive) return;
  player.alive = false;
  player.hp = 0;
  state.discard.push(...player.hand);
  player.hand = [];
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
  finishGame(state);
}

function hasFrenzy(state: GameState, except: Player): Player | null {
  return state.players.find((p) => p.alive && p !== except && p.frenzy) || null;
}

function setDeadline(state: GameState): void {
  state.deadline = deadlineIso();
}

function eventActive(state: GameState, id: EventState['id']): boolean {
  return !!state.event && state.event.id === id;
}

function expireEvent(state: GameState): void {
  if (!state.event) return;
  if (state.round > state.event.expiresRound) {
    log(state, `特殊事件【${state.event.name}】结束。`);
    state.event = null;
  }
}

function triggerRandomEvent(state: GameState, source: string): void {
  const def = pickRandom(EVENT_POOL);
  if (!def) return;
  state.event = { id: def.id, name: def.name, expiresRound: state.round + def.rounds - 1 };
  log(state, `${source}引发特殊事件【${def.name}】，持续 ${def.rounds} 轮。`);
}

function beginDying(state: GameState, target: Player, reason: string, direct: boolean): void {
  if (!target.alive) return;
  if (direct) {
    target.hp = 0;
    log(state, `${target.name} 被${reason}直接打入濒死。`);
  }
  if (target.hp > 0) return;
  const frenzy = hasFrenzy(state, target);
  if (frenzy) {
    log(state, `${target.name} 在【剧烈搏动】下无法被救治，直接死亡。`);
    eliminate(state, target);
    return;
  }
  if (target.pebbleTurns > 0) {
    log(state, `${target.name} 受【鹅卵石】影响，濒死时直接死亡。`);
    eliminate(state, target);
    return;
  }
  if (eventActive(state, 'wenyi')) {
    log(state, `${target.name} 在【瘟疫】期间进入濒死，直接死亡。`);
    eliminate(state, target);
    return;
  }
  const canHeal = target.satiety > 0;
  const canPotion = target.hand.some((c) => c.id === 'zhiliao');
  log(state, `${target.name} 进入濒死（血量 0）。`);
  state.pending = { type: 'dying', player: target.seat, canHeal, canPotion };
  state.duel = null;
  state.deadline = deadlineIso();
}

function dealDamage(state: GameState, target: Player, amount: number, reason: string, direct = false): void {
  if (!target.alive || amount <= 0) return;
  target.hp = Math.max(0, target.hp - amount);
  log(state, `${target.name} 受到 ${amount} 点伤害（${reason}），剩余 ${target.hp} 点血量。`);
  if (target.hp <= 0 || direct) beginDying(state, target, reason, direct);
}

function healHp(target: Player, amount: number): number {
  const healed = Math.min(amount, MAX_HP - target.hp);
  target.hp += healed;
  return healed;
}

function healSatiety(target: Player, amount: number): number {
  const healed = Math.min(amount, MAX_SATIETY - target.satiety);
  target.satiety += healed;
  return healed;
}

function needsDiscard(player: Player): number {
  const discardable = player.hand.filter((c) => c.id !== 'gousheng').length;
  return Math.max(0, Math.min(player.hand.length - HAND_LIMIT, discardable));
}

function resumeAfter(state: GameState, resume: ResumeKind): void {
  state.pending = null;
  state.resolution = null;
  state.duel = null;
  if (state.phase === 'over') return;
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
  state.turn = seat;
  state.phase = 'starting';
  state.duel = null;
  state.pending = null;
  state.resolution = null;
  state.reveal = null;
  state.preTurnSeats = null;
  state.extraSeats = null;
  expireEvent(state);
  player.drawsUsed = 0;
  player.duelsUsed = 0;
  player.dueled = [];
  player.duelDamageBonus = 0;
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
  for (let step = 1; step < state.players.length; step += 1) {
    const other = playerAt(state, (seat + step) % state.players.length);
    if (!other || !other.alive || other.seat === seat) continue;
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
    log(state, `${player.name} 受【瘟疫】影响，失去 1 点血量（${Math.max(0, player.hp)}/${MAX_HP}）。`);
    if (player.hp <= 0) {
      beginDying(state, player, '【瘟疫】', false);
      if (state.pending && state.pending.type === 'dying') {
        state.resume = 'play';
        return;
      }
      if (state.phase === 'over') return;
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
  const drawn = drawCards(state, player, 'basic', 2);
  state.phase = 'starting';
  setDeadline(state);
  log(state, `—— 第 ${state.round} 轮 · ${player.name} 的回合 ——`);
  if (gained > 0) log(state, `${player.name} 回复 ${gained} 点饱食度。`);
  else if (satGain === 0) log(state, `${player.name} 受【饥荒】影响，没有饱食度回复。`);
  log(state, `${player.name} 摸了 ${drawn} 张基本牌。`);
  const seats: number[] = [];
  for (let step = 1; step < state.players.length; step += 1) {
    const other = playerAt(state, (player.seat + step) % state.players.length);
    if (!other || !other.alive || !other.hand.some((c) => c.id === 'tprot')) continue;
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

function enterDiscard(state: GameState): void {
  const player = playerAt(state, state.turn);
  if (!player) return;
  const need = needsDiscard(player);
  if (need <= 0) {
    finishTurnEffects(state);
    return;
  }
  state.phase = 'discard';
  state.pending = { type: 'discard', player: player.seat, need };
  setDeadline(state);
  log(state, `${player.name} 需要在弃牌阶段弃置 ${need} 张牌。`);
}

function endPlay(state: GameState): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, state.turn);
  if (!player) return;
  state.duel = null;
  state.pending = null;
  state.resolution = null;
  if (needsDiscard(player) > 0) {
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
    if (id !== 'pinhaofan' && target.hand.length < 1) throw new Error('TARGET_NO_CARD');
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
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const seat = (res.nullifyFrom + step) % total;
    const p = playerAt(state, seat);
    if (!p || !p.alive) continue;
    if (res.asked.includes(seat)) continue;
    if (seat === res.owner && !res.nullified) continue;
    if (!p.hand.some((c) => c.id === 'wuxie')) continue;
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
    log(state, `${owner.name} 使用【治疗药水】，回复 ${healed} 点血量（${owner.hp}/${MAX_HP}）。`);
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
    if (state.pending && state.pending.type === 'dying') return;
    if (state.phase === 'over') return;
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
    owner.hp = MAX_HP;
    owner.satiety = MAX_SATIETY;
    owner.sweetCurse = true;
    log(state, `${owner.name} 吃下【巧乐兹】，血量与饱食度回满；回合结束时若仍有手牌将直接死亡。`);
    finishResolution(state);
    return;
  }
  if (card.id === 'shuimubing') {
    owner.hp = MAX_HP;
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

function duelDamageAmount(state: GameState, duel: Duel): number {
  const attacker = playerAt(state, duel.lead);
  if (!attacker) return damageForPoint(duel.attack.point);
  let amount = damageForPoint(duel.attack.point);
  if (duel.antimatterBy === attacker.seat && duel.attack.id === 'sha' && effectiveSuit(attacker, duel.attack) === '♠') {
    amount = 3;
  }
  amount += attacker.duelDamageBonus;
  if (attacker.frenzy) amount += 2;
  return amount;
}

function duelBlockReason(state: GameState, player: Player): string | null {
  if (eventActive(state, 'zhian')) return '【治安】期间不能进行拼点';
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
    preRole: 'follow',
    preDeclined: {},
    preCount: {},
    iceShield: {},
    noResponseBy: null,
    practiceBy: null,
    magnumBy: null,
    antimatterBy: null
  };
  state.phase = 'respond';
  state.resume = 'play';
  state.reveal = null;
  setDeadline(state);
  log(state, `${actor.name} 对 ${target.name} 发起拼点，先手打出${logCard(card)}。`);
  advancePreDuel(state);
}

function preDuelOptions(duel: Duel, player: Player, role: 'follow' | 'lead'): string[] {
  const ids: FunctionId[] = role === 'follow' ? [...PRE_DUEL_ANY, 'lianlian'] : PRE_DUEL_ANY;
  return player.hand
    .filter((c) => ids.includes(c.id as FunctionId))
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
  const options = used >= 4 ? [] : preDuelOptions(duel, player, role);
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
  duel.chain += 1;
  if (duel.chain > 60) {
    log(state, '本次拼点过长，自动结束。');
    endDuel(state, false);
    return;
  }
  const follow = playerAt(state, duel.follow);
  if (!follow || !follow.alive) {
    endDuel(state, false);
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
  state.duel = null;
  state.pending = null;
  state.phase = state.phase === 'over' ? 'over' : 'play';
  state.resume = practiceWin ? 'endTurn' : 'play';
  if (state.phase !== 'over') setDeadline(state);
  if (practiceWin) {
    const current = playerAt(state, state.turn);
    if (current) log(state, `${current.name} 被【咱俩练练】拖住，行动阶段结束。`);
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
  const amount = duelDamageAmount(state, duel);
  const magnum = duel.magnumBy === lead.seat;
  const practiceWin = duel.practiceBy === duel.lead;
  log(state, `${follow.name} 受到 ${amount} 点拼点伤害。`);
  state.duel = null;
  state.pending = null;
  state.phase = 'play';
  state.resume = practiceWin ? 'endTurn' : 'play';
  dealDamage(state, follow, amount, `${logCard(duel.attack)}`, magnum);
  if (state.pending && state.pending.type === 'dying') return;
  if (state.phase === 'over') return;
  resumeAfter(state, state.resume);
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
  dealDamage(state, actor, 1, '接杀');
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
  log(state, `${actor.name} 以${logCard(card)}接防，免除伤害并获得先手。`);
  swapDuelSides(duel);
  const retaker = playerAt(state, duel.follow);
  if (!retaker) {
    endDuel(state, false);
    return;
  }
  const options = retaker.hand
    .filter((c) => c.id === 'shan' && c.point > card.point)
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
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.hp >= MAX_HP) throw new Error('HP_FULL');
    actor.satiety -= 1;
    actor.hp = Math.min(MAX_HP, actor.hp + 1);
    log(state, `${actor.name} 消耗 1 点饱食度，回复 1 点血量。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'draw') {
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.drawsUsed >= 2 && !actor.jelly) throw new Error('DRAW_LIMIT');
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
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      if (card.type !== 'basic') throw new Error('CRAFT_BASIC_ONLY');
      cards.push(card);
    }
    state.discard.push(...cards);
    actor.satiety -= 1;
    const drawn = drawCards(state, actor, 'function', 1);
    log(state, `${actor.name} 整备了两张基本牌，消耗 1 点饱食度，摸了 ${drawn} 张功能牌。`);
    setDeadline(state);
    return state;
  }

  if (move.type === 'duel') {
    if (typeof move.targetSeat !== 'number') throw new Error('TARGET_REQUIRED');
    if (!actor.frenzy && !actor.jelly && actor.duelsUsed >= 3) throw new Error('DUEL_LIMIT');
    if (!actor.frenzy && !actor.jelly && actor.dueled.includes(move.targetSeat)) throw new Error('TARGET_ALREADY_DUELED');
    const blocked = duelBlockReason(state, actor);
    if (blocked) throw new Error('DUEL_BLOCKED');
    const target = playerAt(state, move.targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    if (target.seat === actor.seat) throw new Error('TARGET_INVALID');
    if (!canBeDuelTarget(state, target)) throw new Error('TARGET_BLOCKED');
    const card = takeCard(actor, move.cardUid || '');
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'sha') throw new Error('NOT_SHA');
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
    if (id === 'gousheng' && actor.hand.filter((c) => c.id === 'gousheng').length >= 8) {
      actor.hand.push(card);
      throw new Error('TOKEN_LIMIT');
    }
    if (id === 'gongzuotai' && !actor.hand.some((c) => c.type === 'basic')) {
      actor.hand.push(card);
      throw new Error('NEED_BASIC');
    }
    if (id === 'zhiliao' && actor.hp >= MAX_HP) {
      actor.hand.push(card);
      throw new Error('HP_FULL');
    }
    let target: Player | null = null;
    try {
      target = functionTarget(state, actor, id, move.targetSeat);
    } catch (err) {
      actor.hand.push(card);
      throw err;
    }
    state.discard.push(card);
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

  if (pending.type === 'dying') {
    if (move.type !== 'dying') throw new Error('DYING_REQUIRED');
    const action = move.action || 'giveup';
    if (action === 'heal') {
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
    eliminate(state, actor);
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
    if (card.point <= duel.attack.point) throw new Error('POINT_TOO_LOW');
    state.discard.push(card);
    duel.reply = card;
    state.pending = null;
    if (card.id === 'sha') {
      duelShaResponse(state, actor, card);
      return;
    }
    if (card.id === 'fang') {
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
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'shan' || card.point <= pending.threshold) throw new Error('WRONG_RETAKE_CARD');
    state.discard.push(card);
    swapDuelSides(duel);
    duel.attack = card;
    duel.reply = null;
    state.pending = null;
    log(state, `${actor.name} 以${logCard(card)}夺回先手。`);
    startDuelContinue(state);
    return;
  }

  if (pending.type === 'discard') {
    if (move.type !== 'discard') throw new Error('DISCARD_REQUIRED');
    const need = pending.need;
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (uids.length !== need) throw new Error('WRONG_DISCARD_COUNT');
    const cards: Card[] = [];
    for (const uid of uids) {
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      if (card.id === 'gousheng') throw new Error('CANNOT_DISCARD_TOKEN');
      cards.push(card);
    }
    state.discard.push(...cards);
    log(state, `${actor.name} 弃置了 ${cards.length} 张牌。`);
    state.pending = null;
    finishTurnEffects(state);
    return;
  }

  if (pending.type === 'pickCard') {
    if (move.type !== 'pickCard') throw new Error('PICK_REQUIRED');
    const target = playerAt(state, pending.target);
    if (!target) throw new Error('TARGET_INVALID');
    if (typeof move.index !== 'number') throw new Error('TARGET_REQUIRED');
    const card = target.hand[move.index];
    if (!card) throw new Error('CARD_NOT_FOUND');
    target.hand.splice(move.index, 1);
    if (pending.mode === 'steal') {
      actor.hand.push(card);
      log(state, `${actor.name} 获得了 ${target.name} 的一张${card.type === 'basic' ? '基本牌' : '功能牌'}。`);
    } else {
      state.discard.push(card);
      log(state, `${actor.name} 弃置了 ${target.name} 的一张${card.type === 'basic' ? '基本牌' : '功能牌'}。`);
    }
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
    const drawn = drawCards(state, actor, 'function', 1);
    log(state, `${actor.name} 弃置${logCard(card)}，摸了 ${drawn} 张功能牌。`);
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
    if (state.pending && state.pending.type === 'dying') return;
    if (state.phase === 'over') return;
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
        if (actor.hp > 0) {
          log(state, `${actor.name} 脱离濒死。`);
          state.pending = null;
          resumeAfter(state, state.resume);
        } else {
          log(state, `${actor.name} 没有回血手段，濒死失败。`);
          eliminate(state, actor);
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
        const removable = actor.hand.filter((c) => c.id !== 'gousheng').sort((a, b) => a.point - b.point);
        const removed = removable.slice(0, pending.need);
        actor.hand = actor.hand.filter((c) => !removed.some((r) => r.uid === c.uid));
        state.discard.push(...removed);
        log(state, `${actor.name} 超时，自动弃置了 ${removed.length} 张牌。`);
      }
      state.pending = null;
      finishTurnEffects(state);
      return;
    }
    case 'pickCard': {
      const target = playerAt(state, pending.target);
      if (target && target.hand.length) {
        const index = Math.floor(Math.random() * target.hand.length);
        const card = target.hand.splice(index, 1)[0];
        state.discard.push(card);
        log(state, `${target.name} 一张牌被自动弃置。`);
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
        const drawn = drawCards(state, actor, 'function', 1);
        log(state, `${actor.name} 超时，自动整备并摸了 ${drawn} 张功能牌。`);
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
}

export interface PublicPlayer {
  id: string;
  name: string;
  seat: number;
  hp: number;
  satiety: number;
  handCount: number;
  alive: boolean;
  isTurn: boolean;
  drawsUsed: number;
  duelsUsed: number;
  placement: number | null;
  statuses: string[];
  revealHand: PublicCard[] | null;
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
  discardNeed?: number;
  canHeal?: boolean;
  canPotion?: boolean;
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
    attack: PublicCard;
    reply: PublicCard | null;
    practiceBy: number | null;
    magnumBy: number | null;
    antimatterBy: number | null;
    iceShield: number[];
  } | null;
  pending: PublicPending | null;
  basicCount: number;
  functionCount: number;
  discardCount: number;
  event: { id: string; name: string; expiresRound: number } | null;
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
    base.forced = pending.forced;
    base.threshold = state.duel ? state.duel.attack.point : 0;
  } else if (pending.type === 'continue') {
    base.threshold = pending.threshold;
  } else if (pending.type === 'retake') {
    base.threshold = pending.threshold;
  } else if (pending.type === 'pickCard') {
    base.targetSeat = pending.target;
    const target = playerAt(state, pending.target);
    base.slots = target ? target.hand.map((c, index) => ({ index, type: c.type })) : [];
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
    base.discardNeed = pending.need;
  } else if (pending.type === 'gongzuotai') {
    base.options = pending.options;
  }
  return base;
}

export function createGame(
  members: Array<{ id: string; accountId: string; name: string }>
): GameState {
  if (members.length < 2 || members.length > 8) throw new Error('INVALID_PLAYER_COUNT');
  const state: GameState = {
    mode: 'function',
    players: members.map((m, index) => ({
      id: m.id,
      accountId: m.accountId,
      name: m.name,
      seat: index,
      hp: MAX_HP,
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
      pendingExtraTurn: false
    })),
    basicDeck: buildBasicDeck(),
    functionDeck: buildFunctionDeck(),
    discard: [],
    turn: -1,
    round: 1,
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
    event: null
  };
  for (const player of state.players) {
    drawCards(state, player, 'basic', 4);
    drawCards(state, player, 'function', 1);
  }
  log(state, `${members.length} 人融合杀开局：6 点血量、6 点饱食度、4 张基本牌与 1 张功能牌。`);
  beginTurn(state, 0);
  return state;
}

export function applyGameMove(state: GameState, userId: string, move: Move): GameState {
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
      seat: p.seat,
      hp: p.hp,
      satiety: p.satiety,
      handCount: p.hand.length,
      alive: p.alive,
      isTurn: state.turn === p.seat && state.phase !== 'over',
      drawsUsed: p.drawsUsed,
      duelsUsed: p.duelsUsed,
      placement: p.placement,
      statuses: statusesFor(state, p),
      revealHand: p.revealHandTurn ? p.hand.map(publicCard) : null
    })),
    you: {
      id: viewerId,
      seat: viewer ? viewer.seat : -1,
      hand: viewer ? viewer.hand.map(publicCard) : [],
      canAct
    },
    duel: duel ? {
      lead: duel.lead,
      follow: duel.follow,
      attack: publicCard(duel.attack),
      reply: duel.reply ? publicCard(duel.reply) : null,
      practiceBy: duel.practiceBy,
      magnumBy: duel.magnumBy,
      antimatterBy: duel.antimatterBy,
      iceShield: Object.keys(duel.iceShield).filter((k) => duel.iceShield[k]).map((k) => Number(k))
    } : null,
    pending: state.pending ? publicPending(state, state.pending) : null,
    basicCount: state.basicDeck.length,
    functionCount: state.functionDeck.length,
    discardCount: state.discard.length,
    event: state.event ? { id: state.event.id, name: state.event.name, expiresRound: state.event.expiresRound } : null,
    reveal: state.reveal ? { seat: state.reveal.seat, cards: state.reveal.cards.map(publicCard) } : null,
    log: state.log.slice(-90),
    winnerId: state.winnerId
  };
}
