import { aiKnowledgeConceptData, lineById } from "./aiKnowledgeConceptData";
import { chapters } from "./chapters";

// 每个概念仅属于一条线。地图、清单、阅读工具和知视目录共用同一学习顺序。
const routes = [
  {
    id: "library", name: "入门书屋", lines: ["foundation"], chapter: "tutorial",
    question: "大模型怎么读懂一句话？", intro: "从拆开一句话开始，看看模型怎样识别词语、理解上下文，再把它们连成答案。",
    x: 15, y: 74, width: 19, mx: 25, my: 27,
  },
  {
    id: "studio", name: "提示词工坊", lines: ["prompt"], chapter: "prompts",
    question: "怎么让 AI 更懂你的要求？", intro: "写下目标、给出样例，比较不同指令的效果，练习把想法表达清楚。",
    x: 35, y: 43, width: 15.4, mx: 74, my: 34,
  },
  {
    id: "observatory", name: "模型观测站", lines: ["arch","train"], chapter: "model",
    question: "不同的模型是怎样炼成的？", intro: "从模型架构的分支出发，沿着数据、训练和对齐的过程，了解模型的差异。",
    x: 57, y: 36, width: 15.8, mx: 25, my: 58,
  },
  {
    id: "port", name: "Agent 港湾", lines: ["agent"], chapter: "application",
    question: "怎样让 AI 真的动手做事？", intro: "拆解一次智能体任务，看看它如何规划、调用工具、记住信息，再和其他智能体协作。",
    x: 45, y: 80, width: 18, mx: 74, my: 65,
  },
  {
    id: "base", name: "部署基地", lines: ["finetune","deploy"], chapter: "benchmark",
    question: "怎么把模型用到自己的产品里？", intro: "先用自己的数据调整模型，再学习压缩和推理加速，让它在有限的资源下运行。",
    x: 70, y: 75, width: 16, mx: 25, my: 89,
  },
  {
    id: "lighthouse", name: "知识灯塔", lines: ["rag","safety"], chapter: "article",
    question: "如何让回答有依据、更可靠？", intro: "给 AI 接入资料库，理解检索、引用和模型幻觉，再为应用设置安全边界。",
    x: 86, y: 45, width: 14.8, mx: 74, my: 96,
  },
] as const;

export const islands = routes.map((route, index) => {
  const groups = route.lines.map(id => ({
    ...lineById[id],
    lessons: aiKnowledgeConceptData.filter(c => c.line === id).map(c => ({
      kind: "概念", path: "/ai-knowledge/" + c.id,
      title: c.title.replace(/^轻松理解\s*/, ""), description: c.description,
    })),
  }));
  return {
    ...route, groups, lessons: groups.flatMap(g => g.lessons), number: index + 1,
    resource: chapters.find(ch => ch.art === route.chapter)!,
    art: "/imgs/atlas/" + route.id + ".svg",
  };
});
export type Island = typeof islands[number];
