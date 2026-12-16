import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import D from "./model/data.js";
import * as M from "./model/model.js";
import Tower from "./components/Tower.jsx";
import Bench from "./components/Bench.jsx";
import Detail from "./components/Detail.jsx";
import Panels, { DIALS } from "./components/Panels.jsx";
import { Menu, Modal, Cta, Sources, Placeholder } from "./components/Ui.jsx";

const BY = M.byId(D);
const DEF = M.defaults(D);
const ORIG = JSON.stringify(D.BLOCKS.map(b => ({ id: b.id, a: b.a, rig: b.rig, want: b.want, gate: b.gate, wt: b.wt })));

// The build lives in the URL, so a link shares it: #b=block.ids&t=tolerances&v=2
// Links without v=2 predate no-year money joining the tower as built, so they get it back.
function readHash() {
  const out = { on: DEF, tol: { funding: 1, leverage: 1, evidence: 1, speed: 1 } };
  const h = location.hash.slice(1);
  if (!h) return out;
  const p = new URLSearchParams(h);
  const RENAMED = { thrx: "onramp" }; // retired block ids and the block that replaced them
  if (p.get("b")) out.on = [...new Set(p.get("b").split(".").map(i => RENAMED[i] || i))].filter(i => BY[i]);
  if (p.get("b") && p.get("v") !== "2" && !out.on.includes("noyear")) out.on = out.on.concat("noyear");
  if (p.get("t")) { const t = p.get("t").split("").map(Number); DIALS.forEach((d, i) => { if (t[i] >= 0 && t[i] <= 2) out.tol[d[0]] = t[i]; }); }
  return out;
}
const sameSet = (a, b) => a.length === b.length && a.every(i => b.includes(i));

