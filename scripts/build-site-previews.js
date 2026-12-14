/**
 * 生成主站缩略图，保留原图。生成结果随仓库提交，日常构建不依赖 sharp。
 * 在项目根目录执行
 *   tools=$(mktemp -d)
 *   npm install --prefix "$tools" --no-save sharp@0.34.5
 *   NODE_PATH="$tools/node_modules" node scripts/build-site-previews.js
 */
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

const images = path.join(__dirname, "../public/imgs");
const previews = path.join(images, "previews");

// 只选列表中的本地图片，视频和配套 PPT 可能使用同一张封面。
async function listImages(dataFile) {
  const source = await fs.readFile(path.join(__dirname, "../src/data", dataFile), "utf8");
  const urls = source.matchAll(
    /(?:imageUrl|videoCoverUrl):\s*["']\/imgs\/([\w-]+\.(?:png|jpe?g|webp))["']/g,
  );
  return new Set(Array.from(urls, (match) => match[1]));
}

async function encode(input, output, width) {
  const info = await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, effort: 5, smartSubsample: true })
    .toFile(output);
  console.log(path.basename(output), info.width, info.height, info.size);
  return info.width;
}

async function main() {
  await fs.mkdir(previews, { recursive: true });
  const srcSets = {};
  for (const [dataFile, widths] of [
    ["aiApplicationData.ts", [640, 1200]],
    ["aiKnowledgeVideoData.ts", [480, 960]],
  ]) {
    for (const file of await listImages(dataFile)) {
      const input = path.join(images, file);
      const candidates = [];
      const { width: originalWidth } = await sharp(input).metadata();
      for (const width of new Set(widths.map((w) => Math.min(w, originalWidth)))) {
        const name = `${path.parse(file).name}-${width}.webp`;
        const actualWidth = await encode(input, path.join(previews, name), width);
        candidates.push(`/imgs/previews/${name} ${actualWidth}w`);
      }
      srcSets[`/imgs/${file}`] = candidates.join(", ");
    }
  }
  await fs.writeFile(
    path.join(previews, "index.json"),
    JSON.stringify(srcSets, null, 2) + "\n",
  );

  // 保留作者原有头像，按两倍显示尺寸输出。
  const avatar = path.join(images, "site/Illustration-PLANET-B.png");
  await encode(avatar, avatar.replace(".png", ".webp"), 640);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
