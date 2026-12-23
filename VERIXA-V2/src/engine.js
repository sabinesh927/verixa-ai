import { unzipSync, zipSync, strToU8 } from "fflate";
export const valid = (n) =>
  n.length < 200 &&
  !/[\\:\x00-\x1f]/.test(n) &&
  n
    .split("/")
    .every(
      (p) =>
        p &&
        ![
          ".",
          "..",
          "__proto__",
          ".git",
          "node_modules",
          "venv",
          ".venv",
          "__pycache__",
        ].includes(p) &&
        !p.startsWith(".env"),
    ) &&
  /\.(py|js|ts|jsx|tsx|java|css|html|json|rs|c|cc|cpp|cxx|cjs|h|hpp|cs|go|rb|php|sql|r|sas|txt|md|yaml|yml|xml|swift|kt|sh|toml|vue|svelte|mjs|scss)$/i.test(
    n,
  );
export async function readFiles(list) {
  const files = {},
    decoder = new TextDecoder("utf-8", { fatal: true });
  let count = 0,
    total = 0,
    skipped = 0;
  function accept(name, size) {
    if (!valid(name) || size > 250000) {
      skipped++;
      return false;
    }
    if (++count > 150 || (total += size) > 3500000)
      throw Error(
        "Limit reached. Import up to 150 files and 3.5 MB of source.",
      );
    return true;
  }
  function add(name, bytes) {
    if (Object.hasOwn(files, name)) throw Error("Duplicate path: " + name);
    try {
      const text = decoder.decode(bytes);
      if (text.includes("\0")) throw Error();
      files[name] = text;
    } catch {
      skipped++;
    }
  }
  if (list.reduce((a, f) => a + f.size, 0) > 5000000)
    throw Error("Select up to 5 MB at a time.");
  for (let f of list) {
    if (/\.zip$/i.test(f.name)) {
      const archive = unzipSync(new Uint8Array(await f.arrayBuffer()), {
        filter: (entry) =>
          !entry.name.endsWith("/") && accept(entry.name, entry.originalSize),
      });
      for (let [name, bytes] of Object.entries(archive)) add(name, bytes);
    } else if (accept(f.webkitRelativePath || f.name, f.size))
      add(f.webkitRelativePath || f.name, await f.arrayBuffer());
  }
  if (!Object.keys(files).length)
    throw Error(
      "No supported UTF-8 source files found. Maximum file size is 250 KB.",
    );
  return { files, skipped };
}
export function download(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function archive(files, report) {
  const entries = Object.fromEntries(
    Object.entries(files).map(([n, s]) => ["source/" + n, strToU8(s)]),
  );
  entries["VERIXA-report.json"] = strToU8(JSON.stringify(report, null, 2));
  download("VERIXA-source.zip", zipSync(entries));
}
export function analyze(files) {
  const findings = [],
    limit = 500;
  let lines = 0;
  for (let [file, s] of Object.entries(files)) {
    const seen = new Set();
    s.split("\n").forEach((line, i) => {
      const flag = (kind, reason) => {
        if (findings.length < limit)
          findings.push({
            file,
            line: i + 1,
            kind,
            reason,
            text: line.slice(0, 180),
          });
      };
      if (!line.trim()) return;
      lines++;
      if (/TODO|FIXME/.test(line)) flag("Task", "Review the unfinished task.");
      if (/console\.log\(|\bprint\(/.test(line))
        flag("Review", "Confirm this output belongs in production.");
      if (/\s+$/.test(line))
        flag("Style", "Trailing whitespace. Check whether it is significant.");
      if (line.trim().length > 36 && seen.has(line.trim()))
        flag("Repeat", "This line occurs more than once.");
      seen.add(line.trim());
    });
  }
  return { findings, lines };
}
