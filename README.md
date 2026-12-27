**简体中文** · [English](README.en.md)

# Merry Christmas · 手势圣诞相册

[打开网页版](https://orangenekoo.github.io/Merry-Christmas/) · [下载离线 HTML](https://github.com/OrangeNekoo/Merry-Christmas/raw/refs/heads/main/docs/Merry-Christmas.html) · [查看源码](src/)

张开手掌，冷杉枝叶向四周散开，照片浮到灯光之间。把掌心移到右侧翻到下一张，移回中间停下，再用拇指和食指捏合，放大白点对准的照片。

![树形首页：暖光冷杉、树顶星、礼盒和底部控制区](media/tree.png)

## 用自己的照片试一次

1. 在浏览器里[打开相册](https://orangenekoo.github.io/Merry-Christmas/)。首次使用有四步图解，点 **？** 可以重看。摄像头授权可拒绝，按钮、键盘和触屏始终可用。
2. 点 **上传自己图片**，一次选取一张或多张。成功读取后，本次选择将替换四张演示图，不会和它们混排。再次选择会替换上一组；点还原箭头或刷新页面可恢复演示图。
3. 点 **language**（窄屏为地球图标）切换简体中文和英文。引导右上角也可以切换。切换语言不会清空本次选择。

**“上传”只打开设备的文件选择器。** 选中的图片在当前页面内解码，不发送到 GitHub 或其他服务器；分享网址也不会把这些照片分享出去。页面一次接收最多 60 张，每张不超过 30 MiB。支持浏览器能解码的 JPEG、PNG、WebP、AVIF 和 GIF；动图以静态预览显示。读取失败的文件会跳过，全部失败则保留原相册。

| 操作 | 摄像头手势 | 手动操作 |
| --- | --- | --- |
| 聚合成树 | 握拳，短暂停稳 | 点「聚合」或按 `1`；左右拖动旋转 |
| 展开相册 | 单手张掌，掌心朝向镜头 | 点「散开」或按 `2` |
| 连续翻页 | 看右上小窗：左区上一张、右区下一张，回中只停不倒翻 | 拖动、滑动、点箭头或按 `←` `→` |
| 放大选中照片 | 拇指与食指捏合 | 点照片或按 `3` |
| 收起大图 | 再次张掌 | 轻点大图或按 `Esc` |
| 音乐与飘雪 | — | 音符按钮或 `M` 暂停/继续，雪花按钮开关飘雪 |

![英文相册：金色轮廓和白点标出当前照片](media/album.png)

![大图浏览：雪夜木屋及翻页控件](media/focus.png)

## 实现方法

![浏览器端架构图：输入、手势识别、状态控制、冷杉与照片渲染、独立音频线程](media/architecture-zh.svg)

- **冷杉和灯饰**：[fir.js](src/fir.js) 用固定随机种子生成层叠树枝，把每根针叶的起点、生长方向、宽度、颜色和所属枝组写进缓冲区。外侧针叶更亮，内侧更暗。[shaders.js](src/shaders.js) 用 Three.js 的实例化几何和 GLSL 绘制针叶、玻璃球、金属挂扣和暖光；[gifts.js](src/gifts.js) 沿曲线扫出立体缎带。
- **按需绘制**：[app.js](src/app.js) 把手势、触控和按键交给同一套状态控制。阻尼过渡可中途反向；画面收稳后不再调度树的渲染，飘雪由独立 CSS 图层播放。缺少 WebGL 2 时，改用 Canvas 2D 投影。
- **手势**：[camera.js](src/camera.js) 只请求视频，不请求麦克风。MediaPipe Gesture Recognizer 在本地输出手势类别、21 个关键点和三维位置；优先在 Worker 运行。[core.mjs](src/core.mjs) 综合指尖距离、手指弯曲和连续多帧结果判定手势。翻页依据镜像掌心**位置**和停留时间，而非移动方向；回中或检测中断会取消连翻。收起小窗不会关闭摄像头，使用摄像头按钮可停止视频轨道。
- **图片与语言**：[photos.js](src/photos.js) 逐张生成临时预览，切换相册时释放旧的 Blob URL；[album.js](src/album.js) 按实际张数计算环形位置。[i18n.js](src/i18n.js) 管理文案；本机仅记录语言、引导和音乐偏好，不保存用户相片。
- **配乐《雪落杉梢》**：[score.js](src/score.js) 编排了 64 小节、15 个声部。[orchestra.js](src/orchestra.js) 用代码合成乐器、合奏音色和立体声混响，独立 Worker 先送出前奏，再由 Web Audio 接续约 103 秒的完整循环。首次点击或按键后才会发声，没有外部录音。

## 本地开发与发布

需要 Node.js 20 或更新版本以及 npm。仓库保留可编辑源码、锁文件、四张演示原图和手势模型，不需要额外的图片目录、密钥或后端。

```sh
git clone https://github.com/OrangeNekoo/Merry-Christmas.git
cd Merry-Christmas
npm ci
npm run build
npm test
npm start
```

访问 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。修改源码后重新运行 `npm run build` 并刷新浏览器。

| 入口 | 用途 |
| --- | --- |
| [docs/index.html](docs/index.html) | GitHub Pages 入口。照片和识别组件按需从同站点的 `assets/` 加载。请通过 HTTP(S) 使用，不要只下载这个入口。 |
| [docs/Merry-Christmas.html](docs/Merry-Christmas.html) | 独立离线文件。内嵌网页优化的演示图预览、字体、脚本、WASM、模型和配乐代码，下载后在浏览器中打开；4K 演示原图保存在 `docs/assets/demo/`。 |
| [build.mjs](build.mjs) | 用 esbuild 打包并生成以上两种版本。运行测试前请先构建。 |

GitHub Pages 使用 **Settings → Pages → Deploy from a branch → `main` / `/docs`**。提交源码更新时，也要提交重新构建的 `docs/`。摄像头取决于浏览器和系统授权；若本地文件无法申请相机权限，改用 HTTPS 网页或本机预览地址。在线访问会向静态托管方请求网页、模型和演示文件，用户照片和视频帧不随这些请求发送。

## 素材与许可

四张演示图由 MiniMax-H3-Image 按无人物的圣诞场景提示生成：雪夜木屋、壁炉礼物、玻璃挂球、姜饼屋。项目采用 [Apache-2.0](LICENSE)。Three.js、MediaPipe、Great Vibes 和 Cormorant Garamond 保留各自许可，声明包含在构建后的 HTML 中。图片使用者须拥有所选照片的使用权。
