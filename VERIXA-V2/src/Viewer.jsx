import React, { useMemo } from "react";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-python.js";
import "prismjs/components/prism-typescript.js";
import "prismjs/components/prism-json.js";
import "prismjs/components/prism-java.js";
import "prismjs/components/prism-c.js";
import "prismjs/components/prism-cpp.js";
import "prismjs/components/prism-r.js";
import "prismjs/components/prism-sql.js";
import "prismjs/components/prism-markdown.js";
const short = (s) => s.split("/").pop();
const format = (s) => s.split(".").pop().toLowerCase();
export function Code({ name, text }) {
  const type = {
    sql: "sql",
    md: "markdown",
    py: "python",
    java: "java",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    hpp: "cpp",
    r: "r",
    js: "javascript",
    ts: "typescript",
    html: "markup",
    css: "css",
    json: "json",
  }[format(name)];
  const html = useMemo(
    () =>
      type && text.length < 45000
        ? Prism.highlight(text, Prism.languages[type], type)
        : null,
    [text, type],
  );
  return html ? (
    <pre dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <pre>{text}</pre>
  );
}
export function MapView({ names, edges, open }) {
  const show = [...new Set([...edges.flat(), ...names])].slice(0, 10),
    n = show.length;
  const point = (i) => [
    385 + Math.cos((6.283 * i) / n - (n < 3 ? 1.571 : 0)) * 255,
    250 + Math.sin((6.283 * i) / n - (n < 3 ? 1.571 : 0)) * 185,
  ];
  return (
    <div className="panel">
      <h3>Local imports</h3>
      <p>
        Approximate links based on module names. Showing {n} of {names.length}{" "}
        files. Click a file to edit.
      </p>
      <div className="scroll">
        <svg className="graph" viewBox="0 0 770 500">
          <defs>
            <marker
              id="tip"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0 0L6 3L0 6Z" fill="#bca2ff" />
            </marker>
          </defs>
          {edges.map(([from, to], i) => {
            let a = show.indexOf(from),
              b = show.indexOf(to);
            if (a < 0 || b < 0) return null;
            let [x, y] = point(a),
              [u, v] = point(b);
            return (
              <React.Fragment key={i}>
                <path
                  d={
                    "M" +
                    x +
                    " " +
                    y +
                    " L" +
                    (x + u) / 2 +
                    " " +
                    (y + v) / 2 +
                    " L" +
                    u +
                    " " +
                    v
                  }
                  markerMid="url(#tip)"
                  fill="none"
                  stroke="#9981f8"
                  strokeWidth="2"
                />
                <circle
                  className="packet"
                  cx={x}
                  cy={y}
                  r="5"
                  fill="#75eddf"
                  style={{
                    "--tx": u - x + "px",
                    "--ty": v - y + "px",
                    animationDelay: (i % 6) * -0.33 + "s",
                  }}
                />
              </React.Fragment>
            );
          })}
          {show.map((f, i) => {
            let [x, y] = point(i);
            return (
              <g
                role="button"
                tabIndex="0"
                onKeyDown={(e) => {
                  if (e.key === "Enter") open(f);
                }}
                key={f}
                transform={"translate(" + x + " " + y + ")"}
                onClick={() => open(f)}
              >
                <title>{f}</title>
                <rect x="-84" y="-23" rx="11" width="168" height="46" />
                <text textAnchor="middle" y="5" fill="white">
                  {short(f).slice(0, 18)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {edges.map(([f, t]) => (
        <p key={f + t}>
          {f} → {t}
        </p>
      ))}
    </div>
  );
}
