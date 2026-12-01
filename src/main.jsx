import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Menu, X, ChevronDown, Drill } from "lucide-react";
import Enquiry from "./Enquiry";
import { companyName, businessEmail as recipient, officeAddress, officeDirections, phones, hddName, hddPath } from "./company";
import HddDiagram from "./HddDiagram";
import "./styles.css";

const logo = "/images/branding/pheonix-logo.webp";
const field = "/images/field/";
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
    </a>
  );
}
function Brand() {
  return (
    <a className="brand" href="/">
      <img src={logo} width="46" height="46" alt="" />
      <span>
        Pheronix<small>Infrastructure</small>
      </span>
    </a>
  );
}
function Header() {
  const [open, setOpen] = useState(false),
    [drop, setDrop] = useState(false);
  const menu = useRef(null),
    toggle = useRef(null),
    dropdown = useRef(null);
  useEffect(() => {
    function close(e) {
      if (!menu.current?.contains(e.target)) {
        setOpen(false);
        setDrop(false);
      }
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <header
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (drop) {
            setDrop(false);
            dropdown.current.focus();
          } else if (open) {
            setOpen(false);
            toggle.current.focus();
          }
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
        onClick={() => {
          setOpen(!open);
          setDrop(false);
        }}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="navigation" className={open ? "open" : ""}>
        {links.map(([url, title]) => (
          <div key={url} className="nav-item">
            <a aria-current={path === url ? "page" : undefined} href={url}>
              {title}
            </a>
            {url === "/services" && (
              <>
                <button
                  ref={dropdown}
                  aria-label="Service pages"
                  aria-expanded={drop}
                  onClick={() => setDrop(!drop)}
                >
                  <ChevronDown size={16} />
                </button>
                {drop && (
                  <div className="dropdown">
                    <a href={hddPath}>{hddName}</a>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        <Button href="/quote">Get a Quote</Button>
      </nav>
    </header>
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
            src={illustrated ? field + "drilling-rig.webp" : "/images/machinery/s280-rig.webp"}
            alt={illustrated ? "HDD rig set up beside an open drilling entry pit" : "Steton S280 horizontal directional drilling rig"}
            width={illustrated ? 500 : 400}
            height={illustrated ? 333 : 266}
            loading="lazy"
          />
        </figure>
        <div className="service-card-copy">
          <Drill aria-hidden="true" />
          <Heading>{hddName}</Heading>
          <p>{hddDescription}</p>
          <a href={hddPath}>Explore HDD services</a>
        </div>
      </article>
    </div>
  );
}

function Equipment({ full = false }) {
  const [selected, choose] = useState(0),
    dialog = useRef(null);
  const images = [
    ["/images/machinery/xcmg-tracked-rig.webp", "XCMG tracked HDD rig"],
    ["/images/machinery/s280-rig.webp", "Steton S280 HDD rig"],
    [field + "drilling-rig.webp", "Directional drilling rig"],
    [field + "xz200-rig.webp", "XCMG XZ200 rig"],
    [field + "reaming.webp", "Reamer on site"],
    [field + "entry-pit.webp", "Drilling entry pit"],
    ...(full
      ? [
          ["/images/machinery/compact-drilling-rig.webp", "Compact tracked rig"],
          ["/images/machinery/large-drilling-rig.webp", "Rig with raised drill frame"],
        ]
      : []),
  ];
  return (
    <section>
      <div className="split">
        <div>
          <small>Equipment</small>
          <h2>Machinery in the field</h2>
          <p>
            See examples of tracked rigs, bore-widening tools and field setups used in directional drilling.
          </p>
          {full && <p className="image-note">Reference images illustrate equipment types. Ask our team about equipment available for your project.</p>}
          <Button
            href={full ? "/contact?type=Equipment%20Enquiry" : "/equipment"}
          >
            {full ? "Enquire about equipment" : "Explore Our Equipment"}
          </Button>
        </div>
        <div>
          <button
            className="photo"
            onClick={() => dialog.current.showModal()}
            aria-label={"Enlarge " + images[selected][1]}
          >
            <img
              src={images[selected][0]}
              alt={images[selected][1]}
              loading="lazy"
            />
          </button>
          <div className="picker">
            {images.map(([src, name], i) => (
              <button
                key={name}
                aria-pressed={selected === i}
                onClick={() => choose(i)}
              >
                <img src={src} alt="" loading="lazy" />
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={dialog} aria-label="Equipment image gallery">
        <button autoFocus onClick={() => dialog.current.close()}>
          Close image
        </button>
        <img src={images[selected][0]} alt={images[selected][1]} loading="lazy" />
        <p aria-live="polite">{images[selected][1]}</p>
        <button onClick={() => choose((selected + images.length - 1) % images.length)}>Previous image</button>
        <button onClick={() => choose((selected + 1) % images.length)}>Next image</button>
      </dialog>
    </section>
  );
}
function Projects() {
  return (
    <>
      <p>
        Contact our team for project references relevant to your crossing,
        utility route or pipeline installation.
      </p>
      <Button href="/contact?type=General%20Business%20Enquiry">
        Request project references
      </Button>
    </>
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
  { file: "gallery-boring-machine.webp", alt: "Directional boring machine at a work site", caption: "Directional boring machine" },
  { file: "gallery-roadside-hdd.webp", alt: "Goodeng directional drilling rig beside MacArthur Highway", caption: "Roadside HDD setup" },
  { file: "gallery-horizontal-rig.webp", alt: "Horizontal drilling machine", caption: "Horizontal drilling rig" },
  { file: "gallery-hdd-detail.webp", alt: "Goodeng tracked horizontal directional drilling machine", caption: "A closer look at an HDD rig" },
];

function FieldPhotoGallery() {
  const track = useRef(null);
  const [active, setActive] = useState(0);

  function scrollToSlide(index) {
    const element = track.current;
    const next = (index + fieldSlides.length) % fieldSlides.length;
    element.scrollTo({
      left: next * element.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className="field-gallery" role="group" aria-label="Directional drilling photo gallery">
      <div className="field-gallery-track" ref={track}
        onScroll={(event) => {
          const element = event.currentTarget;
          setActive(Math.round(element.scrollLeft / element.clientWidth));
        }}>
        {fieldSlides.map(({ file, alt, caption }, index) => (
          <figure key={file}>
            <button
              type="button"
              className="field-gallery-photo"
              onClick={() => scrollToSlide(index + 1)}
              tabIndex={-1}
              aria-label={"Advance gallery from " + alt}
            >
              <img src={field + file} alt={alt} loading="lazy" draggable="false" />
            </button>
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="field-gallery-controls">
        <button type="button" onClick={() => scrollToSlide(active - 1)} aria-label="Previous field photo">Previous</button>
        <span aria-live="polite">{active + 1} / {fieldSlides.length}</span>
        <button type="button" onClick={() => scrollToSlide(active + 1)} aria-label="Next field photo">Next</button>
      </div>
    </div>
  );
}

function HomeApplications() {
  return (
    <section className="split applications">
      <FieldPhotoGallery />
      <div>
        <h2>Where directional drilling fits</h2>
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
      <section className="hero hero-photo">
        <div>
          <small>Horizontal directional drilling</small>
          <h1>
            Building Infrastructure.
            <br />
            <em>Beyond the Surface.</em>
          </h1>
          <p>
            Specialized horizontal directional drilling and underground
            infrastructure solutions for energy and utility networks.
          </p>
          <Button href="/projects">Explore Our Projects</Button>{" "}
          <Button secondary href="/quote">
            Get a Quote
          </Button>
        </div>
        <img
          src={field + "drilling-rig.webp"}
          width="500"
          height="333"
          fetchPriority="high"
          alt="Directional drilling rig positioned at a work site"
        />
      </section>
      <section className="home-drilling">
        <div className="home-drilling-heading">
          <div>
            <small>Capabilities</small>
            <h2>Our drilling services</h2>
          </div>
          <div className="drilling-signature">
            <img src={logo} width="72" height="72" alt={companyName} />
            <p>“Engineering the Future Below Ground”</p>
          </div>
        </div>
        <HddServiceCard />
      </section>
      <HomeApplications />
      <HddDiagram />
      <section className="split tinted">
        <img
          src={field + "reaming.webp"}
          loading="lazy"
          width="500"
          height="333"
          alt="Field worker handling drilling tooling"
        />
        <div>
          <small>About Pheronix</small>
          <h2>Experience. Expertise. Execution.</h2>
          <About />
          <Button href="/about">Learn More</Button>
        </div>
      </section>
      <section>
        <h2>Project references</h2>
        <p>Ask for references relevant to your utility route, road crossing or pipeline installation.</p>
        <Button href="/projects">Explore Project References</Button>
      </section>
      <Equipment />
      <section className="tinted">
        <h2>Why choose Pheronix</h2>
        <ul className="strengths">
          {[
            "Technical planning",
            "Experienced field teams",
            "Safety-focused operations",
            "Field coordination",
          ].map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </section>
      <HomeQuoteGuide />
      <CTA />
    </>
  );
}
function Page() {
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
      <section className="page">
        <a href="/">Home</a> / {routes[path] || "Page unavailable"}
        <h1>{routes[path] || "Page unavailable"}</h1>
        {path === hddPath && (
          <>
            <div className="split">
              <div>
                <p>{hddDescription}</p>
                <h2>Planning the work</h2>
                <p>
                  Review the proposed route, crossing conditions and pipe requirements before pilot drilling, reaming and pullback.
                </p>
                <Button
                  href="/quote"
                >
                  Get a Quote
                </Button>
              </div>
              <figure className="service-photo">
                  <img src={field + "xz200-rig.webp"} width="640" height="639" alt="Yellow XZ200 tracked directional drilling rig" />
                  <figcaption>The tracked rig drives the drill rods and pulls back the reamer and pipe.</figcaption>
                </figure>
            </div>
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
              <div><dt>Parikshit Bhor</dt><dd>Authorized signatory and operations</dd></div>
              <div><dt>Siddhesh Bhor</dt><dd>Project engineering and field execution</dd></div>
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
