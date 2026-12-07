const store = require('../../utils/store.js');

Page({
  data: {
    statusBar: 20,
    bookName: '',
    books: [],
    bookIndex: 0,
    tab: 'item',
    sum: {},
    itemList: [],
    personList: []
  },

  onLoad() {
    this.setData({ statusBar: wx.getSystemInfoSync().statusBarHeight || 20 });
  },

  onShow() { this.refresh(); },

  refresh() {
    const st = store.getState();
    const books = st.books.filter((b) => b.type !== 'daily');
    let idx = books.findIndex((b) => b.id === st.activeBookId);
    if (idx < 0) idx = 0;
    const book = books[idx];
    store.setActiveBook(book.id);
    this.setData({
      books,
      bookIndex: idx,
      bookName: book.name,
      sum: store.summarize(book.id),
      itemList: store.groupByItem(book.id),
      personList: store.groupByPerson(book.id)
    });
  },

  onBookChange(e) {
    const idx = Number(e.detail.value);
    store.setActiveBook(this.data.books[idx].id);
    this.refresh();
  },

  switchTab(e) { this.setData({ tab: e.currentTarget.dataset.tab }); },

  goPerson(e) {
    wx.navigateTo({ url: '/pages/person/detail?name=' + encodeURIComponent(e.currentTarget.dataset.name) });
  },

  goRecords() { wx.switchTab({ url: '/pages/records/index' }); },

  goBatch() { wx.navigateTo({ url: '/pages/batch/index' }); },

  onShareAppMessage() {
    return { title: this.data.bookName + ' · 我的礼账', path: '/pages/workbench/index' };
  }
});
