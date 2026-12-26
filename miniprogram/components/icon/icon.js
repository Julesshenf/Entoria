const { glyph } = require('../../utils/icon-map');

Component({
  properties: {
    name: { type: String, value: '' },
    size: { type: Number, value: 20 },
    filled: { type: Boolean, value: false },
  },
  data: {
    glyph: '',
  },
  observers: {
    name() {
      this.setData({ glyph: glyph(this.data.name) });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ glyph: glyph(this.data.name) });
    },
  },
});
