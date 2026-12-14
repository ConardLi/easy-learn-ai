import type { AIModel } from "../types/model";

// 历史资料有的仅精确到年或月。直接读取日期各部分也避免了时区偏移。
export function formatModelDate(value: string) {
  const [year, month, day] = value.split("-");
  return year + "年" + (month ? Number(month) + "月" : "") + (day ? Number(day) + "日" : "");
}

function formatTokens(k?: number) {
  if (!k) return "暂无数据";
  if (k === 1024) return "1M";
  return k >= 1000 ? k / 1000 + "M" : k + "K";
}

export function modelSpecs(model: AIModel, detailed = false) {
  const items: { label: string; value: string }[] = [];
  const text = detailed && model.modelTags.includes("文本生成");
  if (model.maxInputTokenLength) {
    items.push({ label: "最大输入", value: formatTokens(model.maxInputTokenLength) });
  } else if (model.contextWindow || text) {
    items.push({ label: detailed ? "上下文窗口" : "上下文", value: formatTokens(model.contextWindow) });
  }
  if (model.maxGenerationTokenLength || text || (detailed && model.maxOutputNote)) {
    items.push({ label: "最大输出", value: model.maxOutputNote || formatTokens(model.maxGenerationTokenLength) });
  }
  const resolution = model.maxOutputResolution || model.outputImageMaxResolution;
  if (resolution) items.push({ label: "最大分辨率", value: resolution });
  if (model.maxGenerationVideoDuration) {
    items.push({ label: "最长视频", value: model.maxGenerationVideoDuration + " 秒" });
  }
  return items;
}

/** 公司 → 品牌色 strip (循环 5 色，避免乱) */
export const companyAccent = (company: string): string => {
  const palette = [
    "bg-butter", // 黄
    "bg-coral", // 珊瑚
    "bg-teal", // 深 teal
    "bg-pop", // 玫粉
    "bg-butter-deep", // 深黄
  ];
  /* 哈希分配，保证同公司始终同色 */
  let hash = 0;
  for (let i = 0; i < company.length; i++) {
    hash = (hash * 31 + company.charCodeAt(i)) % 1000;
  }
  return palette[hash % palette.length];
};

export const countryFlag = (country: string): string => {
  const flags: Record<string, string> = {
    美国: "🇺🇸",
    中国: "🇨🇳",
    英国: "🇬🇧",
    德国: "🇩🇪",
    法国: "🇫🇷",
    加拿大: "🇨🇦",
    日本: "🇯🇵",
  };
  return flags[country] || "🌍";
};
