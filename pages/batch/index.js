const store = require('../../utils/store.js');
const parse = require('../../utils/parse.js');

Page({
  data: {
    statusBar: 20,
    items: [],
    item: '婚礼',
    date: '2026-06-17',
    direction: 'in',
    text: '',
    parsed: [],
    fail: [],
    parsedCount: 0,
    personDefault: '',
    singleName: '',
    singleAmount: ''
  },

  onLoad(options) {
    const d = new Date();
    const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    this.setData({
      statusBar: wx.getSystemInfoSync().statusBarHeight || 20,
      items: store.ITEMS,
      date: today,
      personDefault: decodeURIComponent(options.person || '')
    });
  },

  chooseItem(e) { this.setData({ item: e.currentTarget.dataset.k }, () => this.doParse()); },
  onDate(e) { this.setData({ date: e.detail.value }, () => this.doParse()); },
  setDirection(e) { this.setData({ direction: e.currentTarget.dataset.d }, () => this.doParse()); },
  onText(e) { this.setData({ text: e.detail.value }, () => this.doParse()); },

  doParse() {
    if (!this.data.text) {
      this.setData({ parsed: [], fail: [], parsedCount: 0 });
      return;
    }
    const r = parse.parseBatch(this.data.text, {
      direction: this.data.direction,
      item: this.data.item,
      date: this.data.date
    });
    this.setData({
      parsed: r.ok.map((x) => Object.assign({}, x, {
        amountText: (x.direction === 'in' ? '收到 +' : '送出 -') + store.money(x.amount)
      })),
      fail: r.fail,
      parsedCount: r.ok.length
    });
  },

  pasteDemo() {
    this.setData({
      text: '张建国 800\n李秀兰 500\n王海涛 1000 婚礼 2026-06-17\n刘敏 -600 满月\n陈志强 1200\n赵梦琪 500',
      direction: 'in'
    }, () => this.doParse());
  },

  confirmImport() {
    if (!this.data.parsedCount) {
      wx.showToast({ title: '还没有可导入的记录', icon: 'none' });
      return;
    }
    const bookId = store.getState().activeBookId;
    store.addRecords(this.data.parsed.map((x) => ({
      bookId,
      item: x.item,
      person: x.person,
      amount: x.amount,
      direction: x.direction,
      date: x.date,
      relation: '亲友',
      note: ''
    })));
    wx.showToast({ title: '已导入 ' + this.data.parsedCount + ' 条', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 600);
  },

  onSingleName(e) { this.setData({ singleName: e.detail.value }); },
  onSingleAmount(e) { this.setData({ singleAmount: e.detail.value }); },
  addSingle() {
    const name = (this.data.singleName || this.data.personDefault).trim();
    const amount = parse.normalizeNumber(this.data.singleAmount);
    if (!name || !amount) {
      wx.showToast({ title: '姓名和金额都要填', icon: 'none' });
      return;
    }
    store.addRecord({
      bookId: store.getState().activeBookId,
      item: this.data.item,
      person: name,
      amount: Math.abs(amount),
      direction: amount < 0 ? 'out' : this.data.direction,
      date: this.data.date,
      relation: '亲友',
      note: ''
    });
    wx.showToast({ title: '已记一笔', icon: 'success' });
    this.setData({ singleName: '', singleAmount: '' });
  },

  back() { wx.navigateBack(); }
});
