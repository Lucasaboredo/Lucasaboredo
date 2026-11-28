// Generates the project index rows and the milestones list.
// Transparent backgrounds + light/dark aware colors so they sit on the page like text.
// Edit the data below and run:  node scripts/build-cards.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// GitHub's own light/dark text + border colors, plus one brand accent.
const STYLE = `<style>
  .t{fill:#1f2328}.m{fill:#59636e}.r{stroke:#d1d9e0}.a{fill:#0e7490}.g{fill:#9a6700}
  @media (prefers-color-scheme: dark){.t{fill:#f0f6fc}.m{fill:#9198a1}.r{stroke:#3d444d}.a{fill:#22d3ee}.g{fill:#e3b341}}
</style>`;

const W = 1000, COL = 96;

function row({ index, indexClass = "a", title, desc, meta1, meta1Class = "m", meta2, first = false, last = false, h = 108 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-labelledby="t">
<title id="t">${esc(title)} — ${esc(desc)}</title>
${STYLE}
${first ? "" : `<path class="r" d="M0 .5H${W}"/>`}${last ? `<path class="r" d="M0 ${h - 0.5}H${W}"/>` : ""}
<text class="${indexClass}" x="0" y="48" font-family="${MONO}" font-size="16">${esc(index)}</text>
<text class="t" x="${COL}" y="50" font-family="${SANS}" font-size="27" font-weight="600" letter-spacing="-.3">${esc(title)}</text>
<text class="m" x="${COL}" y="82" font-family="${SANS}" font-size="17.5">${esc(desc)}</text>
<text class="${meta1Class}" x="${W}" y="48" font-family="${SANS}" font-size="16" text-anchor="end"${meta1Class === "m" ? "" : ` font-weight="600"`}>${esc(meta1)}</text>
<text class="m" x="${W}" y="80" font-family="${MONO}" font-size="14.5" text-anchor="end">${esc(meta2)}</text>
</svg>
`;
}

const projects = [
  { file: "satellite-tracker", title: "Orbita", desc: "Real-time satellite tracking, pass predictions and alerts", meta1: "Mobile app", meta2: "React Native · Expo · SGP4" },
  { file: "academic-agent", title: "Jarvis", desc: "AI agent that turns Telegram messages into tasks and reminders", meta1: "AI agent", meta2: "TypeScript · Groq · Postgres" },
  { file: "agropulse", title: "AgroPulse", desc: "Irrigation control driven by real-time field sensors", meta1: "IoT · Mobile", meta2: "React Native · Supabase · Kafka" },
  { file: "network-diagnostics", title: "Network Diagnostics Suite", desc: "Offline-first field toolkit for telecom technicians", meta1: "Android", meta2: "TypeScript · SNMP · SSH" },
  { file: "kafka-banking", title: "Banking Events", desc: "Event-driven banking transactions in real time", meta1: "Backend", meta2: "Next.js · Kafka" },
  { file: "know-a-human", title: "Know A Human", desc: "AI human matching, built in 36 hours at Platanus Hack", meta1: "Hackathon", meta2: "TypeScript · LLMs" },
  { file: "ptah-voice", title: "PTAH", desc: "Voice assistant for Android: speech in, AI reply, speech out", meta1: "Android", meta2: "Kotlin · Piper TTS" },
  { file: "web-sentinel", title: "Web Sentinel", desc: "HTTP security scanner and file integrity monitor", meta1: "Security", meta2: "Python" },
];

const milestones = [
  { title: "Rally Latinoamericano de Innovación", desc: "ENJAMBRE — coordinated drones for post-disaster response", meta1: "1st place · Innovation", meta1Class: "g", meta2: "UTN FRCU · 8th nationwide" },
  { title: "Platanus Hack", desc: "Know A Human — AI-powered human matching", meta1: "36-hour hackathon", meta2: "Buenos Aires · Team 24" },
  { title: "TRAMA Bootcamp", desc: "Electrolive — energy monitoring for dairy farms", meta1: "Bootcamp", meta2: "Energy · Agro" },
];

mkdirSync("assets/projects", { recursive: true });
projects.forEach((p, i) =>
  writeFileSync(`assets/projects/${p.file}.svg`, row({ ...p, index: String(i + 1).padStart(2, "0"), first: i === 0, last: i === projects.length - 1 })));
milestones.forEach((m, i) =>
  writeFileSync(`assets/milestone-${i + 1}.svg`, row({ ...m, index: "2026", indexClass: "m", first: i === 0, last: i === milestones.length - 1 })));
console.log(`Wrote ${projects.length} project rows + ${milestones.length} milestone rows`);
