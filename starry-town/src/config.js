'use strict';
// 复制项目时建议先更换 saveKey。整数颜色使用 0xRRGGBB，背景色用 CSS 色值。
const townSettings = {
  saveKey: 'moon-town-2026-v1',
  background: '#32243c',
  palette: {
    ivory: 0xffdda9, lavender: 0x9279ae, grape: 0x77608c,
    yellow: 0xffb643, berry: 0xec626c
  },
  exposure: 1.015,
  firstGift: 'rabbit',    // 首次开蛋对应的角色 ID
  houseChance: 0.19,      // 第三颗保底后，优先抽取建筑的概率
  volume: 1,              // 0 静音，1 原始音量
  speed: 1,               // 主要过场动画倍率
  pixelBudget: 3800000    // 渲染缓冲区像素上限
};
document.documentElement.style.setProperty('--sky-color',townSettings.background);
document.querySelector('meta[name="theme-color"]').content=townSettings.background;
