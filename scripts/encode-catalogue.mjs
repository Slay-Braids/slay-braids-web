/**
 * Hair catalogue media (owner request, 13 Dec 2026): the bundle photographs and bundle videos the
 * owner uploaded to the SLAY BRAIDS Drive ("Slay shoot footages", 8–13 Dec 2026). Each bundle is
 * held in hand against a grey wall. Originals are downloaded byte-exact to CAT_SRC (outside the
 * repository) and never modified; no grading, colours kept, audio removed.
 *
 *   node scripts/encode-catalogue.mjs            # download what is missing, then encode
 *
 * Output (public/media/catalogue/):
 *   <code>-{480,960}.{avif,webp,jpg}   the photo (9:16), or for a video-only bundle a frame of it
 *   <code>-720.mp4, <code>-poster.webp an 8 s muted loop of the bundle video (720×1280), if any
 *   <code>-360.mp4                     the same loop, 360 wide, for the card hover preview
 *   manifest.json                      source file, Drive id, segment and sha256 of every file
 *
 * Videos were paired with photos only where colour and texture match without doubt; the owner
 * corrected the pairs on 14 Dec 2026 (SB-02 together, SB-25 split into SB-25 and SB-29) and
 * removed SB-03 and SB-27 (several colours stacked together). Keys are media sets; a product in
 * src/content/catalogue.ts can show several (SB-09 + SB-10, …).
 *
 *   ONLY=sb-02,sb-29 node scripts/encode-catalogue.mjs   # re-encode some keys, keep the rest
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = process.env.CAT_SRC ?? "/home/user/media-src/catalogue";
const OUT = path.resolve("public/media/catalogue");
mkdirSync(SRC, { recursive: true });
mkdirSync(OUT, { recursive: true });

// code: [photo file, photo Drive id] and/or [video file, video Drive id, start s]
export const BUNDLES = {
  "sb-01": { photo: ["IMG-20261208-WA0041.jpg", "1x37neg1CxQR3iFpk2QEmcbwEwAaDdouS"] },
  "sb-02": { photo: ["IMG-20261208-WA0043.jpg", "12pGSQWmQOa3Eqn8FifZ_87zTZAsS0oGg"], video: ["IMG_3136.MOV", "1H-POIhCyKJDR-nOvhUD4XzBfONp8JFTn", 2] },
  "sb-04": { video: ["IMG_3137.MOV", "18rzCERNROXN6jsHVNtjNkpyGmLptdmtt", 2] },
  "sb-05": { photo: ["IMG-20261208-WA0049.jpg", "1qAv03ss7MbQddFHJ1hiJu7Kh0TVTmoE1"], video: ["IMG_3130.MOV", "1BvNhUt3jx8EHXbEVZezTJ5BEjBgDAjxs", 2] },
  "sb-06": { photo: ["IMG-20261208-WA0052.jpg", "1wdiDtW9xWbo9X4Lx8BPe8cVAw4FJXN4z"], video: ["IMG_3126.MOV", "1XPCznJFhZrdHkzOtfhEKSdzQHEcJJYNi", 1.5] },
  "sb-07": { photo: ["IMG-20261208-WA0101.jpg", "1ARnpzdpgCBXmOjbabF2vnfqF8G5ozYhI"], video: ["IMG_3128.MOV", "1PiR1gQCm5b_SLAN2hZ0oeob2H69U3acW", 2] },
  "sb-08": { photo: ["IMG-20261208-WA0099.jpg", "1-86MVO-C6w50WivpzpgVKRctAxhze8dF"], video: ["IMG_2824.MOV", "1S-E0PWpB2l8Dnlvocb7dHT-9KkTHA2Tg", 2] },
  "sb-09": { photo: ["IMG-20261208-WA0082.jpg", "1uJWJhmC-8MwBJKFO1L7Jcg8lAMWqD6af"] },
  "sb-10": { photo: ["IMG-20261208-WA0086.jpg", "1tdVycI98B2WM4gre0Ak50bu40nq_TSVn"] },
  "sb-11": { photo: ["IMG-20261208-WA0103.jpg", "1QR-XevNKshmQ_upjWB_GXhdArGLVBQrR"] },
  "sb-12": { photo: ["IMG-20261208-WA0064.jpg", "1Hz7axoK4GQnC8NXyRovGkT1lfMjqoyoE"] },
  "sb-13": { photo: ["IMG-20261208-WA0055.jpg", "1pvOhM5-Be5MzMN6dqTHptWKN6RFyxd22"] },
  "sb-14": { photo: ["IMG-20261208-WA0067.jpg", "1HVNzDEkKnBPw8cY1n5t01JqHaxhdN1zM"], video: ["IMG_2828.MOV", "13oq5qWV84odrP0JxLzjja1FnhhPNsBTG", 2] },
  "sb-15": { photo: ["IMG-20261208-WA0089.jpg", "1Zwaj576NpMvJiDxDULZDf-5p1OtmTQYT"], video: ["IMG_3094.MOV", "1I1kwP6zdw9lCgs9p86ybW2kTxev-WoLL", 2] },
  "sb-16": { photo: ["IMG-20261208-WA0093.jpg", "1W2r_9GrB-nAZFAvtyyIeBZrk3tqVE5Q8"], video: ["IMG_3096.MOV", "1bYuSVtaisFLepIYD_pirT_bpH7Hei_7m", 2] },
  "sb-17": { photo: ["IMG-20261208-WA0096.jpg", "1gsfpiDnprD-W4G6gKE1MuPneVcrpizYM"] },
  "sb-18": { photo: ["IMG-20261208-WA0058.jpg", "1wKGx9dWdV9Spet3Wow75Pk6bwZg3RmZM"] },
  "sb-19": { photo: ["IMG-20261208-WA0073.jpg", "1Jjmey3N8F782LH5qyM1mRzOYndBmeaUe"] },
  "sb-20": { photo: ["IMG-20261208-WA0076.jpg", "16HnnoLAIArr1EYdHiJzcorZ3mTh-tnpj"] },
  "sb-21": { photo: ["IMG-20261208-WA0079.jpg", "15WlSlAFjFqipGtd4r9PepXKrrSQBEG8o"] },
  "sb-22": { photo: ["IMG-20261208-WA0061.jpg", "1q0xq0orWrlmhRSxSAHy3fs8Q0YlShMkf"], video: ["IMG_3114.MOV", "1Igkb52ZP4bZQDyneOqKvW-2L3mlmkV4G", 2] },
  "sb-23": { photo: ["IMG-20261208-WA0091.jpg", "1Na1viCzgO2ae-qGxjMAO4ad8dlf7sqWg"] },
  "sb-24": { photo: ["IMG-20261208-WA0070.jpg", "1NAuxjrPPdp4P_xnIekbFnGwIMwQ3f1Ku"], video: ["IMG_3108.MOV", "1CTh68Ober7sm-Y3boFxAHgE28thXh-c9", 2] },
  // Owner, 14 Dec 2026: the SB-25 photo is Sapphire; the IMG_3120 video is Ashy, its own bundle.
  "sb-25": { photo: ["IMG-20261208-WA0084.jpg", "1RVWwwd5fVAvH7FYLJoN45vyPTH6CKLlq"] },
  "sb-29": { video: ["IMG_3120.MOV", "1EC0QCJ-ftQCjqPZOXNgzVjwgiG3ghFI8", 2] },
  "sb-26": { video: ["IMG_3082.MOV", "1nfxxrPdCBAFhCrFWPCNJuaV-_UsqIU-6", 2] },
  "sb-28": { video: ["IMG_3089.MOV", "1kfhTZ-JDXYSB0Pjo5Al76s5BiMq-vBGi", 2] },
  // Attachments (owner, 15 Dec 2026): packs, photographed and filmed in hand; files named by
  // colour, ending in "AT" (Ginger1b too, owner). Videos are short phone clips, used from 0.3 s.
  "at-2": { photo: ["Color2_AT.jpg", "1M1XpDeR6ljiiDU6QSig7FBe5zb72sHNp"], video: ["Color2_AT.mp4", "1V6Szeh1txqOS2nVBxguHQqrnIiPWaJ__", 0.3] },
  "at-4": { photo: ["4_AT.jpg", "1QXX0xjnfpSKeGLYa8kyCxp3Ou0PHB043"], video: ["4_AT.mp4", "1X5gi3XAWCt3HX5YrMkPHTKQXQ-A72EwG", 0.3] },
  "at-12": { photo: ["12_AT.jpg", "1DuMLdaO26SGbeK2bhHnQZ-ECo1Lygb8r"], video: ["12_AT.mp4", "1-yADQXM5c5Tsf-FbycoL1GkE6XKGr3-M", 0.3] },
  "at-27": { photo: ["27_AT.jpg", "1NiLGIgmeFNztASJGIidos4eXzizVNR5o"], video: ["27_AT.mp4", "1hdjK7PW2qPRh8TbvUVaDkaftNoQi8NeK", 0.3] },
  "at-30": { photo: ["30_AT.jpg", "1xLOq-pcIT3T9YcS3J2m5xJpbvg4Bk5Zk"], video: ["30_AT.mp4", "1Id3jHqHItCujngXt4RzkiuGiLPMrz9cp", 0.3] },
  "at-33": { photo: ["33_AT.jpg", "1iw1nNCIwKg2kJKcWMAvlF3fDTEP3urwo"] },
  "at-35": { photo: ["35_AT.jpg", "1zBbrdR4h7fBpoEDiTuvy-6JJN72f3Db0"], video: ["35_AT.mp4", "1w1Am4KxOjFnHM4h3U2_x02Pj7ZXcUQHY", 0.3] },
  "at-99": { photo: ["99_AT.jpg", "1S3z6AM5xtN9E7BMEANfQFsTsFJoYuLyU"], video: ["99_AT.mp4", "1fo7buCvg3yS8ynOdW2slR4scXII2DUi3", 0.3] },
  "at-99b": { photo: ["Color99_AT.jpg", "1mE6cCL6yDp-2wo9UD7qDFNgVr3HeH5Lm"], video: ["Color99_AT.mp4", "1yYnZs-EnvS2TSuYP1Dn4mDYMCQ-2neYW", 0.3] },
  "at-530": { photo: ["530_AT.jpg", "1_KAegGCVsjjuW8iwVzj-iksNfFxBxi3t"] },
  "at-613": { photo: ["613_AT.jpg", "1Lnk89wSxLHN3Bg_reho3gptBOiVO0Qga"], video: ["613_AT.mp4", "1QhC5KTOGlWzmpQ3i1YfiAiVgrNiZJjO5", 0.3] },
  "at-ginger": { photo: ["Ginger_AT.jpg", "1KC6CbouhYBK4SKBPaXPOVQoQTUCPDdEg"], video: ["Ginger_AT.mp4", "11yy6c2KxhCwk6qpsYoqwnupE9Xzo2XD8", 0.3] },
  "at-ginger-1b": { photo: ["Ginger1b.jpg", "1lIXKGABGNFgfOCw08MozAkB1zZeXvx1g"], video: ["Ginger1b.mp4", "1_Gx6gYfbwdM43VFsArNWwtbHiAp69A5m", 0.3] },
};
const SEG = 8; // seconds of loop

const fetchDrive = (id, file) => {
  const p = path.join(SRC, file);
  if (!existsSync(p))
    execFileSync("curl", ["-sSL", "-o", p, `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`], { stdio: "inherit" });
  return p;
};
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const sha = async (p) => createHash("sha256").update(await readFile(p)).digest("hex");
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const keyOf = (name) => name.match(/^((?:sb|at)-[a-z0-9]+(?:-1b)?)-(?:\d+\.|720\.|poster\.)/)?.[1];
let previous = [];
try {
  previous = JSON.parse(await readFile(path.join(OUT, "manifest.json"), "utf8")).files;
} catch {
  /* first run */
}
const manifest = {
  version: "catalogue_v2",
  generated: new Date().toISOString(),
  source: "Google Drive · Slay shoot footages (8–13 Dec 2026)",
  // Entries of keys not re-encoded this run are kept (only for keys that still exist).
  files: ONLY ? previous.filter((f) => !ONLY.has(keyOf(f.name)) && keyOf(f.name) in BUNDLES) : [],
};
const add = async (name, extra) => manifest.files.push({ name, ...extra, sha256: await sha(path.join(OUT, name)) });

