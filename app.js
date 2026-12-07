const store = require('./utils/store.js');

App({
  globalData: {
    activeBookId: 'b1'
  },
  onLaunch() {
    store.seedIfEmpty();
  }
});
