import React from "react";
import {AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot,
  spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import scenes from "./scenes.json";

const FPS = 30;
const GOLD = "#f5b942", INK = "#eef2f7", MUTED = "#8fa3bf";
const font = {fontFamily: "Arial, Helvetica, sans-serif"};

const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}});
};

const Rise = ({children, delay = 0, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, ...style}}>{children}</div>;
};

const Words = ({text}) => (
  <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 36px"}}>
    {text.split(" ").map((w, i) => (
      <Rise key={i} delay={8 + i * 5} style={{fontSize: 140, fontWeight: 900, color: INK}}>{w}</Rise>
    ))}
  </div>
);

const Count = ({value, decimals, prefix = "", suffix = ""}) => {
  const frame = useCurrentFrame();
  const n = interpolate(frame, [5, 50], [0, value], {extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3)});
  return (
    <div style={{fontSize: 260, fontWeight: 900, color: GOLD}}>
      {prefix}{n.toLocaleString("en-US", {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}{suffix}
    </div>
  );
};

const Bar = ({label, value, max, i}) => {
  const p = useIn(10 + i * 15);
  return (
    <div style={{display: "flex", flexDirection: "column", alignItems: "center", width: 420}}>
      <div style={{fontSize: 70, fontWeight: 800, color: INK}}>{value.toFixed(2)}M</div>
      <div style={{width: 260, height: 480 * (value / max) * p, background: i ? GOLD : "#3b5b85", borderRadius: 16}} />
      <div style={{fontSize: 36, color: MUTED, marginTop: 20}}>{label}</div>
    </div>
  );
};

const Caption = ({text, frames}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const i = Math.min(words.length - 1, Math.floor((frame / frames) * words.length));
  const start = Math.floor(i / 7) * 7;
  return (
    <div style={{position: "absolute", bottom: 60, width: "100%", textAlign: "center", fontSize: 46, fontWeight: 700}}>
      {words.slice(start, start + 7).map((w, k) => (
        <span key={k} style={{color: start + k === i ? GOLD : INK, margin: "0 8px"}}>{w}</span>
      ))}
    </div>
  );
};

const Scene = ({s, frames}) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 10, frames - 10, frames], [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const zoom = interpolate(frame, [0, frames], [1, 1.08]);
  return (
    <AbsoluteFill style={{opacity: fade, ...font}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, justifyContent: "center", alignItems: "center", padding: "80px 140px 180px"}}>
        <Rise style={{fontSize: 44, letterSpacing: 8, color: s.type === "title" ? GOLD : MUTED, marginBottom: 30}}>{s.kicker}</Rise>
        {s.type === "title" && <Words text={s.big} />}
        {s.type === "count" && <><Count {...s} /><Rise delay={25} style={{fontSize: 48, color: INK}}>{s.sub}</Rise></>}
        {s.type === "bars" && (
          <div style={{display: "flex", alignItems: "flex-end", gap: 80}}>
            {s.bars.map(([l, v], i) => <Bar key={l} label={l} value={v} i={i} max={Math.max(...s.bars.map((b) => b[1]))} />)}
          </div>
        )}
      </AbsoluteFill>
      <Caption text={s.text} frames={frames} />
    </AbsoluteFill>
  );
};

const Main = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const total = scenes.reduce((a, s) => a + s.text.length, 0);
  let used = 0;
  return (
    <AbsoluteFill style={{background: "#0a111f"}}>
      <AbsoluteFill style={{
        backgroundImage: "linear-gradient(#ffffff0a 2px, transparent 2px), linear-gradient(90deg, #ffffff0a 2px, transparent 2px)",
        backgroundSize: "120px 120px", backgroundPosition: `${frame * 0.4}px ${frame * 0.2}px`}} />
      <Audio src={staticFile("voice.mp3")} />
      {scenes.map((s, i) => {
        const from = Math.round((used / total) * durationInFrames);
        used += s.text.length;
        const frames = Math.round((used / total) * durationInFrames) - from;
        return <Sequence key={i} from={from} durationInFrames={frames}><Scene s={s} frames={frames} /></Sequence>;
      })}
      <div style={{position: "absolute", top: 0, left: 0, height: 8, background: GOLD, width: `${(frame / durationInFrames) * 100}%`}} />
    </AbsoluteFill>
  );
};

const Root = () => (
  <Composition id="Main" component={Main} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 60}
    calculateMetadata={async () => ({
      durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("voice.mp3"))) * FPS),
    })} />
);

registerRoot(Root);
