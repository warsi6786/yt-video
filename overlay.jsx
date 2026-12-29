import React from "react";
import {
  AbsoluteFill, Audio, Composition, Sequence, registerRoot,
  spring, staticFile, useCurrentFrame, useVideoConfig, interpolate
} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import {geoAlbersUsa, geoPath} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "us-atlas/states-10m.json";
import scenes from "./overlay.json";

const BG = "#05090D";
const TEAL = "#20D6C2";
const Y = "#FFD400";
const D = "#101418";
const W = "#FFFFFF";
const GREY = "#AAB2BC";
const RED = "#FF4545";
const BLUE = "#48A9FF";

const states = feature(atlas, atlas.objects.states);
const path = geoPath(geoAlbersUsa().fitSize([1100, 580], states));

const themes = {
  dark: {bg:D, fg:W, accent:Y},
  light: {bg:W, fg:D, accent:"#D69E00"},
  yellow: {bg:Y, fg:D, accent:W},
  red: {bg:"#260D10", fg:W, accent:RED},
  minimal: {bg:"#080808", fg:W, accent:W}
};

const useP = (delay=0) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({
    frame:f-delay, fps,
    config:{damping:200, stiffness:100}
  });
};

const Panel = ({children, skin="dark", style={}}) => {
  const th = themes[skin] || themes.dark;
  return (
    <div style={{
      background: skin === "dark"
        ? "linear-gradient(145deg, rgba(18,31,38,0.97), rgba(5,11,16,0.98))"
        : th.bg,
      color:th.fg,
      borderTop:`5px solid ${th.accent}`,
      borderLeft:`1px solid ${skin === "dark" ? "#31505A" : th.accent}`,
      borderRight:`1px solid ${skin === "dark" ? "#203640" : th.accent}`,
      borderBottom:`1px solid ${skin === "dark" ? "#203640" : th.accent}`,
      borderRadius:12, padding:"42px 58px",
      maxWidth:1600, textAlign:"center",
      boxShadow:"0 28px 90px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.07)",
      position:"relative",
      ...style
    }}>
      {children}
    </div>
  );
};

const Enter = ({children, delay=0, style={}}) => {
  const p=useP(delay);
  return (
    <div style={{
      transform:`translateY(${(1-p)*100}px) scale(${0.94+p*0.06})`,
      ...style
    }}>
      {children}
    </div>
  );
};

const Small = ({children}) => (
  <div style={{
    fontSize:34, color:GREY, marginTop:16,
    fontWeight:500
  }}>{children}</div>
);

const Label = ({children, skin="dark"}) => (
  <div style={{
    fontSize:28, fontWeight:900, letterSpacing:5,
    color:(themes[skin]||themes.dark).accent,
    textTransform:"uppercase", marginBottom:22
  }}>{children}</div>
);

// 01 - BIG STATISTICS
const Big = s => (
  <Panel skin={s.skin}>
    {s.label && <Label skin={s.skin}>{s.label}</Label>}
    <Enter>
      <div style={{
        fontSize:210,fontWeight:950,
        color:(themes[s.skin]||themes.dark).accent,
        lineHeight:1.1
      }}>{s.a}</div>
    </Enter>
    <div style={{fontSize:62,fontWeight:850}}>{s.b}</div>
    {s.c && <Small>{s.c}</Small>}
  </Panel>
);

