// Génère widget.json (programme lu par l'app et les widgets iPhone / Mac) à partir de js/plan.js, js/plan-hiver.js et js/plan-2027.js.
// Usage : node tools/export-widget.mjs   (relancé automatiquement par GitHub Actions à chaque modification du plan)
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const { CYCLES, Z, T } = vm.runInNewContext(read("js/plan.js") + "\n" + read("js/plan-hiver.js") + "\n" + read("js/plan-2027.js") + "\n;({CYCLES,Z,T})", {});

const clean = s => String(s ?? "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const list = a => (Array.isArray(a) ? a : a ? [a] : []).map(clean).filter(Boolean);
const opt = s => (s ? clean(s) : undefined);

const out = {
  version: 1,
  generated: new Date().toISOString(),
  cycles: CYCLES.map(c => ({
    id: c.id, name: c.name, full: c.full,
    from: c.from, to: c.to, showFrom: c.showFrom || c.from, lastMove: c.lastMove || c.to,
    zones: c.zones.map(k => ({ k, n: Z[k].n, c: Z[k].c, r: clean(Z[k].r), fc: clean(Z[k].fc) })),
    weeks: c.plan.map(w => ({ n: w.n, mon: w.mon, phase: clean(w.phase), short: clean(w.short), goal: clean(w.goal) })),
    sessions: c.all.map(s => ({
      id: s.id, date: s.date, wk: s.wk,
      type: s.type, typeName: (T[s.type] || {}).n || s.type, typeColor: (T[s.type] || {}).c || "#888888",
      title: clean(s.title), short: clean(s.short),
      goal: opt(s.goal), why: opt(s.why),
      wu: list(s.wu && s.wu.txt), main: list(s.main && s.main.txt), cd: list(s.cd && s.cd.txt),
      tips: list(s.tips), tired: opt(s.tired), check: opt(s.cpTxt),
      min: Math.round(s.t / 60), km: Math.round(s.d * 10) / 10,
      hard: !!s.hard, opt: !!s.opt, race: !!s.race, test: !!s.vmaTest
    }))
  }))
};

fs.writeFileSync(path.join(root, "widget.json"), JSON.stringify(out, null, 1) + "\n");
console.log("widget.json : " + out.cycles.map(c => c.name + " (" + c.sessions.length + " séances)").join(", "));
