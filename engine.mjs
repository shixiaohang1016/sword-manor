import { VERSION, BOARD_SIZE, ENERGY_MAX, ENERGY_MS, FAMILIES, FAMILY_KEYS, CHAPTERS, DAILY_QUESTS, CUSTOMER_NAMES, itemKey, itemValue, xpLevel, dayKey } from './data.mjs';

export class RuleError extends Error {}
const ensure = (condition, message) => { if (!condition) throw new RuleError(message); };
const copy = value => JSON.parse(JSON.stringify(value));
const nowDay = now => ({ key: dayKey(now), merges: 0, orders: 0, produced: 0, claims: [], freeSupply: false, energyBuys: 0, dailyChest: false });
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export const emptyCell = (family, level = 1, extra = {}) => ({ id: uid(), kind: 'item', family, level, ...extra });
export const producer = (family, level = 1, now = Date.now()) => ({ id: uid(), kind: 'producer', family, level, charges: 14 + level * 4, chargeAt: now });

export function newGame(now = Date.now(), seed = Math.floor(Math.random() * 2147483646) + 1) {
  const s = { version: VERSION, id: uid(), created: now, updated: now, clock: now, revision: 0, seed, coins: 160, gems: 30, energy: 85, energyAt: now, xp: 0, story: 0, board: Array(BOARD_SIZE).fill(null), storage: [], storageCap: 10, orders: [], discovered: [], collectionClaims: [], daily: nowDay(now), stats: { merges: 0, orders: 0, produced: 0, coinsEarned: 0 }, tools: { scissors: 3, pearl: 2, incense: 2 }, event: { cycle: 0, tickets: 12, board: Array(25).fill(null), highest: 0, claimed: [] }, settings: { sound: true, music: false, reduced: false }, tutorial: 0, history: [] };
  [0, 7, 14, 21].forEach((i, n) => { s.board[i] = producer(FAMILY_KEYS[n], 1, now); });
  const contents = [ [1,'iron',1],[2,'iron',1],[3,'iron',2],[4,'iron',3],[5,'wood',1],[6,'wood',1], [8,'wood',2],[9,'wood',2],[10,'wood',3],[11,'iron',2],[12,'jade',1],[13,'jade',1], [15,'tea',1],[16,'tea',1],[17,'tea',2],[18,'tea',3],[19,'tea',2],[20,'jade',2], [22,'jade',2],[23,'jade',3],[24,'iron',1],[25,'wood',1],[26,'tea',1],[27,'jade',1], [29,'wood',3],[31,'iron',3],[33,'tea',3],[35,'jade',2] ];
  contents.forEach(([i, f, l]) => { s.board[i] = emptyCell(f, l); });
  [56,57,58,59,60,61,62].forEach((i,n) => { s.board[i] = emptyCell(FAMILY_KEYS[n%4], 2, { sealed: true }); });
  s.board.forEach(c => { if(c?.kind === 'item' && !c.sealed) discover(s,c); });
  s.orders = [ { id: uid(), name: '陆师傅', portrait: 2, title: '开炉第一单', needs: [{ family:'iron',level:2 },{ family:'wood',level:2 }], coins: 76, xp: 24, tickets: 4 }, { id: uid(), name:'沈知微',portrait:1,title:'待客的春茗',needs:[{family:'tea',level:3}],coins:58,xp:20,tickets:3 }, {id:uid(),name:'裴行舟',portrait:0,title:'一枚随身玉',needs:[{family:'jade',level:4}],coins:100,xp:28,tickets:5}, makeOrder(s,now) ];
  log(s, '山庄重新开张了。先把两块玄铁矿合成，再看看客人的委托。');
  return s;
}
function random(s) { s.seed = s.seed * 16807 % 2147483647; return (s.seed - 1) / 2147483646; }
function log(s,message) { s.history.unshift({ at:s.clock, message }); s.history = s.history.slice(0,30); }
function discover(s,c) { const key=itemKey(c); if(!s.discovered.includes(key))s.discovered.push(key); if(c.family==='festival')s.event.highest=Math.max(s.event.highest,c.level); }
function bump(s,key,n=1) { s.stats[key]=(s.stats[key]||0)+n; if(key in s.daily)s.daily[key]+=n; }
function gain(s,reward) { for(const [k,v] of Object.entries(reward)) { if(k in s.tools)s.tools[k]+=v; else if(k==='energy') { if(s.energy<ENERGY_MAX && s.energy+v>=ENERGY_MAX)s.energyAt=s.clock; s.energy+=v; } else if(k==='tickets')s.event.tickets+=v; else if(k==='xp')s.xp+=v; else if(k in s)s[k]+=v; } }
function orderTier(s) { return Math.min(6,2+Math.floor(xpLevel(s.xp)/3)); }
function makeOrder(s,now) { const family=FAMILY_KEYS[Math.floor(random(s)*4)], level=Math.min(7,Math.max(2,orderTier(s)+(random(s)>.75?1:0))); const needs=[{family,level}]; if(random(s)>.64)needs.push({family:FAMILY_KEYS[(FAMILY_KEYS.indexOf(family)+1+Math.floor(random(s)*3))%4],level:Math.max(1,level-1)}); const weight=needs.reduce((a,c)=>a+2**(c.level-1),0); const p=Math.floor(random(s)*3); return {id:uid(),name:CUSTOMER_NAMES[Math.floor(random(s)*CUSTOMER_NAMES.length)],portrait:p,title:['山庄定制','江南来信','故人相托','远客求器'][Math.floor(random(s)*4)],needs,coins:Math.round(weight*7+12),xp:Math.round(weight*2+8),tickets:Math.max(2,Math.ceil(weight/3))}; }
export function tick(s,now=Date.now()) {
  now=Math.max(s.clock||now,now); const elapsed=Math.min(now-(s.clock||now),86400000); s.clock=now;
  if(s.energy<ENERGY_MAX) { const amount=Math.floor((now-s.energyAt)/ENERGY_MS); if(amount>0){s.energy=Math.min(ENERGY_MAX,s.energy+amount);s.energyAt+=amount*ENERGY_MS;if(s.energy>=ENERGY_MAX)s.energyAt=now;} } else s.energyAt=now;
  for(const c of [...s.board,...s.storage])if(c?.kind==='producer'){const cap=14+c.level*4;const delta=Math.max(0,Math.floor((now-c.chargeAt)/20000));if(c.charges<cap&&delta){c.charges=Math.min(cap,c.charges+delta);c.chargeAt+=delta*20000;if(c.charges>=cap)c.chargeAt=now;}else if(c.charges>=cap)c.chargeAt=now;}
  if(s.daily.key!==dayKey(now))s.daily=nowDay(now);
  const cycle=Math.floor(Math.max(0,now-s.created)/604800000); if(cycle!==s.event.cycle){s.event={cycle,tickets:12,board:Array(25).fill(null),highest:0,claimed:[]};log(s,'新一期百工雅集开幕，合成材料已补充。');}
  return elapsed;
}
export function readyOrder(s,order) { const pool=s.board.filter(c=>c?.kind==='item'&&!c.sealed);return order.needs.every(n=>{const i=pool.findIndex(c=>c.family===n.family&&c.level===n.level);if(i<0)return false;pool.splice(i,1);return true;}); }
export function currentTask(s) { const c=Math.floor(s.story/3),t=s.story%3;return c<CHAPTERS.length?{...CHAPTERS[c],chapter:c,step:t,task:CHAPTERS[c].tasks[t]}:null; }
export function countItems(s,family,level) { return s.board.filter(c=>c?.kind==='item'&&!c.sealed&&c.family===family&&c.level===level).length; }
export function action(state,type,payload={},now=Date.now()) {
  const s=copy(state);tick(s,now); let result={type}, undoable=false;
  const grid=payload.event?s.event.board:s.board;
  switch(type) {
    case 'produce': {
      ensure(Number.isInteger(payload.index)&&payload.index>=0&&payload.index<grid.length,'请选择生产装置');
      if(payload.event){ensure(s.event.tickets>0,'完成主棋盘委托，即可获得雅集材料');const free=grid.findIndex(c=>!c);ensure(free>=0,'雅集棋盘已满，先合成或整理物品');s.event.tickets--;const level=random(s)>.86?2:1;grid[free]=emptyCell('festival',level);discover(s,grid[free]);result={type,index:free,lucky:level>1};bump(s,'produced');break;}
      const c=grid[payload.index];ensure(c?.kind==='producer','这里不是生产装置');ensure(c.charges>0,'装置正在充能，稍候再来或使用香炉');
      const cost=payload.multiplier===2&&xpLevel(s.xp)>=3?2:1;ensure(s.energy>=cost,'体力不足，可领取补给或等待恢复');const free=grid.findIndex(x=>!x);ensure(free>=0,'棋盘已满，先合成或把物品收入仓库');
      if(s.energy>=ENERGY_MAX)s.energyAt=s.clock;s.energy-=cost;c.charges--;if(c.charges===14+c.level*4-1)c.chargeAt=s.clock;
      const lucky=random(s)<.1+.04*(c.level-1);const level=Math.min(4,1+(cost===2?1:0)+(lucky?1:0));grid[free]=emptyCell(c.family,level);discover(s,grid[free]);bump(s,'produced');result={type,index:free,lucky};break;
    }
    case 'move': {
      const {from,to}=payload;ensure(Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&to>=0&&from<grid.length&&to<grid.length,'位置无效');ensure(from!==to,'已选择这个位置');const a=grid[from],b=grid[to];ensure(a&&!a.sealed,'封存物品需要用同级物品合成解锁');
      if(b&&a.family===b.family&&a.kind===b.kind&&a.level===b.level&&a.level<(a.kind==='producer'?3:8)) {
        const c=a.kind==='producer'?producer(a.family,a.level+1,s.clock):emptyCell(a.family,a.level+1);grid[to]=c;grid[from]=null;discover(s,c);bump(s,'merges');s.xp+=2;result={type:'merge',index:to,unsealed:!!b.sealed,item:c};if(s.tutorial===0)s.tutorial=1;
      } else {ensure(!b?.sealed,'把相同种类、相同等级的物品拖来，即可解开封存');grid[from]=b;grid[to]=a;result={type:'move',index:to};}
      undoable=true;break;
    }
    case 'order': {
      const i=s.orders.findIndex(o=>o.id===payload.id);ensure(i>=0,'委托已更新');const o=s.orders[i];ensure(readyOrder(s,o),'请先合成委托所需的全部物品');
      for(const n of o.needs){const idx=s.board.findIndex(c=>c?.kind==='item'&&!c.sealed&&c.family===n.family&&c.level===n.level);s.board[idx]=null;}
      gain(s,{coins:o.coins,xp:o.xp,tickets:o.tickets});s.stats.coinsEarned+=o.coins;bump(s,'orders');s.orders[i]=makeOrder(s,now);if(s.tutorial<2)s.tutorial=2;log(s,`交付「${o.title}」，获得 ${o.coins} 铜钱与 ${o.tickets} 份雅集材料。`);result={type,reward:{coins:o.coins,xp:o.xp,tickets:o.tickets}};break;
    }
    case 'refreshOrder': { const i=s.orders.findIndex(o=>o.id===payload.id);ensure(i>=0,'委托已更新');ensure(s.coins>=20,'需要20铜钱更换委托');s.coins-=20;s.orders[i]=makeOrder(s,now);break; }
    case 'build': {
      const task=currentTask(s);ensure(task,'山庄已全部修缮，仍可继续合成与经营');const cost=task.task[1];ensure(s.coins>=cost,`还需要 ${cost-s.coins} 铜钱，完成委托即可获得`);s.coins-=cost;s.story++;gain(s,{xp:45,energy:15,gems:3});log(s,`完成修缮「${task.task[0]}」。${task.task[2]}`);result={type,task:task.task[0],chapterComplete:s.story%3===0,reward:{xp:45,energy:15,gems:3}};if(s.tutorial<3)s.tutorial=3;if(s.story%3===0){s.tools.pearl++;s.tools.scissors++;result.reward.pearl=1;result.reward.scissors=1;}break;
    }
    case 'stash': { const i=payload.index,c=s.board[i];ensure(c&&!c.sealed,'请选择可以收纳的物品');ensure(s.storage.length<s.storageCap,'仓库已满，可取出物品或扩容');s.storage.push(c);s.board[i]=null;undoable=true;break; }
    case 'retrieve': { ensure(Number.isInteger(payload.index)&&payload.index>=0&&payload.index<s.storage.length,'物品已取出');const free=s.board.findIndex(c=>!c);ensure(free>=0,'棋盘已满，先腾出一个空位');s.board[free]=s.storage.splice(payload.index,1)[0];result.index=free;break; }
    case 'expandStorage': {const cost=5+Math.floor((s.storageCap-10)/2)*2;ensure(s.storageCap<40,'仓库已达最大容量');ensure(s.gems>=cost,`需要${cost}颗红宝石`);s.gems-=cost;s.storageCap+=2;break;}
    case 'sell': {const c=grid[payload.index];ensure(c?.kind==='item'&&!c.sealed,'生产装置与封存物品不能出售');const value=payload.event?Math.max(1,Math.floor(itemValue(c)/2)):itemValue(c);grid[payload.index]=null;s.coins+=value;result={type,reward:{coins:value}};undoable=true;break;}
    case 'scissors': {const c=grid[payload.index];ensure(c&&!c.sealed&&c.level>1,'请选择2级以上物品');ensure(s.tools.scissors>0,'剪刀不足，可通过合成活动和任务获得');const free=grid.findIndex(c=>!c);ensure(free>=0,'拆分需要一个空位');s.tools.scissors--;grid[payload.index]=c.kind==='producer'?producer(c.family,c.level-1,s.clock):emptyCell(c.family,c.level-1);grid[free]=c.kind==='producer'?producer(c.family,c.level-1,s.clock):emptyCell(c.family,c.level-1);result={type,index:payload.index};break;}
    case 'pearl': {const c=grid[payload.index];ensure(c?.kind==='item'&&!c.sealed&&c.level<8,'请选择未满级的普通物品');ensure(s.tools.pearl>0,'升阶金珠不足');s.tools.pearl--;c.level++;discover(s,c);result={type,index:payload.index,item:c};break;}
    case 'incense': {const c=s.board[payload.index];ensure(c?.kind==='producer','请选择需要充能的生产装置');ensure(s.tools.incense>0,'冷却香炉不足');ensure(c.charges<14+c.level*4,'装置充能已满');s.tools.incense--;c.charges=14+c.level*4;c.chargeAt=s.clock;break;}
    case 'daily': {const q=DAILY_QUESTS.find(q=>q.id===payload.id);ensure(q,'任务不存在');ensure(!s.daily.claims.includes(q.id),'奖励已经领取');ensure(s.daily[q.metric]>=q.target,'任务尚未完成');gain(s,q.reward);s.daily.claims.push(q.id);result.reward=q.reward;break;}
    case 'supply': {ensure(!s.daily.freeSupply,'今日免费补给已领取，北京时间每日00:00刷新');s.daily.freeSupply=true;gain(s,{energy:50,coins:50});result.reward={energy:50,coins:50};log(s,'领取今日补给，体力 +50，铜钱 +50。');break;}
    case 'buyEnergy': {const cost=5*2**s.daily.energyBuys;ensure(s.daily.energyBuys<4,'今日补充次数已用完');ensure(s.gems>=cost,`需要${cost}颗红宝石`);s.gems-=cost;s.daily.energyBuys++;gain(s,{energy:50});result.reward={energy:50};break;}
    case 'dailyChest': {ensure(!s.daily.dailyChest,'今日匠人礼已领取');ensure(s.stats.orders>=2,'完成2份委托后即可领取匠人礼');const free=s.board.findIndex(c=>!c);ensure(free>=0,'先腾出一个棋盘空位');const family=FAMILY_KEYS[Math.floor(random(s)*4)];s.board[free]=producer(family,1,s.clock);s.daily.dailyChest=true;result={type,index:free,family};break;}
    case 'collection': {const key=payload.key;ensure(s.discovered.includes(key),'尚未发现这件物品');ensure(!s.collectionClaims.includes(key),'奖励已领取');s.collectionClaims.push(key);const level=Number(key.split(':')[1]);gain(s,{coins:level*5,gems:level>=5?2:0});result.reward={coins:level*5,gems:level>=5?2:0};break;}
    case 'eventReward': {const level=payload.level;ensure(Number.isInteger(level)&&level>=1&&level<=8,'奖励无效');ensure(s.event.highest>=level,'先合成对应等级的雅集物品');ensure(!s.event.claimed.includes(level),'奖励已领取');s.event.claimed.push(level);const reward={coins:level*25,energy:level*5};if(level>=4)reward.gems=level;if(level===8){reward.pearl=2;reward.scissors=2;}gain(s,reward);result.reward=reward;break;}
    case 'settings': {for(const k of ['sound','music','reduced'])if(typeof payload[k]==='boolean')s.settings[k]=payload[k];break;}
    case 'skipTutorial': s.tutorial=3;break;
    default: throw new RuleError('不支持的操作');
  }
  s.revision++;s.updated=s.clock;return {state:s,result,undoable};
}

