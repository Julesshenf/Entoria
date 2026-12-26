Component({
  properties: {
    current: { type: String, value: 'home' },
  },
  data: {
    items: [],
  },
  observers: {
    current() {
      this.buildItems();
    },
  },
  lifetimes: {
    attached() {
      this.buildItems();
    },
  },
  methods: {
    buildItems() {
      const current = this.data.current;
      const base = [
        { id: 'atlas', label: '图鉴', icon: 'menu_book', isCamera: false },
        { id: 'home', label: '主页', icon: 'home', isCamera: false },
        { id: 'camera', label: '拍照', icon: 'photo_camera', isCamera: true },
        { id: 'profile', label: '成就', icon: 'military_tech', isCamera: false },
      ];
      const items = base.map((item) => {
        const active = current === item.id;
        const colorClass = item.isCamera
          ? 'text-light-secondary'
          : active
            ? 'text-light-primary'
            : 'text-light-on-surface-variant';
        return { ...item, active, colorClass };
      });
      this.setData({ items });
    },
    onTap(e) {
      const id = e.currentTarget.dataset.id;
      this.triggerEvent('navigate', { id });
    },
  },
});
