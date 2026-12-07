const store = require('../../utils/store.js');

Page({
  data: { statusBar: 20, name: '', detail: {}, filter: 'all' },

  onLoad(options) {
    this.setData({
      statusBar: wx.getSystemInfoSync().statusBarHeight || 20,
      name: decodeURIComponent(options.name || '')
    });
  },

  onShow() { this.load(); },

  load() {
    const st = store.getState();
    const d = store.personDetail(st.activeBookId, this.data.name);
    const rows = d.rows
      .filter((r) => (this.data.filter === 'all' ? true : r.direction === this.data.filter))
      .map((r) => Object.assign({}, r, {
        amountText: (r.direction === 'in' ? '+' : '-') + store.money(r.amount),
        tag: r.direction === 'in' ? '收礼' : '送礼'
      }));
    this.setData({ detail: Object.assign({}, d, { rows }) });
  },

  setFilter(e) { this.setData({ filter: e.currentTarget.dataset.f }, () => this.load()); },

  back() {
    wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/workbench/index' }) });
  },

  goBatch() {
    wx.navigateTo({ url: '/pages/batch/index?person=' + encodeURIComponent(this.data.name) });
  }
});
