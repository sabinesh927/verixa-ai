import React, { useState as use, useMemo } from "react";
import { diffLines } from "diff";
import { scan, doc } from "./services/api";
import { archive, download, valid } from "./engine";
import { MapView, Code } from "./Viewer";
import { Counter, Globe } from "./Pulse";
import Assistant from "./Assistant";
import { Modal } from "./Access";
import { Download, FileCode, ArrowRight, X } from "lucide-react";
export default function Studio({ p, view, save, go, assistant, close, still }) {
  const a = useMemo(() => scan(p), [p]),
    { names, docs, edges, symbols, lines, on, findings } = a;
  const [file, F] = use(names[0]),
    [tabs, T] = use([file]),
    [target, L] = use(1),
    [drafts, D] = use({}),
    [query, Q] = use(""),
    [rid, I] = use(0),
    [text, R] = use(""),
    [newdoc, N] = use(""),
    [busy, B] = use(false),
    [edit, E] = use(false);
  const req = p.req[rid],
    code = p.files[file],
    draft = drafts[file] ?? code,
    changed = draft !== code,
    affected = a.impact(file),
    match = (s) => s.toLowerCase().includes(query.toLowerCase());
  const suggestions = useMemo(() => (req ? a.suggest(req.text) : []), [req, a]);
  function pick(f, l = 1) {
    F(f);
    L(l);
    T((old) => [...new Set([...old, f])]);
    E(false);
  }
  function open(f, l = 1) {
    pick(f, l);
    go("files");
  }
  function write(s) {
    D((prev) => ({ ...prev, [file]: s }));
  }
  async function commit(data, action, extra = {}) {
    B(true);
    try {
      return await save({ ...p, ...data }, { action, ...extra });
    } finally {
      B(false);
    }
  }
  async function apply() {
    if (new Blob([draft]).size > 250000)
      return alert("Maximum file size is 250 KB.");
    const stale = doc(file) ? p.stale.filter((n) => n !== file) : docs;
    const req = p.req.map((r) => ({
      ...r,
      links: r.links.map((x) =>
        x.file === file || affected.includes(x.file) || stale.includes(x.file)
          ? { ...x, review: true }
          : x,
      ),
    }));
    if (
      await commit(
        { files: { ...p.files, [file]: draft }, stale, req },
        "Approved revision · " + file,
        { file, before: code },
      )
    ) {
      D((old) => ({ ...old, [file]: undefined }));
      L(1);
      E(false);
      go("files");
    }
  }
  function link(f, l, remove = false) {
    const links = req.links.filter((x) => x.file !== f || x.line !== l);
    if (!remove) links.push({ file: f, line: l, review: false });
    commit(
      { req: p.req.map((r, i) => (i === rid ? { ...r, links } : r)) },
      remove ? "Removed evidence" : "Confirmed evidence",
    );
  }
  const report = {
    name: p.name,
    description: p.description,
    options: p.options,
    requirements: p.req,
    documentsToReview: p.stale,
    imports: edges,
    symbols,
    findings,
    history: p.log.map(({ time, action }) => ({ time, action })),
    method:
      "Local pattern matching and manual links. No execution or security verification.",
  };
  const md = [
    "# " + p.name,
    p.description,
    "## Requirements",
    ...p.req.map(
      (r, i) =>
        "- R" +
        (i + 1) +
        " " +
        r.text +
        " — " +
        (r.links
          .map(
            (x) =>
              x.file + " L" + x.line + (x.review ? " (review needed)" : ""),
          )
          .join(", ") || "Unlinked"),
    ),
    "## Imports",
    ...edges.map((e) => e.join(" → ")),
    "## Symbols",
    ...symbols.map((x) => x.name + " · " + x.file + " L" + x.line),
    "## Documentation to review",
    ...p.stale,
    "## Quality notes",
    ...findings.map((x) => x.file + " L" + x.line + " " + x.reason),
    report.method,
  ].join("\n\n");
  const exports = (
    <div className="row">
      <button onClick={() => archive(p.files, report)}>
        <Download />
        Export ZIP
      </button>
      <button onClick={() => download("VERIXA.md", md)}>Markdown</button>
      <button
        onClick={() => download("report.json", JSON.stringify(report, null, 2))}
      >
        JSON
      </button>
    </div>
  );
  const files = (
    <select
      aria-label="Active file"
      value={file}
      onChange={(e) => pick(e.target.value)}
    >
      {names.map((n) => (
        <option key={n}>{n}</option>
      ))}
    </select>
  );
  const impact = (
    <div className="panel">
      <h3>Change impact</h3>
      <p>
        {!on(5)
          ? "Impact analysis disabled."
          : affected.length
            ? "Possible dependents · " + affected.join(", ")
            : "No dependent files found in the local import map."}
      </p>
      <p>
        {
          p.req.filter((r) =>
            r.links.some((l) => l.file === file || affected.includes(l.file)),
          ).length
        }{" "}
        linked requirements ·{" "}
        {doc(file)
          ? "Documentation revision"
          : docs.length + " documents to review after approval"}
      </p>
    </div>
  );
  return (
    <div className="work enter studioBody" key={view}>
      {view === "overview" && (
        <>
          <div className="coreHero">
            <Globe links={edges.length} playing={!still} />
            <div className="coreText">
              <label>
                <i />
                {p.type} · LOCAL INDEX
              </label>
              <h3>{p.name}</h3>
              <p>
                {p.description ||
                  "Explore the source and connect requirements to supporting evidence."}
              </p>
              <div className="actions">
                <button className="primary" onClick={() => go("intel")}>
                  Explore project <ArrowRight />
                </button>
                <button onClick={() => go("files")}>Open files</button>
              </div>
            </div>
          </div>
          <div className="stats">
            {[
              ["Files", names.length, "files"],
              ["Requirements", p.req.length, "trace"],
              ["Documents", docs.length, "evidence"],
              ["Import links", on(1) ? edges.length : null, "intel"],
            ].map(([key, value, to]) => (
              <button className="panel stack" key={key} onClick={() => go(to)}>
                {value === null ? "Off" : <Counter value={value} />}
                <p>{key}</p>
              </button>
            ))}
          </div>
          <div className="panel">
            <h3>Review queue</h3>
            <p>
              {
                p.req.filter(
                  (r) => !r.links.length || r.links.some((l) => l.review),
                ).length
              }{" "}
              requirements need evidence or review · {p.stale.length} documents
              flagged for review
            </p>
            {exports}
          </div>
        </>
      )}
      {view === "intel" && (
        <>
          {on(1) ? (
            <MapView names={names} edges={edges} open={open} />
          ) : (
            <p>Dependency mapping was disabled.</p>
          )}
          <div className="panel">
            <h3>Functions, symbols & routes</h3>
            <p>
              Pattern matches · up to 1,000 entries. Dynamic references can be
              missed.
            </p>
            <input
              placeholder="Filter symbols"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
            {symbols.length ? (
              symbols
                .filter((x) => match(x.name))
                .map((x) => (
                  <button
                    className="line"
                    key={x.file + x.line}
                    onClick={() => open(x.file, x.line)}
                  >
                    {x.name} · {x.file} L{x.line}
                  </button>
                ))
            ) : (
              <p>
                {on(0)
                  ? "No recognized declarations."
                  : "Code analysis is off."}
              </p>
            )}
          </div>
        </>
      )}
      {view === "files" && (
        <>
          <div className="panel panes">
            <div className="browser">
              <input
                placeholder="Filter files"
                onChange={(e) => Q(e.target.value)}
                value={query}
              />
              {names.filter(match).map((n) => (
                <button
                  className="line"
                  key={n}
                  aria-pressed={file === n}
                  onClick={() => pick(n)}
                >
                  <FileCode />
                  {n}
                </button>
              ))}
            </div>
            <div className="reader">
              <div className="row">
                {tabs.map((n) => (
                  <button
                    key={n}
                    aria-pressed={file === n}
                    onClick={() => pick(n)}
                  >
                    {n.split("/").pop()}
                    {drafts[n] != null && drafts[n] !== p.files[n] ? " •" : ""}
                    {tabs.length > 1 && (
                      <X
                        onClick={(e) => {
                          e.stopPropagation();
                          let rest = tabs.filter((t) => t !== n);
                          T(rest);
                          if (n === file) pick(rest[0]);
                        }}
                      />
                    )}
                  </button>
                ))}
              </div>
              <p>
                {file} · {lines[file].length} lines
              </p>
              <div className="row">
                <button onClick={() => E(!edit)}>
                  {edit ? "View original" : "Edit draft"}
                </button>
                <button
                  className="primary"
                  disabled={!changed}
                  onClick={() => go("changes")}
                >
                  Review changes
                </button>
                <button onClick={() => download(file.split("/").pop(), code)}>
                  Download
                </button>
              </div>
              {edit ? (
                <textarea
                  className="source"
                  aria-label="Source draft"
                  value={draft}
                  spellCheck={false}
                  onChange={(e) => write(e.target.value)}
                />
              ) : (
                <>
                  <pre key={file + target} className="focusLine">
                    L{target}　{lines[file][target - 1]}
                  </pre>
                  <Code name={file} text={code} />
                </>
              )}
            </div>
          </div>
          {impact}
        </>
      )}
      {view === "trace" && (
        <>
          <div className="panel">
            <h3>Requirement traceability</h3>
            <p>
              Link evidence manually. A confirmed link records your review, not
              a passing test.
            </p>
            <div className="row">
              <input
                placeholder="Add a requirement"
                value={text}
                onChange={(e) => R(e.target.value)}
              />
              <button
                disabled={!text.trim() || busy}
                onClick={async () => {
                  if (
                    await commit(
                      { req: [...p.req, { text, links: [] }] },
                      "Added requirement",
                    )
                  ) {
                    I(p.req.length);
                    R("");
                  }
                }}
              >
                Add
              </button>
            </div>
            {p.req.map((r, i) => (
              <button
                className="line"
                aria-pressed={i === rid}
                key={i}
                onClick={() => I(i)}
              >
                R{i + 1}　{r.text} ·{" "}
                {!r.links.length
                  ? "Unlinked"
                  : r.links.some((l) => l.review)
                    ? "Review needed"
                    : "Linked"}
              </button>
            ))}
          </div>
          {req && (
            <div className="panel stack">
              <h3>
                R{rid + 1} · {req.text}
              </h3>
              {req.links.map((x) => (
                <div className="row" key={x.file + x.line}>
                  <button onClick={() => open(x.file, x.line)}>
                    {x.file} L{x.line}
                  </button>
                  {x.review && (
                    <button
                      onClick={() => {
                        pick(x.file, Math.min(x.line, lines[x.file].length));
                      }}
                    >
                      Inspect again
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => link(x.file, x.line, true)}
                  >
                    Unlink
                  </button>
                </div>
              ))}
              <h3>Suggested evidence</h3>
              <p>
                {suggestions.length
                  ? "Keyword overlap only. Inspect each line before linking."
                  : "No suggestions. Choose a file and line below."}
              </p>
              {suggestions.map((x) => (
                <button
                  className="line"
                  key={x.file + x.line}
                  onClick={() => pick(x.file, x.line)}
                >
                  {x.file} L{x.line} · {lines[x.file][x.line - 1].slice(0, 100)}
                </button>
              ))}
              <div className="row">
                {files}
                <input
                  type="number"
                  aria-label="Line"
                  min={1}
                  max={lines[file].length}
                  value={target}
                  onChange={(e) => L(+e.target.value)}
                />
              </div>
              <pre>{lines[file][target - 1]}</pre>
              <button
                className="primary"
                disabled={busy || !lines[file][target - 1]?.trim()}
                onClick={() => link(file, target)}
              >
                Confirm link
              </button>
            </div>
          )}
        </>
      )}
      {view === "evidence" && (
        <>
          <div className="panel">
            <h3>Documentation studio</h3>
            <p>
              {on(3)
                ? "Documents are included in evidence suggestions."
                : "Documentation matching disabled."}{" "}
              Edit a document to propose a revision.
            </p>
            {docs.map((n) => (
              <div className="row" key={n}>
                <button onClick={() => open(n)}>{n}</button>
                {p.stale.includes(n) && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      commit(
                        { stale: p.stale.filter((f) => f !== n) },
                        "Reviewed " + n,
                      )
                    }
                  >
                    Mark reviewed
                  </button>
                )}
              </div>
            ))}
            <div className="row">
              <input
                placeholder="New document.md"
                value={newdoc}
                onChange={(e) => N(e.target.value)}
              />
              <button
                disabled={
                  busy ||
                  !valid(newdoc) ||
                  !doc(newdoc) ||
                  names.includes(newdoc) ||
                  names.length >= 150
                }
                onClick={async () => {
                  if (
                    await commit(
                      { files: { ...p.files, [newdoc]: "" } },
                      "Created " + newdoc,
                    )
                  ) {
                    open(newdoc);
                    E(true);
                    N("");
                  }
                }}
              >
                Create document
              </button>
            </div>
          </div>
          <div className="panel">
            <h3>Technical report</h3>
            {exports}
            <pre>{md}</pre>
          </div>
        </>
      )}
      {view === "changes" && (
        <>
          <div className="panel">
            {files}
            <p>
              Drafts last until you leave this project. Only approved revisions
              update your browser copy.
            </p>
            {Object.keys(drafts)
              .filter((n) => drafts[n] != null && drafts[n] !== p.files[n])
              .map((n) => (
                <button key={n} onClick={() => pick(n)}>
                  • {n}
                </button>
              ))}
          </div>
          {impact}
          <div className="panel">
            {changed ? (
              <>
                <h3>Original → proposal</h3>
                <pre>
                  {(
                    diffLines(code, draft, { timeout: 200 }) || [
                      { removed: true, value: code },
                      { added: true, value: draft },
                    ]
                  ).map((x, i) => (
                    <span
                      key={i}
                      className={x.added ? "plus" : x.removed ? "minus" : ""}
                    >
                      {x.value}
                    </span>
                  ))}
                </pre>
                <div className="row">
                  <button className="primary" disabled={busy} onClick={apply}>
                    Approve revision
                  </button>
                  <button onClick={() => write(code)}>Reject draft</button>
                </div>
              </>
            ) : (
              <p>No proposed changes to this file.</p>
            )}
            <button
              onClick={() => {
                E(true);
                go("files");
              }}
            >
              Edit draft
            </button>
          </div>
        </>
      )}
      {view === "quality" && (
        <div className="panel">
          <h3>Local quality checks</h3>
          <p>
            Review prompts for unfinished tasks, repeated lines, logging and
            whitespace. Up to 500 results. Security scanning, dependency audits
            and test execution require a backend.
          </p>
          {exports}
          {!on(4) ? (
            <p>Quality checks disabled.</p>
          ) : findings.length ? (
            findings.map((x, i) => (
              <button
                className="line"
                key={i}
                onClick={() => open(x.file, x.line)}
              >
                {x.kind} · {x.file} L{x.line} · {x.reason}
              </button>
            ))
          ) : (
            <p>No matching patterns found.</p>
          )}
        </div>
      )}
      {view === "history" && (
        <div className="panel">
          <h3>Latest 40 project events</h3>
          <button onClick={() => commit({}, "Refreshed local index")}>
            Re-index project
          </button>
          {p.log.map((x, i) => (
            <div className="event" key={i}>
              {x.action}
              <p>{new Date(x.time).toLocaleString()}</p>
              {x.before != null && (
                <button
                  onClick={() => {
                    pick(x.file);
                    D({ ...drafts, [x.file]: x.before });
                    go("changes");
                  }}
                >
                  Preview restore
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {assistant && (
        <Modal close={close}>
          {files}
          <Assistant
            key={file}
            name={file}
            code={code}
            edit={write}
            go={(s) => {
              close();
              go(s);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
