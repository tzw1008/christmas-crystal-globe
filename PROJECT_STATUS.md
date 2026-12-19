# JoJo’s Winter · 2026

- 站点使用 GitHub Pages 项目子路径，生产产物由 npm run pages 构建，Mac 离线后仍可访问已发布网页。
- 线上版采用 Blender 场景、GPU 粒子、两首录音、信件和去除元数据的家庭照片副本。木门的四位密码只用于惊喜互动。
- 开发和离线使用方式见 README。请勿将 private 目录、原始照片、明文密码或家庭版 HTML 加入仓库。

## 2026 年 12 月 19 日发布验收

- [GitHub Pages 正式站](https://tzw1008.github.io/christmas-crystal-globe/) 已启用 [GitHub Actions 自动发布](https://github.com/tzw1008/christmas-crystal-globe/actions/runs/50482319421)。构建与部署均成功，网页的 revision 与部署提交 `2292a7b` 一致。
- 核对正式站的 HTML 和 13 项引用资源。三份 GLB 解压后与本地生产版本一致。照片副本通过 EXIF 和定位信息检查。
- iPhone Safari 真机试用反馈确认进入雪国、小屋、相框、音乐及横竖屏正常。WebKit 触屏模拟另测密码错误处理、室内外切换、拆信、物体选择和返回。
- 桌面 Chromium 使用正式网址和完整镜头动画通过回归测试，覆盖六个室外目标、木门、四个室内目标、音量、曲目切换、信件、拖动缩放及返回。两组自动化测试均未发现网页异常或资源请求错误。
