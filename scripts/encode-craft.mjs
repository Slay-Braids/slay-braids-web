/**
 * The Craft (owner request, 15 Dec 2026: "change the video used in this section and detail the
 * section"). A short film of a SLAY BRAIDS install, cut from the owner's install videos on the
 * Drive ("Slay shoot footages", uploaded 8 Dec 2026), plus one still per step.
 *
 *   node scripts/encode-craft.mjs
 *
 * Originals in CRAFT_SRC (outside the repository), never modified. No grading, audio removed.
 * Output (public/media/): craft-{720,1080}.mp4 and craft-poster-{540,1080}.{avif,webp,jpg}
 * (replacing the earlier single-clip craft film), craft-step-{1..4}-{480,960}.{avif,webp,jpg};
 * their entries in public/media/manifest.json are replaced.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, unlinkSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = process.env.CRAFT_SRC ?? "/home/user/media-src/craft";
const OUT = path.resolve("public/media");
const TMP = path.join(SRC, "tmp");
mkdirSync(TMP, { recursive: true });

const DRIVE = {
  "IMG_2833.MOV": "10sUpmo4Vm0w1VN-AYA35oubNXxei2ZAn",
  "IMG_2838.MOV": "1cxqgYPCxdw0xl9NjmGrR4Ryh_Y_YdmKx",
  "IMG_2844.MOV": "15QGGNU1WHZO4hGgMR-YkQKliviqSKEUo",
  "IMG_2853.MOV": "16-D69-1zBcDhnbYt-Rf3QUb0b4bE8ABz",
  "IMG_2870.MOV": "1AhX04d-MoWkbhg3_j6pOhgZNnATDZT7j",
};
// The film, in story order: the hair, the braided base, the install, styling, the finish.
const SCENES = [
  { file: "IMG_2833.MOV", start: 1.0, dur: 2.6 },
  { file: "IMG_2838.MOV", start: 3.0, dur: 2.8 },
  { file: "IMG_2844.MOV", start: 0.5, dur: 2.8 },
  { file: "IMG_2853.MOV", start: 1.5, dur: 2.6 },
  { file: "IMG_2870.MOV", start: 0.5, dur: 3.2 },
];
const FADE = 0.35;
// One still per step, and the poster (the finished look).
const STEPS = [
  { name: "craft-step-1", file: "IMG_2833.MOV", at: 2.0 },
  { name: "craft-step-2", file: "IMG_2838.MOV", at: 3.0 },
  { name: "craft-step-3", file: "IMG_2844.MOV", at: 1.0 },
  { name: "craft-step-4", file: "IMG_2870.MOV", at: 1.0 },
];
const POSTER = { file: "IMG_2870.MOV", at: 1.0 };

const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const sha = async (p) => createHash("sha256").update(await readFile(p)).digest("hex");
const src = (f) => path.join(SRC, f);
const files = [];
const add = async (name, meta) =>
  files.push({ name, bytes: (await readFile(path.join(OUT, name))).length, sha256: await sha(path.join(OUT, name)), ...meta });

// 1. The film: each scene trimmed and scaled, then joined with short cross-fades.
const inputs = SCENES.flatMap((s) => ["-ss", String(s.start), "-t", String(s.dur), "-i", src(s.file)]);
const scaled = SCENES.map((_, i) => `[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,format=yuv420p[v${i}]`);
let chain = "";
let last = "v0";
let offset = 0;
for (let i = 1; i < SCENES.length; i++) {
  offset += SCENES[i - 1].dur - FADE;
  const out = i === SCENES.length - 1 ? "out" : `x${i}`;
  chain += `[${last}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(2)}[${out}];`;
  last = out;
}
const master = path.join(TMP, "craft-master.mp4");
ff([...inputs, "-filter_complex", `${scaled.join(";")};${chain.replace(/;$/, "")}`, "-map", "[out]", "-an",
  "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", master]);
const colour = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
const scenes = SCENES.map((s) => ({ source: s.file, driveId: DRIVE[s.file], segment: [s.start, s.start + s.dur] }));
// A 12.6 s film: capped bitrates keep it light on phones (about 3 MB at 720p).
for (const [h, crf, max] of [[1280, 26, "2M"], [1920, 26, "3.5M"]]) {
  const name = `craft-${h === 1280 ? 720 : 1080}.mp4`;
  ff(["-i", master, "-an", "-vf", `scale=-2:${h}:flags=lanczos,format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-maxrate", max, "-bufsize", String(parseFloat(max) * 2) + "M", ...colour, "-movflags", "+faststart",
    path.join(OUT, name)]);
  await add(name, { montage: scenes, crossfade: FADE });
}

// 2. Stills: the poster (540/1080, as the other films) and one per step (480/960).
const still = async (file, at, base, widths) => {
  const png = path.join(TMP, `${base}.png`);
  ff(["-ss", String(at), "-i", src(file), "-frames:v", "1", "-vf", "scale=-2:1920:flags=lanczos", png]);
  for (const w of widths) {
    const img = sharp(png).resize({ width: w, kernel: "lanczos3" });
    for (const [ext, enc] of [
      ["avif", img.clone().avif({ quality: 60, effort: 6, chromaSubsampling: "4:4:4" })],
      ["webp", img.clone().webp({ quality: 82 })],
      ["jpg", img.clone().jpeg({ quality: 84, mozjpeg: true })],
    ]) {
      const n = `${base}-${w}.${ext}`;
      await enc.toFile(path.join(OUT, n));
      await add(n, { source: file, driveId: DRIVE[file], at });
    }
  }
  unlinkSync(png);
};
await still(POSTER.file, POSTER.at, "craft-poster", [540, 1080]);
for (const s of STEPS) await still(s.file, s.at, s.name, [480, 960]);
unlinkSync(master);

// 3. Replace the craft entries in the media manifest.
const mpath = path.join(OUT, "manifest.json");
const m = JSON.parse(await readFile(mpath, "utf8"));
m.files = [...m.files.filter((f) => !f.name.startsWith("craft")), ...files];
m.generated = new Date().toISOString();
await writeFile(mpath, JSON.stringify(m, null, 2) + "\n");
console.log(files.map((f) => `${f.name} ${(f.bytes / 1024).toFixed(0)} KB`).join("\n"));
