import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const articleSlug = "2026-10-16-us-taiwan-market-q4-outlook";
const previousArticleSlugs = [
  "2026-10-02-ai-optics-cpo-network-power",
  "2026-10-01-ai-demand-stock-price-investment-return",
  "2026-10-01-ai-glass-core-material-opportunity"
];

const requiredFiles = [
  "dist/index.html",
  "dist/performance/index.html",
  "dist/en/performance/index.html",
  "dist/en/index.html",
  "dist/about/index.html",
  "dist/en/about/index.html",
  "dist/trends/index.html",
  "dist/weekly/index.html",
  "dist/en/weekly/index.html",
  "dist/en/trends/index.html",
  `dist/trends/${articleSlug}/index.html`,
  `dist/en/trends/${articleSlug}/index.html`,
  "src/data/site.ts",
  "src/components/Header.astro",
  "src/layouts/BaseLayout.astro",
  "src/styles/global.css",
  "public/brand/asterward-icon.png",
  "OLD_VERSION/README.md",
  ...previousArticleSlugs.flatMap((slug) => [
    `dist/trends/${slug}/index.html`,
    `dist/en/trends/${slug}/index.html`
  ])
];

export function verifyGeneratedSite(rootDir) {
  const failures = [];
  const absolute = (path) => join(rootDir, path);
  const exists = (path) => existsSync(absolute(path));
  const read = (path) => exists(path) ? readFileSync(absolute(path), "utf8") : undefined;
  const fail = (name, message) => failures.push(`${name}: ${message}`);

  const filesUnder = (relativeRoot) => {
    const root = absolute(relativeRoot);
    if (!existsSync(root)) return [];
    return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
      const relativePath = join(relativeRoot, entry.name);
      return entry.isDirectory() ? filesUnder(relativePath) : [relativePath];
    });
  };

  const missing = requiredFiles.filter((file) => !exists(file));
  if (missing.length > 0) fail("required-files", `missing required files:\n${missing.join("\n")}`);

  const articleFiles = ["trends", "weekly"].flatMap((collection) => filesUnder(`src/content/${collection}`));
  const chineseArticleFiles = articleFiles
    .filter((path) => path.endsWith(".md") && !path.split(/[\\/]/).includes("en"));
  for (const sourcePath of chineseArticleFiles) {
    const slug = sourcePath.split(/[\\/]/).at(-1).replace(/\.md$/, "");
    const html = read(`dist/trends/${slug}/index.html`);
    if (html === undefined) continue;
    const hasEnglishSource = exists(join(dirname(sourcePath), "en", `${slug}.md`));
    const hasEnglishLink = html.includes(`/en/trends/${slug}/`);
    if (hasEnglishSource !== hasEnglishLink) {
      fail("language-switch", `${slug} translation source=${hasEnglishSource}, generated link=${hasEnglishLink}`);
    }
  }

  const zhHome = read("dist/index.html");
  const enHome = read("dist/en/index.html");
  const zhResearch = read("dist/trends/index.html");
  const enResearch = read("dist/en/trends/index.html");
  const zhArticle = read(`dist/trends/${articleSlug}/index.html`);
  const enArticle = read(`dist/en/trends/${articleSlug}/index.html`);
  const siteData = read("src/data/site.ts");
  const header = read("src/components/Header.astro");
  const baseLayout = read("src/layouts/BaseLayout.astro");
  const globalStyles = read("src/styles/global.css");

  const trendSources = articleFiles
    .filter((path) => /\.mdx?$/.test(path))
    .map((path) => {
      const parts = path.split(/[\\/]/);
      const slug = parts.at(-1).replace(/\.mdx?$/, "");
      const frontmatter = read(path)?.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
      const date = frontmatter?.match(/^date:[ \t]*["']?([^"'\s]+)["']?[ \t]*$/m)?.[1];
      const language = frontmatter?.match(/^lang:[ \t]*["']?(zh|en)["']?[ \t]*$/m)?.[1] ?? "zh";
      const weekly = parts.includes("weekly");
      const timestamp = Date.parse(date ?? "");
      if (!Number.isFinite(timestamp)) {
        fail("homepage-source-date", `missing or invalid date: ${path}`);
        return null;
      }
      return {
        id: parts.includes("en") ? `en/${slug}` : slug,
        slug, timestamp, language, weekly
      };
    })
    .filter(Boolean);

  for (const [lang, home] of [["zh", zhHome], ["en", enHome]]) {
    if (home === undefined) continue;
    if (!home.includes("ASTERWARD") || home.includes("SECURRENT")) fail(`homepage-${lang}-brand`, "brand is invalid");
    const featured = Array.from(home.matchAll(/<article class="hero-feature">([\s\S]*?)<\/article>/g));
    const previous = Array.from(home.matchAll(/<article class="feature-brief">([\s\S]*?)<\/article>/g));
    const expected = trendSources.filter((entry) => entry.language === lang && !entry.weekly)
      .sort((a, b) => b.timestamp - a.timestamp || a.id.localeCompare(b.id))
      .slice(0, 4);
    const expectedHeroCount = Math.min(expected.length, 1);
    const expectedPreviousCount = Math.max(expected.length - 1, 0);
    if (featured.length !== expectedHeroCount) fail(`homepage-${lang}-hero`, `expected ${expectedHeroCount} hero feature(s), found ${featured.length}`);
    if (previous.length !== expectedPreviousCount) fail(`homepage-${lang}-previous-count`, `expected ${expectedPreviousCount} previous card(s), found ${previous.length}`);
    const actual = [...featured, ...previous];
    const prefix = lang === "en" ? "/en" : "";
    expected.forEach(({ slug, timestamp }, idx) => {
      const card = actual[idx]?.[1] ?? "";
      if (!card.includes(`${prefix}/trends/${slug}/"`) ||
          !card.includes(`datetime="${new Date(timestamp).toISOString()}"`)) {
        fail(`homepage-${lang}-ordering`, `expected ${slug} in card ${idx + 1} with its publication date`);
      }
    });
    if (!home.includes('class="hero-intro"')) fail(`homepage-${lang}-intro`, "editorial hero introduction is missing");
    if (!home.includes("fonts.googleapis.com/css2?family=Noto+Sans+TC")) fail(`homepage-${lang}-font`, "Noto Sans TC link is missing");
  }

  for (const [lang, home, research] of [["zh", zhHome, zhResearch], ["en", enHome, enResearch]]) {
    const prefix = lang === "en" ? "/en" : "";
    // The global search dialog indexes every collection, independently of the archive.
    const researchArchive = research?.replace(/<dialog id="lookup"[^>]*>[\s\S]*?<\/dialog>/g, "");
    const weeklyArchive = read(`dist${prefix}/weekly/index.html`);
    const weeklyNotes = trendSources.filter((entry) => entry.language === lang && entry.weekly)
      .sort((a, b) => b.timestamp - a.timestamp || a.id.localeCompare(b.id));
    for (const { slug } of weeklyNotes) {
      const link = `${prefix}/trends/${slug}/"`;
      const article = read(`dist${prefix}/trends/${slug}/index.html`);
      if (!weeklyArchive?.match(/<main[^>]*>[\s\S]*?<\/main>/)?.[0].includes(link) || !article?.includes(`${prefix}/weekly/"`)) {
        fail("weekly-archive", `missing archive or return link for ${slug} (${lang})`);
      }
      if (researchArchive?.includes(link)) fail("weekly-research", `${slug} appears in research (${lang})`);
    }
    if (weeklyNotes.length && !home?.match(/<main[^>]*>[\s\S]*?<\/main>/)?.[0].includes(`${prefix}/trends/${weeklyNotes[0].slug}/"`)) {
      fail("weekly-home", `latest weekly note is missing from the homepage (${lang})`);
    }
  }

  if (globalStyles !== undefined) {
    if (!/font-family:\s*"Noto Sans TC"/.test(globalStyles) || globalStyles.includes('"Noto Serif TC"')) fail("typography", "site typography is not consistently based on Noto Sans TC");
    if (!/\.article-header h1\s*\{[^}]*font-size:\s*clamp\(2rem,\s*5vw,\s*3\.1rem\);/s.test(globalStyles)) fail("article-title-size", "article title sizing does not prevent orphaned final words");
    if (!/\.hero-feature h2 a\s*\{[^}]*display:\s*block;[^}]*width:\s*100%;/s.test(globalStyles)) fail("homepage-hover-line", "feature title hover line does not span the full column width");
  }

  if (zhResearch !== undefined && !zhResearch.includes("2008 全球金融風暴：從房貸泡沫到全球銀行救援的完整歷史")) fail("research-index-zh", "new research title is missing");
  if (enResearch !== undefined && !enResearch.includes("The 2008 Global Financial Crisis: From the Housing Bubble to a Worldwide Bank Rescue")) fail("research-index-en", "new research title is missing");

  if (zhArticle !== undefined) {
    if (!zhArticle.includes("單日大跌不是需求反轉的證明，卻是一場估值壓力測試。") || !zhArticle.includes("成長仍在，但市場不再只為成長本身付錢。")) fail("article-zh-content", `${articleSlug} is incomplete`);
    if (zhArticle.includes('class="label-row"')) fail("article-zh-labels", "daily market labels are visible on long-form research");
  }
  if (enArticle !== undefined) {
    if (!enArticle.includes("A one-day selloff does not prove that demand has reversed. It does, however, reveal how sensitive valuations have become.") || !enArticle.includes("Growth remains intact, but growth alone is no longer enough to support every valuation.")) fail("article-en-content", `${articleSlug} is incomplete`);
    if (enArticle.includes('class="label-row"')) fail("article-en-labels", "daily market labels are visible on long-form research");
  }

  for (const collection of ["briefs", "crossignal", "second-order", "deep-dives"]) {
    const publicFiles = filesUnder(`dist/${collection}`).concat(filesUnder(`dist/en/${collection}`));
    if (publicFiles.length > 0) fail(`paused-${collection}`, `routes are still public:\n${publicFiles.join("\n")}`);
  }

  const archiveFiles = filesUnder("OLD_VERSION/src/content").filter((path) => path.endsWith(".md"));
  if (!exists("OLD_VERSION/README.md") || archiveFiles.length === 0) fail("archive", `README exists=${exists("OLD_VERSION/README.md")}; markdown files=${archiveFiles.length}`);
  if (siteData !== undefined && (!siteData.includes('{ label: "市場研究", href: "/trends/" }') || !siteData.includes('{ label: "Research", href: "/trends/" }'))) fail("navigation", "primary navigation does not point to the research index");
  if (header !== undefined && (!header.includes('class="brand-logo"') || !header.includes('class="brand-name"'))) fail("header-brand", "ASTERWARD header branding is incomplete");
  if (baseLayout !== undefined && (!baseLayout.includes("/brand/asterward-icon.png") || !exists("public/brand/asterward-icon.png"))) fail("brand-icon", "ASTERWARD brand icon is missing");

  return failures;
}
