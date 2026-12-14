import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./entry.css";

declare const process: { env: { NODE_ENV: string } };
document.documentElement.lang = "zh-CN";

// 本地调试不计入访问量。
if (process.env.NODE_ENV !== "development") {
  const hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?101babebc798720a3301bf9ef85b1d97";
  const s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
