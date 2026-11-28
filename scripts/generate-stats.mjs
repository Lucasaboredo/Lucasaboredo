// Generates assets/stats.svg, assets/languages.svg and assets/activity.svg
// from the GitHub GraphQL API. Runs daily in .github/workflows/profile.yml.
// Local run:  GITHUB_TOKEN=xxx node scripts/generate-stats.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const USER = process.env.PROFILE_USER || "Lucasaboredo";
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error("GITHUB_TOKEN is required");

const C = { bg: "#101826", border: "#243049", text: "#f1f5f9", muted: "#94a3b8", dim: "#64748b", cyan: "#22d3ee", violet: "#a78bfa" };
const SANS = `'Segoe UI', Ubuntu, 'Helvetica Neue', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const HIDE = new Set(["PowerShell", "Batchfile", "Dockerfile", "Makefile", "Procfile", "Shell", "Ruby", "Swift", "Objective-C", "Objective-C++", "C"]);

const query = `query($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalRepositoryContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes { stargazerCount languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-stats" },
  body: JSON.stringify({ query, variables: { login: USER } }),
});
const json = await res.json();
if (!json.data?.user) throw new Error(JSON.stringify(json.errors || json));
const u = json.data.user;
const cc = u.contributionsCollection;

const fmt = (n) => n.toLocaleString("en-US");
const updated = new Date().toISOString().slice(0, 10);
const frame = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t">
<title id="t">${title}</title>
<style>.in{opacity:0;animation:in .6s ease-out forwards}@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}</style>
<defs><linearGradient id="ac" x1="0" x2="1"><stop stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient></defs>
<rect width="${w}" height="${h}" rx="16" fill="${C.bg}"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="15.5" fill="none" stroke="${C.border}" stroke-width="1.5"/>
${body}
</svg>
`;

// ---------- stats ----------
const stars = u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);
const years = Math.max(1, new Date().getFullYear() - new Date(u.createdAt).getFullYear());
const metrics = [
  ["Contributions", fmt(cc.contributionCalendar.totalContributions), "last 12 months"],
  ["Commits", fmt(cc.totalCommitContributions), "last 12 months"],
  ["Pull requests", fmt(cc.totalPullRequestContributions), "last 12 months"],
  ["Public repos", fmt(u.repositories.totalCount), stars ? `${fmt(stars)} stars` : "and counting"],
  ["New repos", fmt(cc.totalRepositoryContributions), "last 12 months"],
  ["On GitHub", `${years}+ yr${years > 1 ? "s" : ""}`, `since ${new Date(u.createdAt).getFullYear()}`],
];
const statsBody = `<text x="28" y="42" font-family="${MONO}" font-size="12" fill="${C.cyan}" letter-spacing="1.6">GITHUB STATS</text>
<text x="452" y="42" font-family="${MONO}" font-size="11" fill="${C.dim}" text-anchor="end">updated ${updated}</text>
${metrics.map(([label, value, hint], i) => {
  const x = 28 + (i % 2) * 220, y = 74 + Math.floor(i / 2) * 76;
  return `<g class="in" style="animation-delay:${i * 0.08}s">
  <text x="${x}" y="${y + 30}" font-family="${SANS}" font-size="30" font-weight="800" fill="${i === 0 ? "url(#ac)" : C.text}">${value}</text>
  <text x="${x}" y="${y + 52}" font-family="${SANS}" font-size="13.5" fill="${C.muted}">${label} <tspan fill="${C.dim}" font-size="12">· ${hint}</tspan></text>
</g>`;
}).join("\n")}`;
writeFileSync("assets/stats.svg", frame(480, 310, `GitHub stats for ${USER}`, statsBody));

// ---------- languages ----------
const totals = {};
for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
  if (HIDE.has(e.node.name)) continue;
  totals[e.node.name] ??= { size: 0, color: e.node.color || C.muted };
  totals[e.node.name].size += e.size;
}
const langs = Object.entries(totals).sort((a, b) => b[1].size - a[1].size).slice(0, 6);
const sum = langs.reduce((s, [, v]) => s + v.size, 0) || 1;
let bx = 28;
const barW = 424;
const bar = langs.map(([, v], i) => {
  const w = Math.max(3, (v.size / sum) * barW);
  const seg = `<rect x="${bx.toFixed(1)}" y="64" width="${w.toFixed(1)}" height="12" fill="${v.color}"/>`;
  bx += w;
  return seg;
}).join("");
const langBody = `<text x="28" y="42" font-family="${MONO}" font-size="12" fill="${C.cyan}" letter-spacing="1.6">MOST USED LANGUAGES</text>
<text x="452" y="42" font-family="${MONO}" font-size="11" fill="${C.dim}" text-anchor="end">public repos</text>
<clipPath id="bar"><rect x="28" y="64" width="${barW}" height="12" rx="6"/></clipPath>
<g clip-path="url(#bar)"><rect x="28" y="64" width="${barW}" height="12" fill="#1e293b"/>${bar}</g>
${langs.map(([name, v], i) => {
  const x = 28 + (i % 2) * 220, y = 118 + Math.floor(i / 2) * 58;
  const pct = ((v.size / sum) * 100).toFixed(1);
  return `<g class="in" style="animation-delay:${i * 0.08}s">
  <circle cx="${x + 6}" cy="${y - 5}" r="6" fill="${v.color}"/>
  <text x="${x + 22}" y="${y}" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.text}">${name}</text>
  <text x="${x + 22}" y="${y + 22}" font-family="${MONO}" font-size="12.5" fill="${C.muted}">${pct}%</text>
</g>`;
}).join("\n")}`;
writeFileSync("assets/languages.svg", frame(480, 310, `Most used languages: ${langs.map(([n]) => n).join(", ")}`, langBody));

// ---------- activity heatmap ----------
const weeks = cc.contributionCalendar.weeks;
const days = weeks.flatMap((w) => w.contributionDays);
const max = Math.max(1, ...days.map((d) => d.contributionCount));
const levels = ["#172033", "#164e63", "#0e7490", "#22d3ee", "#a78bfa"];
const level = (n) => (n === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil(Math.sqrt(n / max) * 4))));
const cell = 13, gapC = 3.5, ox = 44, oy = 66;
const gridW = weeks.length * (cell + gapC);
const W = Math.ceil(ox + gridW + 24);
const months = [];
weeks.forEach((w, i) => {
  const d = new Date(w.contributionDays[0].date + "T00:00:00Z");
  const m = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  if (!months.length || months.at(-1).m !== m) months.push({ m, i });
});
const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
let streak = 0, cur = 0;
for (const d of days) { cur = d.contributionCount ? cur + 1 : 0; streak = Math.max(streak, cur); }
const activeDays = days.filter((d) => d.contributionCount).length;
const heat = `<text x="28" y="40" font-family="${MONO}" font-size="12" fill="${C.cyan}" letter-spacing="1.6">CONTRIBUTION ACTIVITY</text>
<text x="${W - 28}" y="40" font-family="${MONO}" font-size="12" fill="${C.muted}" text-anchor="end">${fmt(cc.contributionCalendar.totalContributions)} contributions · ${activeDays} active days · longest streak ${streak}d</text>
${months.filter((m, k) => !months[k + 1] || months[k + 1].i - m.i >= 3).filter((m) => m.i < weeks.length - 2).map((m) => `<text x="${ox + m.i * (cell + gapC)}" y="${oy - 10}" font-family="${SANS}" font-size="11" fill="${C.dim}">${m.m}</text>`).join("")}
${["Mon", "Wed", "Fri"].map((l, k) => `<text x="${ox - 10}" y="${oy + (1 + k * 2) * (cell + gapC) + 10}" font-family="${SANS}" font-size="10.5" fill="${C.dim}" text-anchor="end">${l}</text>`).join("")}
${weeks.map((w, i) => w.contributionDays.map((d) => {
  const dow = new Date(d.date + "T00:00:00Z").getUTCDay();
  return `<rect x="${ox + i * (cell + gapC)}" y="${oy + dow * (cell + gapC)}" width="${cell}" height="${cell}" rx="3" fill="${levels[level(d.contributionCount)]}"><title>${d.contributionCount} on ${d.date}</title></rect>`;
}).join("")).join("\n")}
<g font-family="${SANS}" font-size="11" fill="${C.dim}">
  <text x="${ox}" y="${oy + 7 * (cell + gapC) + 22}">Best day: ${best.contributionCount} contributions (${best.date})</text>
  <text x="${W - 28 - 34 - 5 * (cell + 4) - 6}" y="${oy + 7 * (cell + gapC) + 22}" text-anchor="end">Less</text>
  ${levels.map((c, k) => `<rect x="${W - 28 - 34 - (5 - k) * (cell + 4)}" y="${oy + 7 * (cell + gapC) + 11}" width="${cell}" height="${cell}" rx="3" fill="${c}"/>`).join("")}
  <text x="${W - 28}" y="${oy + 7 * (cell + gapC) + 22}" text-anchor="end">More</text>
</g>`;
writeFileSync("assets/activity.svg", frame(W, oy + 7 * (cell + gapC) + 48, `Contribution activity: ${cc.contributionCalendar.totalContributions} contributions in the last year`, heat));

console.log(`stats ok — ${langs.map(([n]) => n).join(", ")}`);
