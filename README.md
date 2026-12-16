# 潮汐印房 · Tidepost Press

[**寄一片海 ↗**](https://miraphase.github.io/tidepost/)　·　[下载印房](https://github.com/MiraPhase/tidepost/releases/latest/download/tidepost.zip)　·　[English](#english)

我想寄一张明信片给你。海离我有点远，打印机倒是很近。

[![夕阳下一座红白灯塔，右侧可以选版画、调印色和墨量](media/press.jpg)](https://miraphase.github.io/tidepost/)

## 用一张 A4 纸开张

1. 先试「灯塔」或「夜航」。点「五种画风」还能选另外五幅版画。也可以导入自己拍的照片，在浏览器里调成版画。
2. 翻面写信，落款，选一枚邮票，盖戳出图。点「听海」可以让海浪在桌上响起来。
3. 选「A4 裁折」下载 PDF。用 A4 纵向单面、100% 原尺寸打印。有图的一面朝外，沿中线对折粘合，再按裁切标记修边。成品约 148 × 105 mm。邮票只管好看，寄件邮资另算。

<details>
<summary>纸样上半张为什么倒着？</summary>

因为它还没对折。把上半张往纸背翻，灯塔就会自己站起来。下面是用一封写给白猫的信导出的 PDF 预览。

<img src="media/proof.png" alt="单页折叠纸样，上半张版画倒置，下半张写着今天的海浪由你签收" width="350">

</details>

## 照片与草稿

个人照片在你自己的浏览器中处理。草稿和收藏使用当前站点的 IndexedDB，保留加工后的版画。清除浏览器数据、换电脑或换端口前，请先导出想留的作品。没有云端账号，也不提供实际投递服务。用于读画的博物馆链接由你选择打开。

## 自己开一家印房

解压后在有 `serve.py` 的目录打开终端，运行以下命令之一。这个小服务器只监听本机，按 Ctrl+C 关闭。

```sh
python3 serve.py   # macOS / Linux
python serve.py    # Windows
```

按终端显示的网址打开。默认使用 http://127.0.0.1:8027/ 。页面使用 ES 模块，请用 HTTP 访问。部署只需 `docs/`，浏览器运行时不需要包管理器或密钥。

- [分色与纸样计算](docs/core.mjs) · [手写排版](docs/hand.mjs) · [五种画风](docs/folio.mjs) · [本机印匣](docs/vault.mjs)
- `node --test checks/core.test.mjs` 运行核心测试。[查看试印清单](checks/qa.md)
- 欢迎在 [Issues](https://github.com/MiraPhase/tidepost/issues) 分享一组印色和墨量。遇到裁切偏差，请告诉我纸张尺寸、缩放设置和浏览器，照片及真实信件请留在本机。

## English

A postcard press that runs in your browser. Choose one of nine illustrations or turn your own photo into a print. Write on the back and export a PNG, JPG or a foldable A4 PDF. Photos stay on your device. The interface is in Chinese. To run locally, use Python 3 and open the URL printed by `serve.py`. Print single-sided at actual size, then fold the top half behind the bottom half.

[MIT](LICENSE) · [插画、字体与参考资料](ASSETS.md) · [Mira](https://github.com/MiraPhase)

