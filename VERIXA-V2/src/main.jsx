import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import "./tour.css";
import Product from "./Product";
import { CircleUserRound } from "lucide-react";
import "./pro.css";
import Flight from "./Flight";
import Core from "./Core";
import "./workspace.css";
import "./premium.css";
import "./product.css";
import { ArrowUpRight, ArrowRight, Play, Menu, X } from "lucide-react";
import {
  siPython,
  siJavascript,
  siTypescript,
  siGo,
  siRust,
  siReact,
  siCplusplus,
} from "simple-icons";
export function Brand() {
  return (
    <a href="#home" className="brand">
      <svg viewBox="0 0 40 36">
        <defs>
          <linearGradient id="logo" x2=".8" y2="1">
            <stop stopColor="#eadfff" />
            <stop offset="1" stopColor="#8252ff" />
          </linearGradient>
        </defs>
        <path
          fill="url(#logo)"
          d="M0 1H10L20 19L30 1H40L21 35H19Z M14 1H26L20 12Z"
        />
      </svg>
      VERIXA <small>AI</small>
    </a>
  );
}
const chapters = [
  [
    "home",
    "Product",
    "SOFTWARE INTELLIGENCE",
    "Every requirement.",
    "Every change.",
    "Connect requirements, code and documentation. See what changes, what depends on it and what still needs review.",
  ],
  [
    "import",
    "Source",
    "01  /  PROJECT INTELLIGENCE",
    "Bring your",
    "own code.",
    "Import a project from your device. Inspect the files, functions and routes that make up your application.",
    "Create a project",
  ],
  [
    "map",
    "Connections",
    "02  /  TRACEABILITY",
    "Every",
    "connection.",
    "Link a requirement to a function and the document that explains it. Open the evidence, down to the line.",
    "Map requirements",
  ],
  [
    "review",
    "Review",
    "03  /  CHANGE INTELLIGENCE",
    "See what",
    "depends on it.",
    "Follow local imports, inspect the affected files and review a proposed change before you apply it.",
    "Explore changes",
  ],
  [
    "verify",
    "Evidence",
    "04  /  DOCUMENTATION",
    "Keep docs",
    "in sync.",
    "Review documentation alongside code. Approve a revision, restore an earlier version and export the evidence.",
    "Open workspace",
  ],
];
function Landing({ open, access, user }) {
  const [cinema, playTour] = useState(false);
  useEffect(() => {
    if (!cinema) return;
    const panels = document.querySelectorAll(".chapter");
    const gap = panels[1].offsetTop - panels[0].offsetTop;
    const start = scrollY / gap >= 3.97 ? 0 : scrollY / gap;
    let id,
      begin = performance.now();
    function stop() {
      playTour(false);
    }
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    function frame(t) {
      const progress = (t - begin) / 5700;
      const phase = Math.floor(progress);
      const x = Math.max(0, Math.min(1, (progress - phase - 0.32) / 0.68));
      const pos = start + phase + x * x * (3 - 2 * x);
      window.scrollTo({ top: Math.min(4, pos) * gap, behavior: "instant" });
      if (pos >= 4) stop();
      else id = requestAnimationFrame(frame);
    }
    const interrupt = (e) => {
      if (!e.target.closest?.(".cinema")) stop();
    };
    id = requestAnimationFrame(frame);
    events.forEach((k) =>
      window.addEventListener(k, interrupt, { passive: true }),
    );
    return () => {
      cancelAnimationFrame(id);
      events.forEach((k) => window.removeEventListener(k, interrupt));
    };
  }, [cinema]);
  const [menu, M] = useState(false),
    [current, S] = useState(0);
  useEffect(() => {
    const model = document.querySelector(".journey .model"),
      panels = Array.from(document.querySelectorAll(".chapter"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const rail = document.querySelector(".storyline");
    const stage = model.parentElement;
    let frame = 0,
      phase = null,
      previous = 0;
    function paint(now) {
      frame = 0;
      const top = panels[0].getBoundingClientRect().top;
      const length = panels[1].getBoundingClientRect().top - top;
      const target = Math.min(4, Math.max(0, -top / length));
      const reduced = motion.matches;
      const elapsed = Math.max(0, now - previous);
      previous = now;
      // Dampen the visual timeline only. The native scrollbar stays responsive.
      if (phase === null || reduced) phase = target;
      phase += (target - phase) * (1 - Math.exp(-elapsed / 115));
      if (Math.abs(target - phase) < 0.0005) phase = target;
      else frame = requestAnimationFrame(paint);
      const index = Math.round(phase);
      S(index);
      model.dataset.phase = phase;
      model.style.setProperty(
        "--side",
        (Math.cos((reduced ? index : phase) * Math.PI) - 1) * 23 + "vw",
      );
      stage.style.setProperty("--stars", -phase * 34 + "px");
      rail.style.setProperty("--progress", phase / 4);
      panels.forEach((el, i) => {
        const d = i - phase,
          abs = Math.abs(d),
          inner = el.firstElementChild;
        const u = Math.max(0, Math.min(1, (abs - 0.09) / 0.41));
        const fade = u * u * (3 - 2 * u);
        inner.style.opacity = reduced ? 1 : 1 - fade;
        inner.style.pointerEvents = reduced || abs < 0.4 ? "auto" : "none";
        const shift = (target - i) * length + d * length * 0.32;
        inner.style.transform = reduced
          ? "none"
          : "translate3d(0," + shift + "px,0)";
        inner.style.setProperty("--drift", d * 44 + "px");
      });
    }
    function update() {
      if (!frame) {
        previous = performance.now() - 16;
        frame = requestAnimationFrame(paint);
      }
    }
    paint(performance.now());
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="landing tour">
      <header>
        <Brand />
        <nav className={menu ? "expanded" : ""} onClick={() => M(false)}>
          {["Product", "Features", "How it works", "Integrations", "Docs"].map(
            (title, i) => (
              <a
                key={title}
                className={i === 0 && current === 0 ? "activeNav" : ""}
                href={
                  "#" +
                  ["home", "features", "import", "integrations", "docs"][i]
                }
              >
                {title}
              </a>
            ),
          )}
        </nav>
        <div className="entry">
          <button aria-label={user ? "Account" : "Sign in"} onClick={access}>
            <CircleUserRound />
            <span>{user ? "Account" : "Sign in"}</span>
          </button>
          <button className="outline" onClick={() => open(false, "dashboard")}>
            {user ? "Open workspace" : "Get started"} <ArrowUpRight />
          </button>
        </div>
        <button className="hamb" aria-label="Menu" onClick={() => M(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <div className="journey">
        <div className="sticky">
          <Flight />
          <Core />
          <div className="storyline">
            <a href={"#" + (chapters[current + 1]?.[0] || "docs")}>
              <span>↓</span>{" "}
              {current === 0
                ? "Scroll to explore"
                : current === 4
                  ? "Read the guide"
                  : "Next chapter"}
            </a>
            <div className="index">
              {chapters.map(([id, n], i) => (
                <a
                  href={"#" + id}
                  key={n}
                  aria-label={n}
                  title={n}
                  className={current === i ? "here" : ""}
                />
              ))}
            </div>
            <button
              className="cinema"
              aria-pressed={cinema}
              onClick={() => playTour(!cinema)}
            >
              {cinema ? (
                "Stop tour"
              ) : (
                <>
                  <Play />
                  Play tour
                </>
              )}
            </button>
            <strong>
              0{current + 1} <small>/ 05</small>
            </strong>
          </div>
        </div>
        {chapters.map(([id, n, tag, title, accent, desc, cta, route], i) => (
          <section
            key={id}
            id={id}
            className={"chapter " + (i % 2 ? "right" : "")}
          >
            <div className="words">
              <div className="kicker">
                <i />
                {tag}
              </div>
              <h1 className={i === 0 ? "headline" : ""}>
                {title}
                <br />
                <em>{accent}</em>
                {i === 0 && (
                  <>
                    <br />
                    Every connection.
                  </>
                )}
              </h1>
              <p>{desc}</p>
              <div className="actions">
                {i === 0 ? (
                  <>
                    <button className="primary" onClick={() => open(false)}>
                      {user ? "Open workspace" : "Get started"} <ArrowRight />
                    </button>
                    <button
                      onClick={() => {
                        window.scrollTo(0, 0);
                        playTour(true);
                      }}
                    >
                      <Play />
                      Explore platform
                    </button>
                  </>
                ) : (
                  <button
                    className="primary"
                    onClick={() => open(false, "dashboard")}
                  >
                    {cta}
                    <ArrowRight />
                  </button>
                )}
              </div>
              {i === 0 && (
                <div className="byline">
                  Developed by <strong>Sabinesh S</strong>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
      <section id="features" className="block">
        <label>PRODUCT / 01</label>
        <h2>One project. Four views.</h2>
        <div className="cards">
          {chapters.slice(1).map(([id, title, tag, a, b, detail], i) => (
            <button
              key={id}
              onClick={() => {
                location.hash = id;
              }}
            >
              <small>0{i + 1} ↗</small>
              <h3>
                {
                  [
                    "Project intelligence",
                    "Requirement traceability",
                    "Change intelligence",
                    "Evidence & docs",
                  ][i]
                }
              </h3>
              <p>{detail}</p>
            </button>
          ))}
        </div>
      </section>
      <section id="integrations" className="block">
        <label>INTEGRATIONS / 02</label>
        <h2>Work on your terms.</h2>
        <div className="cards">
          {[
            [
              "Available",
              "Local import",
              "ZIP, folders and individual source files.",
            ],
            [
              "Available",
              "Language tools",
              "Local text indexes for Python, Java, JavaScript, TypeScript, C, C++, R and SAS. No code execution.",
            ],
            [
              "Optional",
              "Ollama",
              "Connect a local model for file explanations and proposed edits.",
            ],
            [
              "Planned",
              "GitHub",
              "Repository sync is not connected. Import an exported ZIP today.",
            ],
          ].map(([status, name, copy]) => (
            <div key={name} className="panel">
              <small>{status}</small>
              <h3>{name}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="docs" className="block">
        <label>WORKSPACE GUIDE</label>
        <h2>Before you begin.</h2>
        {[
          [
            "How do I navigate the 3D story?",
            "Scroll in either direction or select a chapter on the bottom rail. Drag to rotate, expand the layers or pause automatic motion.",
          ],
          [
            "What files can I import?",
            "Select text files or a ZIP up to 5 MB. Unsupported assets are skipped. Projects save in this browser. Export a ZIP for backup.",
          ],
          [
            "What is verified?",
            "Local checks suggest possible matches using text patterns. You confirm the links. Uploaded code is never executed.",
          ],
          [
            "Where does my code go?",
            "Project files are saved in this browser. The optional AI assistant sends only your selected file and prompt to a local Ollama server when you choose Send.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <Brand />
        <span className="credit">
          Developed by <strong>Sabinesh S</strong>
        </span>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <Product Landing={Landing} Brand={Brand} />,
);
