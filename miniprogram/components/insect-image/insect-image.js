Component({
  properties: {
    src: { type: String, value: '' },
    order: { type: String, value: '甲虫' },
    fallbackTitle: { type: String, value: '' },
  },
  data: {
    failed: false,
    orderKey: 'jiachong',
    orderChar: '甲',
  },
  observers: {
    order(val) {
      this.applyOrder(val);
    },
    src(val) {
      if (val) this.setData({ failed: false });
    },
  },
  lifetimes: {
    attached() {
      this.applyOrder(this.data.order);
    },
  },
  methods: {
    applyOrder(order) {
      const map = {
        甲虫: ['jiachong', '甲'],
        鳞翅: ['linchichi', '蝶'],
        蜻蜓: ['qinting', '蜓'],
        螳螂: ['tanglang', '螳'],
      };
      const [orderKey, orderChar] = map[order] || map['甲虫'];
      this.setData({ orderKey, orderChar });
    },
    onError() {
      this.setData({ failed: true });
    },
  },
});
