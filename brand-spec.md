# Easy AI 主站视觉指南

首页的「AI 探索岛」是一张可以直接选课的海图。戴草帽的小读者和头顶新芽的机器人出现在不同栏目中。地图、学习路线清单、AI 知视和阅读工具共享同一份课程资料。

## 基础样式

| 用途 | 取值 | 位置 |
| --- | --- | --- |
| 品牌标识 | 新芽机器人与 Easy AI 字标 | `src/components/Header.tsx` 的 Brand，`public/imgs/guide/buddy.svg` |
| 导航与地图 | 墨绿 `#173E34`，纸白 `#FFFCF4`，暖黄 `#FFCD47`，海水绿 `#87DED4` | `src/components/Header.css`，`src/pages/Home.css` |
| 标题与正文 | Easy AI Display 中文标题子集，Plus Jakarta Sans 西文，系统中文字体补全 | `src/fonts/`，两份 OFL 授权在 `public/fonts/` |
| 栏目页头 | 浅色底、等高线和各栏目的矢量插图 | `src/components/ChapterHeading.tsx` 和同名样式表 |

地图最大宽度 1640px，常规内容区最大宽度 1200px。800px 及以下主导航折叠到菜单，740px 及以下使用纵向海图。栏目名称、路径和图标统一由 `src/data/chapters.ts` 管理。

## 插画与图片

- `public/imgs/atlas/` 中的六座岛是分色描摹和路径优化后的透明 SVG。更新时保留正方形画板，图形底部与海岸线对齐。海面、航线、帆船等独立图层位于 `src/components/OceanArt.tsx` 和 `src/pages/ripples.svg`。
- `public/imgs/guide/` 保存品牌角色和栏目插画。栏目图标使用对应的 art 字段作为文件名。概念封面接近视口才挂载。
- 项目截图和视频封面保留原始内容。按 `scripts/build-site-previews.js` 文件开头的说明重新生成 WebP 和 `public/imgs/previews/index.json`。

## 交互约定

- `src/data/islands.ts` 负责将学习线分配到各岛，指定横向和纵向布局坐标。每条学习线只归入一座岛，线内学习顺序由 `src/data/aiKnowledgeConceptData.ts` 决定。
- 暖黄标签指向当前推荐路线。只有用户主动标记学完才计入进度。收藏、进度与最近阅读由 `src/hooks/useLearning.ts` 保存在本机浏览器中。
- 持续动效只改变位移、旋转、缩放和透明度。离屏、打开岛屿手册或按下暂停时冻结海面，系统开启减少动态效果时展示静态构图。

## AI 互动实验室

- `src/components/labs/ExperimentLab.tsx` 按岛屿 ID 将六个独立实验与课程配对。实验区进入视口时加载当前面板，其他面板等选中再加载。
- 从路线手册可打开对应实验。新访问优先推荐最近学习的岛屿，在同一方向下轮换。上次展示的实验与学习方向保存在浏览器本地。切换面板和从图解返回时，`useListState` 恢复本页操作，刷新后重新开始。
- 各实验采用浏览器本地示例。温度、MoE、量化按示例数值计算，提示词搭配预设回答，Agent 使用模拟工具，RAG 按关键词匹配资料并用模板作答。不要将样例结果标为实时模型输出。
