# 星月扭蛋小镇

打开毛毡礼盒，转动旋钮，把十二颗星送回家。用鼠标或手指拖动整个小镇，敲一下玻璃，看看扭蛋如何滚动。点开扭蛋后，可以摸摸小动物，再点金星把它送回小镇。

**[在线试玩](https://itsaprilla.github.io/moon-gacha/)** · [下载可编辑源码](https://github.com/itsaprilla/moon-gacha/releases/download/v1.0.0/starry-town-source.zip) · [下载离线 HTML](https://github.com/itsaprilla/moon-gacha/releases/download/v1.0.0/starry-town.html)

## 开始改造

1. 下载并解压源码，用支持 WebGL 的现代浏览器打开 `starry-town/index.html`。Three.js 已放在本地，无需安装 npm 依赖。
2. 修改 [config.js](starry-town/src/config.js) 中的配色、曝光、首抽、动画速度或音量。复制成另一个作品时请更换 `saveKey`，让两个作品的进度互相独立。
3. 刷新页面查看效果。需要打包时，在 `starry-town` 目录运行 `python3 build.py`，生成 `dist/starry-town.html` 和 `dist/website.zip`。

[查看源码地图、键盘操作和嵌入方法](starry-town/README.md)

## 仓库结构

- [index.html](index.html) 是原始试玩页，GitHub Pages 从主分支根目录发布。
- [starry-town/](starry-town/) 是拆分后的开发版本，可以[单独预览](https://itsaprilla.github.io/moon-gacha/starry-town/)。两个预览地址在同一浏览器默认共享收藏进度。
- [Three.js 授权](starry-town/vendor/THREE-LICENSE.txt)

开发版修改后，如需同步到根目录试玩页，可将新生成的 `starry-town/dist/starry-town.html` 复制为根目录的 `index.html`，测试后再提交。
