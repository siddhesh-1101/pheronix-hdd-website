import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { hddPath, hddName } from "./company";

export const hddStages = [
  {
    title: "Review the crossing",
    description: "We check utility records, confirm buried services and assess access on both sides of the crossing.",
    photo: "kerbside",
    caption: "Space for the rig and tanker along the kerb",
    position: "center 46%",
  },
  {
    title: "Plan the bore and site setup",
    description: "We set the entry and exit points, check clearances and pipe bend limits, and plan how to manage drilling fluid.",
    photo: "water-tanker",
    caption: "The rig and water supply at the entry point",
    position: "35% center",
  },
  {
    title: "Drill and track the pilot bore",
    description: "The operator steers the drill head while the tracking crew checks its position and depth against the planned route.",
    photo: "narrow-entry",
    caption: "The drill rod enters the ground beside the footpath",
    position: "center 38%",
  },
  {
    title: "Enlarge the bore",
    description: "In the backreaming pass shown here, the rig pulls the reamer from the exit toward the entry to widen the pilot hole. The crew monitors drilling fluid returns.",
    photo: "reamer-inspection",
    caption: "Checking the roller cutters on a rock reamer",
    position: "center 60%",
  },
  {
    title: "Pull in the pipe or duct",
    description: "A swivel keeps the pipe from rotating with the reamer. The crew monitors the load as the rig pulls the pipe back through the bore.",
    photo: "pipe-bundle",
    caption: "A bundle of pipes connected to the pullback swivel",
    position: "42% center",
  },
  {
    title: "Check and hand over",
    description: "We check the pipe ends, record the installed route, complete the agreed tests and restore the work area.",
    photo: "pipe-conduit",
    caption: "Pipe and conduit visible in the pit before reinstatement",
    position: "center 52%",
  },
];

function HddWorkflow() {
  return (
    <section className="crossing-guide" id="process">
      <small className="technical-label">Field guide</small>
      <h2>From survey to pullback</h2>
      <div className="hdd-workflow">
        <ol className="hdd-workflow-steps">
          {hddStages.map(({ title, description, photo, caption, position }, index) => (
            <li key={title}>
              <details name="crossing-workflow" open={index === 0}>
                <summary onClick={event => {
                  if (event.currentTarget.parentElement.open) event.preventDefault();
                }}>
                  <span className="stage-number" aria-hidden="true">0{index + 1}</span>
                  {title}
                  <span className="stage-indicator" aria-hidden="true" />
                </summary>
                <p>{description}</p>
                <figure>
                  <img src={"/images/field/" + photo + ".webp"} style={{ objectPosition: position }} alt={caption} loading="lazy" />
                  <figcaption><b>0{index + 1}</b> {caption}</figcaption>
                </figure>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HammerSection() {
  return (
    <section className="hammer-section" id="air-hammer">
      <div>
        <small className="technical-label">Rock drilling</small>
        <h2>Air hammer drilling</h2>
        <p>For a pilot bore through hard rock, compressed air drives a piston against the drill bit. Each impact chips away rock as the operator steers the bore.</p>
        <p>We assess the rock, bore path and compressor access before recommending a hammer. A separate reamer can then widen the hole for the pipe.</p>
        <a href="/equipment">See our rigs and tooling <ArrowUpRight size={16} /></a>
      </div>
      <figure className="hammer-drawing">
        <svg viewBox="0 0 520 244" role="img" aria-label="Air hammer schematic showing compressed air driving a piston towards a rock bit">
          <defs>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(40)">
              <path d="M0 0V6" stroke="#8fa7bb" strokeWidth="2" />
            </pattern>
          </defs>
          <g fill="none" stroke="#89a4ba">
            <path d="M20 120H498" strokeDasharray="9 5 2 5" />
            <path d="M28 96H96L128 76H372L392 87V153L372 164H128L96 144H28" fill="url(#hatch)" />
            <path d="M28 106H102L130 89H350V151H130L102 134H28" fill="#142436" />
            <path d="M119 83V157M134 76V164M354 76V164M364 76V164" />
            <path d="M58 95V60H95M247 88V60H269M440 177V197H408" />
          </g>
          <path fill="#a8bdcf" stroke="#d6e3ed" d="M172 94H222V100H290V108H324V132H290V140H222V146H172V135H188V105H172Z"/>
          <path fill="#ffc35b" d="M333 105H395L421 87V73H451V167H421V153L395 135H333Z"/>
          <path d="M430 77V163M437 77V163M410 98V142" stroke="#986424" strokeWidth="3"/>
          <path d="M453 82H457M453 101H457M453 120H457M453 139H457M453 158H457" stroke="#ffe1a1" strokeWidth="11" strokeLinecap="round"/>
          <path d="M496 58L478 83L486 91L467 117L480 141L474 167L498 188" stroke="#aabac9" strokeWidth="2" fill="none"/>
          <g fill="none" stroke="#73cef7" strokeWidth="3">
            <path d="M26 120H153M143 111L154 120L143 129" />
            <path d="M116 113L135 102H161M116 127L135 138H161" />
          </g>
          <g fontSize="19" fontWeight="600" fill="#fff">
            <text x="28" y="46" fill="#73cef7">Air supply</text>
            <text x="218" y="46">Piston</text>
            <text x="361" y="219" fill="#ffc35b">Rock bit</text>
          </g>
        </svg>
        <figcaption>Air hammer cross-section · schematic</figcaption>
      </figure>
    </section>
  );
}

function Applications() {
  return (
    <section className="crossing-guide">
      <small className="technical-label">Applications</small>
      <h2>What we install</h2>
      <div className="service-uses">
        {[
          ["narrow-entry", "Road and rail crossings", "We steer a bore beneath the crossing from an entry point beside the route."],
          ["pipe-bundle", "Gas and water pipelines", "We plan the pullback around the pipe material, diameter and bending limits."],
          ["mesh-grips", "Utility ducts", "We can pull several ducts through one bore using a bundle of mesh grips."],
        ].map(([photo, title, description]) => (
          <article key={photo}>
            <img src={"/images/field/" + photo + ".webp"} alt="" loading="lazy" />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function HddService({ overview }) {
  return (
    <>
      <section className="service-lead">
        <div>
          <small className="technical-label">{overview ? "Our services" : "Trenchless installation"}</small>
          <h1>{hddName}</h1>
          <p>We install gas and water pipes and utility ducts beneath roads and railways without digging a continuous trench.</p>
          <div className="service-actions">
            <a className="button" href={overview ? hddPath : "/quote"}>
              {overview ? "Explore HDD services" : "Get a Quote"} <ArrowUpRight size={16} />
            </a>
            <a href="#air-hammer">Air hammer drilling <ArrowDownRight size={16} /></a>
          </div>
        </div>
        <figure>
          <img className="service-card-image" fetchPriority="high"
            src={overview ? "/images/fleet/roadside-team.jpg" : "/images/field/gd450-ls.webp"}
            alt={overview ? "Drilling crew in high-visibility vests beside a rig on the road shoulder" : "GD450-LS with a lifting boom and rows of drill rods"} />
          <figcaption>{overview ? "Field crew at a roadside crossing" : "GD450-LS   /   45-ton HDD rig"}</figcaption>
        </figure>
      </section>
      {overview ? <Applications /> : <HddWorkflow />}
      <HammerSection />
      <section className="service-contact">
        <div>
          <h2>Planning a crossing?</h2>
          <p>Send the location, crossing length, pipe diameter and any route drawings.</p>
        </div>
        <a className="button" href="/quote">Request a project quote <ArrowUpRight size={16} /></a>
      </section>
    </>
  );
}
