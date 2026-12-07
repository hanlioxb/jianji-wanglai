const store = require('../../utils/store.js');

Page({
  data: { statusBar: 20, books: [], activeId: '', members: [] },

  onLoad() {
    this.setData({ statusBar: wx.getSystemInfoSync().statusBarHeight || 20 });
  },

  onShow() { this.load(); },

  load() {
    const st = store.getState();
    this.setData({
      books: st.books.filter((b) => b.type !== 'daily'),
      activeId: st.activeBookId,
      members: [
        { name: '我', role: '编辑', owner: true },
        { name: '李秀兰', role: '编辑', owner: false },
        { name: '张建国', role: '只读', owner: false }
      ]
    });
  },

  chooseBook(e) {
    store.setActiveBook(e.currentTarget.dataset.id);
    this.load();
    wx.showToast({ title: '已切换账本', icon: 'none' });
  },

  invite() {
    wx.setClipboardData({
      data: 'J7K2-8QX5',
      success: () => wx.showToast({ title: '邀请码已复制', icon: 'none' })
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
