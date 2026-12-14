// بلوك الهيد الموحّد لكل صفحات ميعادك (أيقونات + og + بيانات منظمة WebSite)
// بيستخدمه: tools/head-seo.mjs (بيحطه في كل الصفحات) و tools/gen-pages.mjs و tools/gen-crawl.mjs و tools/gen-area.mjs
export const SITE = "https://atebba-misr-eg.github.io";

export const SEO_START = "<!--miadak-seo:start-->";
export const SEO_END = "<!--miadak-seo:end-->";

export const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ميعادك",
  alternateName: "دليل أطباء مصر",
  url: SITE + "/",
};

// withIcons=false للصفحات اللي ليها أيقونة خاصة بيها (صفحات الأطفال)
export function seoHead(withIcons = true) {
  const icons = withIcons
    ? `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
`
    : "";
  return `${SEO_START}
${icons}<meta property="og:site_name" content="ميعادك">
<meta property="og:image" content="${SITE}/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ميعادك — دليل أطباء مصر">
<script type="application/ld+json">${JSON.stringify(WEBSITE_LD).replace(/</g, "\\u003c")}</script>
${SEO_END}`;
}
