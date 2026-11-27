// Ideas people have proposed, pushed or resisted. Hover to see on the tower what a block would touch.
export default function Bench({ D, BY, on, sel, onSelect, onToggle, onHover, onClose }) {
  const cats = {};
  D.BLOCKS.filter(b => !b.on).forEach(b => { (cats[b.cat] = cats[b.cat] || []).push(b); });
  const helps = id => D.TESTS.filter(t => t.kind === "demand" && t.carriers.includes(id)).map(t => t.n);
  return (
    <div className="bench">
      <div className="bench-head">
        <h2>The bench</h2>
        {onClose && <button className="x" onClick={onClose} aria-label="Close the bench">×</button>}
      </div>
      <p className="note">Proposals with real backers. Hover one to see what it would lean on or reinforce. Add it with +.</p>
      {Object.keys(cats).map(c => (
        <div key={c} className="bench-cat">
          <h3>{D.CATS[c]}</h3>
          <ul>
            {cats[c].map(b => {
              const isOn = on.includes(b.id), h = helps(b.id);
              return (
                <li key={b.id} className={(isOn ? "in " : "") + (sel === b.id ? "sel" : "")}
                  onMouseEnter={() => onHover(b.id)} onMouseLeave={() => onHover(null)}>
                  <button className="bname" onClick={() => onSelect(b.id)} title={b.d}>
                    <b>{b.n}</b>
                    {b.ph && <span className="ph-tag">Placeholder, not a TNFA proposal</span>}
                    {h.length > 0 && <span className="helps">Helps with: {h.join("; ")}</span>}
                  </button>
                  <button className={"add" + (isOn ? " on" : "")} onClick={() => onToggle(b.id)}
                    aria-label={(isOn ? "Remove " : "Add ") + b.n} aria-pressed={isOn}>{isOn ? "✓" : "+"}</button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
