import React, { useEffect, useRef, useState } from "react";

const route = "M120 108 C245 292 555 292 690 108";
const diagrams = [
  "Rig beside the road with three existing utilities below the surface",
  "Planned bore from entry to exit below existing utilities",
  "Pilot bore advancing from the rig toward the exit",
  "Reamer widening the pilot bore toward the rig",
  "Pipe being pulled from the exit toward the rig",
  "Completed pipe beneath the utilities, checked and handed over",
];

function Crossing({ stage }) {
  return (
    <svg className="hdd-cutaway" viewBox="0 0 800 320" role="img" aria-label={diagrams[stage - 1]}>
      <defs>
        <linearGradient id="crossing-sky" x2="0" y2="1">
          <stop stopColor="#d0e4f3" />
          <stop offset="1" stopColor="#e7f1f8" />
        </linearGradient>
      </defs>
      <rect width="800" height="105" fill="url(#crossing-sky)" />
      <rect y="104" width="800" height="14" fill="#54616f" />
      <path d="M0 111H800" stroke="white" strokeWidth="2" strokeDasharray="18 14" />
      <rect y="118" width="800" height="202" fill="#aa8865" />
      <rect y="118" width="800" height="34" fill="#8d6c4d" />
      <g fill="#806245">
        <circle cx="120" cy="250" r="9" />
        <circle cx="330" cy="290" r="8" />
        <circle cx="520" cy="262" r="7" />
        <circle cx="640" cy="280" r="12" />
      </g>
      <text x="40" y="44">Rig</text>
      <rect x="40" y="62" width="82" height="36" rx="5" fill="#e5a338" />
      <path fill="#172533" d="M48 50h38v14H48z M40 98h82v7H40z" />
      <g stroke="#172533" strokeWidth="2">
        <circle cx="360" cy="147" r="6" fill="#de4845" />
        <circle cx="400" cy="140" r="9" fill="#e5a338" />
        <circle cx="440" cy="150" r="7" fill="#3884bf" />
      </g>
      <text x="455" y="144">existing utilities</text>
      {stage > 1 && (
        <>
          <g key={stage} fill="none" stroke="#3b2a19" strokeLinecap="round">
            {stage === 2 && <path d={route} strokeWidth="3" strokeDasharray="8 9" />}
            {stage === 3 && <path className="bore-progress" d={route} pathLength="100" strokeWidth="5" />}
            {stage === 4 && (
              <>
                <path d={route} strokeWidth="5" />
                <path className="bore-progress pullback" d={route} pathLength="100" strokeWidth="26" />
              </>
            )}
            {stage >= 5 && (
              <>
                <path d={route} strokeWidth="26" opacity=".35" />
                <path className={stage === 5 ? "bore-progress pullback" : undefined}
                  d={route} pathLength="100" stroke="#e5a338" strokeWidth="7" />
              </>
            )}
          </g>
          <path d="M120 90v18 M690 90v18" stroke="#df4846" strokeWidth="4" />
          <text x="130" y="84">Entry</text>
          <text x="690" y="82" textAnchor="middle">Exit</text>
        </>
      )}
      {stage === 6 && (
        <g>
          <text x="650" y="40" textAnchor="end">Handed over</text>
          <circle cx="690" cy="34" r="20" fill="#2c9f5b" />
          <path d="M680 34l8 8 13-16" stroke="white" strokeWidth="5" fill="none" />
        </g>
      )}
    </svg>
  );
}

export default function HddDiagram({ stages }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visible, setVisible] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const panel = useRef(null);
  const running = visible && playing;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((index + 1) % stages.length), 9000);
    return () => window.clearTimeout(timer);
  }, [index, running, stages.length]);

  function selectStage(next) {
    setShowComplete(!playing);
    setIndex((next + stages.length) % stages.length);
  }

  function handleKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + stages.length) % stages.length;
    selectStage(next);
    const buttons = event.target.closest(".hdd-steps");
    if (buttons) buttons.children[next].focus();
  }

  return (
    <section className="hdd-work" aria-labelledby="hdd-work-title" id="hdd-crossing">
      <small>Interactive</small>
      <h2 id="hdd-work-title">How an HDD crossing is planned and executed</h2>
      <p>Step through the six stages. Use the buttons, the arrow keys, or let it play.</p>
      <div className="hdd-panel" ref={panel} onKeyDown={handleKey} data-running={running} data-complete={showComplete}>
        <div className="hdd-steps" role="group" aria-label="Crossing stages">
          {stages.map(({ title }, i) => (
            <button key={title} aria-pressed={index === i} onClick={() => selectStage(i)}>
              Stage {i + 1}
            </button>
          ))}
        </div>
        <Crossing stage={index + 1} />
        <div className="hdd-caption">
          <div aria-live={playing ? "off" : "polite"}>
            <small>Stage {index + 1} of {stages.length}</small>
            <h3>{stages[index].title}</h3>
            <p>{stages[index].description}</p>
          </div>
          <div className="hdd-controls">
            <button onClick={() => selectStage(index - 1)}>Previous</button>
            <button className="hdd-next" onClick={() => selectStage(index + 1)}>Next stage</button>
            <button onClick={() => {
              setShowComplete(false);
              setPlaying(value => !value);
            }}>{playing ? "Pause" : "Play"}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
