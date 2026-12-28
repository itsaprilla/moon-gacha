# 星月扭蛋小镇

解压后双击 `index.html` 即可玩。使用支持 WebGL 的现代浏览器，建议开启硬件加速。Three.js 和全部场景逻辑已放在本地，无需 npm、API 密钥、外部模型或联网。纹理和布偶由程序生成，点击音效使用浏览器合成。短视频剪辑和视频配乐不参与网页运行。

## 玩法

拉开蝴蝶结，点小镇中的机器，转动旋钮，再点滚出的扭蛋。点布偶打招呼，点金星收藏。回到小镇可以探访居民，也可以继续抽。点机顶的星星提前道晚安，集齐十二颗会进入完整终章。

拖动旋转，双指捏合或滚轮缩放。键盘可用 Enter 推进、空格与角色互动、方向键旋转、Home 回正、Esc 返回或结束。系统开启减少动态效果时，部分过场会跳过。

## 做自己的版本

1. 复制整个文件夹。先改 `src/config.js` 中的 `saveKey`，例如 `my-bakery-v1`，避免在同一域名读到另一个作品的进度。
2. 改 `background` 和 `palette`，再调 `exposure`。例如奶油草莓色可以试 `background: '#452537'`、`lavender: 0xd3879a`、`grape: 0x9a526a`。局部装饰色在各自模型文件内。
3. 试试 `firstGift: 'bakery'`、`speed: 1.25` 或 `volume: 0`。首抽只对空存档生效。要从头测试，换一个新存档键即可。降低 `pixelBudget` 可减少高分屏的渲染负担。
4. 在 `index.html` 改标题和分享描述。直接刷新浏览器看效果。若浏览器限制本地文件，可在本目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开 http://127.0.0.1:8000/ 。

进度按当前来源保存到 localStorage。浏览器禁止存储时仍可玩，关闭后进度可能丢失。直接打开文件和部署到网站的存档相互独立。

## 源码地图

| 文件 | 修改入口 |
| --- | --- |
| src/config.js、src/town.css | 设置、星空与提示光圈 |
| src/scene.js | 光源、羊毛贴图、绒毛与基础造型 |
| src/machine.js、src/physics.js | 机身、玻璃、扭蛋、重力与碰撞 |
| src/gift.js | 礼盒、远景与草莓兔 |
| src/puppets.js | dressStage、sceneDetails 和 playPuppet 控制布景与动作 |
| src/collection.js | createReward 建模、nextReward 抽取、place 放置与 readTown 读档 |
| src/render.js | 声音、画幅、实例化与景深 |
| src/story.js | townLife 居民串门、welcome 点灯、ceremony 终章与 goodnight 合盒 |
| src/actions.js | openBox、turn、openEgg、collect 与镜头时间线 |
| src/input.js | hit 命中检测、act 动作派发、触摸和星星光标 |

可用 ID 为 `rabbit bear cocoa balloon tree swan wand mushroom heart bakery post tower`。要换角色，优先保留 ID，改对应造型、道具和动作。十二块地、十二盏灯和终章星轨按同一数量设计，新增数量时需要一起改。存档是按收藏顺序排列的 ID 数组。

脚本以经典 defer 顺序加载，使用共享的全局词法作用域。保留 index.html 中的加载顺序，不要添加 async。Three.js 的 MIT 授权在 vendor/THREE-LICENSE.txt。

## 部署与嵌入

在项目目录运行 `python3 build.py`（只需 Python 3.9+ 标准库），生成随身可打开的 `dist/starry-town.html` 以及静态网站发布包 `dist/website.zip`。解压发布包后将内容放到任意静态站点目录，保持 index.html 与 src、vendor 同级。改完代码重新构建。构建脚本只收录入口直接引用的本地 CSS、JS 和 Three.js 授权，自己新增外部图片或音频时请同步调整脚本。

在现有网页中嵌入时建议使用独立的 iframe，避免键盘事件、全局变量和全屏样式相互影响。按实际部署目录修改地址。

```html
<iframe src="./starry-town/index.html" title="星月扭蛋小镇"
  style="display:block;width:100%;height:85vh;border:0"></iframe>
```
