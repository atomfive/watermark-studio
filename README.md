# 图片水印工具（Watermark Studio）

浏览器端本地图片水印工具：纯 HTML5 + jQuery，所有处理都在浏览器内完成，**不上传图片、无需后端服务**。

> **来源与致谢**：本项目基于 [lelinhtinh/watermark](https://github.com/lelinhtinh/watermark)（作者 Zzbaivong / lelinhtinh，MIT License）二次开发。原项目提供了核心 jQuery 图片水印插件，本仓库在其基础上扩展了平铺能力，并重做了完整的交互界面与本地启动方式。

## 与原项目相比

### 插件增强（`dist/jquery.watermark.js` / `.min.js`）

- 新增 `tile`：用 Canvas `createPattern` 重复平铺水印（原版只有 `fullOverlay` 拉伸单张水印）
- 新增 `tileAngle`：旋转整个平铺网格，同一行水印保持整齐
- 新增 `tileRowGap` / `tileColGap`：分别控制行间距、列间距（留空回退 `margin`）
- base64 图片识别补上 `webp`

### 界面重构（`index.html`）

- 左侧分组控制面板 + 右侧实时预览画布，参数变化即时重绘，无需点提交
- 文字水印 / 图片水印分段切换，互斥显示对应设置项，默认文字水印
- 底图与水印图都支持点击或拖拽上传并自动转 base64，可自由更换被加水印的底图
- 位置九宫格、不透明度 / 倾斜角度滑块、平铺开关、一键下载结果
- 本地服务带 `Cache-Control: no-store`，改完即生效

## 本地运行

双击 `start-watermark.bat`，会自动检测并启动本地服务（8765 端口），随后打开浏览器。

也可以手动启动：

```bash
python server.py
# 然后访问 http://127.0.0.1:8765/
```

关闭服务：双击 `stop-watermark.bat`。

## 在自己的网页中使用插件

```html
<script src="vendor/jquery.min.js"></script>
<script src="dist/jquery.watermark.min.js"></script>
<script>
$('img').watermark({
  text: '© MySite',
  textColor: 'rgba(255,255,255,1)',
  textBg: 'rgba(0,0,0,0)',
  opacity: 1,
  tile: true,
  tileAngle: -30,
  tileRowGap: 40,
  margin: 20
});
</script>
```

## 插件选项

完整继承原插件选项：`path`、`text`、`textWidth`、`textSize`、`textColor`、`textBg`、`gravity`、`opacity`、`margin`、`fullOverlay`、`outputWidth`、`outputHeight`、`outputType`、`done`、`fail`、`always`。新增选项如下：

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tile` | Boolean | `false` | 平铺重复水印；启用后 `gravity` 失效 |
| `tileAngle` | Number | `0` | 倾斜角度（度），旋转整个平铺网格 |
| `tileRowGap` | Number | 同 `margin` | 行间距（px） |
| `tileColGap` | Number | 同 `margin` | 列间距（px） |

说明：

- `text` 非空时 `path` 会被忽略，水印由文字生成。
- `textBg` 支持 `rgba(...)`，例如 `rgba(0,0,0,0)` 可得到透明背景；配合 `opacity: 1` 保持文字不透明。
- 跨域图片需要目标服务器返回 `Access-Control-Allow-Origin`，否则 Canvas 会导出失败；本地图片建议使用页面提供的文件选择/拖拽上传。

## 目录结构

```
.
├── index.html                  # 水印工具界面
├── javascripts/main.js         # 界面交互逻辑
├── stylesheets/stylesheet.css  # 界面样式
├── dist/                       # 修改后的 jQuery 水印插件
│   ├── jquery.watermark.js
│   └── jquery.watermark.min.js
├── vendor/jquery.min.js        # jQuery 2.1.4
├── images/1.png                # 示例底图
├── watermark.png               # 默认水印图
├── server.py                   # 无缓存本地静态服务
├── start-watermark.bat         # 一键启动
└── stop-watermark.bat          # 一键停止
```

## 许可

MIT License。原项目版权归 © [lelinhtinh](https://github.com/lelinhtinh) 所有，本仓库修改部分 © 2026 atomfive。详见 [LICENSE](LICENSE)。
