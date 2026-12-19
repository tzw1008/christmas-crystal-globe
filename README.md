# JoJo’s Winter · Christmas 2026

**Our First Christmas as Three** · [走进水晶球](https://tzw1008.github.io/christmas-crystal-globe/)

轻触玻璃，跟着音乐走进雪国。雪地上有两行脚印，树下有一份等你拆开的礼物。推开小屋的木门，窗外还在下雪。

![水晶球](preview/globe.jpg)

## 怎么玩

- **球外**　轻触水晶球进入。右上角控制音乐、音量和全屏。首次进入才自动开启音乐，手动静音会保留。
- **雪地**　点小屋、圣诞树、星光树、雪人、礼物盒或池塘走近。再点木门输入四位数字进入小屋，再点礼物拆信。再点星光树，粒子会散开再聚拢。
- **小屋**　点摇篮看看兔子和星星吊饰。还可以点壁炉、落地窗、圣诞树，或找找台灯旁的红帽小星星。点金框走近，点「返回」恢复原来的视角。点茶几上的小水晶球，镜头会推近并停在最外层的水晶球首页。点「出门」则回到雪地里的木屋门前。在同一页面只需解锁一次，刷新后重新上锁。
- **观察**　单指或鼠标拖动，双指捏合或滚轮缩放。底部箭头和方向键可以切换景物。用「全景」「出门」「球外」或 Esc 逐层返回。

![雪国全景](preview/village.jpg)

![木屋室内与无照片版相框](preview/lodge.jpg)

## 开发及构建

用 Node.js 22.12+ 或 24 和 npm。浏览器需要 WebGL 2 和 DecompressionStream。三维资产、字体及图像均由本站提供。

```sh
npm ci
npm run dev
```

| 命令 | 作用 |
| --- | --- |
| `npm run build` | TypeScript 检查和 Vite 生产构建，输出到 dist |
| `npm run preview` | 本机 HTTP 预览 |
| `npm run pages` | 生产构建并校验资源，生成包含相框和音乐的 dist 目录 |
| `npm run offline` | 生成无照片的本地版 JoJos-Winter.html |
| `npm run family` | 只在本地生成带照片的 private/JoJos-Winter.html |

### GitHub Pages

[自动发布工作流](.github/workflows/pages.yml) 监听 main 的源码、构建配置、依赖、网页资源和工作流变更。GitHub Actions 在 Node.js 24 上运行 `npm ci` 和 `npm run pages`，验证通过后只发布新生成的 dist。仅更新说明文档不会触发部署。可在 [Actions](https://github.com/tzw1008/christmas-crystal-globe/actions/workflows/pages.yml) 查看失败步骤或手动选择 main 重新发布。无需手动更新 docs 目录。

站点使用相对路径。运行 `npm ci`、`npm run pages`、`npm run preview` 可在本地预览正式构建。开发模式只用节日题字和八音盒。线上版在进入雪国后载入室内模型，解锁时读取相框数据，音乐由用户首次交互触发。

**公开仓库中的内容可以下载。** `release/` 包含信件、两首录音和处理后的相框数据。四位密码是礼物互动，不能保障保密。切勿放入需要严格保密的内容。照片副本保留完整构图，已去掉 EXIF、定位和其他相机元数据。更新时，把需要的显示副本放在本机 `private/phone/portrait.jpg`，用 `private/door.pin` 中的四位数字运行 `node scripts/keepsake.mjs`，再重新构建。不要提交原图或密码。

### 私密版本

将经授权使用的横向 3:2 JPEG 放在本机 `private/family.jpg`，执行 `npm run family`。离线家庭版会嵌入原图。若 `private/door.pin` 中有四位数字，脚本会加密嵌入照片和屋内音乐。缺少该文件时，照片和音乐会以明文嵌入。**请勿公开上传离线家庭版、原图或带照片的截图。** 开发模式只显示题字。Pages 从 `release/` 读取处理过的照片副本，构建时无需本地原图和密码。

家庭版可将户外音乐放在 `private/music.mp3`，屋内音乐放在 `private/cabin.mp3`。两处都支持 M4A，每处保留一个文件即可。推门进入时两首曲目交叉淡化，出门后从上次暂停处继续播放。缺少屋内音乐时沿用户外曲目，户外曲目不可用时回退到内置八音盒。

家庭版还可在 `private/letter.txt` 中放入私人信件。用空行分隔称呼、段落和署名，段内换行会保留。运行 `npm run family` 生成离线单文件，独立文件使用本地素材，线上版本使用单独选定的 release 资源。

### Blender 资产

仓库已包含压缩模型，正常浏览与构建不依赖 Blender。使用 Blender 5.2.6 LTS 后台运行，可按模块重建。命令会重新生成对应的可编辑源文件和 GLB。

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
"$BLENDER" --background --factory-startup --python-exit-code 1 --python blender/build.py -- lodge
"$BLENDER" --background --factory-startup --python-exit-code 1 --python blender/build.py -- village
"$BLENDER" --background --factory-startup --python-exit-code 1 --python blender/spruce.py
npm run pages
```

- `blender/lodge.blend` 包含室内木结构、逐块石砌壁炉、家具、装饰、独立相框和 Cycles 预览机位。婴儿摇篮、针织毯、星星吊饰、玩偶与小鞋由 `blender/nursery.py` 生成。布料和石材缝隙的环境遮蔽烘焙到顶点颜色。
- `blender/evening.py` 为壁炉和茶几制作了刺绣、红色桌旗、饼干和迷你雪景球，还建了编织篮及窗外的积雪栏杆。
- `blender/village.blend` 由 `blender/alpine.py` 和 `blender/build.py` 生成。屋身、侧面老虎窗、拱门、屋脊、垂冰、双烟囱、起伏的雪地、栅栏积雪、岩石和池岸可在原生工程中检查。F12 渲染木屋独立机位。门扇在网页中围绕门柱转动。烟道口位置与 `src/smoke.ts` 的两处发射点对应，烟团随上升逐渐散开。球座装饰和带金边的蝴蝶结在原生工程中隐藏，取消隐藏名称以 Pedestal 开头的物件可查看。
- `src/field.ts` 给 Blender 雪地添加积雪颗粒、接触阴影和暖色反光。湖面使用实时镜像，移动设备使用基于灯位与观察角度的简化倒影。
- `blender/spruce.blend` 中的树冠由 18 层链接枝条和三种雪冠组成。网页绘制针叶纹理，并用实例化方式重用松枝。室内树不盖雪，周边林木使用简化的雪冠和稀疏的枝叶。远景与加载失败时另有程序化树形。
- 三份 Blender 工程都不读取照片与音乐。GLB 中间文件及室内预览留在本地 private 下，网页从 public 加载三份压缩模型。
- `src/lodge.ts` 负责材质纹理、火焰、灯光、相框、室内树和窗外积雪。`src/chalet.ts`、`pines.ts`、`pond.ts`、`village.ts` 与 `base.ts` 组合室外模型、门轴、冰面反射、铭牌和松枝。
- `src/lens.ts` 合成球面投影、屏幕空间折射、Fresnel 反射、色散、辉光和景深。球内外共用室外模型，镜头穿越半径为 7 的球面。室内采用另一套尺度，通过开门、推镜和暖光过渡衔接。
- `src/main.ts` 处理状态、相机、安全范围、射线拾取及画质降级。`src/magic.ts` 将前作 christmas-tree 的螺旋半径和粒子偏移计算移到 GPU，并按原作的蓝紫、松绿和暖白金配色分层填充树身。
- `src/music.ts` 以 Web Audio 合成传统曲调 We Wish You a Merry Christmas 的八音盒改编、风声、炉火、开门声和轻铃。当指定录音缺失或无法解码时，使用内置旋律。两张环境图为本作生成的烛光桌面和远山。依赖许可见 [NOTICE.txt](public/NOTICE.txt)。

## 回归检查

```sh
npm run build
npx playwright install chromium webkit
npm test
ENGINE=webkit npm test
```

测试涵盖桌面和 390 × 844 触屏模拟窗口，直接点选六个室外目标、门、壁炉、摇篮、窗户和相框，检查折返、键盘及音频信号。Chromium 另测双指手势。设置 SITE_URL 可复测实际部署，密码由本地 private/door.pin 或 DOOR_CODE 环境变量提供。手机端减少雪花与阴影开销，冰池采用简化倒影。相机有范围限制，全屏仅在浏览器支持时可用。模拟结果不能代替手机实机验收。