// 02 - HEADLINE
const Headline = s => {
  const f=useCurrentFrame();
  const p=spring({frame:f,fps:30,config:{damping:18,stiffness:75}});
  return (
    <div style={{
      width:1450,background:"#F4F5F2",color:"#101719",
      padding:"65px 85px",borderRadius:18,
      borderTop:"7px solid #24766F",
      boxShadow:"0 35px 100px rgba(0,0,0,.55)",
      transform:`translateY(${(1-p)*45}px) scale(${.97+p*.03})`
    }}>
      <div style={{fontSize:27,color:"#24766F",fontWeight:900,letterSpacing:2}}>
        {s.publisher||s.c||"FINANCIAL NEWS"}
        {s.date ? ` • ${s.date}` : ""}
      </div>
      <div style={{height:2,background:"#C8CECA",margin:"25px 0"}}/>
      <div style={{
        fontFamily:"Georgia,serif",fontSize:91,fontWeight:900,
        lineHeight:1.12,letterSpacing:-2,overflowWrap:"anywhere"
      }}>{s.a}</div>
      {s.b && <div style={{fontSize:38,lineHeight:1.4,marginTop:28,color:"#414B4B"}}>{s.b}</div>}
      <div style={{
        marginTop:38,borderTop:"1px solid #C8CECA",
        paddingTop:18,fontSize:20,color:"#64716E",
        fontWeight:800,letterSpacing:3
      }}>SPECIAL REPORT / UNITED STATES</div>
    </div>
  );
};

// 03 - LOWER THIRD
const Lower = s => (
  <div style={{
    position:"absolute",left:90,bottom:85
  }}>
    <Panel skin={s.skin||"dark"} style={{
      borderTop:0,borderLeft:`15px solid ${Y}`,
      borderRadius:5,textAlign:"left",
      padding:"30px 55px",minWidth:650
    }}>
      <div style={{fontSize:64,fontWeight:950}}>{s.a}</div>
      {s.b && <Small>{s.b}</Small>}
    </Panel>
  </div>
);

// 04 - CINEMATIC QUOTE
const Quote = s => (
  <Panel skin={s.skin||"dark"} style={{padding:"65px 95px"}}>
    <div style={{
      fontSize:105,color:Y,fontFamily:"Georgia",
      lineHeight:0.8
    }}>“</div>
    <div style={{
      fontSize:78,fontWeight:900,
      lineHeight:1.3,maxWidth:1400
    }}>{s.a}</div>
    {s.b && <Small>{s.b}</Small>}
  </Panel>
);

// 05 - LIST
const List = s => (
  <div style={{width:1350,display:"flex",
    flexDirection:"column",gap:18}}>
    {s.a && <Panel skin={s.skin} style={{
      textAlign:"left",padding:"25px 45px"
    }}>
      <div style={{fontSize:55,fontWeight:950}}>{s.a}</div>
    </Panel>}
    {(s.items||[]).map((x,i)=>(
      <Enter key={i} delay={i*9}>
        <Panel skin={s.skin} style={{
          textAlign:"left",padding:"23px 42px",
          borderTop:0,borderLeft:`12px solid ${Y}`,
          fontSize:48,fontWeight:800
        }}>
          <span style={{color:Y,marginRight:25}}>
            0{i+1}
          </span>{x}
        </Panel>
      </Enter>
    ))}
  </div>
);

// 06 - CARDS
const Cards = s => (
  <div style={{
    display:"flex",gap:25,alignItems:"stretch"
  }}>
    {(s.items||[]).map((x,i)=>{
      const item=typeof x==="string"?{title:x}:x;
      return (
        <Enter key={i} delay={i*10}>
          <Panel skin={s.skin} style={{
            width:460,minHeight:340,
            padding:"38px 30px",
            display:"flex",flexDirection:"column",
            justifyContent:"center"
          }}>
            <div style={{fontSize:95,fontWeight:950,color:Y}}>
              {item.number||String(i+1).padStart(2,"0")}
            </div>
            <div style={{fontSize:43,fontWeight:900}}>
              {item.title}
            </div>
            {item.text && <Small>{item.text}</Small>}
          </Panel>
        </Enter>
      );
    })}
  </div>
);

