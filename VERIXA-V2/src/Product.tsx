import React, { useEffect, useState as use } from "react";
import {
  LayoutGrid,
  FolderPlus,
  Network,
  ListChecks,
  Files,
  BookOpen,
  GitCompare,
  Settings,
  History,
  ScanLine,
  Menu,
  Bell,
  Search,
  LogOut,
  Sparkles,
  ArrowRight,
  Plus,
  Orbit,
  PanelLeft,
  Sun,
  Moon,
  Eye,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { client, useAccount, Modal, storage } from "./Access";
import { Globe } from "./Pulse";
import Wizard from "./Wizard";
import Studio from "./Studio";
const go = (s) => (location.hash = s);
const nav = [
  ["dashboard", "Dashboard", LayoutGrid],
  ["new", "New project", FolderPlus],
  ["overview", "Overview", Orbit],
  ["files", "File explorer", Files],
  ["intel", "Project intelligence", Network],
  ["trace", "Requirements", ListChecks],
  ["evidence", "Evidence & docs", BookOpen],
  ["changes", "Change intelligence", GitCompare],
  ["quality", "Quality reports", ScanLine],
  ["history", "Analysis history", History],
  ["settings", "Settings", Settings],
];
function Gate({ Brand, page, enter, profile, user }) {
  const [email, E] = use(""),
    [pwd, P] = use(""),
    [token, T] = use(""),
    [show, S] = use(false),
    [busy, B] = use(false),
    [error, X] = use(""),
    [name, N] = use(profile?.name || ""),
    [role, R] = use(profile?.role || "Developer");
  const setup = page === "setup",
    title = {
      login: "Welcome back",
      signup: "Create account",
      forgot: "Recover access",
      reset: "Reset password",
      verify: "Verify email",
      setup: "Make it yours",
    }[page];
  async function send(e) {
    e.preventDefault();
    X("");
    B(true);
    try {
      if (setup) return enter({ name: name.trim(), role });
      const a = client.auth;
      const res = await (page === "forgot"
        ? a.resetPasswordForEmail(email)
        : page === "reset" || page === "verify"
          ? a.verifyOtp({
              email,
              token,
              type: page === "reset" ? "recovery" : "email",
            })
          : page === "signup"
            ? a.signUp({ email, password: pwd })
            : a.signInWithPassword({ email, password: pwd }));
      if (res.error) throw res.error;
      if (page === "forgot") return go("reset");
      if (page === "signup" && !res.data.session) return go("verify");
      if (page === "reset") {
        const r = await a.updateUser({ password: pwd });
        if (r.error) throw r.error;
      }
      go("setup");
    } catch (e) {
      X(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <div className="gate">
      <div className="port">
        <Brand />
        <Globe
          links={5}
          playing={!matchMedia("(prefers-reduced-motion: reduce)").matches}
        />
        <div>
          <small>VERIXA AI　/　2.0</small>
          <h2>
            Every requirement.
            <br />
            <em>Every change.</em>
            <br />
            Every connection.
          </h2>
          <p>Developed by Sabinesh S</p>
        </div>
      </div>
      <form key={page} className="stack" onSubmit={send}>
        <div className="holo">
          <Orbit />
        </div>
        <h2>{title}</h2>
        {setup ? (
          <>
            <p>Your projects stay in this browser.</p>
            <label>
              Display name
              <input
                required
                autoFocus
                maxLength={36}
                value={name}
                onChange={(e) => N(e.target.value)}
                placeholder="Your name"
              />
            </label>
            <label>
              Role
              <select value={role} onChange={(e) => R(e.target.value)}>
                {[
                  "Developer",
                  "Student",
                  "Tech lead",
                  "Reviewer",
                  "Researcher",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <button disabled={!name.trim()} className="primary">
              Open workspace <ArrowRight />
            </button>
          </>
        ) : (
          <>
            {client ? (
              <>
                <input
                  required
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => E(e.target.value)}
                />
                {["verify", "reset"].includes(page) && (
                  <input
                    required
                    placeholder="Code from email"
                    value={token}
                    onChange={(e) => T(e.target.value)}
                  />
                )}
                {!["verify", "forgot"].includes(page) && (
                  <div className="row">
                    <input
                      required
                      minLength={8}
                      type={show ? "text" : "password"}
                      value={pwd}
                      placeholder={
                        page === "reset" ? "New password" : "Password"
                      }
                      onChange={(e) => P(e.target.value)}
                    />
                    <button
                      aria-label="Show password"
                      type="button"
                      onClick={() => S(!show)}
                    >
                      <Eye />
                    </button>
                  </div>
                )}
                <button disabled={busy} className="primary">
                  {busy
                    ? "Connecting…"
                    : page === "login"
                      ? "Sign in"
                      : page === "forgot"
                        ? "Send code"
                        : title}
                </button>
                {page === "login" && <a href="#forgot">Forgot password?</a>}
              </>
            ) : (
              <>
                <p>
                  Explore your own code in a local workspace. No account needed.
                </p>
                <button disabled>
                  Email {page === "signup" ? "registration" : "sign-in"} · Not
                  configured
                </button>
              </>
            )}
            <div className="row">
              {["GitHub", "Google"].map((provider) => (
                <button
                  type="button"
                  key={provider}
                  title={!client ? "Requires configured sign-in" : provider}
                  disabled={!client || location.protocol === "file:"}
                  onClick={async () => {
                    const r = await client.auth.signInWithOAuth({
                      provider: provider.toLowerCase(),
                      options: {
                        redirectTo: location.origin + location.pathname,
                      },
                    });
                    if (r.error) X(r.error.message);
                  }}
                >
                  {provider}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={!client ? "primary" : ""}
              onClick={() => (profile ? go("dashboard") : go("setup"))}
            >
              Continue as guest <ArrowRight />
            </button>
            <a href={page === "login" ? "#signup" : "#login"}>
              {page === "login" ? "Create account" : "Back to sign in"}
            </a>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <a href="#home">← Back to product</a>
      </form>
    </div>
  );
}
export default function Product({ Landing, Brand }) {
  const [page, A] = use(
      new URLSearchParams(location.search).has("code")
        ? "setup"
        : location.hash.slice(1),
    ),
    [user, U] = useAccount(),
    [profile, H] = use(JSON.parse(localStorage.vxProfile || "null")),
    [projects, J] = use([]),
    [id, K] = use(localStorage.vxLast),
    [modal, M] = use(""),
    [query, Q] = use(""),
    [menu, L] = use(false),
    [collapse, C] = use(false),
    [light, Y] = use(localStorage.vxTheme === "light"),
    [still, Z] = use(matchMedia("(prefers-reduced-motion: reduce)").matches),
    [toast, V] = use(""),
    [ready, W] = use(false),
    [assistant, D] = use(false);
  useEffect(() => {
    if (user && new URLSearchParams(location.search).has("code"))
      go(profile ? "dashboard" : "setup");
  }, [user]);
  const owner = user?.id || "local",
    list = projects
      .filter((x) => x.owner === owner)
      .sort((a, b) => b.time - a.time),
    p = list.find((x) => x.id === id);
  const links = nav.filter((x, i) => p || i < 2 || i === 10),
    current = links.find((x) => x[0] === page),
    app = nav.some((x) => x[0] === page);
  useEffect(() => {
    storage("getAll")
      .then(J)
      .catch(() => V("Browser storage unavailable"))
      .finally(() => W(true));
    const route = () => {
      A(location.hash.slice(1));
      L(false);
      M("");
      Q("");
      D(false);
      if (
        !document.querySelector(".landing") ||
        nav.some((x) => x[0] === location.hash.slice(1))
      )
        window.scrollTo({ top: 0, behavior: "instant" });
    };
    addEventListener("hashchange", route);
    return () => removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    if (!app) return;
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        M("Search workspace");
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [app]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => V(""), 3800);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function enter(data) {
    H(data);
    localStorage.vxProfile = JSON.stringify(data);
    go("dashboard");
  }
  function select(x) {
    K(x.id);
    localStorage.vxLast = x.id;
    go("overview");
  }
  async function save(x, event = { action: "Project indexed" }) {
    const time = Date.now(),
      item = {
        ...x,
        owner,
        time,
        log: [{ ...event, time }, ...x.log].slice(0, 40),
      };
    try {
      await storage("put", item);
      J((old) => [item, ...old.filter((a) => a.id !== item.id)]);
      if (page === "new") select(item);
      V(event.action);
      return true;
    } catch {
      V("Save failed. Check available browser storage.");
      return false;
    }
  }
  if (
    ["login", "signup", "forgot", "verify", "reset", "setup"].includes(page) ||
    (app && !profile)
  )
    return (
      <Gate {...{ Brand, user, profile, enter }} page={app ? "setup" : page} />
    );
  if (!app)
    return (
      <Landing
        Brand={Brand}
        user={profile}
        access={() => go(profile ? "settings" : "login")}
        open={() => go(profile ? "dashboard" : "login")}
      />
    );
  if (!ready) return <div className="opening">Opening workspace…</div>;
  const view = current?.[0] || "dashboard",
    recent = list
      .flatMap((x) => x.log.map((y) => ({ ...y, name: x.name })))
      .sort((a, b) => b.time - a.time)
      .slice(0, 8);
  const activity = recent.length ? (
    recent.map((x, i) => (
      <div key={i} className="event">
        {x.action} · {x.name}
        <p>{new Date(x.time).toLocaleString()}</p>
      </div>
    ))
  ) : (
    <p>Activity will appear after your first import.</p>
  );
  const git = () => M("Connect GitHub");
  return (
    <div
      className={
        "app premium pro vx " +
        (still ? "still " : "") +
        (collapse ? "compact " : "") +
        (light ? "day" : "")
      }
    >
      <aside className={menu ? "show" : ""}>
        <Brand />
        <div className="edition">STUDIO　2.0</div>
        {links.map(([key, title, Icon]) => (
          <a
            key={key}
            href={"#" + key}
            className={key === view ? "selected" : ""}
            onClick={() => L(false)}
          >
            <Icon />
            {title}
          </a>
        ))}
        <a
          href="#login"
          onClick={() => {
            client?.auth.signOut();
            U(null);
            H(null);
            delete localStorage.vxProfile;
          }}
        >
          <LogOut />
          Sign out
        </a>
      </aside>
      <main>
        <div className="toolbar">
          <button
            aria-label="Toggle navigation"
            onClick={() => (innerWidth <= 850 ? L(!menu) : C(!collapse))}
          >
            <PanelLeft />
          </button>
          <select
            aria-label="Switch project"
            value={p?.id || ""}
            onChange={(e) => select(list.find((x) => x.id === e.target.value))}
          >
            <option value="" disabled>
              Projects
            </option>
            {list.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          <button
            aria-label="Search workspace"
            onClick={() => M("Search workspace")}
          >
            <Search />
            <kbd>Ctrl K</kbd>
          </button>
          {p && !["dashboard", "new", "settings"].includes(view) && (
            <button aria-label="Assistant" onClick={() => D(!assistant)}>
              <Sparkles />
            </button>
          )}
          <button aria-label="Notifications" onClick={() => M("Notifications")}>
            <Bell />
          </button>
          <button
            className="avatar"
            aria-label="Profile"
            onClick={() => go("settings")}
          >
            {profile.name[0].toUpperCase()}
          </button>
        </div>
        <div key={view} className="work enter">
          <div className="heading">
            <div className="introTitle">
              <div className="orbitIcon" aria-hidden="true">
                <i />
                <i />
                <i />
                <b />
              </div>
              <div>
                <small>
                  {view === "dashboard" || view === "new" || view === "settings"
                    ? "PERSONAL WORKSPACE"
                    : p?.name}
                  　/　2.0
                </small>
                <h2>{current?.[1] || "Dashboard"}</h2>
              </div>
            </div>
            {view !== "new" && (
              <button className="primary" onClick={() => go("new")}>
                <Plus />
                New project
              </button>
            )}
          </div>
          {view === "dashboard" && (
            <>
              <div className="coreHero">
                <Globe playing={!still} links={list.length} />
                <div className="coreText">
                  <label>
                    <i />
                    LOCAL WORKSPACE
                  </label>
                  <h3>
                    Welcome{list.length ? " back" : ""}, {profile.name}.
                  </h3>
                  <p>
                    {list.length
                      ? "Pick up where you left off."
                      : "Bring your code, requirements and documentation into one project."}
                  </p>
                  <div className="actions">
                    <button className="primary" onClick={() => go("new")}>
                      <FolderOpen />
                      Upload project
                    </button>
                    <button onClick={git}>Connect GitHub</button>
                  </div>
                </div>
              </div>
              <div className="split">
                <div className="panel">
                  <h3>Recent projects</h3>
                  <input
                    placeholder="Search projects"
                    value={query}
                    onChange={(e) => Q(e.target.value)}
                  />
                  {!list.length ? (
                    <p>
                      No projects yet. Import a local folder, ZIP or source file
                      to get started.
                    </p>
                  ) : (
                    list
                      .filter((x) =>
                        x.name.toLowerCase().includes(query.toLowerCase()),
                      )
                      .map((x) => (
                        <button
                          key={x.id}
                          className="line"
                          onClick={() => select(x)}
                        >
                          <FolderOpen />
                          {x.name} · {Object.keys(x.files).length} files{" "}
                          <ArrowRight />
                        </button>
                      ))
                  )}
                </div>
                <div className="panel">
                  <h3>Recent activity</h3>
                  {activity}
                </div>
              </div>
            </>
          )}
          {view === "new" && <Wizard {...{ save, git }} />}
          {view === "settings" && (
            <div className="panel stack">
              <h3>
                {profile.name} · {profile.role}
              </h3>
              <p>{user?.email || "Guest"} · Projects stored on this device</p>
              <button onClick={() => go("setup")}>Edit profile</button>
              <button
                onClick={() => {
                  Y(!light);
                  localStorage.vxTheme = light ? "dark" : "light";
                }}
              >
                {light ? <Moon /> : <Sun />}Switch to {light ? "dark" : "light"}{" "}
                theme
              </button>
              <button onClick={() => Z(!still)}>
                {still ? "Enable" : "Pause"} workspace motion
              </button>
              {p && (
                <button onClick={() => M("Delete project")}>
                  <Trash2 />
                  Delete {p.name}
                </button>
              )}
            </div>
          )}
        </div>
        {p && !["settings", "dashboard", "new"].includes(view) && (
          <Studio
            key={p.id}
            {...{ p, view, save, go, assistant }}
            still={still}
            close={() => D(false)}
          />
        )}
        <div className="signed">
          Developed by <b>Sabinesh S</b>
        </div>
      </main>
      {modal && (
        <Modal close={() => M("")}>
          <h2>{modal}</h2>
          {modal === "Notifications" ? (
            activity
          ) : modal === "Connect GitHub" ? (
            <>
              <p>
                Repository sync is unavailable. Download your repository as a
                ZIP and select it in the source step.
              </p>
              <button
                onClick={() => {
                  M("");
                  go("new");
                }}
              >
                Import locally
              </button>
            </>
          ) : modal === "Delete project" ? (
            <>
              <p>Remove {p.name} and its saved history from this browser?</p>
              <button
                onClick={async () => {
                  try {
                    await storage("delete", p.id);
                    J(projects.filter((x) => x.id !== p.id));
                    M("");
                    go("dashboard");
                  } catch {
                    V("Delete failed");
                  }
                }}
              >
                Confirm deletion
              </button>
            </>
          ) : (
            <Palette links={links} done={() => M("")} />
          )}
        </Modal>
      )}
      {toast && (
        <div className="notice2" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
function Palette({ links, done }) {
  const [s, S] = use("");
  return (
    <>
      <input
        autoFocus
        placeholder="Find a view"
        onChange={(e) => S(e.target.value)}
      />
      {links
        .filter((x) => x[1].toLowerCase().includes(s.toLowerCase()))
        .map(([k, t]) => (
          <button
            className="line"
            key={k}
            onClick={() => {
              go(k);
              done();
            }}
          >
            {t}
          </button>
        ))}
    </>
  );
}
