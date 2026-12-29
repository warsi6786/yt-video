import fs from "node:fs";
import {execFileSync} from "node:child_process";
const scenes = JSON.parse(fs.readFileSync("scenes.json"));
const key = process.env.PEXELS_API_KEY;
const media = {clips: {}, music: false};
fs.mkdirSync("public", {recursive: true});
fs.copyFileSync("voice.mp3", "public/voice.mp3");
if (fs.existsSync("music.mp3")) { fs.copyFileSync("music.mp3", "public/music.mp3"); media.music = true; }
for (const [i, s] of scenes.entries()) {
  if (s.file) {
    fs.copyFileSync("clips/" + s.file, "public/own" + i + ".mp4");
    const out = execFileSync("npx", ["remotion", "ffprobe", "-v", "error", "-show_entries",
      "format=duration", "-of", "csv=p=0", "public/own" + i + ".mp4"]).toString();
    const start = s.start || 0;
    const seconds = Math.min(s.end || Infinity, parseFloat(out)) - start;
    if (!(seconds > 0.2)) throw new Error("Check start/end: " + s.file);
    media.clips[i] = {file: "own" + i + ".mp4", seconds, start};
    continue;
  }
  if (!key || !s.clip) continue;
  try {
    const r = await fetch("https://api.pexels.com/videos/search?orientation=landscape&per_page=10&query=" +
      encodeURIComponent(s.clip), {headers: {Authorization: key}});
    if (!r.ok) throw new Error("Pexels " + r.status);
    const v = (await r.json()).videos.find((x) => x.duration >= 6);
    const f = v?.video_files.filter((x) => x.file_type === "video/mp4" && x.width >= 1280 && x.width <= 1920)[0];
    if (!f) continue;
    fs.writeFileSync(`public/clip${i}.mp4`, Buffer.from(await (await fetch(f.link)).arrayBuffer()));
    media.clips[i] = {file: `clip${i}.mp4`, seconds: v.duration};
    console.log("Clip", i, v.url);
  } catch (e) { console.log("Clip skip", i, e.message); }
}
fs.writeFileSync("media.json", JSON.stringify(media));
