import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, HardHat, Menu, Radio, Route, Users, X } from "lucide-react";
import Enquiry from "./Enquiry";
import { companyName, businessEmail as recipient, officeAddress, officeDirections, phones, hddName, hddPath } from "./company";
import HddDiagram from "./HddDiagram";
import SpotlightCard from "./components/spotlight/SpotlightCard";
import "./styles.css";

const logo = "/images/branding/pheronix-logo.svg";
const logoMark = "/images/branding/pheronix-mark.svg";
const fleet = "/images/fleet/";
const profile = Object.values(
  import.meta.glob("./assets/Pheronix-Infrastructure.pdf", {
    eager: true,
    query: "?url",
    import: "default",
  }),
)[0];
const routes = {
  "/": "Home",
  "/about": "About Us",
  "/services": "Services",
  "/equipment": "Equipment",
  "/projects": "Projects",
  "/contact": "Contact Us",
  "/quote": "Get a Quote",
  "/privacy": "Privacy Policy",
  [hddPath]: hddName,
};
const legacy = {
  home: "/",
  expertise: "/services",
  industries: "/services",
  equipment: "/equipment",
  projects: "/projects",
  about: "/about",
  contact: "/contact",
  quote: "/quote",
};
if (location.pathname === "/" && legacy[location.hash.slice(1)])
  location.replace(legacy[location.hash.slice(1)] + location.search);
