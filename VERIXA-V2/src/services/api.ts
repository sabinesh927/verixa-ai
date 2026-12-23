import type { Project } from "../types/verixa";
import { analyze } from "../engine";
export const checks = [
  "Code analysis",
  "Dependency mapping",
  "Requirement matching",
  "Documentation analysis",
  "Quality checks",
  "Change impact",
];
export const doc = (f: string) => /\.(md|txt)$/i.test(f);
export function scan(p: Project) {
  const names = Object.keys(p.files),
    edges: [string, string][] = [],
    symbols: { file: string; line: number; name: string }[] = [],
    lines: Record<string, string[]> = {},
    docs = names.filter(doc),
    on = (i) => p.options.includes(i);
  for (const f of names) {
    const rows = p.files[f].split("\n");
    lines[f] = rows;
    if (doc(f)) continue;
    rows.forEach((r, i) => {
      const m =
        r.match(
          /^\s*(?:(?:export|default|public|private|static|async|final|protected|inline|virtual)\s+)*(?:class|def|function|func|interface|struct|void|int|float|double|String|bool|char|long|const|let|var)\s+([\w$]+)/,
        ) ||
        r.match(
          /\b(?:app|router)\.(get|put|post|patch|delete)\s*\(\s*['"]([^'"]+)/,
        );
      if (on(0) && m && symbols.length < 1000)
        symbols.push({
          file: f,
          line: i + 1,
          name: m[2] ? m[1] + " " + m[2] : m[1],
        });
      if (!on(1) || !/import|from|require|#include/.test(r)) return;
      const path =
        r.match(
          /(?:from\s*|import\s*|require\s*\(\s*|#include\s*)["']([^"']+)["']/,
        )?.[1] ||
        r.match(/^\s*(?:from|import)\s+([\w.]+)/)?.[1]?.replaceAll(".", "/");
      if (!path) return;
      const base = f.split("/").slice(0, -1);
      for (let part of path.split("/"))
        if (part === "..") base.pop();
        else if (part !== ".") base.push(part);
      const hits = names.filter(
        (n) =>
          n !== f &&
          [n, n.replace(/\.\w+$/, ""), n.replace(/\/index\.\w+$/, "")].some(
            (s) => s === base.join("/") || s === path || s.endsWith("/" + path),
          ),
      );
      if (
        hits.length === 1 &&
        !edges.some((e) => e[0] === f && e[1] === hits[0])
      )
        edges.push([f, hits[0]]);
    });
  }
  function impact(f) {
    let found = new Set([f]);
    for (let i = 0; i < names.length; i++) {
      const prev = found.size;
      edges.forEach(([a, b]) => {
        if (found.has(b)) found.add(a);
      });
      if (prev === found.size) break;
    }
    return [...found].slice(1);
  }
  function suggest(q) {
    if (!on(2)) return [];
    const words = [...new Set(q.toLowerCase().match(/[a-z0-9_]{4,}/g) || [])]
      .filter(
        (w) =>
          ![
            "should",
            "must",
            "shall",
            "when",
            "with",
            "from",
            "that",
            "have",
            "this",
          ].includes(w),
      )
      .slice(0, 10);
    const list = [];
    for (let f of names)
      if (!doc(f) || on(3))
        lines[f].forEach((r, i) => {
          if (list.length >= 500) return;
          let s = r.toLowerCase(),
            score = words.filter((w) => s.includes(w)).length;
          if (score) list.push({ file: f, line: i + 1, score });
        });
    return list.sort((a, b) => b.score - a.score).slice(0, 5);
  }
  const source = Object.fromEntries(
    names.filter((n) => !doc(n)).map((n) => [n, p.files[n]]),
  );
  return {
    names,
    edges,
    docs,
    symbols,
    lines,
    impact,
    suggest,
    findings: on(4) ? analyze(source).findings : [],
    on,
  };
}
