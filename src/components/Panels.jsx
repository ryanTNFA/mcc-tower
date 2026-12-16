import * as M from "../model/model.js";
import { Meter, Cta } from "./Ui.jsx";

export const DIALS = [["funding", "Bipartisan funding"], ["leverage", "In-country leverage"], ["evidence", "Economic rigor"], ["speed", "Speed"]];
const TABS = [["tests", "Tests"], ["trade", "Trade-offs"], ["backers", "Backers"], ["try", "Try"], ["settings", "Tolerance"]];

function Trade({ D, BY, r, k, same }) {
  if (same) return <p>This is MCC as built. Pull a block, add one from the bench, or start from a preset. Every change shows here as what you gain and what you spend.</p>;
  return (
    <div className="statement">
      {k.gains.length ? <div className="gn"><p>You gain:</p><ul>{k.gains.map(x => <li key={x}>{x}</li>)}</ul></div> : <p>No group or capacity gains by a clear margin.</p>}
      {k.headlines.length ? <div className="hl"><p>At your tolerance, you spend:</p><ul>{k.headlines.map(x => <li key={x.text}>{x.text}</li>)}</ul></div> : <p>Nothing you spend goes past your tolerance.</p>}
      {k.footnotes.length > 0 && <details><summary>{k.footnotes.length} smaller shifts inside your tolerance</summary><ul>{k.footnotes.map(x => <li key={x.text}>{x.text}</li>)}</ul></details>}
      {r.unsupported.length > 0 && <p className="note">Left without what they rest on: {r.unsupported.map(u => BY[u.id].n + " (needs " + u.missing.map(m => BY[m].n).join(", ") + ")").join("; ")}.</p>}
    </div>
  );
}

// What happened, in a line: which carriers buckled, or that crowding sapped them all.
function story(x, r) {
  const weak = x.rows.filter(c => c.state !== "holding").map(c => c.n), crowd = r.dil < 1 ? " The tower is over capacity, so every block does less." : "";
  const names = weak.length < 2 ? weak.join("") : weak.slice(0, -1).join(", ") + " and " + weak[weak.length - 1];
  if (x.level === 0) return weak.length ? "It held, though " + names + " wobbled." : "It held. Every block carrying it stayed up.";
  if (x.level === 1) return (weak.length ? "It shook. " + names + " buckled." : "It shook.") + crowd;
  return (weak.length ? "It gave way. " + names + " could not carry it." : "It gave way.") + crowd;
}

