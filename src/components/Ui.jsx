import { useEffect, useRef, useState } from "react";
import * as M from "../model/model.js";
import { ARTICLE } from "../article.js";

// Change in words and an arrow, compared with the tower as built.
export function Chg({ x, aud }) {
  const c = M.change(x, aud);
  return <span className={"chg " + c.dir}>{c.dir === "up" ? "▲ " : c.dir === "down" ? "▼ " : "– "}{c.word}</span>;
}

export function Meter({ label, x, aud }) {
  const w = x <= 0 ? 3 : Math.max(0, Math.min(1.5, x)) / 1.5 * 100;
  return (
    <div className="row">
      <span>{label}</span>
      <span className="meter"><i className={x <= 0 ? "neg" : x < 0.97 ? "dn" : ""} style={{ width: w + "%" }} /></span>
      <Chg x={x} aud={aud} />
    </div>
  );
}

export function Cta({ soft, children }) {
  return (
    <a className={"cta" + (soft ? " soft" : "")} href={ARTICLE.url} target="_blank" rel="noopener">
      {children || "Read the note: " + ARTICLE.title} →
    </a>
  );
}

// Links to the published work a block or build rests on.
export function Sources({ D, ids, label = "Source" }) {
  return (
    <p className="src">{label}{ids.length > 1 ? "s" : ""}:{" "}
      {ids.map((s, i) => <span key={s}>{i > 0 && "; "}<a href={D.SOURCES[s].url} target="_blank" rel="noopener">{D.SOURCES[s].n}</a></span>)}
    </p>
  );
}

// Shown wherever placeholder TNFA material appears, so no one reads it as TNFA's position.
export function Placeholder() {
  return (
    <div className="ph-banner" role="note">
      <b>Placeholder, not a TNFA proposal.</b> These blocks were put together from unreviewed internal drafts to test the idea. They do not represent TNFA's approach, and TNFA has not reviewed or endorsed them.
    </div>
  );
}

function useDismiss(open, close, ref) {
  useEffect(() => {
    if (!open) return;
    const away = e => { if (ref && ref.current && !ref.current.contains(e.target)) close(); };
    const key = e => { if (e.key === "Escape") close(); };
    if (ref) document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, [open, close, ref]);
}

// A dropdown of presets. With src ({ url, label }), a small link beside the button opens the source itself.
export function Menu({ label, note, src, items, active, onPick }) {
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(false);
  const ref = useRef(null);
  useDismiss(open, () => setOpen(false), ref);
  const cur = items.some(p => p.id === active);
  // Open leftward when a menu sits too near the right edge for the popup to fit.
  const toggle = () => { if (!open && ref.current) setFlip(ref.current.getBoundingClientRect().left + 340 > window.innerWidth); setOpen(!open); };
  return (
    <div className="menu" ref={ref}>
      <button className={"pill" + (cur ? " on" : "")} aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
        {label} <span aria-hidden="true">▾</span>
      </button>
      {src && <a className="menu-src" href={src.url} target="_blank" rel="noopener" title={(note ? note + " " : "") + "Opens " + src.label + "."} aria-label={"Open " + src.label}>i</a>}
      {open && (
        <div className={"menu-pop" + (flip ? " flip" : "")} role="menu">
          {note && <p className="menu-note">{note}{src && <> <a href={src.url} target="_blank" rel="noopener">Read {src.label} →</a></>}</p>}
          {items.map(p => (
            <button key={p.id} role="menuitem" className={"menu-item" + (p.id === active ? " on" : "")} onClick={() => { onPick(p); setOpen(false); }}>
              <b>{p.n}</b><span>{p.quip}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useDismiss(true, onClose, null);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><h2>{title}</h2><button className="x" onClick={onClose} aria-label="Close">×</button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
