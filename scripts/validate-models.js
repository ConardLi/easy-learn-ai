// 在项目根目录运行 node scripts/validate-models.js。检查资料结构，不请求外部网站。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../src/data/models");
const files = fs.readdirSync(root).filter(name => name.endsWith(".json"));
const models = [];
const providers = new Set();

function validDate(value) {
  return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().startsWith(value);
}

for (const file of files) {
  const entries = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  assert(Array.isArray(entries) && entries.length, file);
  const provider = entries[0].company;
  assert(provider && !providers.has(provider), file + " 厂商为空或重复");
  providers.add(provider);
  const byName = new Map(entries.map(m => [m.modelName, m]));
  assert.equal(byName.size, entries.length, file + " 存在重名模型");
  const ids = new Set();
  for (const m of entries) {
    const label = file + " " + m.modelName;
    assert(m.modelName?.trim() && m.company === provider && m.country && m.description?.trim(), label);
    assert(["开源", "闭源"].includes(m.openSourceStatus), label);
    assert(Array.isArray(m.modelTags) && m.modelTags.length && m.modelTags.every(t => t.trim()), label);
    assert(validDate(m.releaseDate), label + " 发布日期");
    if (m.verifiedAt !== undefined) {
      assert(validDate(m.verifiedAt) && m.verifiedAt.length === 10 && m.verifiedAt >= m.releaseDate, label + " 核验日期");
    }
    for (const key of ["contextWindow", "maxInputTokenLength", "maxGenerationTokenLength", "maxGenerationVideoDuration"]) {
      if (m[key] !== undefined) assert(Number.isFinite(m[key]) && m[key] >= 0, label + " " + key);
    }
    if (m.apiId !== undefined) {
      assert(typeof m.apiId === "string" && /^\S+$/.test(m.apiId), label + " API ID");
      // 滚动别名可能属于多个历史版本，但必须说明旧版本的状态。
      if (!m.apiStatus) {
        assert(!ids.has(m.apiId), label + " 重复的 API ID " + m.apiId);
        ids.add(m.apiId);
      }
    }
    assert(m.relatedLinks?.length, label + " 缺少来源");
    for (const { title, url } of m.relatedLinks) {
      assert(title.trim() && url === url.trim() && /^https?:$/.test(new URL(url).protocol), label + " " + url);
    }
    const seen = new Set();
    for (let node = m; node; node = byName.get(node.parent)) {
      assert(!seen.has(node), label + " 族谱循环引用");
      seen.add(node);
    }
  }
  models.push(...entries);
}

const latest = models.map(m => m.verifiedAt).filter(Boolean).sort().pop();
console.log(JSON.stringify({
  companies: providers.size,
  models: models.length,
  latestReview: latest,
  reviewed: models.filter(m => m.verifiedAt === latest).length,
  withApiId: models.filter(m => m.apiId).length,
  withApiStatus: models.filter(m => m.apiStatus).length,
  references: models.reduce((n, m) => n + m.relatedLinks.length, 0),
}, null, 2));