// Shocks start sealed: you hit the tower with one to find out whether it holds. They reseal when the build changes.
function Tests({ D, r, all, focusTest, setFocusTest, revealed, quake, playing, onShake, onPlayAll }) {
  const count = kind => { const xs = all.filter(x => x.test.kind === kind); return xs.filter(x => x.ok).length + " of " + xs.length; };
  const shocks = all.filter(x => x.test.kind === "shock"), tried = shocks.filter(x => revealed.has(x.test.id)).length;
  const group = (kind, title, note, extra) => (
    <div className="tgroup">
      <h3>{title}</h3>
      <p className="note">{note}</p>
      {extra}
      <ul className="tests">
        {all.filter(x => x.test.kind === kind).map(x => {
          const open = focusTest === x.test.id, shock = kind === "shock", seen = !shock || revealed.has(x.test.id), running = quake === x.test.id;
          const click = () => open ? setFocusTest(null) : shock ? onShake(x.test.id) : setFocusTest(x.test.id);
          return (
            <li key={x.test.id} className={(open ? "open" : "") + (shock && !seen ? " sealed" : "")}>
              <button onClick={click} aria-expanded={open} title={shock && !seen ? x.test.q + " Click to hit the tower with it." : undefined}>
                <span>{x.test.n}</span>
                {seen ? <span className={"dot l" + x.level + (shock ? " pop" : "")}>{x.verdict}</span>
                  : <span className={"dot mystery" + (running ? " running" : "")}>{running ? "shaking…" : "?"}</span>}
              </button>
              {open && (
                <div className="tdetail">
                  {shock && <p className={"story l" + x.level}>{story(x, r)}</p>}
                  <p>{x.test.q}</p>
                  <p className="note">{kind === "demand" ? "Met by any " + x.test.need + " of these, holding:" : "Carried by all of these:"}</p>
                  <ul>{x.rows.map(c => <li key={c.id} className={"c-" + c.state}>{c.n}: {c.state}</li>)}</ul>
                  {x.weakAud.length > 0 && <p className="note">And what you would lean on is thinner: {x.weakAud.map(a => M.who(D, a.id)).join(", ")}.</p>}
                  <p className="ctarow"><Cta>Why it comes out this way</Cta></p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
  return (
    <div>
      {group("shock", "Shocks: does it stay standing?" + (tried === shocks.length ? " Holds " + count("shock") : ""),
        tried === shocks.length ? "MCC as built was designed for these. Change the build and they reseal." : "Hit the tower with each one to find out. MCC as built was designed for these.",
        <p className="playrow"><button className="pill play" onClick={onPlayAll} aria-pressed={playing}>{playing ? "■ Stop" : "▶ Play all five"}</button>{tried > 0 && tried < shocks.length && <span className="note"> Tried {tried} of {shocks.length}</span>}</p>)}
      {group("demand", "Demands: can it do the job? Meets " + count("demand"), "Jobs people now ask of MCC. The tower as built was not designed for most of them.")}
    </div>
  );
}

function Backers({ D, r }) {
  const used = r.load / r.budget, cw = r.dil < 1 ? ["more than it can carry", "down"] : used > 0.85 ? ["nearly full", "same"] : ["room left", "up"];
  return (
    <div>
      {D.AUD.map((a, i) => <Meter key={a.id} label={a.n} x={r.ratio[i]} aud />)}
      <p className="note">The line on each bar marks the tower as built.</p>
      <h3>What the tower can do</h3>
      <Meter label="Prize: what partners want" x={r.prizeR} />
      <Meter label="Gate: what the US can condition" x={r.gateR} />
      <Meter label="Economic rigor: can it show the money works" x={r.rigR} />
      <div className="row"><span>Load on staff, time, money</span><span className="meter"><i className={r.dil < 1 ? "dn" : ""} style={{ width: Math.min(100, used * 66.6) + "%" }} /></span><span className={"chg " + cw[1]}>{cw[0]}</span></div>
      {r.dil < 1 && <p className="note">Over capacity. Every block now does less of its job, for everyone. Larger staff or a bigger agency raise what the tower can carry.</p>}
    </div>
  );
}

function Try({ D, won }) {
  return (
    <ul className="chal">
      {D.CHALLENGES.map(c => <li key={c.id} className={won[c.id] ? "done" : ""}><span className="box">{won[c.id] ? "✓" : ""}</span><span><b>{c.n}.</b> {c.d}</span></li>)}
    </ul>
  );
}

function Settings({ tol, setTol }) {
  const TL = ["Cautious", "Balanced", "Bold"];
  return (
    <div>
      <p className="note">Tolerance never changes the readouts. It sets how big a loss has to be before it counts as a headline.</p>
      <div className="bar">{TL.map((t, i) => <button key={t} className="pill" aria-pressed={DIALS.every(d => tol[d[0]] === i)} onClick={() => setTol(Object.fromEntries(DIALS.map(d => [d[0], i])))}>{t}</button>)}</div>
      <div className="dials">
        {DIALS.map(d => (
          <div className="dial" key={d[0]}>
            <label htmlFor={"d_" + d[0]}>{d[1]}</label>
            <input type="range" min="0" max="2" step="1" id={"d_" + d[0]} value={tol[d[0]]} onChange={e => setTol({ ...tol, [d[0]]: +e.target.value })} />
            <span>{["Can afford little loss", "Some loss is fine", "Willing to lose a lot"][tol[d[0]]]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Panels(p) {
  const { tab, setTab, all } = p;
  const label = id => TABS.find(t => t[0] === id)[1];
  return (
    <div className="panels">
      <div className="tabs" role="tablist">
        {TABS.map(([id]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label(id)}</button>)}
      </div>
      <div className="tabbody" role="tabpanel">
        {tab === "trade" && <Trade {...p} />}
        {tab === "tests" && <Tests {...p} />}
        {tab === "backers" && <Backers {...p} />}
        {tab === "try" && <Try {...p} />}
        {tab === "settings" && <Settings {...p} />}
      </div>
    </div>
  );
}
