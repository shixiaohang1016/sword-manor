export const VERSION = 1;
export const BOARD_SIZE = 63;
export const ENERGY_MAX = 100;
export const ENERGY_MS = 90000;
export const FAMILIES = {
  iron: { name: '铸剑', producer: '青铜熔炉', color: '#718da0', atlasRow: 0, generator: 32, names: ['玄铁矿', '精炼铁砂', '百炼铁锭', '淬火钢坯', '未开锋剑胚', '青锋剑', '龙纹古剑', '赤霄名剑'] },
  wood: { name: '木作', producer: '榫卯木案', color: '#ba8659', atlasRow: 1, generator: 33, names: ['山间枯枝', '沉香原木', '金丝木板', '精雕剑柄', '素皮剑鞘', '镶玉剑鞘', '墨玉剑匣', '流云剑匣'] },
  tea: { name: '茶事', producer: '竹编茶篓', color: '#739b71', atlasRow: 2, generator: 34, names: ['新采嫩芽', '一捧鲜叶', '焙香干茶', '陈香茶饼', '素瓷茶盏', '青瓷春茗', '白玉茶壶', '云山茶宴'] },
  jade: { name: '琢玉', producer: '琳琅玉匣', color: '#6ca694', atlasRow: 3, generator: 35, names: ['山溪璞石', '翡翠碎片', '温润玉坯', '碧色玉珠', '云纹玉佩', '玲珑玉环', '白玉腰扣', '金镶玉印'] },
  festival: { name: '百工', producer: '百工匣', color: '#b884b6', atlasRow: 5, generator: 45, names: ['巧匠银剪', '凝光金珠', '青烟香炉', '映月莲灯', '天工绘卷', '珍藏宝匣', '流云玉扇', '锦绣天工冠'] }
};
export const FAMILY_KEYS = ['iron', 'wood', 'tea', 'jade'];
export const CHAPTERS = [
  { name: '一炉新火', subtitle: '山庄初醒，炉火重燃', place: '山门', dialogue: '少庄主，旧炉子还好着。只要这炉火不熄，山庄就有重新开张的一天。', speaker: '陆师傅', portrait: 2, tasks: [ ['修整山门', 120, '拂去门匾上的尘土，给归来的人留一盏灯。'], ['修好石阶', 180, '山路重新畅通，第一位客人正在赶来。'], ['点亮铸剑坊', 260, '炉火映红窗纸，山庄终于有了烟火气。'] ] },
  { name: '故人来访', subtitle: '以茶会友，以器结缘', place: '听雨茶亭', dialogue: '江南的商路我熟。你安心锻造，我替你把山庄的名声带出去。', speaker: '沈知微', portrait: 1, tasks: [ ['置办待客茶席', 330, '一盏春茗，接待远道而来的故人。'], ['整修听雨茶亭', 420, '雨落青瓦，茶烟绕梁。'], ['挂起营业灯笼', 520, '今夜起，灯火常明。'] ] },
  { name: '百炼成锋', subtitle: '千锤百炼，初露锋芒', place: '淬火池', dialogue: '一柄好剑，不只看锋口。火候、耐心、心气，少一样都不成。', speaker: '陆师傅', portrait: 2, tasks: [ ['清理淬火池', 620, '山泉注入旧池，映出第一道剑光。'], ['扩建锻造台', 740, '添置新案，让老手艺有更宽的天地。'], ['修复藏剑架', 880, '把每一次进步，郑重地陈列起来。'] ] },
  { name: '玉润山河', subtitle: '金石相和，匠心生辉', place: '琢玉阁', dialogue: '剑有锋芒，玉有温度。山庄的手艺，也该有刚柔并济的样子。', speaker: '少庄主', portrait: 0, tasks: [ ['重开琢玉阁', 1020, '一块璞石，从此有了自己的故事。'], ['搭建临溪木廊', 1180, '溪水从木廊下流过，带来满院清凉。'], ['修葺竹影小院', 1350, '把远方的喧嚣，留在院墙之外。'] ] },
  { name: '云客满堂', subtitle: '四方来客，山庄渐盛', place: '迎客堂', dialogue: '你听，山门外都是来求器的人。等了这么久，这座山庄终于又热闹起来了。', speaker: '沈知微', portrait: 1, tasks: [ ['扩建迎客堂', 1540, '长案迎宾，诚意待客。'], ['装点百工长街', 1750, '一器一物，都来自指尖的匠心。'], ['修整月下庭园', 1980, '月色正好，邀故人小坐。'] ] },
  { name: '匠心传世', subtitle: '器以载道，薪火相传', place: '天工楼', dialogue: '山庄留下的从来不只是名剑。是这一代又一代的人，肯为一件事做到最好。', speaker: '陆师傅', portrait: 2, tasks: [ ['筹建天工楼', 2240, '将散落的工艺，一一收录成册。'], ['设立传习书案', 2530, '让每一张旧图纸，都找到新的知音。'], ['立起铸剑庄匾', 2860, '青山不改，炉火长明。'] ] },
  { name: '名动江南', subtitle: '山水为证，匠名初成', place: '云岫桥', dialogue: '有人为名而来，有人为器而来。我们守住一件事：交出去的每一件，都对得起山庄的名字。', speaker: '少庄主', portrait: 0, tasks: [ ['重建云岫石桥', 3200, '桥连两岸，也连起新的相逢。'], ['点亮长街华灯', 3580, '万家灯火里，也有山庄的一盏。'], ['修整望山楼台', 4000, '站得更高，仍记得最初那一炉火。'] ] },
  { name: '此间长明', subtitle: '一城烟火，满院春生', place: '春生庭', dialogue: '山庄开张那天，我只想着把门修好。如今再回头，才知道我们一起，走了这么远。', speaker: '少庄主', portrait: 0, tasks: [ ['复原春生庭', 4450, '种下新树，等下一年的春天。'], ['置办百工盛宴', 4940, '以匠器为礼，以清茶相谢。'], ['举行山庄开炉礼', 5500, '新的故事，从这一炉火开始。'] ] }
];
export const CUSTOMER_NAMES = ['陆师傅', '沈知微', '裴行舟', '听雨茶客', '云岫商队', '山下邻里', '琢玉学徒', '青衣文士'];
export const DAILY_QUESTS = [
  { id: 'merge', name: '百炼之功', desc: '完成 20 次合成', target: 20, metric: 'merges', reward: { coins: 90, energy: 20 } },
  { id: 'order', name: '四方来客', desc: '交付 4 份委托', target: 4, metric: 'orders', reward: { gems: 5, energy: 30 } },
  { id: 'produce', name: '炉火不息', desc: '生产 40 件物品', target: 40, metric: 'produced', reward: { coins: 120, pearl: 1 } }
];
export const itemName = c => c.kind === 'producer' ? `${FAMILIES[c.family].producer} · ${c.level}阶` : FAMILIES[c.family].names[c.level - 1];
export const atlasIndex = c => c.kind === 'producer' ? FAMILIES[c.family].generator : FAMILIES[c.family].atlasRow * 8 + c.level - 1;
export const itemKey = c => `${c.family}:${c.level}`;
export const itemValue = c => c.kind === 'producer' ? 0 : Math.max(2, Math.floor(2 ** (c.level - 1) * 2.5));
export const xpLevel = xp => Math.min(50, 1 + Math.floor(Math.sqrt(xp / 28)));
export const dayKey = now => new Date(now + 8 * 3600000).toISOString().slice(0, 10);
export const eventEnd = created => created + (Math.floor((Date.now() - created) / 604800000) + 1) * 604800000;
