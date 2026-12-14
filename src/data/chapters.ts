// 首页、导航、搜索与各栏目共用同一份顺序和名称。
export const chapters = [
  { name: "知视", title: "AI 知视", path: "/ai-knowledge", art: "knowledge", en: "Concepts", description: "用图解和互动实验，弄懂模型背后的原理。" },
  { name: "文章", title: "AI 文章", path: "/ai-article", art: "article", en: "Articles", description: "从技术细节到产品实践，每次读透一个问题。" },
  { name: "提示词", title: "AI 提示词", path: "/ai-prompts", art: "prompts", en: "Prompts", description: "对照原文、翻译和拆解，学写系统提示词。" },
  { name: "作品", title: "AI 作品", path: "/ai-application", art: "application", en: "Projects", description: "打开花园老师的开源项目，动手试一试。" },
  { name: "模型", title: "AI 模型", path: "/ai-model", art: "model", en: "Models", description: "查模型参数、开源情况和各家模型的演进路线。" },
  { name: "评估", title: "AI 评估", path: "/ai-benchmark", art: "benchmark", en: "Benchmarks", description: "读懂评测基准，了解每项测试在考什么。" },
  { name: "日报", title: "AI 日报", path: "/ai-daily", art: "daily", en: "Daily", description: "按天回看行业动态、研究进展和产品发布。" },
  { name: "教程", title: "AI 教程", path: "/ai-tutorial", art: "tutorial", en: "Tutorials", description: "跟着教程一步步练习，从基础知识学到实战。" },
  { name: "星球", title: "知识星球", path: "/knowledge-planet", art: "planet", en: "Community", description: "了解付费社群的完整课程、学习资料与答疑。" },
] as const;

export const github = "https://github.com/ConardLi/easy-learn-ai";
export const bilibili = "https://space.bilibili.com/474921808";
