const store = require('../../utils/store.js');

Page({
  data: {
    statusBar: 20,
    filter: 'all',
    sum: {},
    rows: [],
    itemIndex: 0,
    itemOptions: ['全部礼项'],
    bookName: ''
  },

  onLoad() {
    this.setData({
      statusBar: wx.getSystemInfoSync().statusBarHeight || 20,
      itemOptions: ['全部礼项'].concat(store.ITEMS.map((i) => i.key))
    });
  },

  onShow() { this.load(); },

  load() {
    const st = store.getState();
    const book = st.books.find((b) => b.id === st.activeBookId) || st.books[0];
    const itemFilter = this.data.itemOptions[this.data.itemIndex];
    let rows = st.records.filter((r) => r.bookId === book.id);
    if (this.data.filter !== 'all') rows = rows.filter((r) => r.direction === this.data.filter);
    if (itemFilter && itemFilter !== '全部礼项') rows = rows.filter((r) => r.item === itemFilter);
    rows = rows
      .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
      .map((r) => Object.assign({}, r, {
        amountText: (r.direction === 'in' ? '+' : '-') + store.money(r.amount)
      }));
    this.setData({ rows, sum: store.summarize(book.id), bookName: book.name });
  },

  setFilter(e) { this.setData({ filter: e.currentTarget.dataset.f }, () => this.load()); },
  onItemChange(e) { this.setData({ itemIndex: Number(e.detail.value) }, () => this.load()); },
  goBatch() { wx.navigateTo({ url: '/pages/batch/index' }); }
});