export function validateSave(input,now=Date.now()) {
  const s=copy(input);ensure(s&&s.version===VERSION,'存档版本不受支持');ensure(typeof s.id==='string'&&s.id.length<100,'存档标识无效');
  for(const [k,max] of Object.entries({coins:1e9,gems:1e7,energy:1e6,xp:1e9,story:24,revision:1e10,seed:2147483646,storageCap:40,tutorial:3}))ensure(Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=max,`存档字段 ${k} 无效`);
  ensure(s.storageCap>=10&&Array.isArray(s.board)&&s.board.length===BOARD_SIZE,'棋盘数据不完整');ensure(Array.isArray(s.storage)&&s.storage.length<=s.storageCap,'仓库数据无效');ensure(s.event&&Array.isArray(s.event.board)&&s.event.board.length===25,'雅集数据无效');
  const ids=new Set();for(const [cells,event] of [[s.board,false],[s.storage,false],[s.event.board,true]])for(const c of cells){if(c===null)continue;ensure(c&&typeof c.id==='string'&&c.id.length<100&&!ids.has(c.id),'物品数据重复或损坏');ids.add(c.id);ensure((c.kind==='item'||c.kind==='producer')&&FAMILIES[c.family]&&(!event||c.family==='festival')&&(event||c.family!=='festival'),'物品种类无效');ensure(Number.isInteger(c.level)&&c.level>=1&&c.level<=(c.kind==='producer'?3:8),'物品等级无效');if(c.sealed!==undefined)ensure(typeof c.sealed==='boolean','封存标记无效');if(c.kind==='producer')ensure(Number.isInteger(c.charges)&&c.charges>=0&&c.charges<=26&&Number.isFinite(c.chargeAt),'装置数据无效');}
  for(const k of ['created','updated','clock','energyAt'])ensure(Number.isFinite(s[k])&&s[k]>0&&s[k]<=now+300000,'存档时间无效');
  ensure(Array.isArray(s.orders)&&s.orders.length===4,'委托数据无效');const orderIds=new Set();for(const o of s.orders){ensure(typeof o.id==='string'&&!orderIds.has(o.id),'委托标识无效');orderIds.add(o.id);ensure(typeof o.name==='string'&&o.name.length<=40&&typeof o.title==='string'&&o.title.length<=50&&Number.isInteger(o.portrait)&&o.portrait>=0&&o.portrait<=2,'委托文本无效');ensure(Array.isArray(o.needs)&&o.needs.length>=1&&o.needs.length<=2,'委托要求无效');for(const n of o.needs)ensure(FAMILY_KEYS.includes(n.family)&&Number.isInteger(n.level)&&n.level>=1&&n.level<=8,'委托物品无效');for(const k of ['coins','xp','tickets'])ensure(Number.isSafeInteger(o[k])&&o[k]>=0&&o[k]<=100000,'委托奖励无效');}
  const validKey=k=>typeof k==='string'&&/^(iron|wood|tea|jade|festival):[1-8]$/.test(k);for(const k of ['discovered','collectionClaims'])ensure(Array.isArray(s[k])&&s[k].length<=40&&s[k].every(validKey)&&new Set(s[k]).size===s[k].length,'图录数据无效');ensure(s.collectionClaims.every(k=>s.discovered.includes(k)),'图录领取记录无效');
  ensure(s.tools&&['scissors','pearl','incense'].every(k=>Number.isSafeInteger(s.tools[k])&&s.tools[k]>=0&&s.tools[k]<=100000),'道具数据无效');ensure(s.stats&&['merges','orders','produced','coinsEarned'].every(k=>Number.isSafeInteger(s.stats[k])&&s.stats[k]>=0&&s.stats[k]<=1e9),'经营记录无效');
  ensure(s.daily&&/^\d{4}-\d{2}-\d{2}$/.test(s.daily.key)&&Array.isArray(s.daily.claims)&&s.daily.claims.every(k=>DAILY_QUESTS.some(q=>q.id===k)),'每日任务无效');for(const k of ['merges','orders','produced','energyBuys'])ensure(Number.isSafeInteger(s.daily[k])&&s.daily[k]>=0&&s.daily[k]<=1e8,'每日进度无效');for(const k of ['freeSupply','dailyChest'])ensure(typeof s.daily[k]==='boolean','补给记录无效');
  ensure(Number.isSafeInteger(s.event.cycle)&&s.event.cycle>=0&&Number.isSafeInteger(s.event.tickets)&&s.event.tickets>=0&&s.event.tickets<=1e7&&Number.isInteger(s.event.highest)&&s.event.highest>=0&&s.event.highest<=8&&Array.isArray(s.event.claimed)&&s.event.claimed.every(n=>Number.isInteger(n)&&n>=1&&n<=s.event.highest),'雅集进度无效');
  ensure(s.settings&&['sound','music','reduced'].every(k=>typeof s.settings[k]==='boolean'),'设置数据无效');ensure(Array.isArray(s.history)&&s.history.length<=30&&s.history.every(h=>Number.isFinite(h.at)&&typeof h.message==='string'&&h.message.length<=250),'日志数据无效');tick(s,now);return s;
}
