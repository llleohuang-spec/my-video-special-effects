#!/usr/bin/env node
/**
 * 音频入库：分析 + 生成条目，默认 dry-run（只打印）。
 *
 * 用法：
 *   node tests/audio/ingest.mjs <file> --category <id> --license <type>
 *        [--id <id>] [--name <名称>] [--author <作者>] [--mood a,b] [--character x,y] [--write]
 * 退出码：0 成功；2 参数错误；3 ffmpeg 缺失；4 编号冲突/重复文件。
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const val = (n, d = null) => {
  const i = argv.indexOf(n);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};
const die = (m, c = 2) => {
  console.error(m);
  process.exit(c);
};

const skip = new Set();
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith("--")) { skip.add(i); if (argv[i + 1] && !argv[i + 1].startsWith("--")) skip.add(i + 1); }
const file = argv.find((_, i) => !skip.has(i));

const category = val("--category");
const license = val("--license");
if (!file || !category || !license) die("用法：node tests/audio/ingest.mjs <file> --category <id> --license <type> [--write]", 2);
if (!existsSync(file)) die(`文件不存在：${file}`, 2);

const indexPath = join(ROOT, "audio/index.json");
const index = JSON.parse(readFileSync(indexPath, "utf8"));
const catIds = index.categories.map((c) => c.id);
if (!catIds.includes(category)) die(`未知分类 ${category}，可选：${catIds.join(", ")}`, 2);

const ext = extname(file).slice(1).toLowerCase();
const allowed = ["wav", "mp3", "flac", "m4a", "ogg"];
if (!allowed.includes(ext)) die(`不支持的格式 ${ext}，可选：${allowed.join(", ")}`, 2);

const sha256 = createHash("sha256").update(readFileSync(file)).digest("hex");
const dup = index.assets.find((a) => a.checksum?.value === sha256);
if (dup) die(`该文件已入库：${dup.id}（sha256 相同）`, 4);

const base = basename(file, `.${ext}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const id = (val("--id") || `${category === "music" ? "bgm" : "sfx"}-${category}-${base}`).slice(0, 41);
if (!/^[a-z][a-z0-9-]{2,40}$/.test(id)) die(`编号不合法：${id}（小写字母开头，a-z0-9-，3–41 位）`, 2);
if (index.assets.some((a) => a.id === id)) die(`编号冲突：${id}`, 4);

const analysis = JSON.parse(
  execFileSync(process.execPath, [join(ROOT, "tests/audio/analyze.mjs"), file, "--json"], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8"),
);

const entry = {
  id,
  name: val("--name") || base,
  category,
  path: `audio/${category === "music" ? "music" : `sfx/${category}`}/${id}.${ext}`,
  format: ext,
  durationSec: analysis.durationSec,
  sampleRate: analysis.sampleRate,
  channels: analysis.channels,
  bitrateKbps: analysis.bitrateKbps,
  tags: { mood: (val("--mood") || "").split(",").filter(Boolean), character: (val("--character") || "").split(",").filter(Boolean) },
  useFor: [],
  notFor: [],
  sync: { targetComponents: [], offsetMs: 0, peakTimes: [] },
  gain: {
    recommendedDb: index.categories.find((c) => c.id === category)?.defaultGainDb ?? -6,
    peakDbfs: analysis.peakDbfs,
    lufsIntegrated: analysis.lufsIntegrated,
  },
  loop: { loopable: false, loopStartSec: null, loopEndSec: null, fadeMs: null },
  analysis:
    category === "music"
      ? { bpm: analysis.bpm, bpmConfidence: analysis.bpmConfidence, beats: analysis.beats, sections: analysis.sections, analyzedAt: analysis.analyzedAt, tool: analysis.tool }
      : null,
  license: { type: license, author: val("--author"), source: null, redistributable: license !== "受限", evidence: null },
  checksum: { algorithm: "sha256", value: sha256 },
  tested: { status: "decoded", note: "ffmpeg 解码与响度分析完成；未做听感与音画对齐确认", date: new Date().toISOString().slice(0, 10) },
};

console.log(JSON.stringify(entry, null, 2));
const missing = ["useFor", "notFor", "sync.targetComponents"].filter((k) => {
  const v = k.split(".").reduce((o, p) => (o ? o[p] : undefined), entry);
  return !v || (Array.isArray(v) && v.length === 0);
});
if (missing.length) console.error(`\n提醒：以下字段为空，入库前应补齐：${missing.join(", ")}`);

if (!flag("--write")) {
  console.error("\n（dry-run）未写入。确认后加 --write。");
  process.exit(0);
}

const dest = join(ROOT, entry.path);
mkdirSync(dirname(dest), { recursive: true });
copyFileSync(file, dest);
index.assets.push(entry);
index.assets.sort((a, b) => a.id.localeCompare(b.id));
index.counts = index.counts || {};
index.counts.total = index.assets.length;
index.counts.byCategory = index.assets.reduce((acc, a) => ({ ...acc, [a.category]: (acc[a.category] || 0) + 1 }), {});
index.counts.redistributable = index.assets.filter((a) => a.license.redistributable).length;
index.counts.localOnly = index.assets.filter((a) => !a.license.redistributable).length;
index.status = "ready";
index.statusNote = `已收录 ${index.assets.length} 条音频；校验：node tests/checks/validate-audio.mjs`;
writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n", "utf8");
console.error(`\n已写入：${entry.path}\n索引：audio/index.json（共 ${index.assets.length} 条）`);
