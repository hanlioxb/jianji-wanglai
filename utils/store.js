/**
 * 本地数据层：账本 / 礼金记录 / 统计聚合
 * 真实项目里换成云开发或自建后端即可，接口形状保持一致。
 */
const KEY = 'jjwl_state_v1';

const ITEMS = [
  { key: '婚礼', icon: '💍', color: '#C4756B' },
  { key: '满月', icon: '🍼', color: '#7E9AB0' },
  { key: '白事', icon: '🕯️', color: '#8C8C94' },
  { key: '乔迁', icon: '🏠', color: '#9B8AA6' },
  { key: '寿宴', icon: '🎂', color: '#C7A15B' },
  { key: '升学', icon: '🎓', color: '#6F9E8B' }
];

const RELATIONS = ['亲戚', '朋友', '同事', '邻居', '同学'];

function seedIfEmpty() {
  if (wx.getStorageSync(KEY)) return;
  const names = [
    '张建国', '李秀兰', '王海涛', '刘敏', '陈志强', '赵梦琪', '周文斌', '吴桂芳',
    '孙立新', '郑小雨', '冯国栋', '何雅琴', '韩磊', '杨淑珍', '曹俊', '许静',
    '邓志远', '蒋春梅', '秦浩', '谢芳'
  ];
  const books = [
    { id: 'b1', name: '张家礼账', type: 'gift', owner: '我' },
    { id: 'b2', name: '父母寿宴', type: 'gift', owner: '我' },
    { id: 'b3', name: '日常开支', type: 'daily', owner: '我' }
  ];
  const records = [];
  let rid = 1;
  let s = 20260617;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;

  const plan = [
    { item: '婚礼', count: 69, date: '2026-05-20' },
    { item: '满月', count: 29, date: '2025-11-08' },
    { item: '白事', count: 18, date: '2025-03-16' },
    { item: '乔迁', count: 13, date: '2024-09-21' },
    { item: '寿宴', count: 9, date: '2024-02-12' },
    { item: '升学', count: 6, date: '2023-07-18' }
  ];

  plan.forEach((p) => {
    for (let i = 0; i < p.count; i++) {
      const name = names[Math.floor(rnd() * names.length)];
      const direction = rnd() > 0.55 ? 'in' : 'out';
      const base = [200, 300, 500, 600, 800, 1000, 1200, 2000][Math.floor(rnd() * 8)];
      records.push({
        id: 'r' + rid++,
        bookId: 'b1',
        item: p.item,
        person: name,
        amount: base,
        direction,
        date: p.date,
        relation: RELATIONS[Math.floor(rnd() * RELATIONS.length)],
        note: ''
      });
    }
  });

  wx.setStorageSync(KEY, { books, records, activeBookId: 'b1' });
}

function getState() {
  seedIfEmpty();
  return wx.getStorageSync(KEY);
}

function saveState(state) {
  wx.setStorageSync(KEY, state);
}

function setActiveBook(id) {
  const st = getState();
  st.activeBookId = id;
  saveState(st);
}

function bookRecords(bookId) {
  return getState().records.filter((r) => r.bookId === bookId);
}

function addRecord(rec) {
  const st = getState();
  st.records.push(Object.assign({ id: 'r' + Date.now() + Math.floor(Math.random() * 1000) }, rec));
  saveState(st);
}

function addRecords(list) {
  const st = getState();
  list.forEach((rec, i) => {
    st.records.push(Object.assign({ id: 'r' + Date.now() + i }, rec));
  });
  saveState(st);
}

function money(n) {
  const v = Math.round(n * 100) / 100;
  const s = Math.abs(v).toFixed(v % 1 === 0 ? 0 : 2);
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function signed(n) {
  return (n > 0 ? '+' : n < 0 ? '-' : '') + money(Math.abs(n));
}

function summarize(bookId) {
  const list = bookRecords(bookId);
  let totalIn = 0, totalOut = 0, inCount = 0, outCount = 0;
  list.forEach((r) => {
    if (r.direction === 'in') { totalIn += r.amount; inCount++; }
    else { totalOut += r.amount; outCount++; }
  });
  return {
    totalIn, totalOut, net: totalIn - totalOut, inCount, outCount,
    totalCount: list.length,
    totalInText: money(totalIn),
    totalOutText: money(totalOut),
    netText: signed(totalIn - totalOut),
    netPositive: totalIn - totalOut >= 0
  };
}

function groupByItem(bookId) {
  const list = bookRecords(bookId);
  const map = {};
  list.forEach((r) => {
    const g = map[r.item] || (map[r.item] = { item: r.item, count: 0, inSum: 0, outSum: 0, inCount: 0, outCount: 0 });
    g.count++;
    if (r.direction === 'in') { g.inSum += r.amount; g.inCount++; } else { g.outSum += r.amount; g.outCount++; }
  });
  const meta = (k) => ITEMS.find((i) => i.key === k) || { icon: '🎁', color: '#8C8C94' };
  return Object.keys(map)
    .map((k) => {
      const g = map[k];
      const m = meta(k);
      const net = g.inSum - g.outSum;
      return {
        key: k, icon: m.icon, color: m.color,
        countText: g.count + ' 笔',
        inText: money(g.inSum), outText: money(g.outSum),
        inCountText: '收礼 · ' + g.inCount + ' 笔',
        outCountText: '送礼 · ' + g.outCount + ' 笔',
        netText: signed(net), netPositive: net >= 0, rawIn: g.inSum
      };
    })
    .sort((a, b) => b.rawIn - a.rawIn);
}

function groupByPerson(bookId) {
  const list = bookRecords(bookId);
  const map = {};
  list.forEach((r) => {
    const g = map[r.person] || (map[r.person] = { person: r.person, count: 0, inSum: 0, outSum: 0, relation: r.relation });
    g.count++;
    if (r.direction === 'in') g.inSum += r.amount; else g.outSum += r.amount;
  });
  return Object.keys(map)
    .map((k) => {
      const g = map[k];
      const net = g.inSum - g.outSum;
      return {
        key: k,
        initial: g.person.slice(0, 1),
        countText: g.count + ' 笔',
        relation: g.relation || '亲友',
        inText: money(g.inSum), outText: money(g.outSum),
        inCountText: '收礼 · ' + g.count + ' 笔',
        netText: signed(net), netPositive: net >= 0, rawIn: g.inSum, rawNet: net
      };
    })
    .sort((a, b) => b.rawIn - a.rawIn);
}

function personDetail(bookId, name) {
  const list = bookRecords(bookId)
    .filter((r) => r.person === name)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  let inSum = 0, outSum = 0;
  const rows = list.map((r) => {
    if (r.direction === 'in') inSum += r.amount; else outSum += r.amount;
    return Object.assign({}, r, { amountText: (r.direction === 'in' ? '+' : '-') + money(r.amount) });
  });
  return {
    name,
    rows,
    inText: money(inSum),
    outText: money(outSum),
    netText: signed(inSum - outSum),
    netPositive: inSum - outSum >= 0,
    count: list.length
  };
}

module.exports = {
  ITEMS, getState, saveState, setActiveBook, bookRecords, addRecord, addRecords,
  summarize, groupByItem, groupByPerson, personDetail, money, signed
};
