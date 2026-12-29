import React from "react";
import {AbsoluteFill, Audio, Composition, Loop, OffthreadVideo, Sequence, interpolate,
  registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import {geoAlbersUsa, geoPath} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "us-atlas/states-10m.json";
import scenes from "./scenes.json";
import media from "./media.json";

const FPS = 30, BG = "#05080a", TEAL = "#19c3b1", INK = "#f1f7f7", MUTED = "#93a9ab";
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"};
const states = feature(atlas, atlas.objects.states);
const path = geoPath(geoAlbersUsa().fitSize([1200, 620], states));

const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}});
};
const Rise = ({children, delay = 0, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 50}px)`, ...style}}>{children}</div>;
};

const Title = ({s}) => (
  <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 34px"}}>
    {s.big.split(" ").map((w, i) => (
      <Rise key={i} delay={8 + i * 5} style={{fontSize: 150, fontWeight: 900}}>{w}</Rise>
    ))}
  </div>
);

const Count = ({s}) => {
  const frame = useCurrentFrame();
  const n = interpolate(frame, [5, 50], [0, s.value], {...clamp, easing: (t) => 1 - (1 - t) ** 3});
  const d = s.decimals;
  return <>
    <div style={{fontSize: 290, fontWeight: 900, color: TEAL, textShadow: `0 0 60px ${TEAL}66`}}>
      {n.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d})}{s.suffix}
    </div>
    <Rise delay={25} style={{fontSize: 56}}>{s.sub}</Rise>
  </>;
};

const UsMap = ({s}) => {
  const frame = useCurrentFrame();
  return <>
    <svg width={1200} height={620}>
      {states.features.map((f, i) => (
        <path key={f.id} d={path(f) || ""} fill={TEAL} stroke={BG} strokeWidth={2}
          opacity={interpolate(frame, [10 + i, 25 + i], [0.12, 0.85], clamp)} />
      ))}
    </svg>
    <Rise delay={30} style={{fontSize: 80, fontWeight: 900}}>{s.big}</Rise>
  </>;
};

const SourceCard = ({s}) => {
  const p = useIn(5);
  const w = useIn(35);
  return (
    <div style={{width: 1300, background: "#f4f6f5", color: "#101617", borderRadius: 18, padding: 70,
      boxShadow: "0 40px 120px #000c", transform: `perspective(1600px) rotateX(${(1 - p) * 25}deg)`, opacity: p}}>
      <div style={{fontSize: 36, color: "#0c7a6f", fontWeight: 800}}>{s.publisher} · {s.date}</div>
      <div style={{fontSize: 80, fontWeight: 900, margin: "30px 0", fontFamily: "Georgia, serif"}}>{s.headline}</div>
      <span style={{fontSize: 52, backgroundImage: `linear-gradient(${TEAL}88, ${TEAL}88)`,
        backgroundRepeat: "no-repeat", backgroundSize: `${w * 100}% 100%`}}>{s.mark}</span>
    </div>
  );
};

const Cards = ({s}) => (
  <div style={{display: "flex", gap: 40}}>
    {s.cards.map((c, i) => (
      <Rise key={c} delay={8 + i * 10} style={{width: 360, height: 380, border: `3px solid ${TEAL}`,
        borderRadius: 24, background: "#0b1416dd", display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center", textAlign: "center"}}>
        <div style={{fontSize: 110, color: TEAL, fontWeight: 900}}>{i + 1}</div>
        <div style={{fontSize: 48, fontWeight: 800}}>{c}</div>
      </Rise>
    ))}
  </div>
);

const VideoTitle = ({s}) => (
  <div style={{position: "absolute", left: 90, bottom: 170}}>
    {s.title && <Rise style={{fontSize: 64, fontWeight: 900, background: "#05080acc",
      borderLeft: `12px solid ${TEAL}`, padding: "20px 36px"}}>{s.title}</Rise>}
  </div>
);

const TEMPLATES = {video: VideoTitle, title: Title, count: Count, map: UsMap, source: SourceCard, cards: Cards};

const Caption = ({text, frames}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const i = Math.min(words.length - 1, Math.floor((frame / frames) * words.length));
  const start = Math.floor(i / 7) * 7;
  return (
    <div style={{position: "absolute", bottom: 50, width: "100%", textAlign: "center",
      fontSize: 46, fontWeight: 800, textShadow: "0 4px 12px #000"}}>
      {words.slice(start, start + 7).map((w, k) => (
        <span key={k} style={{color: start + k === i ? TEAL : INK, margin: "0 8px"}}>{w}</span>
      ))}
    </div>
  );
};

const Scene = ({s, i, frames}) => {
  const frame = useCurrentFrame();
  const clip = media.clips?.[i];
  const Template = TEMPLATES[s.type];
  const wipe = interpolate(frame, [0, 14], [0, 130], clamp);
  return (
    <AbsoluteFill style={{background: BG, color: INK, fontFamily: "Arial, Helvetica, sans-serif",
      clipPath: `polygon(0 0, ${wipe}% 0, ${wipe - 30}% 100%, 0 100%)`}}>
      {clip && (
        <AbsoluteFill style={{transform: `scale(${interpolate(frame, [0, frames], [1.05, 1.15])})`}}>
          <Loop durationInFrames={Math.max(1, Math.floor(clip.seconds * FPS) - 2)}>
            <OffthreadVideo muted startFrom={Math.round((clip.start || 0) * FPS)} src={staticFile(clip.file)}
              style={{width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.7)"}} />
          </Loop>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: s.type === "video" ? "linear-gradient(#05080a22, #05080a22, #05080acc)"
        : clip ? "linear-gradient(#05080acc, #05080a99, #05080aee)"
        : "radial-gradient(circle at 50% 40%, #0d2a2c, #05080a 70%)"}} />
      <AbsoluteFill style={{justifyContent: "center", alignItems: "center", padding: "60px 100px 160px",
        transform: `scale(${interpolate(frame, [0, frames], [1, 1.05])})`}}>
        {s.kicker && <Rise style={{fontSize: 44, letterSpacing: 8, color: TEAL, marginBottom: 30}}>{s.kicker}</Rise>}
        <Template s={s} />
      </AbsoluteFill>
      {s.source && <div style={{position: "absolute", top: 40, right: 50, fontSize: 28, color: MUTED}}>Source: {s.source}</div>}
      {(s.label || s.ai) && <div style={{position: "absolute", top: 40, left: 50, fontSize: 30,
        background: "#000a", padding: "8px 18px"}}>{[s.ai && "AI-generated visual", s.label].filter(Boolean).join(" · ")}</div>}
      <Caption text={s.text} frames={frames} />
    </AbsoluteFill>
  );
};

const Main = () => {
  const {durationInFrames} = useVideoConfig();
  const total = scenes.reduce((a, s) => a + s.text.length, 0);
  let used = 0;
  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile("voice.mp3")} />
      {media.music && <Audio loop volume={0.08} src={staticFile("music.mp3")} />}
      {scenes.map((s, i) => {
        const from = Math.round((used / total) * durationInFrames);
        used += s.text.length;
        const frames = Math.round((used / total) * durationInFrames) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={frames + 14}>
            <Scene s={s} i={i} frames={frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <Composition id="Main" component={Main} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 60}
    calculateMetadata={async () => ({
      durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("voice.mp3"))) * FPS),
    })} />
));
