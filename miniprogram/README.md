# 虫鸣图鉴 — 微信小程序版

由 React + Vite + Tailwind 的 web 版（仓库根目录 `src/`）转换而来的**原生微信小程序**，界面结构、视觉样式与交互流程与原网页版一一对应。

## 导入运行

1. 打开微信开发者工具，选择「导入项目」，目录选择本 `miniprogram/` 文件夹。
2. AppID 可选择「测试号」或填入自己的 AppID（`project.config.json` 中默认为 `touristappid`）。
3. 开发阶段已在 `project.config.json` 中关闭 `urlCheck`（不校验合法域名），导入即可运行。

## 目录结构

```
miniprogram/
├── app.js / app.json / app.wxss   # 全局逻辑、路由配置、设计令牌与工具类（Tailwind 子集）
├── project.config.json
├── utils/
│   ├── data.js                    # 昆虫图鉴静态数据（对应 src/data/insects.ts）
│   ├── store.js                   # 持久化状态（wx.Storage）与派生统计
│   ├── nav.js                     # 页面跳转 / 返回 / Toast
│   └── icon-map.js                # Material Symbols 图标码点表
├── components/
│   ├── icon/                      # 图标（全局加载 Material Symbols 字体）
│   ├── insect-image/              # 图片 + 加载失败时的目别渐变占位
│   ├── toast/                     # 全局提示
│   └── bottom-nav/                # 底部导航（图鉴/主页/拍照/成就）
└── pages/
    ├── home/                      # 主页（对应 HomeScreen）
    ├── atlas/                     # 图鉴（搜索、筛选、已收集/未解锁）
    ├── profile/                   # 成就（勋章、足迹、设置弹窗）
    ├── detail/                    # 卡牌详情（canvas 生成海报并保存相册）
    ├── globe/                     # 地区 3D 地球（canvas 2d，可拖动）
    ├── camera/                    # 相机（原生 camera 组件，变焦/网格/补光）
    └── generate/                  # 卡牌铸造 4 步动画
```

## Web 能力与小程序能力的映射

| Web 版 | 小程序版 |
| --- | --- |
| `localStorage` | `wx.getStorageSync`（key 相同：`chongming_atlas_state_v1`） |
| `getUserMedia` + canvas 抓帧 | `<camera>` 组件 + `CameraContext.takePhoto` |
| `<input type="file">` 相册导入 | `wx.chooseMedia` |
| FileReader 存 dataURL | 拍照临时文件 `saveFile` 存入本地用户目录，避免重启失效 |
| 网页 `navigator.share` / 剪贴板 | 右上角胶囊菜单分享 + `button open-type="share"` |
| canvas 海报下载 | canvas 2d 绘制 → `canvasToTempFilePath` → `saveImageToPhotosAlbum` |
| Pointer 事件拖动地球 | canvas `bindtouchstart/move/end` |
| 屏幕内导航栈 | 主页/图鉴/成就用 `reLaunch`，详情/地球/相机/铸造用 `navigateTo`，返回用 `navigateBack` |

## 注意事项

1. **图标字体**：`app.js` 中通过 `wx.loadFontFace` 从 jsDelivr CDN 全局加载 Material Symbols 字体。首次进入需联网；如需离线使用，可把 `material-symbols-outlined.woff2` 下载后放入本目录并在 `app.js` 中改为本地路径。
2. **图片域名**：图鉴图片热链自 `lh3.googleusercontent.com`。正式发布时需在小程序管理后台把它加入 **downloadFile 合法域名**，否则真机不显示（开发工具勾掉「校验合法域名」可正常预览）。
3. **AI 识别**：原 web 版的「AI 识别」本身是模拟动画（代码中并未实际调用 Gemini，依赖 `@google/genai` 仅为预留），小程序版保持了同样的模拟流程。若日后接入真实识别，需要自建服务端中转（小程序不能直接请求未配置域名的境外 API）。
4. **海报保存**：首次保存会申请相册写入权限，请在弹窗中允许；拒绝后可在设置中重新开启。