export default function App() {
  const init = useMemo(readHash, []);
  const [on, setOn] = useState(init.on);
  const [tol, setTol] = useState(init.tol);
  const [sel, setSel] = useState(null);
  const [hover, setHover] = useState(null);
  const [last, setLast] = useState(null);
  const [focusTest, setFocusTest] = useState(null);
  const [tab, setTab] = useState("tests");
  const [modal, setModal] = useState(null);
  const [benchOpen, setBenchOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [allLinks, setAllLinks] = useState(false);
  const [rev, setRev] = useState(0);
  const [won, setWon] = useState({});
  const [copied, setCopied] = useState(false);

  const r = useMemo(() => M.evaluate(D, on), [on, rev]);
  const all = useMemo(() => M.runAll(D, r), [r]);
  const k = useMemo(() => M.risks(D, r, tol), [r, tol]);
  const v = useMemo(() => M.verdict(D, r), [r]);

  // Shocks are played, not read: each one shakes the tower, then its verdict is stamped and revealed.
  // How long each kind of shake runs: holds, strained, gives way (the tower falls and rebuilds).
  const QUAKE_MS = [1000, 1800, 2700];
  const [revealed, setRevealed] = useState(() => new Set());
  const [quake, setQuake] = useState(null);
  const [stamp, setStamp] = useState(null);
  const [playing, setPlaying] = useState(false);
  const timers = useRef([]);
  const stopAll = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (f, ms) => { timers.current.push(setTimeout(f, ms)); };
  const buildKey = on.join(".");
  useEffect(() => { stopAll(); setRevealed(new Set()); setQuake(null); setStamp(null); setPlaying(false); }, [buildKey]);
  useEffect(() => stopAll, []);
  const calm = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Schedule one shock to start at `at` ms; returns when the next one can start.
  const runShock = (id, at) => {
    const lvl = all.find(x => x.test.id === id).level, d = calm() ? 0 : QUAKE_MS[lvl], key = id + ":" + at + ":" + Date.now();
    later(() => { setFocusTest(null); setStamp(null); setQuake({ id, key }); }, at);
    later(() => { setQuake(null); setRevealed(s => new Set(s).add(id)); setFocusTest(id); setStamp({ id, key }); }, at + d);
    later(() => setStamp(s => (s && s.key === key ? null : s)), at + d + 1300);
    return at + d + 1500;
  };
  const shake = id => { stopAll(); setPlaying(false); runShock(id, 0); };
  const playAll = () => {
    stopAll(); setQuake(null); setStamp(null);
    if (playing) { setPlaying(false); return; }
    setPlaying(true);
    let t = 0;
    all.filter(x => x.test.kind === "shock").forEach(x => { t = runShock(x.test.id, t); });
    later(() => setPlaying(false), t);
  };
  const withTest = q => q && { ...all.find(x => x.test.id === q.id), key: q.key };
  const same = sameSet(on, DEF);
  const active = D.PRESETS.find(p => sameSet(M.preset(D, p), on));
  // For a proposal, the other proposal it shares the most added blocks with.
  const near = useMemo(() => {
    const real = p => p.g !== "fun" && Array.isArray(p.add) && p.add.length;
    if (!active || !real(active)) return null;
    let best = null;
    D.PRESETS.filter(p => p !== active && real(p)).forEach(p => {
      const shared = active.add.filter(i => p.add.includes(i));
      if (shared.length && (!best || shared.length > best.shared.length)) best = { p, shared };
    });
    return best;
  }, [active]);

  // A pasted link to another build loads it, even in a tab that is already open.
  useEffect(() => {
    const f = () => { const h = readHash(); setOn(h.on); setTol(h.tol); setLast(null); setSel(null); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => { try { history.replaceState(null, "", "#b=" + on.join(".") + "&t=" + DIALS.map(d => tol[d[0]]).join("") + "&v=2"); } catch (e) { /* ignore */ } }, [on, tol]);
  useEffect(() => {
    const ch = M.challenges(D, r, tol);
    setWon(w => { const n = { ...w }; let any = false; Object.keys(ch).forEach(id => { if (ch[id] && !n[id]) { n[id] = true; any = true; } }); return any ? n : w; });
  }, [r, tol]);

  const toggle = useCallback(id => {
    setTouched(true);
    setLast({ id, prev: r });
    setSel(id);
    setOn(o => o.includes(id) ? o.filter(i => i !== id) : o.concat(id));
  }, [r]);
  const loadPreset = p => { setTouched(true); setLast(null); setSel(null); setFocusTest(null); setOn(M.preset(D, p)); };
  const edit = (b, key, val) => {
    const x = Number(val);
    if (isNaN(x)) return;
    if (key[0] === "a" && key.length === 2) b.a[+key[1]] = Math.max(-3, Math.min(3, x));
    else if (key === "rig") b.rig = Math.max(-3, Math.min(3, x));
    else b[key] = Math.max(0, x);
    setLast(null); setRev(n => n + 1);
  };
  const focus = hover || sel;
  const test = focusTest ? all.find(x => x.test.id === focusTest) : null;
  const group = g => D.PRESETS.filter(p => p.g === g);
  const changedScores = () => { const o = JSON.parse(ORIG); const ch = D.BLOCKS.map(b => ({ id: b.id, a: b.a, rig: b.rig, want: b.want, gate: b.gate, wt: b.wt })).filter((b, i) => JSON.stringify(b) !== JSON.stringify(o[i])); return ch.length ? JSON.stringify(ch, null, 1) : "No scores changed yet. Open a block and edit its scores."; };
  const copy = () => { const u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => setCopied(true), () => setCopied(false)); };

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>Build your own MCC</h1>
          <p className="tagline">No single right MCC. Each build does some jobs well and others poorly.</p>
        </div>
        <nav className="menus" aria-label="Presets">
          <Menu label="Start from" items={group("serious")} active={active && active.id} onPick={loadPreset} />
          <Menu label="Options CGD lists" note="CGD's paper sets out five options that others have floated for what comes after USAID. It summarizes them and does not back any one." src={{ url: D.SOURCES.cgd5.url, label: "CGD's paper" }} items={group("cgd")} active={active && active.id} onPick={loadPreset} />
          <Menu label="Fuse's proposal" note="Fuse argues for this vision in By Design (December 2026). These presets show the parts that touch MCC." src={{ url: "https://www.fusedev.org/publications/", label: "Fuse's report" }} items={group("fuse")} active={active && active.id} onPick={loadPreset} />
          <Menu label="Cautionary tales" items={group("fun")} active={active && active.id} onPick={loadPreset} />
          {group("tnfa").map(p => <button key={p.id} className={"pill" + (active && active.id === p.id ? " on" : "")} title={p.quip} onClick={() => loadPreset(p)}>{p.n}</button>)}
        </nav>
        <div className="acts">
          <button className="pill" onClick={() => setModal("about")}>How this works</button>
          <button className="pill" onClick={() => { setCopied(false); setModal("share"); }}>Share</button>
          <Cta soft>The note</Cta>
        </div>
      </header>

      <main className="grid">
        <aside className={"col-bench" + (benchOpen ? " open" : "")}>
          <Bench D={D} BY={BY} on={on} sel={sel} onSelect={id => { setSel(id); setBenchOpen(false); }} onToggle={toggle} onHover={setHover} onClose={benchOpen ? () => setBenchOpen(false) : null} />
        </aside>

        <section className="col-center">
          <div className="verdict" aria-live="polite">
            {on.some(i => BY[i].ph) && <Placeholder />}
            <p className="kicker">What you built{active && active.id !== "built" ? " · " + active.n : ""}</p>
            <h2>{v.title}</h2>
            <p>{v.line}{touched && !same && <> <Cta soft>Why</Cta></>}</p>
            {active && active.id !== "built" && <p className="quip">{active.quip}</p>}
            {near && <p className="near">Closest proposal: {near.p.n}. Both add {near.shared.map(i => BY[i].n.split(" ").map(w => /^[A-Z]{2,}/.test(w) ? w : w.toLowerCase()).join(" ")).join(", ")}.</p>}
            {active && active.src.length > 0 && <Sources D={D} ids={active.src} />}
          </div>
          <Tower D={D} BY={BY} r={r} on={on} focus={focus} sel={sel} test={test} allLinks={allLinks}
            quake={withTest(quake)} stamp={withTest(stamp)} playing={playing} onPlay={playAll}
            onSelect={id => setSel(s => s === id ? null : id)} onHover={setHover} />
          <div className="legend">
            <span><i className="key needs" />rests on</span>
            <span><i className="key supports" />reinforces</span>
            <span><i className="key strains" />leans on</span>
            <span><i className="sw strained" />strained</span>
            <span><i className="sw reinforced" />reinforced</span>
            <span><i className="sw added" />added</span>
            <label><input type="checkbox" checked={allLinks} onChange={e => setAllLinks(e.target.checked)} /> Show all links</label>
          </div>
          <p className="hint">Click a block to see what it rests on, what it reinforces and what leans on it.</p>
        </section>

        <section className="col-right">
          <Panels D={D} BY={BY} r={r} k={k} all={all} same={same} tab={tab} setTab={setTab} focusTest={focusTest} setFocusTest={setFocusTest}
            revealed={revealed} quake={quake && quake.id} playing={playing} onShake={shake} onPlayAll={playAll}
            tol={tol} setTol={setTol} won={won} />
          {sel && <Detail D={D} BY={BY} r={r} id={sel} last={last} onToggle={toggle} onClose={() => setSel(null)} onEdit={edit} />}
        </section>
      </main>

      <button className="bench-fab" onClick={() => setBenchOpen(true)}>+ Add from the bench</button>

      <footer className="foot">
        All scores are the author's judgment, not polled positions. Jenga is a registered trademark of its owner; this independent explainer is not affiliated with, sponsored by, or endorsed by the owner of Jenga or by Hasbro.
      </footer>

      {modal === "about" && (
        <Modal title="How this works" onClose={() => setModal(null)}>
          <ol className="points">
            <li><b>There is no single right MCC.</b> The tower as built holds up well under shocks. It meets few of the newer demands people make of it, such as scale, matching a rival or a visible US return.</li>
            <li><b>Every change is a trade.</b> Some blocks reinforce others and some lean on them. Click any block to see which.</li>
            <li><b>One tool cannot carry every objective.</b> Load on enough jobs and every block does less of each.</li>
          </ol>
          <h3>Reading the tower</h3>
          <ul>
            <li>A solid line points to what a block rests on. If that block is pulled, the one above is weakened.</li>
            <li>A green line points to what a block reinforces. A reinforced block does more for its backers.</li>
            <li>An orange dashed line points to what a block leans on. A strained block does less.</li>
            <li>Words, not numbers, compare your build with MCC as built: up a lot, down a little, and so on.</li>
          </ul>
          <h3>Sources and judgment</h3>
          <p>Audience, rigor, leverage, load, strain and support scores are the author's judgment and will differ by country and by year. Blocks tagged Cited or Proposed rest on published sources listed in the note. Blocks tagged Listed by CGD come from CGD's <a href="https://www.cgdev.org/publication/defining-post-usaid-era-five-options-what-comes-next" target="_blank" rel="noopener">five options paper</a>, which summarizes options others have floated without backing them. Blocks tagged Proposed (Fuse, 2026) come from Fuse's <a href="https://www.fusedev.org/assets/By-Design-Fuse-December-2026.pdf" target="_blank" rel="noopener">By Design</a>, which argues for its own vision. Blocks tagged Placeholder, and the placeholder TNFA-style package, are not TNFA proposals: they were put together from unreviewed internal drafts to test the idea, and TNFA has not reviewed or endorsed them. The author works at TNFA. Blocks tagged Illustrative or My read do not rest on a source.</p>
          <h3>Proposals and research cited</h3>
          <ul className="srcs">
            {Object.entries(D.SOURCES).map(([k, s]) => <li key={k}><a href={s.url} target="_blank" rel="noopener">{s.n}</a></li>)}
          </ul>
          <p className="note">Jenga is a registered trademark of its owner. This project is an independent policy explainer and is not affiliated with, sponsored by, or endorsed by the owner of Jenga or by Hasbro. The tower of blocks is used only as a familiar metaphor.</p>
          <p><Cta /></p>
        </Modal>
      )}
      {modal === "share" && (
        <Modal title="Share or argue" onClose={() => setModal(null)}>
          <p>The link carries your build and your tolerance settings.</p>
          <div className="bar"><button className="pill" onClick={copy}>{copied ? "Link copied" : "Copy link to this build"}</button></div>
          <textarea readOnly value={location.href} aria-label="Link to this build" />
          <p>Changed a block's scores? Send them with your argument.</p>
          <textarea readOnly value={changedScores()} aria-label="Changed scores" />
        </Modal>
      )}
    </div>
  );
}
