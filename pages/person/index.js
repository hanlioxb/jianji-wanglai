const store = require('../../utils/store.js');

Page({
  data: { statusBar: 20, keyword: '', list: [], total: 0 },

  onLoad() {
    this.setData({ statusBar: wx.getSystemInfoSync().statusBarHeight || 20 });
  },

  onShow() { this.load(); },

  load() {
    const st = store.getState();
    const all = store.groupByPerson(st.activeBookId);
    const kw = this.data.keyword.trim();
    const list = kw ? all.filter((p) => p.key.indexOf(kw) > -1) : all;
    this.setData({ list, total: all.length });
  },

  onSearch(e) { this.setData({ keyword: e.detail.value }, () => this.load()); },

  goPerson(e) {
    wx.navigateTo({ url: '/pages/person/detail?name=' + encodeURIComponent(e.currentTarget.dataset.name) });
  }
});
