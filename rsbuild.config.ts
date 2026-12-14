import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import dailyData from "./src/utils/dailyData.json";

export default defineConfig({
  plugins: [pluginReact()],
  output: {
    // 仅发布已收录的期刊。正文保持为独立文件，不进入页面的 JS 包。
    copy: dailyData.map(({ date }) => ({
      from: `data/daily/md/${date}.md`,
      to: `data/daily/md/${date}.md`,
      noErrorOnMissing: true,
    })),
  },
  source: {
    entry: {
      index: "./src/entry.tsx",
    },
  },
  html: {
    title: "Easy AI - code秘密花园",
    favicon: "./public/imgs/icon.ico",
  },
});
