import React, { useState } from "react";
import HddRigModel from "./HddRigModel";

const stages = [
  {
    name: "Pilot bore",
    description: "The rig pushes rotating drill rods into the ground. A steerable drill head follows the planned path beneath the crossing and surfaces on the far side.",
    legend: "Drill head moving toward the exit",
  },
  {
    name: "Reaming",
    description: "At the exit, the crew replaces the drill head with a reamer. The rig pulls the rotating reamer back through the pilot bore, widening the path for the pipe.",
    legend: "Reamer moving back toward the rig",
  },
  {
    name: "Pipe pullback",
    description: "The pipe is attached behind the reamer with a swivel. The rig pulls the assembly toward the entry, drawing the pipe into the widened bore.",
    legend: "Pipe following the reamer toward the rig",
  },
];

const bore = "M132 124 C190 154 216 252 345 252 H448 C561 252 594 167 660 124";

export default function HddDiagram() {
  const [stage, setStage] = useState(0);
  const active = stages[stage];

  return (
    <section className="hdd-work" aria-labelledby="hdd-work-title">
      <h2 id="hdd-work-title">How horizontal directional drilling works</h2>
      <p>Follow the drill from the entry side of a road crossing to the pipe installation beneath it.</p>
      <div className="hdd-panel">
        <div className="hdd-steps" role="group" aria-label="Drilling stage">
          {stages.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={stage === index}
              onClick={() => setStage(index)}
            >
              {index + 1}. {name}
            </button>
          ))}
        </div>
        <svg className="hdd-cutaway" viewBox="0 0 780 310" role="img" aria-label={active.legend}>
          <defs>
            <marker id="hdd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="#ffe0a3" />
            </marker>
          </defs>
          <rect width="780" height="124" fill="#e6edf0" />
          <path d="M0 124H780V310H0Z" fill="#85634e" />
          <path d="M0 190Q180 210 390 191T780 187V310H0Z" fill="#6c5040" />
          <path d="M0 124H780" stroke="#b29774" strokeWidth="6" />
          <path d="M270 124L299 105H477L512 124Z" fill="#283740" />
          <path d="M322 114H462" stroke="#fff3d5" strokeWidth="2" strokeDasharray="16 12" />
          <text x="390" y="86" textAnchor="middle">Road</text>
          <text x="138" y="29" textAnchor="middle">HDD rig</text>
          <text x="660" y="81" textAnchor="middle">Exit side</text>
          <path d="M660 90V117" stroke="#455867" strokeWidth="2" />
          <g aria-hidden="true">
            <rect x="37" y="104" width="116" height="17" rx="8" fill="#172533" />
            <path d="M53 113H138" stroke="#6a7681" strokeWidth="3" strokeDasharray="7 4" />
            <path d="M48 103V70H99L117 101Z" fill="#e5a338" />
            <path d="M55 71V53H83L94 71Z" fill="#172533" />
            <path d="M67 82L151 113" stroke="#172533" strokeWidth="8" strokeLinecap="round" />
            <path d="M70 79L151 109" stroke="#e5a338" strokeWidth="5" strokeLinecap="round" />
          </g>
          {stage === 0 ? (
            <>
              <path d={bore} fill="none" stroke="#f2c777" strokeWidth="4" strokeDasharray="8 8" />
              <path d="M132 124 C190 154 216 252 345 252 H424" fill="none" stroke="#f8de9b" strokeWidth="6" />
              <path d="M422 244L442 252L422 260Z" fill="#e5a338" />
              <path d="M349 224H435" stroke="#ffe0a3" strokeWidth="4" markerEnd="url(#hdd-arrow)" />
            </>
          ) : (
            <>
              <path d={bore} fill="none" stroke="#302a29" strokeWidth={stage === 1 ? 6 : 22} />
              {stage === 1 && (
                <path d="M410 252H448 C561 252 594 167 660 124" fill="none" stroke="#302a29" strokeWidth="22" />
              )}
              <path d="M132 124 C190 154 216 252 345 252 H410" fill="none" stroke="#f8de9b" strokeWidth="5" />
              {stage === 2 && (
                <path d="M420 252H448 C561 252 594 167 660 124 C690 106 723 115 774 115" fill="none" stroke="#97d1dc" strokeWidth="12" />
              )}
              <path d="M401 252L428 238V266Z" fill="#e5a338" />
              <path d="M438 222H348" stroke="#ffe0a3" strokeWidth="4" markerEnd="url(#hdd-arrow)" />
            </>
          )}
        </svg>
        <div className="hdd-stage-detail">
          <div className="hdd-caption" aria-live="polite" aria-atomic="true">
            <h3>{active.name}</h3>
            <p>{active.description}</p>
          </div>
          <HddRigModel stage={stage} />
        </div>
      </div>
      <p className="hdd-note">Illustrative cross-section. Bore depth and route depend on site conditions.</p>
    </section>
  );
}