const path = location.pathname.replace(/\/$/, "") || "/";
const hddDescription = "Trenchless installation for gas and water pipelines and utility ducts at road and other crossings.";
const links = Object.entries(routes).slice(0, 6);
function Button({ href, children, secondary = false }) {
  return (
    <a className={"button " + (secondary ? "secondary" : "")} href={href}>
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
function Brand() {
  return (
    <a className="brand" href="/">
      <img src={logoMark} width="58" height="58" alt="" />
      <span>
        Pheronix<small>Infrastructure</small>
      </span>
    </a>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    function closeOutside(event) {
      if (!menu.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <header
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current.focus();
        }
      }}
    >
      <Brand />
      <button
        className="menu"
        ref={toggle}
        aria-label="Navigation menu"
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="navigation" className={open ? "open" : ""}>
        {links.map(([url, title]) => (
          <a key={url} aria-current={path === url ? "page" : undefined} href={url}>
            {title}
          </a>
        ))}
        <Button href="/quote">Get a Quote</Button>
      </nav>
    </header>
  );
}

function HddRigIcon() {
  return (
    <svg width="36" height="28" viewBox="0 0 36 28" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="19" width="24" height="6" rx="3" />
      <path d="M7 22h2m4 0h3m4 0h3M5 19v-6h5l2-7h7v13M12 12h7" />
      <path d="m19 8 13 8-2 3-11-7m12 6 3 2m-5-1v6m-2 0h4" />
    </svg>
  );
}

function HddServiceCard({ illustrated = false }) {
  const Heading = illustrated ? "h2" : "h3";
  return (
    <div className={illustrated ? "cards hdd-service-card" : "cards hdd-home-card"}>
      <article>
        <figure className="hdd-service-photo">
          <img
            className="service-card-image"
            src={fleet + (illustrated ? "roadside-drilling-crew.webp" : "steton-cab-rig.webp")}
            alt={illustrated ? "Pheronix crew beside a directional drilling rig at a roadside work site" : "Tracked Steton directional drilling rig secured to a transport bed"}
            width={1170}
            height={illustrated ? 698 : 1009}
            loading="lazy"
          />
        </figure>
        <div className="service-card-copy">
          <HddRigIcon />
          <Heading>{hddName}</Heading>
          <p>{hddDescription}</p>
          <a href={hddPath}>Explore HDD services</a>
        </div>
      </article>
    </div>
  );
}

const fleetPhotos = [
    ["pheronix-steton.jpg", "Pheronix Steton rig on site"],
    ["f2-locator.jpg", "Checking the bore path with an F2 locator"],
    ["drill-tool.jpg", "Close-up of the drilling tool"],
    ["steton-s200-team.webp", "Steton S200 · with the crew"],
    ["roadside-drilling-crew.webp", "Crew at a roadside drilling setup"],
    ["pilot-drill-head.webp", "Pilot drill head at the entry point"],
    ["roadside-rig.webp", "HDD rig at a roadside work site"],
    ["steton-s200-carriage.webp", "Steton S200 · carriage detail"],
].map(([file, caption]) => [fleet + file, caption, caption]);

const referencePhotos = [
  ["machinery/s280-rig.webp", "Steton S280 HDD rig"],
  ["machinery/steton-s600a.webp", "Steton S600A HDD rig"],
  ["field/drilling-rig.webp", "Directional drilling rig at an entry pit"],
  ["field/entry-pit.webp", "Drill rod and entry pit"],
  ["field/reaming.webp", "Reamer and pullback connection"],
  ["field/hole-opener.webp", "Roller-cone hole opener"],
  ["machinery/drilling-fluid-returns.webp", "Drilling fluid at the bore opening"],
].map(([file, caption]) => ["/images/" + file, caption, caption]);

function usePhotoSwipe(step) {
  const start = useRef(null);
  return {
    onTouchStart(event) {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchEnd(event) {
      if (!start.current) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.clientX;
      const dy = touch.clientY - start.current.clientY;
      start.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        step(dx < 0 ? 1 : -1);
      }
    },
  };
}

function Equipment({ full = false }) {
  const [selected, choose] = useState(0);
  const dialog = useRef(null);
  const images = full ? [...fleetPhotos, ...referencePhotos] : fleetPhotos.slice(0, 4);
  const [activeSrc, activeCaption, activeAlt] = images[selected];
  const swipe = usePhotoSwipe(step);

  function step(direction) {
    choose(current => (current + images.length + direction) % images.length);
  }

  function selectPhoto(index) {
    choose(index);
    if (full) dialog.current.showModal();
  }

  function thumbnails(photos, offset = 0) {
    return (
      <div className="picker">
        {photos.map(([src, caption], i) => (
          <button
            key={src}
            type="button"
            aria-label={caption}
            aria-pressed={full ? undefined : selected === i}
            aria-haspopup={full ? "dialog" : undefined}
            onClick={() => selectPhoto(offset + i)}
          >
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <section className={full ? "equipment-gallery" : undefined}>
      <div className={full ? "equipment-gallery-intro" : "split"}>
        <div>
          <h2>Machinery in the field</h2>
          <p>
            Browse our Steton rigs, drill components and roadside
            setups. Select any photo to see it up close.
          </p>
          <Button href={full ? "/contact?type=Equipment%20Enquiry" : "/equipment"}>
            {full ? "Enquire about equipment" : "Explore Our Equipment"}
          </Button>
        </div>
        {!full && (
          <div>
            <button className="photo" type="button" onClick={() => dialog.current.showModal()}
              aria-label={"Enlarge " + activeCaption}>
              <img src={activeSrc} alt={activeAlt} loading="lazy" />
            </button>
            {thumbnails(images)}
          </div>
        )}
      </div>
      {full && (
        <>
          {thumbnails(fleetPhotos)}
          <h2>Equipment and tooling references</h2>
          {thumbnails(referencePhotos, fleetPhotos.length)}
        </>
      )}
      <dialog className="equipment-viewer" ref={dialog} aria-label="Equipment image gallery">
        <button type="button" autoFocus onClick={() => dialog.current.close()}>Close image</button>
        <img {...swipe} src={activeSrc} alt={activeAlt} loading="lazy" />
        <p aria-live="polite">{activeCaption}</p>
        <button type="button" onClick={() => step(-1)}>Previous image</button>
        <button type="button" onClick={() => step(1)}>Next image</button>
      </dialog>
    </section>
  );
}

const projectClients = [
  ["torrent-power", "Torrent Power", 640, 197],
  ["mngl", "Maharashtra Natural Gas Limited (MNGL)", 307, 76],
  ["mahatransco", "MAHATRANSCO", 390, 147],
  ["mahavitaran", "Mahavitaran", 384, 167],
  ["onix", "Onix Renewable Limited", 379, 379],
];

const siteAlbums = {
  "Field crews": [
    ["roadside-team.jpg", "The drilling crew at a roadside entry point"],
    ["erode-crew.jpg", "Erode, Tamil Nadu · Crew with the rig and locator", "top"],
    ["rig-team.jpg", "Crew beside the drill rod at the entry point"],
    ["rain-crew.jpg", "Handling drill rods in wet conditions", "center 65%"],
    ["rig-support.jpg", "Rig and support tanker inside the marked work area"],
  ],
  "Rigs and tooling": [
    ["pheronix-steton.jpg", "Pheronix’s tracked Steton rig beside the road"],
    ["f2-locator.jpg", "Checking the bore path with an F2 locator"],
    ["pipe-preparation.jpg", "Preparing a pipe joint with an angle grinder"],
    ["drill-tool.jpg", "Drilling tool and rod after contact with the soil", "center 78%"],
    ["rig-entry.jpg", "Positioning the drill head at ground level"],
  ],
  "Evening and night work": [
    ["pune-roadside.jpg", "Pune, Maharashtra · Roadside setup at dusk", "center 20%"],
    ["nasiyanur-rig.jpg", "Nasiyanur, Tamil Nadu · Operator at the rig controls"],
    ["villarasampatti-team.jpg", "Villarasampatti, Tamil Nadu · Evening crew beside the rig"],
    ["night-setup.jpg", "Work lights and cones along the road shoulder"],
    ["urban-night.jpg", "Illuminated drill rig on a residential street"],
  ],
};

const deliveryPhotos = [
  ["steton-s200-team.webp", "Steton S200"],
  ["steton-s200-carriage.webp", "Steton S200 carriage"],
];
const roadsidePhotos = [
  ["roadside-drilling-crew.webp", "Crew at a roadside crossing"],
  ["pilot-drill-head.webp", "Drill rod at the entry pit"],
  ["roadside-rig.webp", "Roadside setup in the rain"],
];
const zoomlionPhotos = [
  ["zhd330-rig.webp", "Zoomlion ZHD330 on the flatbed", "center 71%"],
  ["zhd330-team.webp", "Team with the ZHD330 at delivery", "center 64%"],
  ["zhd330-transport.webp", "Rig and drill rods on the transport truck", "center 69%"],
  ["zhd330-portrait.webp", "Beside the ZHD330 crawler tracks", "center 58%"],
  ["zhd330-rods.webp", "Drill rods secured alongside the rig", "center 78%"],
  ["zhd330-delivery.webp", "Zoomlion delivery day", "center 64%"],
  ["zhd330-canopy.webp", "Garlands around the operator’s canopy", "center 68%"],
];
const homeAlbums = {
  "Steton S200": deliveryPhotos,
  "Zoomlion ZHD330": zoomlionPhotos,
  "Roadside crossings": roadsidePhotos,
  ...siteAlbums,
};
const homeFilters = {
  "All photos": Object.keys(homeAlbums),
  Steton: ["Steton S200"],
  Zoomlion: ["Zoomlion ZHD330"],
  "Field work": ["Roadside crossings", ...Object.keys(siteAlbums)],
};

function SiteGallery({ albums = siteAlbums, filters, title = "Our work on site" }) {
  const categories = Object.keys(filters ?? albums);
  const [category, setCategory] = useState(categories[0]);
  const [viewerAlbum, setViewerAlbum] = useState(Object.keys(albums)[0]);
  const [index, setIndex] = useState(0);
  const viewer = useRef(null);
  const swipe = usePhotoSwipe(step);
  const photos = albums[viewerAlbum];
  const [file, caption] = photos[index];
  const tiles = filters
    ? filters[category].map(name => {
        const [cover, , position] = albums[name][0];
        const label = name === "Evening and night work" ? "Work" : name;
        return [cover, label, position, name];
      })
    : albums[category];

  function step(direction) {
    setIndex(current => (current + direction + photos.length) % photos.length);
  }

  return (
    <div className="site-gallery">
      <h2>{title}</h2>
      <div className="album-picker" role="group" aria-label="Photo categories">
        {categories.map(name => (
          <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
        ))}
      </div>
      <div className="site-photos">
        {tiles.map(([name, description, position, collection], i) => (
          <button key={name} aria-haspopup="dialog" onClick={() => {
            setViewerAlbum(collection ?? category);
            setIndex(collection ? 0 : i);
            viewer.current.showModal();
          }}>
            <img src={fleet + name} alt="" loading="lazy" style={{ objectPosition: position }} />
            {collection && <strong className="photo-count">{albums[collection].length} photos</strong>}
            <span>{description}</span>
          </button>
        ))}
      </div>
      <dialog ref={viewer} aria-label={viewerAlbum} onKeyDown={event => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}>
        <button className="close-photo" aria-label="Close photo" onClick={() => viewer.current.close()}><X /></button>
        <img {...swipe} key={file} src={fleet + file} alt={caption} loading="lazy" />
        <div className="photo-controls">
          <button aria-label="Previous photo" onClick={() => step(-1)}><ArrowLeft /></button>
          <span aria-live="polite">{index + 1} / {photos.length} · {caption}</span>
          <button aria-label="Next photo" onClick={() => step(1)}><ArrowRight /></button>
        </div>
      </dialog>
    </div>
  );
}

function Projects() {
  return (
    <>
      <div className="project-experience">
        <div className="project-narrative">
        <h2>HDD project experience</h2>
        <p>
          We work with local companies on horizontal directional drilling projects,
          including railway and road crossings, pipeline installations, and
          underground utility routes. We plan each bore
          around the site conditions, available access, and the pipe or duct
          being installed.
        </p>
        <a href="/contact?type=General%20Business%20Enquiry">Discuss a similar crossing <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <figure className="project-field-photo">
          <img src={fleet + "roadside-drilling-crew.webp"} width="1170" height="698"
            alt="Field crew working beside a tracked drilling rig at the roadside" />
          <figcaption>Roadside drilling in Ozar</figcaption>
        </figure>
      </div>
      <SiteGallery />
      <div className="project-organizations" aria-labelledby="project-clients-title">
        <h2 id="project-clients-title">Our clients</h2>
        <ul className="project-logo-grid">
          {projectClients.map(([file, name, width, height]) => (
            <li key={file}>
              <img src={"/images/clients/" + file + ".webp"} alt={name} width={width} height={height} />
            </li>
          ))}
        </ul>
        <p className="project-client-note">and many more</p>
      </div>
      <div className="project-reference-request">
        <p>
          Contact our team for project references relevant to your crossing,
          utility route or pipeline installation.
        </p>
        <Button href="/contact?type=General%20Business%20Enquiry">
          Request project references
        </Button>
      </div>
    </>
  );
}

// Adapted from the customer-logo section of Kedhareswer Naidu's Cairn template.
function ClientStrip() {
  return (
    <section className="client-strip" aria-label="Our clients">
      <a href="/projects">Our clients <ArrowUpRight size={15} aria-hidden="true" /></a>
      <ul>
        {projectClients.map(([file, name, width, height]) => (
          <li key={file}><img src={"/images/clients/" + file + ".webp"} alt={name} width={width} height={height} /></li>
        ))}
      </ul>
    </section>
  );
}

const heroScenes = [
  ["roadside-drilling-crew.webp", "Roadside drilling in Ozar", "Pheronix crew operating a directional drilling rig beside a road"],
  ["steton-s200-team.webp", "Our team with the Steton S200", "Crew beside a Steton S200 on a transport truck"],
  ["night-setup.jpg", "Roadside work after dark", "Tracked rig under work lights beside traffic cones"],
  ["pipe-preparation.jpg", "Pipe preparation", "Worker preparing a pipe joint with a grinder"],
  ["zhd330-rig.webp", "Zoomlion ZHD330 delivery", "Green Zoomlion drilling rig secured to a flatbed"],
  ["roadside-team.jpg", "Roadside drilling crew", "Crew in reflective vests beside a rig on the road shoulder"],
  ["pheronix-steton.jpg", "Steton rig on site", "Pheronix tracked drilling rig inside a marked work area"],
  ["rig-team.jpg", "At the entry point", "Two crew members beside the drill rod and rig"],
  ["pune-roadside.jpg", "Pune at dusk", "Rig set up beside evening traffic on a wet road in Pune"],
];

function FieldHero() {
  const swipe = usePhotoSwipe(step);
  const [scene, setScene] = useState(0);
  const [file, caption, alt] = heroScenes[scene];
  function step(direction) {
    setScene(current => (current + direction + heroScenes.length) % heroScenes.length);
  }
  return (
    <section {...swipe} className="field-hero" aria-labelledby="home-title">
      <img className="hero-landscape" key={file} src={fleet + file} alt={alt} fetchPriority="high" />
      <div className="hero-copy">
        <small>Horizontal directional drilling</small>
        <h1 id="home-title">Building<br />Infrastructure.<br /><em>Beyond the Surface.</em></h1>
        <p>Specialized horizontal directional drilling and underground infrastructure solutions for energy and utility networks.</p>
        <div className="hero-actions">
          <Button href="/projects">Explore Our Projects</Button>
          <Button secondary href="/quote">Get a Quote</Button>
        </div>
      </div>
      <div className="hero-fieldbar">
        <a href="#capabilities"><ArrowDownRight size={18} aria-hidden="true" /> Our capabilities</a>
        <div className="scene-switcher">
          <span aria-live="polite" aria-atomic="true">{caption}</span>
          <button onClick={() => step(-1)} aria-label="Previous field photo"><ArrowLeft /></button>
          <button onClick={() => step(1)} aria-label="Next field photo"><ArrowRight /></button>
        </div>
      </div>
    </section>
  );
}

const capabilityCards = [
  { title: hddName, href: hddPath, file: "steton-cab-rig.webp", copy: hddDescription, link: "Explore HDD services" },
  { title: "Our drilling fleet", href: "/equipment", file: "pheronix-steton.jpg", link: "View equipment" },
  { title: "Crossings and pipelines", href: "/projects", file: "pipe-preparation.jpg", link: "View projects" },
];

function CapabilityGrid() {
  return (
    <div className="capability-grid">
      {capabilityCards.map(({ title, href, file, copy, link }) => (
        <SpotlightCard key={href} className="capability-tile" spotlightColor="#ffcf73" proximity={0} flare={false}>
          <img className="tile-image" src={fleet + file} alt="" loading="lazy" />
          <div className="tile-copy">
            {copy && <HddRigIcon />}
            <h3>{title}</h3>
            {copy && <p>{copy}</p>}
            <a href={href}>{link}<ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </SpotlightCard>
      ))}
    </div>
  );
}

function OfficeContact() {
  return (
    <address className="office-contact">
      <span>{officeAddress}</span>
      <a href={officeDirections}>Get directions on Google Maps</a>
      {phones.map(({ display, number }) => (
        <a key={number} href={"tel:" + number}>{display}</a>
      ))}
      <a href={"mailto:" + recipient}>{recipient}</a>
    </address>
  );
}

function About() {
  return (
    <p>
      Pheronix brings operational experience dating back to 2012 to horizontal
      directional drilling and trenchless utility installation. Our focus is on
      planning the installation, coordinating field teams and delivering the
      agreed scope.
    </p>
  );
}
function CTA() {
  return (
    <section className="dark">
      <h2>Let's Build Together.</h2>
      <p>Discuss your next infrastructure project with our team.</p>
      <Button href="/quote">Get a Quote</Button>{" "}
      <Button secondary href="/contact">
        Contact Our Team
      </Button>
    </section>
  );
}
const fieldSlides = [
  { file: "roadside-drilling-crew.webp", alt: "Pheronix crew working beside a tracked rig and roadside entry point", caption: "Crew at a roadside drilling setup" },
  { file: "roadside-rig.webp", alt: "Tracked rig positioned beside traffic cones on a wet roadside", caption: "Rig positioned along a roadside" },
  { file: "pilot-drill-head.webp", alt: "Pilot drill head and drill rod extending from a rig to the ground", caption: "Pilot drill head at the entry point" },
  { file: "steton-s200-carriage.webp", alt: "Steton S200 drill carriage secured on a truck", caption: "Steton S200 drill carriage" },
];

function FieldPhotoGallery() {
  const track = useRef(null);

  function scrollToSlide(index) {
    const element = track.current;
    const next = (index + fieldSlides.length) % fieldSlides.length;
    element.scrollTo({
      left: next * element.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className="field-gallery">
      <div
        className="field-gallery-track"
        ref={track}
        role="group"
        aria-label="Directional drilling photos. Use the left and right arrow keys to browse."
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const { scrollLeft, clientWidth } = event.currentTarget;
          const current = Math.round(scrollLeft / clientWidth);
          scrollToSlide(current + (event.key === "ArrowRight" ? 1 : -1));
        }}
      >
        {fieldSlides.map(({ file, alt, caption }, index) => (
          <figure key={file}>
            <button
              type="button"
              className="field-gallery-photo"
              onClick={() => scrollToSlide(index + 1)}
              tabIndex={-1}
              aria-label={"Advance gallery from " + alt}
            >
              <img src={fleet + file} alt={alt} loading="lazy" draggable="false" />
            </button>
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function HomeApplications() {
  return (
    <section className="split applications logo-watermark">
      <FieldPhotoGallery />
      <div>
        <h2>Where directional drilling fits</h2>
        <p>
          We plan the drill path around existing utilities and available site
          access. Our crew guides the pilot bore, enlarges it, and pulls the
          pipe or duct through the crossing.
        </p>
        <dl className="application-list">
          <div>
            <dt>Highway and road crossings</dt>
            <dd>Route utilities beneath roads where an open cut may be impractical.</dd>
          </div>
          <div>
            <dt>Gas and water pipelines</dt>
            <dd>Plan underground crossings around the proposed pipe, route and site conditions.</dd>
          </div>
          <div>
            <dt>Underground ducts</dt>
            <dd>Install ducts beneath roads and other obstacles along a utility route.</dd>
          </div>
        </dl>
        <a href={hddPath}>Explore horizontal directional drilling</a>
      </div>
    </section>
  );
}

function HomeFaq() {
  return (
    <section className="home-faq" id="faq">
      <small>FAQ</small>
      <h2>Common questions</h2>
      <details open>
        <summary>What is horizontal directional drilling?</summary>
        <p>Horizontal directional drilling (HDD) is a trenchless way to install pipes and ducts. We drill a pilot bore along a planned path, widen it, then pull the pipe or duct through.</p>
      </details>
      <details open>
        <summary>When is HDD used instead of open-cut trenching?</summary>
        <p>HDD is often used where digging a trench would disrupt a road, railway or other crossing. Ground conditions, access and the proposed route help determine whether HDD is suitable.</p>
      </details>
      <details open>
        <summary>What should I send to get a quote?</summary>
        <p>Send the site location, crossing type, approximate length, and pipe or duct material and diameter. Describe access on both sides and include any drawings or utility records you have.</p>
      </details>
      <details open>
        <summary>Who do you work with?</summary>
        <p>Our clients include Torrent Power, MNGL, MAHATRANSCO, Mahavitaran, Onix Renewable Limited, HPCL and Mass Construction, along with other local companies.</p>
      </details>
    </section>
  );
}

function HomeQuoteGuide() {
  return (
    <section className="split quote-guide">
      <div>
        <h2>Planning a crossing?</h2>
        <p>Share what you know about the route and schedule so our team can review the scope.</p>
        <Button href="/quote">
          Request an HDD quote
        </Button>
      </div>
      <ul className="quote-checklist">
        <li><strong>Site location and crossing type.</strong> Include the road or utility route and any known access restrictions.</li>
        <li><strong>Pipe and route details.</strong> Add the estimated crossing length, pipe diameter and material if available.</li>
        <li><strong>Project schedule.</strong> Share the expected start date and any constraints that affect when work can begin.</li>
      </ul>
    </section>
  );
}

function Home() {
  return (
    <>
      <FieldHero />
      <ClientStrip />
      <section className="home-drilling" id="capabilities">
        <div className="home-drilling-heading">
          <div>
            <small>Capabilities</small>
            <h2>Our drilling services</h2>
          </div>
          <div className="drilling-signature">
            <img src={logo} width="108" height="76" alt={companyName} />
            <p>“Engineering the Future Below Ground”</p>
          </div>
        </div>
        <CapabilityGrid />
      </section>
      <HomeApplications />
      <HddDiagram stages={hddStages} />
      <section className="home-gallery" id="gallery">
        <small>Gallery</small>
        <SiteGallery albums={homeAlbums} filters={homeFilters} title="From delivery to the roadside" />
      </section>
      <section className="split tinted">
        <img
          src={fleet + "rig-team.jpg"}
          loading="lazy"
          width="1600"
          height="900"
          alt="Two Pheronix crew members standing beside the drill rod and rig"
        />
        <div>
          <small>About Pheronix</small>
          <h2>Experience. Expertise. Execution.</h2>
          <About />
          <Button href="/about">Learn More</Button>
        </div>
      </section>
      <section className="logo-watermark">
        <h2>Project references</h2>
        <p>
          Our HDD work includes road and railway crossings, gas and water
          pipeline installations, and underground ducts for utility routes.
        </p>
        <p>
          Tell us what you need to cross and what you plan to install.
          We can point you to relevant work and discuss how the crossing
          was planned and carried out.
        </p>
        <Button href="/projects">Explore Project References</Button>
      </section>
      <Equipment />
      <section className="tinted logo-watermark">
        <h2>Why choose Pheronix</h2>
        <ul className="strengths">
          {[
            [Route, "Technical planning", "We plan the bore path around existing utilities, ground conditions and site access."],
            [Users, "Experienced field teams", "Our crews bring drilling experience dating back to 2012 to road and railway crossings."],
            [HardHat, "Site safety", "We review equipment positions and access routes with the crew before drilling begins."],
            [Radio, "Field coordination", "Our operators and tracking team follow the drill head together as the bore advances."],
          ].map(([Icon, title, description]) => (
            <li key={title}>
              <Icon aria-hidden="true" size={26} />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <HomeFaq />
      <HomeQuoteGuide />
      <CTA />
    </>
  );
}
const hddStages = [
  {
    title: "Review the crossing",
    description: "Confirm what needs to be installed and where it needs to go. Review drawings and utility records, verify existing utility locations, and assess ground conditions and access on both sides of the crossing.",
  },
  {
    title: "Plan the bore and site setup",
    description: "Agree the entry and exit points, alignment, depth, and clearances. Check the route against the pipe's bend limits and allow space for the rig and pipe laydown. Confirm permits, site controls, and the plan for managing drilling fluid before work begins.",
  },
  {
    title: "Drill and track the pilot bore",
    description: "Set up the rig at the entry point and steer the drill head along the planned route. Track its position and depth during drilling to check the bore against the agreed alignment.",
  },
  {
    title: "Enlarge the bore",
    description: "Pass a reamer through the pilot bore to open it to the size required for the pipe or duct. Monitor drilling fluid returns as the bore is enlarged.",
  },
  {
    title: "Pull in the pipe or duct",
    description: "Prepare the pipe or duct on the exit side, connect it to the pullback assembly, and draw it through the bore. Monitor the pulling load against the allowable limit for the product.",
  },
  {
    title: "Check and hand over",
    description: "Verify the installed route, complete the inspections and tests specified for the job, and record the as-built alignment. Clear the work area and reinstate disturbed surfaces as agreed.",
  },
];

function HddWorkflow() {
  return (
    <div className="hdd-workflow" aria-labelledby="hdd-workflow-title">
      <div className="workflow-intro">
        <h2 id="hdd-workflow-title">How an HDD crossing is planned and executed</h2>
        <img src={fleet + "pilot-drill-head.webp"} loading="lazy"
          alt="Pilot drill head and rod at the entry point of a crossing" />
      </div>
      <ol className="hdd-workflow-steps">
        {hddStages.map(({ title, description }, index) => (
          <li key={title}>
            <details name="crossing-workflow" open={index === 0}>
              <summary>
                <span className="stage-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                {title}
                <span className="stage-indicator" aria-hidden="true" />
              </summary>
              <p>{description}</p>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Page() {
  const aboutPage = useRef(null);

  useEffect(() => {
    const section = aboutPage.current;
    if (!section) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function paint() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      const shade = motion.matches ? 255 : Math.round(255 * (1 - progress));
      section.style.setProperty("--about-background", `rgb(${shade} ${shade} ${shade})`);
      // Black and white both meet 4.5:1 contrast near this transition.
      section.style.setProperty("--about-foreground", shade >= 118 ? "#000" : "#fff");
    }
    function schedulePaint() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    paint();
    window.addEventListener("scroll", schedulePaint, { passive: true });
    window.addEventListener("resize", schedulePaint);
    motion.addEventListener("change", schedulePaint);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePaint);
      window.removeEventListener("resize", schedulePaint);
      motion.removeEventListener("change", schedulePaint);
    };
  }, []);
  if (path === "/") return <Home />;
  if (path === "/services") {
    return (
      <section className="page services-overview">
        <div className="services-intro">
          <div><a href="/">Home</a> / Services</div>
          <h1>HDD Services</h1>
        </div>
        <HddServiceCard illustrated />
      </section>
    );
  }

  return (
    <>
      <section
        className={path === "/about" ? "page about-page" : path === "/equipment" ? "page equipment-page" : "page"}
        ref={path === "/about" ? aboutPage : undefined}
      >
        <a href="/">Home</a> / {routes[path] || "Page unavailable"}
        <h1>{routes[path] || "Page unavailable"}</h1>
        {path === hddPath && (
          <>
            <div className="split">
              <div>
                <p>{hddDescription}</p>
                <h2>What we need to assess a crossing</h2>
                <p>
                  Share the site location, crossing type, approximate length, and pipe or duct details. Route drawings and known constraints help us assess feasibility and plan the work.
                </p>
                <Button
                  href="/quote"
                >
                  Get a Quote
                </Button>
              </div>
              <figure className="service-photo">
                  <img src={fleet + "f2-locator.jpg"} width="1599" height="899" alt="Crew member checking an F2 locator by the roadside" />
                  <figcaption>The crew uses a surface locator to track the drill head during the pilot bore.</figcaption>
                </figure>
            </div>
            <HddWorkflow />
            <p>
              <a href="/projects">Request project references</a>
              {" "}· <a href="/equipment">Explore drilling equipment</a>
            </p>
          </>
        )}

        {path === "/projects" && <Projects />}
        {path === "/about" && (
          <>
            <h2>{companyName}</h2>
            <About />
            <h2>Our approach</h2>
            <p>
              We work with contractors on trenchless crossings and underground utility installations. Field coordination and safety guide
              our approach to each scope.
            </p>
            <h2>Leadership</h2>
            <dl className="application-list company-leadership">
              <div><dt>Balasaheb Bhor</dt><dd>Founder and Managing Partner</dd></div>
              <div><dt>Parikshit Bhor</dt><dd>Co-founder and Managing Partner</dd></div>
              <div><dt>Siddhesh Bhor</dt><dd>Managing Partner</dd></div>
            </dl>
            <h2>Office in Akole</h2>
            <OfficeContact />
            {profile ? (
              <a
                className="button"
                href={profile}
                download="Pheronix-Infrastructure.pdf"
              >
                Download Company Profile
              </a>
            ) : (
              <>
                <button disabled>Download Company Profile</button>
                <p>The company profile will be available here soon.</p>
              </>
            )}
            <a href="/contact?type=Business%20Partnership%20Enquiry">
              Business partnership enquiries
            </a>
          </>
        )}
        {path === "/privacy" && (
          <>
            <p>
              When you submit an enquiry, Pheronix Infrastructure collects the
              name, contact details, company information and project
              requirements you provide. We use these details to respond, assess
              the scope and discuss your requirements.
            </p>
            <h2>How your enquiry reaches us</h2>
            <p>
              Your browser sends the form details, submission time and enquiry
              reference through EmailJS, a third-party email delivery provider,
              to our business inbox.
            </p>
            <h2>Questions about your information</h2>
            <p>
              Contact <a href={"mailto:" + recipient}>{recipient}</a> with
              questions or requests about your enquiry. Include the reference if
              available.
            </p>
          </>
        )}
        {(path === "/contact" || path === "/quote") && (
          <div className="form-layout">
            <aside>
              <h2>
                {path === "/quote"
                  ? "Tell us about your project"
                  : "Speak with our team"}
              </h2>
              <p>
                {path === "/quote"
                  ? "Share the location, scope and timing so our team can review your requirements."
                  : "For business, equipment or partnership enquiries, select the relevant enquiry type."}
              </p>
              {path === "/contact" ? (
                <>
                  <h3>Corporate office</h3>
                  <OfficeContact />
                  <Button href="/quote">Get a Quote</Button>
                </>
              ) : (
                <a href={"mailto:" + recipient}>{recipient}</a>
              )}
            </aside>
            <Enquiry quote={path === "/quote"} />
          </div>
        )}
        {!routes[path] && <a href="/">Return home</a>}
      </section>
      {path === "/equipment" && <Equipment full />}
    </>
  );
}
function CompactFooter() {
  return (
    <footer className="compact-footer">
      <Brand />
      <div className="compact-footer-links" role="navigation" aria-label="Footer">
        <a href="/contact">Contact Us</a>
        <a href="/quote">Get a Quote</a>
        <a href="/privacy">Privacy Policy</a>
      </div>
      <small>© {new Date().getFullYear()} {companyName}</small>
    </footer>
  );
}

function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Page />
      </main>
      {path === "/" ? <footer>
        <div>
          <Brand />
          <p>
            Horizontal directional drilling and underground utility
            infrastructure.
          </p>
        </div>
        <div>
          <b>Quick links</b>
          {links.map(([url, title]) => (
            <a key={url} href={url}>
              {title}
            </a>
          ))}
        </div>
        <div>
          <b>HDD services</b>
          <a href={hddPath}>{hddName}</a>
          <a href="/privacy">Privacy Policy</a>
        </div>
        <div>
          <b>Contact</b>
          <OfficeContact />
          <a href="/quote">Get a Quote</a>
        </div>
        <small>
          © {new Date().getFullYear()} Pheronix Infrastructure Pvt. Ltd.
        </small>
      </footer> : <CompactFooter />}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