// 07 - VERSUS
const Versus = s => (
  <div style={{display:"flex",gap:35}}>
    {(s.items||[]).map(([label,value],i)=>(
      <Enter key={i} delay={i*15}>
        <Panel skin={s.skin} style={{width:740,padding:55}}>
          <Label>{label}</Label>
          <div style={{
            fontSize:145,fontWeight:950,
            color:i?Y:W
          }}>{value}</div>
          <Small>{s.c}</Small>
        </Panel>
      </Enter>
    ))}
  </div>
);

// 08 - TIMELINE
const Timeline = s => {
  const f=useCurrentFrame();
  return (
    <Panel skin={s.skin} style={{width:1500}}>
      {s.a && <Label>{s.a}</Label>}
      <div style={{display:"flex",gap:0,alignItems:"flex-start"}}>
        {(s.items||[]).map((item,i)=>(
          <div key={i} style={{
            flex:1,textAlign:"center",padding:15
          }}>
            <div style={{
              fontSize:50,fontWeight:950,color:Y
            }}>{item.year||item[0]}</div>
            <div style={{
              height:12,background:Y,margin:"25px 0",
              transform:`scaleX(${Math.min(1,Math.max(0,(f-i*12)/20))})`
            }}/>
            <div style={{fontSize:32,fontWeight:750}}>
              {item.text||item[1]}
            </div>
          </div>
        ))}
      </div>
      {s.c && <Small>{s.c}</Small>}
    </Panel>
  );
};

