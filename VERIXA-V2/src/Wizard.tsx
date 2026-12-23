import React, { useState as state } from "react";
import { Upload, ArrowRight, FolderOpen } from "lucide-react";
import { valid, readFiles } from "./engine";
import { checks, doc } from "./services/api";
export default function Wizard({ save, git }) {
  const [i, I] = state(0),
    [name, N] = state(""),
    [description, D] = state(""),
    [type, T] = state("Application"),
    [files, F] = state({}),
    [raw, R] = state(""),
    [path, P] = state("main.py"),
    [code, C] = state(""),
    [options, O] = state([0, 1, 2, 3, 4, 5]),
    [err, E] = state(""),
    [busy, B] = state(false);
  const names = Object.keys(files),
    req = raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    steps = [
      "Project details",
      "Source code",
      "Requirements",
      "Documentation",
      "Analysis settings",
      "Review project",
    ];
  function merge(obj) {
    if (Object.keys(obj).some((f) => Object.hasOwn(files, f)))
      throw Error("Remove the existing file before adding the same path.");
    const all = { ...files, ...obj };
    if (
      Object.keys(all).length > 150 ||
      new Blob(Object.values(all)).size > 3500000
    )
      throw Error("Limit of 150 files or 3.5 MB exceeded.");
    F(all);
  }
  async function load(list) {
    if (!list.length) return;
    B(true);
    E("");
    try {
      let result = await readFiles([...list]);
      if (i >= 2 && Object.keys(result.files).some((n) => !doc(n)))
        throw Error("Use UTF-8 Markdown or TXT files.");
      if (i === 2) R(raw + "\n" + Object.values(result.files).join("\n"));
      else merge(result.files);
      if (result.skipped)
        E(result.skipped + " unsupported or large files skipped.");
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  async function next() {
    E("");
    if (i === 1 && code.trim()) {
      try {
        paste();
      } catch (e) {
        return E(e.message);
      }
    } else if (i === 1 && !names.length) return E("Add some code to continue.");
    if (i === 2 && req.length > 300)
      return E("Limit requirements to 300 lines.");
    if (i < 5) {
      I(i + 1);
      return;
    }
    B(true);
    try {
      await save({
        id: crypto.randomUUID(),
        name: name.trim(),
        description,
        type,
        files,
        options,
        req: req.map((text) => ({ text, links: [] })),
        log: [],
        stale: [],
      });
    } finally {
      B(false);
    }
  }
  function paste() {
    if (!valid(path) || new Blob([code]).size > 250000)
      throw Error(
        "Choose a supported file extension and keep each file under 250 KB.",
      );
    merge({ [path]: code });
    C("");
  }
  return (
    <div className="panel wizard">
      <div className="rail">
        {steps.map((s, k) => (
          <div key={s} className={k <= i ? "lit" : ""} title={s} />
        ))}
      </div>
      <div className="stack" key={i}>
        <small>STEP 0{i + 1} / 06</small>
        <h2>{steps[i]}</h2>
        {i === 0 && (
          <>
            <label>
              Project name
              <input
                autoFocus
                maxLength={80}
                value={name}
                onChange={(e) => N(e.target.value)}
                placeholder="Name your project"
              />
            </label>
            <label>
              Description
              <textarea
                value={description}
                onChange={(e) => D(e.target.value)}
                placeholder="What does your software do?"
              />
            </label>
            <label>
              Project type
              <select value={type} onChange={(e) => T(e.target.value)}>
                {[
                  "Application",
                  "API",
                  "Library",
                  "Data science",
                  "Embedded",
                  "Other",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {i > 0 && i < 4 && (
          <>
            <div
              className="dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                load(e.dataTransfer.files);
              }}
            >
              <Upload />
              <b>
                {
                  [
                    "",
                    "Drop files or a ZIP",
                    "Import SRS or business requirements",
                    "Add README, API or technical docs",
                  ][i]
                }
              </b>
              <p>
                {i === 1
                  ? "UTF-8 · 250 KB per file · 5 MB per upload"
                  : "Optional · Markdown or TXT"}
              </p>
              <div className="row">
                <label className="pick">
                  Choose files
                  <input
                    type="file"
                    multiple
                    onChange={(e) => {
                      load(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
                {i === 1 && (
                  <>
                    <label className="pick">
                      Local folder
                      <input
                        type="file"
                        webkitdirectory=""
                        multiple
                        onChange={(e) => load(e.target.files)}
                      />
                    </label>
                    <button onClick={git}>GitHub</button>
                  </>
                )}
              </div>
            </div>
            {i === 1 && (
              <details>
                <summary>Paste source code</summary>
                <input
                  aria-label="Filename"
                  value={path}
                  onChange={(e) => P(e.target.value)}
                />
                <textarea
                  placeholder="Paste code here"
                  value={code}
                  onChange={(e) => C(e.target.value)}
                />
                <button
                  disabled={!code.trim()}
                  onClick={() => {
                    try {
                      paste();
                      E("");
                    } catch (e) {
                      E(e.message);
                    }
                  }}
                >
                  Add file
                </button>
              </details>
            )}
            {i === 2 ? (
              <label>
                One requirement per line
                <textarea value={raw} onChange={(e) => R(e.target.value)} />
              </label>
            ) : (
              names
                .filter((n) => i === 1 || doc(n))
                .map((n) => (
                  <div key={n} className="row">
                    {n}
                    <button
                      onClick={() =>
                        F(
                          Object.fromEntries(
                            Object.entries(files).filter(([k]) => k !== n),
                          ),
                        )
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))
            )}
          </>
        )}
        {i === 4 &&
          checks.map((s, k) => (
            <button
              key={s}
              aria-pressed={options.includes(k)}
              className="line"
              onClick={() =>
                O(
                  options.includes(k)
                    ? options.filter((v) => v !== k && !(k === 1 && v === 5))
                    : [...new Set([...options, k, ...(k === 5 ? [1] : [])])],
                )
              }
            >
              {options.includes(k) ? "✓" : "○"}　{s}
            </button>
          ))}
        {i === 5 && (
          <>
            <h3>
              {name} · {type}
            </h3>
            <p>
              {names.length} files · {req.length} requirements ·{" "}
              {names.filter(doc).length} documents
            </p>
            {options.map((k) => (
              <div key={k}>✓ {checks[k]}</div>
            ))}
            <p>
              Stored in this browser. Local pattern checks do not execute your
              code or verify its behavior.
            </p>
          </>
        )}
        {err && <p role="alert">{err}</p>}
        <div className="row">
          {i > 0 && (
            <button
              disabled={busy}
              onClick={() => {
                I(i - 1);
                E("");
              }}
            >
              Back
            </button>
          )}
          <button
            className="primary"
            disabled={busy || !name.trim() || (i === 4 && !options.length)}
            onClick={next}
          >
            {busy
              ? "Processing…"
              : i === 5
                ? "Start analysis"
                : (i === 2 && !req.length) || (i === 3 && !names.some(doc))
                  ? "Skip for now"
                  : "Continue"}{" "}
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
