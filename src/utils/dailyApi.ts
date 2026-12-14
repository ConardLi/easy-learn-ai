import dailyData from "./dailyData.json";

export const dailyList = dailyData;

// 正文与站点同源，按期读取。保留已有 CDN 作为旧链接和缺失文件的后备。
export async function fetchDailyContent(date: string, signal: AbortSignal): Promise<string> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日报日期无效");
  const file = `/data/daily/md/${date}.md`;
  const sources = [file, `https://cdn.jsdelivr.net/gh/ConardLi/easy-learn-ai@main${file}`];
  for (const url of sources) {
    try {
      const response = await fetch(url, { signal });
      // 部分静态托管服务会把不存在的文件重定向到首页。
      if (!response.ok || response.headers.get("content-type")?.includes("text/html")) continue;
      const text = await response.text();
      if (text.trim()) return text;
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  throw new Error("暂时无法读取本期正文，请稍后重试或查看其他期刊。");
}
