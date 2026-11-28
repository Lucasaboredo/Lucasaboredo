// Generates the static project cards and the milestones card.
// Edit the data below and run:  node scripts/build-cards.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const C = {
  bg: "#101826", panel: "#0f1623", border: "#243049", text: "#f1f5f9",
  muted: "#94a3b8", dim: "#64748b", cyan: "#22d3ee", violet: "#a78bfa",
};
const SANS = `'Segoe UI', Ubuntu, 'Helvetica Neue', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const projects = [
  {
    file: "satellite-tracker", kind: "MOBILE · REAL-TIME", title: "Orbita — Satellite Tracker",
    lines: ["Live satellite tracking with local SGP4 propagation,", "pass predictions, alerts and interactive maps."],
    tags: ["React Native", "Expo", "TypeScript", "MapLibre"], accent: C.cyan,
  },
  {
    file: "academic-agent", kind: "AI AGENT · AUTOMATION", title: "Jarvis Academic Agent",
    lines: ["Autonomous assistant that turns natural language into", "tasks, exams and reminders via Telegram and Notion."],
    tags: ["TypeScript", "Groq", "Prisma", "PostgreSQL"], accent: C.violet,
  },
  {
    file: "agropulse", kind: "IOT · MOBILE", title: "AgroPulse",
    lines: ["Crop irrigation monitoring with real-time sensor", "telemetry and threshold-based irrigation control."],
    tags: ["React Native", "Supabase", "Kafka"], accent: "#34d399",
  },
  {
    file: "network-diagnostics", kind: "ANDROID · NETWORKING", title: "Network Diagnostics Suite",
    lines: ["Offline-first toolkit for telecom technicians: LAN", "discovery, SNMP, SSH diagnostics and PDF reports."],
    tags: ["Android", "TypeScript", "SNMP", "SSH"], accent: "#38bdf8",
  },
  {
    file: "kafka-banking", kind: "EVENT-DRIVEN · BACKEND", title: "Kafka Banking Events",
    lines: ["Real-time banking transactions built on an", "event-driven architecture with Kafka and Next.js."],
    tags: ["Next.js", "Kafka", "TypeScript"], accent: "#f472b6",
  },
  {
    file: "know-a-human", kind: "HACKATHON · AI", title: "Know A Human",
    lines: ["AI-powered human matching, built in 36 hours with", "Team 24 at Platanus Hack 2026, Buenos Aires."],
    tags: ["TypeScript", "AI", "Platanus Hack"], accent: "#fbbf24",
  },
  {
    file: "ptah-voice", kind: "ANDROID · VOICE AI", title: "PTAH — Voice AI",
    lines: ["Android voice interaction combining speech", "recognition, an AI model and speech synthesis."],
    tags: ["Kotlin", "Android", "Piper TTS"], accent: "#a3e635",
  },
  {
    file: "web-sentinel", kind: "CYBERSECURITY", title: "Web Sentinel & SentinelFIM",
    lines: ["HTTP security scanner plus a host-based file", "integrity monitor with Discord/Telegram alerts."],
    tags: ["Python", "Security", "HIDS"], accent: "#fb7185",
  },
];

function tagPills(tags, y) {
  let x = 28;
  return tags.map((t) => {
    const w = Math.round(t.length * 7.4 + 22);
    const out = `<rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="#151f33" stroke="${C.border}"/>` +
      `<text x="${x + w / 2}" y="${y + 16.5}" font-family="${MONO}" font-size="12" fill="#cbd5e1" text-anchor="middle">${esc(t)}</text>`;
    x += w + 8;
    return out;
  }).join("");
}

function projectCard(p, i) {
  const n = String(i + 1).padStart(2, "0");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="210" viewBox="0 0 480 210" role="img" aria-labelledby="t">
<title id="t">${esc(p.title)}: ${esc(p.lines.join(" "))}</title>
<defs>
  <linearGradient id="a" x1="0" x2="1"><stop stop-color="${p.accent}"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></linearGradient>
  <radialGradient id="h" cx="1" cy="0" r="1"><stop stop-color="${p.accent}" stop-opacity=".16"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
  <clipPath id="c"><rect width="480" height="210" rx="16"/></clipPath>
</defs>
<g clip-path="url(#c)">
  <rect width="480" height="210" fill="${C.bg}"/>
  <rect width="480" height="210" fill="url(#h)"/>
  <rect width="480" height="3" fill="url(#a)"/>
  <text x="28" y="40" font-family="${MONO}" font-size="12" fill="${p.accent}" letter-spacing="1.6">${n} — ${esc(p.kind)}</text>
  <text x="452" y="42" font-family="${SANS}" font-size="20" fill="${C.dim}" text-anchor="end">↗</text>
  <text x="28" y="78" font-family="${SANS}" font-size="23" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
  <text font-family="${SANS}" font-size="14.5" fill="${C.muted}">
    <tspan x="28" y="112">${esc(p.lines[0])}</tspan><tspan x="28" y="134">${esc(p.lines[1])}</tspan>
  </text>
  ${tagPills(p.tags, 160)}
  <rect x=".75" y=".75" width="478.5" height="208.5" rx="15.5" fill="none" stroke="${C.border}" stroke-width="1.5"/>
</g>
</svg>
`;
}