// 09 - ANIMATED BAR CHART
const Chart = s => {
  const f=useCurrentFrame();
  const items=s.items||[];
  const max=Math.max(1,...items.map(x=>Number(x.value)||0));
  return (
    <Panel skin={s.skin} style={{width:1450}}>
      {s.a && <Label>{s.a}</Label>}
      <div style={{display:"flex",flexDirection:"column",gap:28}}>
        {items.map((x,i)=>{
          const width=interpolate(
            f-i*8,[0,30],[0,(Number(x.value)/max)*100],
            {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
          );
          return (
            <div key={i} style={{
              display:"flex",alignItems:"center",gap:25
            }}>
              <div style={{
                width:270,fontSize:32,
                fontWeight:800,textAlign:"right"
              }}>{x.label}</div>
              <div style={{
                flex:1,height:55,background:"#303840",
                overflow:"hidden"
              }}>
                <div style={{
                  height:"100%",width:`${width}%`,
                  background:i===0?W:Y
                }}/>
              </div>
              <div style={{
                width:180,fontSize:36,
                fontWeight:950,color:Y
              }}>{x.value}{s.suffix||""}</div>
            </div>
          );
        })}
      </div>
      {s.c && <Small>{s.c}</Small>}
    </Panel>
  );
};

// 10 - PROGRESS
const Progress = s => {
  const f=useCurrentFrame();
  const value=Number(s.value)||0;
  const p=interpolate(f,[0,35],[0,value],{
    extrapolateRight:"clamp"
  });
  return (
    <Panel skin={s.skin} style={{width:1300}}>
      <Label>{s.a}</Label>
      <div style={{fontSize:145,fontWeight:950,color:Y}}>
        {Math.round(p)}%
      </div>
      <div style={{
        height:45,background:"#343A40",
        marginTop:25,overflow:"hidden"
      }}>
        <div style={{
          height:"100%",width:`${p}%`,background:Y
        }}/>
      </div>
      {s.b && <Small>{s.b}</Small>}
    </Panel>
  );
};

// 11 - COUNTER
const Counter = s => {
  const f=useCurrentFrame();
  const n=interpolate(f,[0,45],[0,Number(s.value)||0],{
    extrapolateRight:"clamp"
  });
  return (
    <Panel skin={s.skin}>
      <Label>{s.b}</Label>
      <div style={{fontSize:190,fontWeight:950,color:Y}}>
        {s.prefix||""}{Math.round(n).toLocaleString("en-US")}{s.suffix||""}
      </div>
      {s.c && <Small>{s.c}</Small>}
    </Panel>
  );
};

// 12 - SOURCE / RESEARCH
const Source = s => (
  <Panel skin="minimal" style={{
    borderTop:0,borderLeft:`12px solid ${Y}`,
    textAlign:"left",width:1250
  }}>
    <Label>DATA SOURCE</Label>
    <div style={{fontSize:70,fontWeight:950}}>{s.a}</div>
    {s.b && <Small>{s.b}</Small>}
    {s.c && <div style={{
      fontSize:28,color:Y,marginTop:35
    }}>{s.c}</div>}
  </Panel>
);

// 13 - CHAPTER TRANSITION
const Section = s => (
  <div style={{textAlign:"center",width:1500}}>
    <div style={{
      fontSize:32,fontWeight:900,
      color:Y,letterSpacing:12,marginBottom:35
    }}>{s.b||"THE BIG QUESTION"}</div>
    <div style={{
      fontSize:120,fontWeight:950,
      color:W,lineHeight:1.12
    }}>{s.a}</div>
    <div style={{
      width:500,height:12,background:Y,
      margin:"45px auto"
    }}/>
    {s.c && <Small>{s.c}</Small>}
  </div>
);

// 14 - WARNING
const Warning = s => (
  <Panel skin="red" style={{
    borderTop:0,borderLeft:`18px solid ${RED}`,
    width:1350,padding:65
  }}>
    <div style={{fontSize:35,color:RED,fontWeight:950}}>
      {s.b||"WARNING"}
    </div>
    <div style={{fontSize:88,fontWeight:950,marginTop:25}}>
      {s.a}
    </div>
    {s.c && <Small>{s.c}</Small>}
  </Panel>
);

// 15 - USA MAP
const UsMap = s => (
  <Panel skin={s.skin}>
    <svg width={1100} height={580} viewBox="0 0 1100 580">
      {states.features.map(f=>(
        <path key={f.id} d={path(f)||""}
          fill={Y} stroke={D} strokeWidth={2}/>
      ))}
    </svg>
    <div style={{fontSize:70,fontWeight:950}}>{s.a}</div>
    {s.c && <Small>{s.c}</Small>}
  </Panel>
);


// AUTOMATIC CINEMATIC NEWS TEMPLATES

const BreakingNews = ({s}) => (
  <Panel skin="dark" style={{width:1500,textAlign:"left",padding:65,borderTop:`10px solid ${RED}`}}>
    <div style={{background:RED,color:W,display:"inline-block",padding:"12px 25px",fontSize:28,fontWeight:950,letterSpacing:5}}>BREAKING NEWS</div>
    <div style={{fontSize:100,fontWeight:950,lineHeight:1.1,marginTop:35}}>{s.a}</div>
    {s.b && <Small>{s.b}</Small>}
    <div style={{marginTop:35,color:Y,fontSize:25,fontWeight:900}}>UNITED STATES • HOUSING REPORT</div>
  </Panel>
);

const Newspaper = ({s}) => (
  <div style={{width:1450,background:"#E8E3D6",color:"#151515",padding:65,boxShadow:"0 30px 90px #000"}}>
    <div style={{fontFamily:"Georgia",fontSize:35,fontWeight:900,textAlign:"center",borderBottom:"5px solid #171717",paddingBottom:18}}>THE DAILY ECONOMY</div>
    <div style={{fontSize:24,letterSpacing:6,marginTop:22}}>SPECIAL REPORT • UNITED STATES</div>
    <div style={{fontFamily:"Georgia",fontSize:95,fontWeight:950,lineHeight:1.05,marginTop:35}}>{s.a}</div>
    <div style={{height:8,background:"#171717",margin:"30px 0"}}/>
    <div style={{fontSize:39,fontWeight:700}}>{s.b}</div>
    {s.c && <div style={{fontSize:25,marginTop:25}}>{s.c}</div>}
  </div>
);

const DocumentHighlight = ({s}) => {
  const f=useCurrentFrame();
  const width=interpolate(f,[5,38],[0,100],{
    extrapolateLeft:"clamp",extrapolateRight:"clamp"
  });
  const zoom=interpolate(f,[0,12,45],[1,1.025,1.09],{
    extrapolateRight:"clamp"
  });

  const sentence=s.mark||s.a||"Important finding from the official report.";

  return (
    <div style={{
      width:1450,transform:`scale(${zoom})`,
      transformOrigin:"center center"
    }}>
      <div style={{
        background:"#EAECE8",color:"#17201F",
        padding:"65px 90px",minHeight:570,
        boxShadow:"0 35px 100px rgba(0,0,0,.6)",
        borderTop:"8px solid #24766F",
        fontFamily:"Georgia,serif"
      }}>
        <div style={{fontSize:27,fontWeight:900,letterSpacing:2,color:"#24766F"}}>
          {s.publisher||s.source||"OFFICIAL REPORT"}
        </div>
        <div style={{fontSize:20,color:"#68716D",marginTop:12}}>
          {s.date||"RESEARCH DOCUMENT"}
        </div>
        <div style={{height:2,background:"#B9C1BB",margin:"28px 0"}}/>
        <div style={{fontSize:43,fontWeight:900,lineHeight:1.25,marginBottom:30}}>
          {s.heading||"Key Findings and Market Analysis"}
        </div>
        <div style={{height:13,background:"#C7CEC9",width:"94%",marginBottom:17}}/>
        <div style={{height:13,background:"#C7CEC9",width:"87%",marginBottom:30}}/>
        <div style={{
          position:"relative",fontSize:39,fontWeight:700,
          lineHeight:1.45,padding:"12px 15px",overflowWrap:"anywhere"
        }}>
          <div style={{
            position:"absolute",left:0,top:0,height:"100%",
            width:`${width}%`,background:"rgba(255,212,0,.78)",zIndex:0
          }}/>
          <span style={{position:"relative",zIndex:1}}>{sentence}</span>
        </div>
        <div style={{height:13,background:"#C7CEC9",width:"92%",marginTop:28,marginBottom:17}}/>
        <div style={{height:13,background:"#C7CEC9",width:"85%",marginBottom:17}}/>
        <div style={{height:13,background:"#C7CEC9",width:"72%"}}/>
        <div style={{
          marginTop:35,borderTop:"2px solid #AEB8B1",
          paddingTop:16,fontSize:19,color:"#68716D",letterSpacing:2
        }}>SOURCE DOCUMENT • HIGHLIGHTED EXTRACT</div>
      </div>
    </div>
  );
};

const Ticker = ({s}) => (
  <div style={{width:1500}}>
    <Panel skin="dark" style={{textAlign:"left",padding:55}}>
      <div style={{fontSize:27,color:Y,fontWeight:950,letterSpacing:5}}>MARKET WATCH / LIVE UPDATE</div>
      <div style={{fontSize:88,fontWeight:950,lineHeight:1.12,marginTop:25}}>{s.a}</div>
      {s.b && <Small>{s.b}</Small>}
    </Panel>
    <div style={{background:Y,color:D,overflow:"hidden",padding:18,marginTop:12,fontSize:27,fontWeight:950,letterSpacing:3}}>
      US HOUSING • MARKET UPDATE • ECONOMIC ANALYSIS • US HOUSING • MARKET UPDATE
    </div>
  </div>
);

const Evidence = ({s}) => (
  <Panel skin="dark" style={{width:1350,textAlign:"left",padding:65,borderLeft:`12px solid ${Y}`}}>
    <div style={{fontSize:25,color:Y,fontWeight:950,letterSpacing:5}}>INVESTIGATION / EVIDENCE FILE</div>
    <div style={{fontSize:85,fontWeight:950,marginTop:25}}>{s.a}</div>
    {s.b && <Small>{s.b}</Small>}
    {s.c && <div style={{fontSize:27,color:Y,marginTop:35}}>SOURCE: {s.c}</div>}
    <div style={{marginTop:40,borderTop:"1px solid #42535A",paddingTop:20,color:GREY,fontSize:22}}>DOCUMENTED FINDING • VERIFIED SOURCE MATERIAL</div>
  </Panel>
);

const SplitCompare = ({s}) => (
  <div style={{display:"flex",gap:8,width:1500}}>
    {(s.items||[{title:"BEFORE",text:s.a},{title:"AFTER",text:s.b}]).slice(0,2).map((x,i)=>(
      <Panel key={i} skin="dark" style={{width:740,minHeight:420,display:"flex",flexDirection:"column",justifyContent:"center"}}>
        <Label>{x.title||x.label||(i?"AFTER":"BEFORE")}</Label>
        <div style={{fontSize:65,fontWeight:950,color:i?Y:W}}>{x.text||x.value||""}</div>
      </Panel>
    ))}
  </div>
);

const ReportCard = ({s}) => (
  <Panel skin="minimal" style={{width:1300,textAlign:"left",padding:65,borderLeft:`12px solid ${TEAL}`}}>
    <Label>RESEARCH BRIEFING</Label>
    <div style={{fontSize:82,fontWeight:950}}>{s.a}</div>
    {s.b && <Small>{s.b}</Small>}
    {s.c && <div style={{fontSize:25,color:Y,marginTop:30}}>{s.c}</div>}
  </Panel>
);

const autoTemplate = (s) => {
  const raw = [s.t,s.type,s.a,s.b,s.c,s.text,s.headline,s.kicker,s.publisher,s.source,
    ...(Array.isArray(s.items)?s.items.map(x=>typeof x==="string"?x:JSON.stringify(x)):[])
  ].filter(Boolean).join(" ").toLowerCase();

  const explicit = String(s.t||"").toLowerCase();
  const type = String(s.type||"").toLowerCase();

  let t = explicit;
  if (!t || !T[t]) {
    if (/document|report|official|highlight|evidence|study|research/.test(raw)) t="document";
    else if (/breaking|alert|urgent|crisis/.test(raw)) t="breaking";
    else if (/newspaper|headline|press/.test(raw)) t="newspaper";
    else if (/before|after|versus|compared|comparison/.test(raw)) t="split";
    else if (/ticker|market update|live update/.test(raw)) t="ticker";
    else if (/source|publisher|citation/.test(raw)) t="evidence";
    else if (/timeline|year|history/.test(raw)) t="timeline";
    else if (/map|region|state|location/.test(raw) || type==="map") t="map";
    else if (/percent|percentage|rate|share/.test(raw)) t="progress";
    else if (/million|billion|dollar|price|cost|sales|age/.test(raw)) t="counter";
    else if (/quote|said|according to/.test(raw)) t="quote";
    else t="headline";
  }

  const a = s.a || s.big || s.headline || s.title || s.text || s.kicker || "MARKET ANALYSIS";
  const b = s.b || s.sub || s.text || s.publisher || s.source || "";
  const c = s.c || s.date || s.mark || "";
  const items = s.items || s.cards || [];

  return {...s,t,a,b,c,items,label:s.label||s.kicker||s.publisher||""};
};

const T = {
  big:Big,
  headline:Headline,
  lower:Lower,
  quote:Quote,
  list:List,
  cards:Cards,
  versus:Versus,
  timeline:Timeline,
  chart:Chart,
  progress:Progress,
  counter:Counter,
  source:Source,
  section:Section,
  warning:Warning,
  map:UsMap,
  breaking:BreakingNews,
  newspaper:Newspaper,
  document:DocumentHighlight,
  ticker:Ticker,
  evidence:Evidence,
  split:SplitCompare,
  report:ReportCard
};

const Scene = ({s,frames,index}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=spring({frame,fps,config:{damping:18,stiffness:75}});
  const exit=interpolate(frame,[Math.max(0,frames-14),frames],[0,1],
    {extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const scene=autoTemplate(s);
  const View=T[scene.t]||Quote;
  const drift=Math.sin(frame/42)*18;

  return (
    <AbsoluteFill style={{
      justifyContent:"center",alignItems:"center",
      opacity:1-exit*0.18,
      transform:`translateY(${(1-enter)*34+exit*32}px) scale(${1.025-exit*0.025})`,
      fontFamily:"Arial, Helvetica, sans-serif",overflow:"hidden"
    }}>
      <AbsoluteFill style={{
        background:"radial-gradient(ellipse at 50% 43%, rgba(20,76,82,0.34), transparent 57%), linear-gradient(135deg,#071016,#030609 72%)"
      }}/>
      <AbsoluteFill style={{
        opacity:0.16,
        backgroundImage:"linear-gradient(rgba(80,150,160,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(80,150,160,.18) 1px, transparent 1px)",
        backgroundSize:"72px 72px",
        transform:`perspective(900px) rotateX(9deg) translateY(${drift}px) scale(1.12)`
      }}/>
      <div style={{
        position:"absolute",top:54,left:72,right:72,height:2,
        background:"linear-gradient(90deg,transparent,#1B6B70 20%,#FFD400 50%,#1B6B70 80%,transparent)",
        opacity:0.75
      }}/>
      <div style={{position:"absolute",left:72,top:78,fontSize:20,color:"#7D9A9E",fontWeight:800,letterSpacing:5}}>
        THE HOUSING FILE <span style={{color:Y}}> / </span> UNITED STATES
      </div>
      <div style={{position:"absolute",right:72,top:78,fontSize:20,color:"#7D9A9E",fontWeight:800,letterSpacing:3}}>
        {String(index+1).padStart(2,"0")} <span style={{color:Y}}>—</span> 55
      </div>
      <div style={{position:"absolute",left:72,right:72,bottom:54,height:2,background:"linear-gradient(90deg,transparent,#24434A,transparent)"}}/>
      <div style={{position:"absolute",bottom:72,left:76,fontSize:18,color:"#60777D",letterSpacing:3,fontWeight:700}}>
        MARKET ANALYSIS <span style={{color:Y}}>•</span> 2026
      </div>
      <div style={{position:"absolute",bottom:70,right:76,width:120,height:5,background:"#1C3038",borderRadius:8,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${Math.min(100,(frame/Math.max(1,frames))*100)}%`,background:Y}}/>
      </div>
      <View s={scene}/>
      <AbsoluteFill style={{
        background:"linear-gradient(90deg,rgba(0,0,0,.18),transparent 12%,transparent 88%,rgba(0,0,0,.18))",
        boxShadow:"inset 0 0 100px rgba(0,0,0,.28)"
      }}/>
    </AbsoluteFill>
  );
};

const Main = () => {
  const {durationInFrames}=useVideoConfig();
  const total=scenes.reduce((n,s)=>n+(Number(s.w)||1),0);
  let used=0;

  return (
    <AbsoluteFill style={{background:BG,color:W}}>
      <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 50%,#10252A 0%,#071016 52%,#020406 100%)"}}/>
      <Audio src={staticFile("voice.mp3")}/>
      {scenes.map((s,i)=>{
        const from=Math.round(used/total*durationInFrames);
        used+=Number(s.w)||1;
        const end=Math.round(used/total*durationInFrames);
        const frames=Math.max(1,end-from);
        return (
          <Sequence key={i} from={from} durationInFrames={frames}>
            <Scene s={s} frames={frames} index={i}/>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <Composition
    id="Main"
    component={Main}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={1800}
    calculateMetadata={async()=>{
      const duration=await getAudioDurationInSeconds(
        staticFile("voice.mp3")
      );
      return {durationInFrames:Math.ceil(duration*30)};
    }}
  />
));
