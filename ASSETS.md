# 潮汐印房 · Tidepost Press

这是一间可以出纸样的明信片印房。合并版新增「五种画风」，保留原来的海岸版画和个人工作台。一张卡片从一幅海景开始，也可以从自己拍的照片开始。翻面写信、落款，再贴一枚和这段话有关的邮票。成品可以保存为图片，或者用普通打印机做成纸质卡片。

## 文件与使用

- `docs/` 是完整的静态站点，也是未压缩的应用源代码。以该目录作为网站根目录，按标准 MIME 类型提供 HTML、CSS、ES 模块、SVG、WebP 和 WOFF 即可。无需包管理器、构建、API、密钥、远程字体或外部图床。请使用正常 HTTP(S) 站点，不要直接双击 HTML 文件。
- `docs.sha256` 是部署文件校验清单。在本包根目录运行 `sha256sum -c docs.sha256` 可复核。自动化测试与试印手册在 `checks/`，均无需部署。
- 个人相片仅供本机取景和制版。保存的是加工后的版画而非原照片。草稿与收藏通过 IndexedDB 写在当前浏览器；不做跨设备同步。写好的信可导出单面图、正反合图或单页 A4 裁折 PDF。小体积选 JPG，保留画面细节选 PNG。
- 「五种画风」从同一处换版，保留现有草稿里的文字、落款和未印完的照片。每幅画都可开启「读画」：从线条、构图、用色切换标线，翻五幅原作，一键用这张版画。也可另存完整原画的 WebP 版。
- 纸卡：A4 纵向、单面、100% 原尺寸打印。让有图的一面朝外，沿纸张中线对折，背面粘合后沿角标裁切。成品 148 × 105 mm。上半张版画倒置是为对折设计的；装饰邮票不含真实邮资。

## 原创与来源

潮池、渔帽、盾徽和冬天的热饮是四组版画与邮票的灵感。没有打包其他站点的代码、个人记录或音频。

| 文件 | 内容与来源 |
| --- | --- |
| `docs/art/beacon.webp` | 《归航灯塔》：夕阳、礁岩和白浪。为本项目独立生成的版画插图。 |
| `docs/art/train.webp` | 《开往夏天》：红色小火车越过海湾石桥。为本项目独立生成的版画插图。 |
| `docs/art/whale.webp` | 《鲸跃月海》：鲸、月亮和一叶红帆。为本项目独立生成的版画插图。 |
| `docs/art/coffee.webp` | 《窗边的冬天》：热巧蓝杯、黑猫和下雪的渔港。为本项目独立生成的版画插图。 |
| `docs/art/mini/*.webp` | 以上同名原稿的选图缩略图。四幅图以 OpenAI 图像生成制作，主图为 1536 × 1024，缩略图为 360 × 240。 |
| `docs/mark.svg`、`docs/art/paper.svg`、`docs/index.html`、`docs/art.mjs` | 项目自绘的浪日印记、纸纹、图标、邮票和圆戳。 |
| `docs/core.mjs`、`docs/hand.mjs`、`docs/app.mjs`、`docs/vault.mjs`、`docs/press.css` | 原创文字和界面、图像刻线与分色、笔迹、印匣、PDF 及声音合成。海浪与盖章声由 Web Audio 实时合成，无录音素材。 |
| `docs/font/press.woff` | Tidepost Song Bold，来自本机构建环境的 Noto Serif CJK SC Bold，© 2017–2024 Adobe。使用 FontTools 取固定文案的字形子集并改名。遵循 SIL Open Font License 1.1，完整版权与许可随附在 `docs/font/LICENSE.txt`，子集脚本见 `checks/make-font.py`。手写正文使用设备的系统字体。 |


### 五种画风的五张原画

来自 Mira 另一件作品《五种艺术风格》的五幅原创版样。五幅作品均为 1024 × 1536 RGB。转换 WebP 时保留完整构图，不拼接、不拉伸。

| 原站文件 | 新版版样 | 风格 |
| --- | --- | --- |
| 新艺术运动-月下鸢尾.png | docs/art/folio/iris.webp | 新艺术运动 / Art Nouveau |
| 包豪斯-几何平衡.png | docs/art/folio/balance.webp | 包豪斯 / Bauhaus |
| 俄国构成主义-工厂晨班.png | docs/art/folio/factory.webp | 俄国构成主义 / Russian Constructivism |
| 装饰艺术-午夜特快.png | docs/art/folio/express.webp | 装饰艺术 / Art Deco |
| 浮世绘-暮色渡船.png | docs/art/folio/ferry.webp | 浮世绘 / Ukiyo-e |


docs/art/folio/mini/ 为同幅 240 × 360 选图缩略。完整版样在选版或读画时加载；无旧站直链、嵌入或运行依赖。艺术观察文字、透叠标线与画风版款为本站创作。延伸资料采用 [大都会艺术博物馆的新艺术运动专题](https://www.metmuseum.org/essays/art-nouveau)、[包豪斯档案馆的基础教学资料](https://www.bauhaus.de/en/discover/article/bauhaus-knowledge-in-a-nutshell/)、[纽约现代艺术博物馆的 Rodchenko 藏品说明](https://www.moma.org/collection/works/16455)、[V&A 博物馆的装饰艺术版画](https://www.vam.ac.uk/articles/art-deco-printmakers) 与 [大都会艺术博物馆的浮世绘风景展览导览](https://www.metmuseum.org/exhibitions/listings/2019/kyoto-capital-artistic-imagination/exhibition-guide)；只有读者点选资料链接才会打开外部网站。


## 许可

项目代码、文字、截图与 Mira 有权授权的原创美术按 [MIT](LICENSE) 共享。Tidepost Song 字体沿用 [OFL 1.1](docs/font/LICENSE.txt)。外部博物馆资料只提供链接，不归入本项目许可。

To regenerate a font subset, install FontTools and run `python checks/make-font.py /path/to/NotoSerifCJK-Bold.ttc`. This optional step writes a new WOFF outside the deployment folder. Check the face index and retain the copyright and OFL notice.
