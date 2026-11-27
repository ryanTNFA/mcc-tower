import * as M from "../model/model.js";
import { Chg, Sources, Placeholder } from "./Ui.jsx";

// Everything about one block: what it is, who backs it, and how it connects to the rest of the tower.
export default function Detail({ D, BY, r, id, last, onToggle, onClose, onEdit }) {
  const b = BY[id], inT = !!r.on[id], s = inT ? r.str[id] : 0;
  const names = test => D.AUD.filter((a, i) => test(b.a[i])).map(a => a.s).join(", ") || "no one strongly";
  const nm = x => BY[x].n + (r.on[x] ? "" : " (not in the tower)");
  const restsOnIt = D.BLOCKS.filter(x => x.needs.includes(id));
  const strainedBy = D.BLOCKS.filter(x => r.on[x.id] && x.strains.some(t => t.t === id));
  const supportedBy = D.BLOCKS.filter(x => r.on[x.id] && x.supports.some(t => t.t === id));
  const carries = D.TESTS.filter(t => t.carriers.includes(id));
  const action = inT ? (b.on ? "Pull this block" : "Remove from the tower") : (b.on ? "Put it back" : "Add to the tower");

  let changed = null;
  if (last && last.id === id && last.prev) {
    const R = (a, p) => p > 0 ? a / p : (a > p ? 1.3 : 1);
    const ch = D.AUD.map((a, i) => ({ n: a.n, x: R(r.ratio[i], last.prev.ratio[i]), aud: true }));
    ch.push({ n: "Gate", x: R(r.gateR, last.prev.gateR) }, { n: "Prize", x: R(r.prizeR, last.prev.prizeR) }, { n: "Economic rigor", x: R(r.rigR, last.prev.rigR) });
    const before = M.runAll(D, last.prev), after = M.runAll(D, r);
    const tests = after.filter((x, i) => x.level !== before[i].level).map(x => x.test.n + ": " + x.verdict);
    changed = { rows: ch.filter(c => M.change(c.x).dir !== "same").sort((p, q) => Math.abs(q.x - 1) - Math.abs(p.x - 1)).slice(0, 6), tests };
  }

  return (
    <aside className="detail" aria-label={"About " + b.n}>
      <div className="detail-head">
        <div>
          <p className="kicker">{D.CATS[b.cat]} · {b.basis}{inT ? " · " + M.state(s) : b.on ? " · pulled" : " · on the bench"}</p>
          <h2>{b.n}</h2>
        </div>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
      </div>
      {b.ph && <Placeholder />}
      <p>{b.d}</p>
      {b.src.length > 0 && <Sources D={D} ids={b.src} />}
      <button className="cta act" onClick={() => onToggle(id)}>{action}</button>
      {changed && (
        <div className="moved">
          <h3>What this move changed</h3>
          {changed.rows.length || changed.tests.length ? (
            <ul>
              {changed.rows.map(c => <li key={c.n}>{c.n} <Chg x={c.x} aud={c.aud} /></li>)}
              {changed.tests.map(t => <li key={t}>{t}</li>)}
            </ul>
          ) : <p className="note">Nothing you can see yet.</p>}
        </div>
      )}
      <dl>
        <dt>Who wants it</dt><dd>{names(v => v >= 2)}</dd>
        <dt>Who pushes back</dt><dd>{names(v => v < 0)}</dd>
        {b.rig !== 0 && <><dt>Economic rigor</dt><dd>{b.rig > 0 ? "Adds to it" : "Costs some of it"}</dd></>}
        {b.needs.length > 0 && <><dt><i className="key needs" />Rests on</dt><dd>{b.needs.map(n => <div key={n}>{nm(n)}: {b.nwhy[n]}</div>)}</dd></>}
        {restsOnIt.length > 0 && <><dt><i className="key needs" />What rests on it</dt><dd>{restsOnIt.map(x => <div key={x.id}>{nm(x.id)}: {x.nwhy[id]}</div>)}</dd></>}
        {b.supports.length > 0 && <><dt><i className="key supports" />What it reinforces</dt><dd>{b.supports.map(t => <div key={t.t}>{nm(t.t)}: {t.why}</div>)}</dd></>}
        {supportedBy.length > 0 && <><dt><i className="key supports" />What reinforces it</dt><dd>{supportedBy.map(x => <div key={x.id}>{x.n}: {x.supports.find(t => t.t === id).why}</div>)}</dd></>}
        {b.strains.length > 0 && <><dt><i className="key strains" />What it leans on</dt><dd>{b.strains.map(t => <div key={t.t}>{nm(t.t)}: {t.why}</div>)}</dd></>}
        {strainedBy.length > 0 && <><dt><i className="key strains" />What leans on it</dt><dd>{strainedBy.map(x => <div key={x.id}>{x.n}: {x.strains.find(t => t.t === id).why}</div>)}</dd></>}
        {carries.length > 0 && <><dt>Tests it helps with</dt><dd>{carries.map(t => t.n).join("; ")}</dd></>}
      </dl>
      <details>
        <summary>Disagree? Edit this block's scores</summary>
        <div className="edit">
          {D.AUD.map((a, i) => (
            <label key={a.id}>{a.n}<input type="number" min="-3" max="3" step="1" value={b.a[i]} onChange={e => onEdit(b, "a" + i, e.target.value)} /></label>
          ))}
          <label>Economic rigor (-3 to 3)<input type="number" min="-3" max="3" value={b.rig} onChange={e => onEdit(b, "rig", e.target.value)} /></label>
          <label>Partners want it (0-3)<input type="number" min="0" max="3" value={b.want} onChange={e => onEdit(b, "want", e.target.value)} /></label>
          <label>US gate (0-3)<input type="number" min="0" max="3" value={b.gate} onChange={e => onEdit(b, "gate", e.target.value)} /></label>
          <label>Load (0-5)<input type="number" min="0" max="5" value={b.wt} onChange={e => onEdit(b, "wt", e.target.value)} /></label>
        </div>
      </details>
    </aside>
  );
}
