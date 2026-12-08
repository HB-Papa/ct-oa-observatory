// Scans the built site (dist/) for text that runs together or has stray
// spacing: "comparison.2026", "(17.5%).32.7%", "theChangelog", a space before
// a comma, doubled words. Astro drops whitespace next to {expressions}, so
// these slip in easily. Usage: node scripts/check-text.cjs [dist]
const fs = require('fs'), path = require('path');
const dist = process.argv[2] || 'dist';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
const block = /<\/?(p|li|h[1-6]|div|dt|dd|th|td|tr|ul|ol|nav|header|footer|section|figure|figcaption|summary|caption|details|table|thead|tbody|main|body|title|head|html|fieldset|legend|label|br)\b[^>]*>/g;
const ignore = /https?:|doi:|\.csv|\.md|\.json|\.org|\.app|OpenAlex|OpenAIRE|OpenAPC|OurResearch|EliScholar|UConn|UHart|PubMed|DigitalCommons|ScienceDirect|GitHub|SCOAP|arXiv|MLIS|MDPI|_[a-z]|[a-z]_|Misciagna, C/;
let hits = 0;
for (const f of walk(dist)) {
  const t = fs.readFileSync(f, 'utf8').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '\n')
    .replace(block, '\n').replace(/<[^>]+>/g, '').replace(/&#39;|&rsquo;/g, '’').replace(/&[a-z#0-9]+;/g, ' ');
  const re = /[a-z%)\]]\.[A-Z0-9(]|[a-z,][A-Z][a-z]|\)[A-Za-z]|[a-z][0-9]{4}\b|[0-9][a-z]{3,}| [,.;:]|\(\s|\s\)|\b(\w+) \1\b/g;
  let m;
  while ((m = re.exec(t))) {
    const ctx = t.slice(Math.max(0, m.index - 25), m.index + 25).replace(/\s+/g, ' ');
    if (ignore.test(ctx)) continue;
    hits++;
    if (hits <= 25) console.log(path.relative(dist, f), '|', ctx);
  }
}
console.log('text issues:', hits);
process.exit(hits ? 1 : 0);