const stills = async (code, src, extra) => {
  const m = await sharp(src).metadata();
  for (const w of [480, 960]) {
    const img = sharp(src).rotate().resize({ width: Math.min(w, m.width), kernel: "lanczos3", withoutEnlargement: true });
    for (const [ext, enc] of [
      ["avif", img.clone().avif({ quality: 60, effort: 6, chromaSubsampling: "4:4:4" })],
      ["webp", img.clone().webp({ quality: 82 })],
      ["jpg", img.clone().jpeg({ quality: 84, mozjpeg: true })],
    ]) {
      const name = `${code}-${w}.${ext}`;
      await enc.toFile(path.join(OUT, name));
      await add(name, extra);
    }
  }
};

for (const [code, b] of Object.entries(BUNDLES)) {
  if (ONLY && !ONLY.has(code)) continue;
  if (b.photo) {
    const [file, id] = b.photo;
    await stills(code, fetchDrive(id, file), { source: file, driveId: id });
  }
  if (b.video) {
    const [file, id, start] = b.video;
    const src = fetchDrive(id, file);
    const seg = { source: file, driveId: id, start, duration: SEG };
    ff(["-ss", String(start), "-t", String(SEG), "-i", src, "-an",
      "-vf", "scale=-2:1280:flags=lanczos,format=yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-profile:v", "high", "-pix_fmt", "yuv420p",
      "-maxrate", "3M", "-bufsize", "6M", "-movflags", "+faststart", path.join(OUT, `${code}-720.mp4`)]);
    await add(`${code}-720.mp4`, seg);
    // A small copy for the hover preview on product cards (loads in a moment).
    ff(["-i", path.join(OUT, `${code}-720.mp4`), "-an",
      "-vf", "scale=360:-2:flags=lanczos,fps=24,format=yuv420p",
      "-c:v", "libx264", "-profile:v", "main", "-preset", "slow", "-crf", "30",
      "-maxrate", "600k", "-bufsize", "1200k", "-movflags", "+faststart", path.join(OUT, `${code}-360.mp4`)]);
    await add(`${code}-360.mp4`, { ...seg, note: "card hover preview, from the 720 loop" });
    const png = path.join(SRC, `${code}-frame.png`);
    ff(["-ss", String(start), "-i", src, "-frames:v", "1", "-vf", "scale=-2:1920:flags=lanczos", png]);
    await sharp(png).resize({ width: 720 }).webp({ quality: 80 }).toFile(path.join(OUT, `${code}-poster.webp`));
    await add(`${code}-poster.webp`, { ...seg, note: "first frame of the loop" });
    // A video-only bundle uses that frame as its picture.
    if (!b.photo) await stills(code, png, { ...seg, note: "frame of the bundle video" });
  }
  console.log(code, b.photo ? "photo" : "", b.video ? "video" : "");
}
await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