const milestones = [
  {
    tag: "1ST PLACE · INNOVATION", event: "Rally Latinoamericano", sub: "de Innovación 2026",
    lines: ["ENJAMBRE: coordinated drones", "for post-disaster response.", "UTN FRCU · 8th nationwide"],
    gold: true,
  },
  {
    tag: "HACKATHON · 36H", event: "Platanus Hack 2026", sub: "Buenos Aires",
    lines: ["Know A Human — AI-powered", "human matching.", "Team 24"],
  },
  {
    tag: "BOOTCAMP", event: "TRAMA Bootcamp 2026", sub: "Energy & agro",
    lines: ["Electrolive — energy monitoring", "concept for dairy farms.", ""],
  },
];

function milestonesCard() {
  const w = 1000, h = 250, colW = 306, gap = 15, x0 = 24;
  const cols = milestones.map((m, i) => {
    const x = x0 + i * (colW + gap);
    const ac = m.gold ? "#fbbf24" : i === 1 ? C.cyan : C.violet;
    const medal = m.gold
      ? `<g transform="translate(${x + colW - 44} 46)">
           <circle r="18" fill="#fbbf24" fill-opacity=".14" stroke="#fbbf24" stroke-opacity=".7"/>
           <path d="M-7 -6h14v4a7 7 0 0 1-14 0z" fill="#fbbf24"/><rect x="-2" y="5" width="4" height="4" fill="#fbbf24"/>
           <rect x="-6" y="9" width="12" height="3" rx="1" fill="#fbbf24"/>
           <path d="M-7 -5h-4a4 4 0 0 0 4 6M7 -5h4a4 4 0 0 1-4 6" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
         </g>`
      : "";
    return `<g>
  <rect x="${x}" y="24" width="${colW}" height="${h - 48}" rx="14" fill="${m.gold ? "#1a1a24" : C.panel}" stroke="${m.gold ? "#7a5d17" : C.border}" stroke-width="1.5"/>
  <rect x="${x}" y="24" width="4" height="${h - 48}" rx="2" fill="${ac}"/>
  <text x="${x + 24}" y="56" font-family="${MONO}" font-size="11.5" fill="${ac}" letter-spacing="1.5">${esc(m.tag)}</text>
  ${medal}
  <text x="${x + 24}" y="92" font-family="${SANS}" font-size="20" font-weight="700" fill="${C.text}">${esc(m.event)}</text>
  <text x="${x + 24}" y="116" font-family="${SANS}" font-size="15" fill="${C.muted}">${esc(m.sub)}</text>
  <path d="M${x + 24} 134H${x + colW - 24}" stroke="${C.border}"/>
  <text font-family="${SANS}" font-size="14" fill="#cbd5e1">
    <tspan x="${x + 24}" y="160">${esc(m.lines[0])}</tspan><tspan x="${x + 24}" y="181">${esc(m.lines[1])}</tspan>
  </text>
  <text x="${x + 24}" y="206" font-family="${MONO}" font-size="12" fill="${C.dim}">${esc(m.lines[2])}</text>
</g>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t">
<title id="t">Milestones: 1st place in Innovation at Rally Latinoamericano de Innovación 2026 (ENJAMBRE, UTN FRCU, 8th nationwide); Platanus Hack 2026 (Know A Human, Team 24); TRAMA Bootcamp 2026 (Electrolive).</title>
<rect width="${w}" height="${h}" rx="20" fill="${C.bg}"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="19.5" fill="none" stroke="${C.border}" stroke-width="1.5"/>
${cols}
</svg>
`;
}

mkdirSync("assets/projects", { recursive: true });
projects.forEach((p, i) => writeFileSync(`assets/projects/${p.file}.svg`, projectCard(p, i)));
writeFileSync("assets/milestones.svg", milestonesCard());
console.log(`Wrote ${projects.length} project cards + milestones.svg`);
