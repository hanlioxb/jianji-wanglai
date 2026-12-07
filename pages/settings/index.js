const store = require('../../utils/store.js');

Page({
  data: { statusBar: 20, books: [], activeId: '' },

  onLoad() {
    this.setData({ statusBar: wx.getSystemInfoSync().statusBarHeight || 20 });
  },

  onShow() { this.load(); },

  load() {
    const st = store.getState();
    this.setData({
      books: st.books.filter((b) => b.type !== 'daily'),
      activeId: st.activeBookId
    });
  },

  chooseBook(e) {
    const id = e.currentTarget.dataset.id;
    store.setActiveBook(id);
    this.load();
    wx.showToast({ title: '已切换账本', icon: 'none' });
  },

  exportData() {
    const st = store.getState();
    const book = st.books.find((b) => b.id === st.activeBookId);
    const rows = st.records
      .filter((r) => r.bookId === st.activeBookId)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .map((r) => [r.date, r.item, r.person, (r.direction === 'in' ? '收' : '送') + r.amount].join(' '));
    wx.setClipboardData({
      data: (book ? book.name : '礼账') + '\n' + rows.join('\n'),
      success: () => wx.showToast({ title: '已复制 ' + rows.length + ' 条', icon: 'none' })
    });
  },

  reset() {
    wx.showModal({
      title: '重置示例数据',
      content: '会清空本机已录的礼账，恢复初始示例。确定吗？',
      confirmColor: '#B4564B',
      success: (res) => {
        if (!res.confirm) return;
        wx.removeStorageSync('jjwl_state_v1');
        store.getState();
        this.load();
        wx.showToast({ title: '已重置', icon: 'success' });
      }
    });
  }
});
