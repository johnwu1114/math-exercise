// 建置後把每頁 HTML 的 <link rel="stylesheet"> 換成內嵌 <style>，省掉一個阻擋渲染的請求。
// 全站 CSS 只有幾 KB，整份內嵌比 react-snap 的 critical CSS 單純：不會出現樣式還沒到、畫面已能操作的空窗。
// 任何不符預期的輸入都直接失敗，讓 build.sh 停在覆蓋 docs 之前。
const fs = require("fs");
const path = require("path");

const buildDir = path.join(process.argv[2] || path.join(__dirname, "..", "build"));
const linkPattern = /<link\s[^>]*>/g;
const hrefPattern = /\shref="(\/static\/css\/[^"]+\.css)"/;
const stylesheetPattern = /\srel="stylesheet"/;
// 內嵌後 url() 改以 HTML 網址為基準，只接受不受基準影響的寫法
const relativeUrlPattern = /url\(\s*['"]?(?!\/|data:|https?:|#)/i;

const fail = message => {
  console.error(`inline-css: ${message}`);
  process.exitCode = 1;
};

const listHtml = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return listHtml(full);
  return entry.name.endsWith(".html") ? [full] : [];
});

const cssCache = {};
const readCss = href => {
  if (cssCache[href] === undefined) {
    const css = fs.readFileSync(path.join(buildDir, href), "utf8")
      .replace(/\/\*# sourceMappingURL=[^*]*\*\/\s*$/, "")
      .trim();
    if (/<\/style/i.test(css)) throw new Error(`${href} 含有 </style>，內嵌會截斷樣式`);
    if (relativeUrlPattern.test(css)) throw new Error(`${href} 含有相對路徑的 url()，內嵌後會指錯位置`);
    cssCache[href] = css;
  }
  return cssCache[href];
};

const files = listHtml(buildDir);
if (files.length === 0) fail(`${buildDir} 底下沒有任何 HTML`);

for (const file of files) {
  const name = path.relative(buildDir, file);
  const html = fs.readFileSync(file, "utf8");
  const links = (html.match(linkPattern) || [])
    .filter(tag => stylesheetPattern.test(tag) && hrefPattern.test(tag));
  if (links.length !== 1) {
    fail(`${name} 找到 ${links.length} 個 stylesheet，預期 1 個`);
    continue;
  }
  const tag = links[0];
  const css = readCss(tag.match(hrefPattern)[1]);
  fs.writeFileSync(file, html.replace(tag, () => `<style>${css}</style>`));
}

if (!process.exitCode) console.log(`inline-css: 已內嵌 ${files.length} 個 HTML`);
