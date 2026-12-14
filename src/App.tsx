/**
 * 应用主组件
 * 配置路由和全局布局
 */

import React, { lazy } from "react";
import { HashRouter as Router, Routes, Route, Link } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import RouteViewport from "./components/RouteViewport";

// 首页直接渲染。各栏目页面、复杂图解和 Markdown 解析器按需下载。
const AIKnowledge = lazy(() => import("./pages/AIKnowledge"));
const AIKnowledgeDetail = lazy(() => import("./pages/AIKnowledgeDetail"));
const AIArticles = lazy(() => import("./pages/AIArticles"));
const AIArticleDetail = lazy(() => import("./pages/AIArticleDetail"));
const AIApplication = lazy(() => import("./pages/AIApplication"));
const AIDaily = lazy(() => import("./pages/AIDaily"));
const AITutorial = lazy(() => import("./pages/AITutorial"));
const AIModel = lazy(() => import("./pages/AIModel"));
const KnowledgePlanet = lazy(() => import("./pages/KnowledgePlanet"));
const AIBenchmark = lazy(() => import("./pages/AIBenchmark"));
const AIPrompts = lazy(() => import("./pages/AIPrompts"));
const PromptMethodology = lazy(() => import("./pages/PromptMethodology"));
const AIPromptDetail = lazy(() => import("./pages/AIPromptDetail"));
const DailyDetail = lazy(() =>
  import("./components/daily/DailyDetail").then(({ DailyDetail }) => ({
    default: DailyDetail,
  })),
);

const App: React.FC = () => {
  return (
    <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <div className="min-h-screen bg-white text-ink">
        <Header />
        <RouteViewport>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/ai-knowledge" element={<AIKnowledge />} />
            <Route path="/ai-knowledge/:id" element={<AIKnowledgeDetail />} />
            <Route path="/ai-article" element={<AIArticles />} />
            <Route path="/ai-article/:id" element={<AIArticleDetail />} />
            <Route path="/ai-prompts" element={<AIPrompts />} />
            <Route path="/ai-prompts/methodology" element={<PromptMethodology />} />
            <Route path="/ai-prompts/:id" element={<AIPromptDetail />} />
            <Route path="/ai-application" element={<AIApplication />} />
            <Route path="/ai-application/:id" element={<AIApplication />} />
            <Route path="/ai-daily" element={<AIDaily />} />
            <Route path="/ai-daily/:date" element={<DailyDetail />} />
            <Route path="/ai-model" element={<AIModel />} />
            <Route path="/ai-tutorial" element={<AITutorial />} />
            <Route path="/ai-benchmark" element={<AIBenchmark />} />
            <Route path="/knowledge-planet" element={<KnowledgePlanet />} />
            <Route path="*" element={
              <section className="py-24 px-6 text-center">
                <h1 className="font-display text-display-lg mb-6">找不到这个页面</h1>
                <Link className="btn-stamp bg-butter" to="/">返回首页</Link>
              </section>
            } />
          </Routes>
        </RouteViewport>
      </div>
    </Router>
  );
};

export default App;
