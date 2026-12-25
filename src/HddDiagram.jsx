import React, { useEffect, useRef, useState } from "react";

const route = "M120 108 C245 292 555 292 690 108";
const returnRoute = "M690 108 C555 292 245 292 120 108";
const diagrams = [
  "Rig beside the road with three existing utilities below the surface",
  "Planned bore from entry to exit below existing utilities",
  "Pilot bore advancing from the rig toward the exit",
  "Backreamer widening the pilot bore from the exit toward the entry rig",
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
      <path fill="#bdd1d8" d="M190 105V70H230V60H262V95H280V81H315V105ZM500 105V78H528V48H570V105ZM727 105V56H765V80H800V105Z" />
      <rect y="104" width="800" height="216" fill="#d6b489" />
      <path fill="#bc9368" d="M0 174Q138 142 297 184T604 180T800 160V320H0Z" />
      <path fill="#a98059" d="M0 255Q144 209 296 265T648 244T800 242V320H0Z" />
      <path fill="#956e4f" d="M0 287Q149 255 304 296T644 286T800 274V320H0Z" />
      <rect y="104" width="800" height="9" fill="#777769" />
      <rect x="226" y="103" width="366" height="17" fill="#4c5966" />
      <path d="M233 111H585" stroke="white" strokeWidth="2" strokeDasharray="17 13" />
      <g fill="#384857">
        <path d="M367 96V84L385 81L399 67H427L443 80L457 84V96Z" />
        <path d="M391 80L401 70H410V80ZM414 70H425L437 80H414Z" fill="#e7f1f8" />
        {[385,440].map(x => <circle key={x} cx={x} cy="96" r="7" stroke="#202e39" strokeWidth="4" fill="#98a9b5" />)}
      </g>
      <text x="62" y="30" textAnchor="middle">Rig</text>
      <g fill="#172533">
        <rect x="14" y="89" width="87" height="15" rx="7" />
        {[24,41,58,75,92].map(x => <circle key={x} cx={x} cy="96.5" r="4.8" fill="#687988" />)}
        <path d="M11 87V67H15V46H12V40H53V45H49V67H64L89 84V90H11Z" />
        <path fill="#ffc347" d="M9 39H54V45H9ZM10 65H65L80 85H10Z" />
        <path fill="#9fb8c6" d="M19 46H45V64H19Z" />
        <path d="M25 71V80M30 71V80M35 71V80" stroke="#172533" strokeWidth="2" />
        <path d="M61 50L112 94" stroke="#172533" strokeWidth="12" />
        <path d="M67 55L120 108" stroke="#495663" strokeWidth="4" />
        <path d="M55 42L79 61L70 72L48 54Z" fill="#eba22b" />
      </g>
      <g stroke="#172533" strokeWidth="2">
        <circle cx="360" cy="147" r="6" fill="#de4845" />
        <circle cx="400" cy="140" r="9" fill="#e5a338" />
        <circle cx="440" cy="150" r="7" fill="#3884bf" />
      </g>
      <text x="400" y="190" textAnchor="middle">Existing utilities</text>
      {stage >= 3 && stage <= 5 && (
        <g>
          <text x="405" y="289" textAnchor="middle">{["Pilot bore", "Backreaming", "Pullback"][stage - 3]}</text>
          <path transform={stage === 3 ? "translate(487 282)" : "translate(323 282) scale(-1 1)"}
            d="M0 0H68M58 -7L68 0L58 7" stroke="#172533" strokeWidth="3" fill="none" />
        </g>
      )}
      {stage > 1 && (
        <>
          <g key={stage} fill="none" stroke="#3b2a19" strokeLinecap="round">
            {stage === 2 && <path d={route} strokeWidth="3" strokeDasharray="8 9" />}
            {stage === 3 && <path className="bore-progress" d={route} pathLength="100" strokeWidth="5" />}
            {stage === 4 && (
              <>
                <path d={route} strokeWidth="5" />
                <path className="bore-progress" d={returnRoute} pathLength="100" strokeWidth="26" />
              </>
            )}
            {stage >= 5 && (
              <>
                <path d={route} strokeWidth="26" opacity=".35" />
                <path className={stage === 5 ? "bore-progress" : undefined}
                  d={returnRoute} pathLength="100" stroke="#e5a338" strokeWidth="7" />
              </>
            )}
          </g>
          <path d="M120 90v18 M690 90v18" stroke="#df4846" strokeWidth="4" />
          <text x="136" y="84">Entry</text>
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

      <div className="hdd-panel" ref={panel} onKeyDown={handleKey} data-running={running} data-complete={showComplete}>
        <div className="hdd-steps" role="group" aria-label="Crossing stages">
          {stages.map(({ title }, i) => (
            <button key={title} aria-pressed={index === i} onClick={() => selectStage(i)}>
              Stage {i + 1}
            </button>
          ))}
        </div>
        <div className="crossing-media">
          <Crossing stage={index + 1} />
          <figure>
            <img src={"/images/field/" + stages[index].photo + ".webp"} alt={stages[index].caption}
              loading="lazy" style={{ objectPosition: stages[index].position }} />
            <figcaption>{stages[index].caption}</figcaption>
          </figure>
        </div>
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
      <div className="hdd-checks" aria-labelledby="hdd-checks-title">
        <h3 id="hdd-checks-title">Planning checks for each crossing</h3>
        <div>
          <article>
            <h4>Utility records</h4>
            <p>Review available utility records and confirm buried services before drilling.</p>
          </article>
          <article>
            <h4>Entry, exit and clearances</h4>
            <p>Set the crossing points and check clearances and pipe bend limits.</p>
          </article>
          <article>
            <h4>Access and drilling fluid</h4>
            <p>Assess access on both sides and plan how drilling fluid will be managed.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
