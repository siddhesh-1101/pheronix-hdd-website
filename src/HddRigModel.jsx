import React, { useEffect, useRef, useState } from "react";

const amber = ["#e6a332", "#bc7619", "#ffd67d"];
const steel = ["#435765", "#283b48", "#647a87"];
const rubber = ["#2b343b", "#17222b", "#4b5964"];

function rigFaces(angle, stage) {
  const yaw = angle * Math.PI / 180;
  const faces = [];
  function project([x, y, z]) {
    const depth = x * Math.sin(yaw) + z * Math.cos(yaw);
    return [197 + 43 * (x * Math.cos(yaw) - z * Math.sin(yaw)), 159 - 43 * (y * 0.87 - depth * 0.5), depth * 0.87 + y * 0.5];
  }
  function box(x, y, z, width, height, depth, colors, slope = 0) {
    const vertices = [
      [0,0,0], [1,0,0], [1,1,0], [0,1,0],
      [0,0,1], [1,0,1], [1,1,1], [0,1,1],
    ].map(([a,b,c]) => project([x+a*width, y+b*height+a*slope, z+c*depth]));
    [[0,1,2,3], [5,4,7,6], [4,0,3,7], [1,5,6,2], [3,2,6,7], [4,5,1,0]].forEach((face, index) => {
      const points = face.map(vertex => vertices[vertex]);
      faces.push({ points, fill: colors[index === 4 ? 2 : index < 2 ? 0 : 1], depth: points.reduce((sum, point) => sum + point[2], 0) / 4 });
    });
  }

  for (const z of [-0.92, 0.49]) {
    box(-2.35, 0, z, 4.05, 0.44, 0.43, rubber);
    for (let i = 0; i < 13; i++) {
      box(-2.28 + i * 0.31, 0.42, z - 0.034, 0.09, 0.065, 0.5, rubber);
    }
  }
  box(-2.3, 0.47, -0.91, 4.08, 0.29, 1.82, steel);
  box(-2.26, 0.78, -0.79, 1.22, 0.94, 1.57, amber);
  box(-1.07, 0.78, -0.78, 0.92, 1.47, 0.89, amber);
  const glass = ["#668392", "#405963", "#9ab2ba"];
  box(-0.96, 1.47, 0.115, 0.64, 0.57, 0.03, glass);
  box(-0.145, 1.47, -0.7, 0.03, 0.57, 0.72, glass);
  box(-1.14, 2.23, -0.85, 1.03, 0.13, 1.05, steel);
  box(-1.8, 1.52, 0.24, 4.18, 0.24, 0.31, steel, -1.07);
  box(-1.74, 1.76, 0.37, 4.08, 0.08, 0.1, amber, -1.045);
  box(-0.38, 1.37, 0.2, 0.6, 0.31, 0.4, amber, -0.15);
  box(1.94, 0.1, 0.18, 0.26, 0.68, 0.55, steel);
  box(1.85, 0.04, 0.07, 0.55, 0.1, 0.8, steel);
  box(2.28, 0.46, 0.37, 1.05, 0.095, 0.095, steel, -0.27);
  if (stage > 0) box(3.12, 0.16, 0.25, 0.45, 0.29, 0.33, amber, -0.11);
  if (stage === 2) box(3.57, 0.09, 0.29, 0.73, 0.17, 0.23, glass, -0.08);

  return faces.sort((a, b) => a.depth - b.depth);
}

export default function HddRigModel({ stage }) {
  const canvas = useRef(null);
  const [angle, setAngle] = useState(-32);
  useEffect(() => {
    const context = canvas.current.getContext("2d");
    if (!context) return;
    context.setTransform(2, 0, 0, 2, 0, 0);
    context.clearRect(0, 0, 440, 240);
    context.fillStyle = "#53637424";
    context.beginPath();
    context.ellipse(197, 155, 146, 37, -0.06, 0, Math.PI * 2);
    context.fill();
    for (const { points, fill } of rigFaces(angle, stage)) {
      context.beginPath();
      points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
      context.closePath();
      context.fillStyle = fill;
      context.fill();
      context.strokeStyle = "#17253326";
      context.lineWidth = 0.65;
      context.stroke();
    }
  }, [angle, stage]);

  return (
    <figure className="rig-model">
      <canvas
        ref={canvas}
        width="880"
        height="480"
        role="img"
        aria-label="Illustrative 3D tracked HDD rig with operator cab and angled drill carriage"
      />
      <figcaption>
        <label htmlFor="rig-angle">Rotate the 3D HDD rig</label>
        <input id="rig-angle" type="range" min="-180" max="180" step="2" value={angle}
          onChange={(event) => setAngle(Number(event.target.value))}
          aria-valuetext={angle + " degrees"} />
      </figcaption>
    </figure>
  );
}
