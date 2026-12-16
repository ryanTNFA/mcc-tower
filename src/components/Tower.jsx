import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as M from "../model/model.js";

const COL = { core: "var(--c1)", mech: "var(--c2)", pol: "var(--c4)" };
const TAG = { reinforced: "reinforced", strained: "strained", "barely holding": "barely" };

// How every block in the tower relates to the focused block: it rests on it (or the focus rests on it),
// it strains it (either way), or it reinforces it (either way).
export function relations(D, BY, on, f) {
  const rel = {};
  if (!f) return rel;
  const b = BY[f], inT = new Set(on);
  const set = (id, k) => { if (id !== f && inT.has(id) && !rel[id]) rel[id] = k; };
  b.needs.forEach(n => set(n, "needs"));
  b.strains.forEach(s => set(s.t, "strains"));
  b.supports.forEach(s => set(s.t, "supports"));
  D.BLOCKS.forEach(x => {
    if (!inT.has(x.id)) return;
    if (x.needs.includes(f)) set(x.id, "needs");
    if (x.strains.some(s => s.t === f)) set(x.id, "strains");
    if (x.supports.some(s => s.t === f)) set(x.id, "supports");
  });
  return rel;
}

// Where a line from the middle of rect r, heading (dx, dy), leaves its edge.
function edgePoint(r, dx, dy) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (!dx && !dy) return [cx, cy];
  const sx = dx ? (r.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (r.h / 2) / Math.abs(dy) : Infinity, s = Math.min(sx, sy);
  return [cx + dx * s, cy + dy * s];
}
const f1 = n => n.toFixed(1);
// Neighbors share an edge, so a straight line between them would be a few pixels long and hidden in the gap.
// Draw those as an arch that rises out of one block and lands in the other, over the edge they share.
function neighborPath(a, b) {
  const gx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), gy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  if (gx > 24 || gy > 24) return null;
  const h = 40;
  if (gy <= 0 || (gx > gy && gx >= 0)) { // side by side: arch over the top
    const right = b.x > a.x, y = Math.min(a.y, b.y) + 10;
    const px = right ? a.x + a.w - 30 : a.x + 30, qx = right ? b.x + 30 : b.x + b.w - 30;
    return `M${f1(px)},${f1(y)} C${f1(px)},${f1(y - h)} ${f1(qx)},${f1(y - h)} ${f1(qx)},${f1(y)}`;
  }
  // stacked: arch out to the right
  const down = b.y > a.y, x = Math.max(a.x + a.w, b.x + b.w) - 12;
  const py = down ? a.y + a.h - 18 : a.y + 18, qy = down ? b.y + 18 : b.y + b.h - 18;
  return `M${f1(x)},${f1(py)} C${f1(x + h)},${f1(py)} ${f1(x + h)},${f1(qy)} ${f1(x)},${f1(qy)}`;
}
function path(a, b) {
  const near = neighborPath(a, b);
  if (near) return near;
  const dx = (b.x + b.w / 2) - (a.x + a.w / 2), dy = (b.y + b.h / 2) - (a.y + a.h / 2);
  const p = edgePoint(a, dx, dy), q = edgePoint(b, -dx, -dy), len = Math.hypot(dx, dy) || 1, k = Math.min(36, len * 0.22);
  const cx = (p[0] + q[0]) / 2 - dy / len * k, cy = (p[1] + q[1]) / 2 + dx / len * k;
  return `M${p[0].toFixed(1)},${p[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
}

// quake: the shock now hitting the tower (its test result plus a key per run); stamp: the verdict just after.
export default function Tower({ D, BY, r, on, focus, sel, test, allLinks, onSelect, onHover, quake, stamp, playing, onPlay }) {
  const stage = useRef(null), refs = useRef({});
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [pos, setPos] = useState({});
  // When a shock makes the tower give way, every block gets its own path to the floor, then flies back.
  // When it only strains the tower, the blocks sag and tilt, the strained carriers drop further, then all settle back.
  const [scatter, setScatter] = useState(null);
  useLayoutEffect(() => {
    if (quake && stage.current) {
      // On narrow screens the panel sits below the tower: bring the tower into view so the shock can be seen.
      const s = stage.current.getBoundingClientRect();
      if (s.top < 0 || s.bottom > window.innerHeight) stage.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (!quake || quake.level === 0 || !stage.current) { setScatter(null); return; }
    const S = stage.current.getBoundingClientRect(), out = {}, full = quake.level === 2;
    const weak = new Set(quake.rows.filter(x => x.state !== "holding").map(x => x.id));
    Object.entries(refs.current).forEach(([id, el]) => {
      if (!el) return;
      const b = el.getBoundingClientRect(), floor = Math.max(0, S.bottom - 10 - b.bottom), k = full ? 1 : weak.has(id) ? 0.45 : 0.18;
      out[id] = { tx: Math.round((Math.random() - 0.5) * 2 * (30 + floor * 0.4) * k), ty: Math.round(floor * (0.9 + Math.random() * 0.1) * k),
        rot: Math.round((Math.random() - 0.5) * 2 * (20 + Math.min(75, floor * 0.35)) * (full ? 1 : k + 0.12)), dl: Math.round(Math.random() * (full ? 140 : 60)) };
    });
    setScatter(out);
  }, [quake && quake.key]);
  const extras = on.filter(i => !BY[i].on);
  const rows = [];
  for (let row = 1; row <= 4; row++) rows.push(D.BLOCKS.filter(b => b.row === row).map(b => b.id));
  for (let i = 0; i < extras.length; i += 4) rows.push(extras.slice(i, i + 4));
  // TOP keeps a strip clear above the tower for the shake button.
  const gap = 6, TOP = onPlay ? 34 : 0, rowH = box.h ? Math.max(28, Math.min(78, (box.h - 20 - TOP - (rows.length - 1) * gap) / rows.length)) : 60;
  const compact = rowH < 46;

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const o = el.getBoundingClientRect(), p = {};
    Object.entries(refs.current).forEach(([id, n]) => {
      if (!n) return;
      const b = n.getBoundingClientRect();
      p[id] = { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height };
    });
    setPos(p);
  }, [on, box, rowH, r]);

  const rel = useMemo(() => relations(D, BY, on, focus), [D, BY, on, focus]);
  const L = useMemo(() => M.links(D, on).filter(l => l.live), [D, on, r]);
  const shown = focus && r.on[focus] ? L.filter(l => l.from === focus || l.to === focus) : allLinks ? L : [];
  const tmap = {};
  if (test) test.rows.forEach(x => { tmap[x.id] = x.state; });

  function block(id) {
    const b = BY[id], inT = r.on[id], cls = ["blk"];
    if (rel[id]) cls.push("rel-" + rel[id]);
    if (id === sel) cls.push("sel");
    if (tmap[id]) cls.push(tmap[id] === "holding" ? "held" : "hit");
    const qrow = quake && quake.level === 0 && quake.rows.find(x => x.id === id);
    if (qrow) cls.push("q-glow");
    const sc = quake && quake.level > 0 && scatter && scatter[id];
    const fly = sc ? { "--tx": sc.tx + "px", "--ty": sc.ty + "px", "--rot": sc.rot + "deg", "--dl": sc.dl + "ms" } : {};
    const common = {
      ref: n => { refs.current[id] = n; }, className: "", style: { height: rowH, ...fly },
      onClick: () => onSelect(id), onMouseEnter: () => onHover(id), onMouseLeave: () => onHover(null),
      onFocus: () => onHover(id), onBlur: () => onHover(null)
    };
    if (!inT) {
      cls.push("gap");
      return <button key={id} {...common} className={cls.join(" ")} aria-label={b.n + ", pulled. Open details."}>{b.n}{!compact && <small>pulled</small>}</button>;
    }
    const s = r.str[id], st = M.state(s);
    if (!b.on) cls.push("added");
    if (st === "strained" || st === "barely holding") cls.push("strained");
    if (st === "barely holding") cls.push("weak");
    if (st === "reinforced") cls.push("reinforced");
    if (compact) cls.push("compact");
    return (
      <button key={id} {...common} className={cls.join(" ")} style={{ height: rowH, "--k": COL[b.cat] || "var(--c3)", ...fly }} title={b.n + " (" + st + "). " + b.d} aria-label={b.n + ", " + st + ". Open details."}>
        <span className="nm">{b.n}</span>
        {!compact && <small>{b.s}</small>}
        {TAG[st] && <span className="tag">{TAG[st]}</span>}
      </button>
    );
  }

  return (
    <div className={"stage" + (quake ? " quaking" : "")} ref={stage} style={{ "--rows": rows.length }}>
      {onPlay && <button className="playbtn" onClick={onPlay} aria-pressed={playing}>{playing ? "■ Stop" : "▶ Shake it"}</button>}
      {(quake || stamp) && (
        <div className="qcap" key={"cap:" + (quake || stamp).key} aria-live="polite">
          <b>{(quake || stamp).test.n}</b>
          {quake ? <span>{quake.test.q}</span> : <span className={"stamp l" + stamp.level}>{stamp.verdict}</span>}
        </div>
      )}
      <div className={"tower" + (quake ? " q" + quake.level : "")} key={quake ? "tw:" + quake.key : "tw"} style={{ gap }}>
        {rows.map((ids, i) => <div key={i} className="lvl" style={{ height: rowH }}>{ids.map(block)}</div>)}
      </div>
      <svg className="links" aria-hidden="true">
        <defs>
          {["needs", "strains", "supports"].map(k => (
            <marker key={k} id={"ar-" + k} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className={"mk " + k} />
            </marker>
          ))}
        </defs>
        {/* a light outline under each line keeps it readable where it crosses a block */}
        {shown.map((l, i) => pos[l.from] && pos[l.to] && (
          <path key={"h" + i} d={path(pos[l.from], pos[l.to])} className={"halo" + (focus ? "" : " faint")} style={{ strokeWidth: 5 + l.amt * 0.8 }} />
        ))}
        {shown.map((l, i) => pos[l.from] && pos[l.to] && (
          <path key={i} d={path(pos[l.from], pos[l.to])} className={"ln " + l.kind + (focus ? "" : " faint")}
            style={{ strokeWidth: 2 + l.amt * 0.8 }} markerEnd={"url(#ar-" + l.kind + ")"} />
        ))}
      </svg>
    </div>
  );
}
