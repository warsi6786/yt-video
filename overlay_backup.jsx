import React from "react";
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile,
  useCurrentFrame, useVideoConfig} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import {geoAlbersUsa, geoPath} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "us-atlas/states-10m.json";
import scenes from "./overlay.json";

const GREEN = "#00FF00", Y = "#ffd400", D = "#101418", W = "#ffffff";
const states = feature(atlas, atlas.objects.states);
const path = geoPath(geoAlbersUsa().fitSize([1100, 580], states));

// No opacity or shadows anywhere: solid edges key cleanly.
const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}});
};
const Pop = ({d = 0, children, style}) => {
  const p = useIn(d);
  return <div style={{transform: `translateY(${(1 - p) * 1200}px)`, ...style}}>{children}</div>;
};
const Panel = ({children, style, d}) => (
  <Pop d={d} style={{background: D, color: W, borderRadius: 24, padding: "50px 70px", maxWidth: 1500,
    borderTop: `12px solid ${Y}`, textAlign: "center", ...style}}>{children}</Pop>
);
const Small = ({children}) => <div style={{fontSize: 40, color: "#c9d1d9", marginTop: 18}}>{children}</div>;
const Mark = ({children, d = 25}) => {
  const p = useIn(d);
  return <span style={{backgroundImage: `linear-gradient(${Y}, ${Y})`, backgroundRepeat: "no-repeat",
    backgroundSize: `${p * 100}% 100%`, color: "#000", padding: "0 14px", boxDecorationBreak: "clone"}}>{children}</span>;
};

const big = (s) => <Panel><div style={{fontSize: 210, fontWeight: 900, color: Y}}>{s.a}</div>
  <div style={{fontSize: 60, fontWeight: 800}}>{s.b}</div><Small>{s.c}</Small></Panel>;

const headline = (s) => <Panel style={{background: W, color: D}}>
  <div style={{fontSize: 40, fontWeight: 800}}>{s.c}</div>
  <div style={{fontSize: 90, fontWeight: 900, fontFamily: "Georgia, serif", margin: "30px 0"}}>{s.a}</div>
  <div style={{fontSize: 52}}><Mark>{s.b}</Mark></div></Panel>;

const lower = (s) => <div style={{position: "absolute", left: 80, bottom: 80}}>
  <Panel style={{textAlign: "left", borderTop: 0, borderLeft: `16px solid ${Y}`, borderRadius: 8}}>
    <div style={{fontSize: 70, fontWeight: 900}}>{s.a}</div><Small>{s.b}</Small></Panel></div>;

const quote = (s) => <Panel><div style={{fontSize: 80, fontWeight: 800, lineHeight: 1.35}}>{s.a}</div>
  {s.b && <Small>{s.b}</Small>}</Panel>;

const list = (s) => <div style={{display: "flex", flexDirection: "column", gap: 28, width: 1300}}>
  {s.a && <Panel style={{padding: "24px 50px"}}><div style={{fontSize: 54, fontWeight: 900}}>{s.a}</div></Panel>}
  {s.items.map((x, i) => <Panel key={i} d={10 + i * 12} style={{borderTop: 0, borderLeft: `16px solid ${Y}`,
    padding: "28px 50px", textAlign: "left", fontSize: 52, fontWeight: 800}}>{x}</Panel>)}</div>;

const cards = (s) => <div style={{display: "flex", gap: 36, alignItems: "stretch"}}>
  {s.items.map((x, i) => <Panel key={i} d={i * 10} style={{width: s.items.length > 3 ? 420 : 520, padding: 40}}>
    <div style={{fontSize: 110, fontWeight: 900, color: Y}}>{i + 1}</div>
    <div style={{fontSize: 50, fontWeight: 800}}>{x}</div></Panel>)}</div>;

const versus = (s) => <div style={{display: "flex", gap: 40}}>
  {s.items.map(([label, value], i) => <Panel key={i} d={i * 20} style={{width: 760}}>
    <div style={{fontSize: 46}}>{label}</div>
    <div style={{fontSize: 150, fontWeight: 900, color: i ? Y : W}}>{value}</div><Small>{s.c}</Small></Panel>)}</div>;

const UsMap = ({s}) => <Panel><svg width={1100} height={580}>
  {states.features.map((f) => <path key={f.id} d={path(f) || ""} fill={Y} stroke={D} strokeWidth={2} />)}
</svg><div style={{fontSize: 70, fontWeight: 900}}>{s.a}</div><Small>{s.c}</Small></Panel>;

const T = {big, headline, lower, quote, list, cards, versus, map: (s) => <UsMap s={s} />};

const Scene = ({s, frames}) => {
  const frame = useCurrentFrame();
  const out = Math.max(0, frame - (frames - 8)) * 260;
  const View = () => T[s.t](s);
  return <AbsoluteFill style={{justifyContent: "center", alignItems: "center", transform: `translateY(${out}px)`,
    fontFamily: "Arial, Helvetica, sans-serif"}}><View /></AbsoluteFill>;
};

const Main = () => {
  const {durationInFrames} = useVideoConfig();
  const total = scenes.reduce((n, s) => n + s.w, 0);
  let used = 0;
  return <AbsoluteFill style={{background: GREEN}}>
    <Audio src={staticFile("voice.mp3")} />
    {scenes.map((s, i) => {
      const from = Math.round((used / total) * durationInFrames);
      used += s.w;
      const frames = Math.max(1, Math.round((used / total) * durationInFrames) - from);
      return <Sequence key={i} from={from} durationInFrames={frames}><Scene s={s} frames={frames} /></Sequence>;
    })}
  </AbsoluteFill>;
};

registerRoot(() => <Composition id="Main" component={Main} width={1920} height={1080} fps={30}
  durationInFrames={1800} calculateMetadata={async () => ({
    durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("voice.mp3"))) * 30)})} />);
