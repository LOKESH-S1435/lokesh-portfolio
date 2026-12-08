import { useState } from "react";

const vendors = {
  Cisco: { model: "Campus access switch", status: "Cisco adapter builds on generic SNMP and includes additional platform operations." },
  Aruba: { model: "Distribution switch", status: "Aruba devices use the generic SNMP adapter directly. The Aruba-specific adapter is a placeholder." },
  SonicWall: { model: "Edge firewall", status: "SonicWall adapter is a placeholder in the reviewed source. This record is demonstration-only." },
  "Generic SNMP": { model: "Managed switch", status: "Generic SNMP adapter reads standard system and interface data when the device exposes it." },
};
const stages = [
  { name: "Collect", text: "An adapter reads vendor-specific or standard data. This demo substitutes a synthetic record." },
  { name: "Normalize", text: "The shared adapter contract gives identity, interfaces and neighbor data a common structure." },
  { name: "Store", text: "PostgreSQL models and migrations define durable inventory and related data. Redis supports background processing and event delivery." },
  { name: "Present", text: "FastAPI device and topology endpoints supply the React frontend." },
];

export default function Architecture() {
  const [vendor, setVendor] = useState("Cisco");
  const [stage, setStage] = useState(0);
  return (
    <div className="lab-split">
      <section className="lab-panel">
        <small className="lab-caption">In development · Interactive architecture prototype</small>
        <h2>Vendor adapter to topology</h2>
        <p>Select a vendor and step through the data flow.</p>
        <div className="lab-controls lab-filters">
          <label>Vendor<select value={vendor} onChange={(event) => { setVendor(event.target.value); setStage(0); }}>
            {Object.keys(vendors).map((name) => <option key={name}>{name}</option>)}
          </select></label>
        </div>
        <p>{vendors[vendor].status}</p>
        <div className="lab-controls" aria-label="Data flow stages">
          {stages.map(({ name }, index) => <button key={name} aria-pressed={stage === index} onClick={() => setStage(index)}>{name}</button>)}
        </div>
        <h3>{stages[stage].name}</h3>
        <p role="status">{stages[stage].text}</p>
      </section>
      <section className="lab-panel">
        <h2>Synthetic record</h2>
        <dl className="lab-data">
          <div><dt>Device</dt><dd>LAB-NODE-01</dd></div>
          <div><dt>{stage === 0 ? "Source vendor" : "Normalized vendor"}</dt><dd>{vendor}</dd></div>
          <div><dt>Device class</dt><dd>{vendors[vendor].model}</dd></div>
          {stage >= 1 && <div><dt>Management address</dt><dd>192.0.2.30</dd></div>}
          {stage >= 2 && <div><dt>Inventory group</dt><dd>Campus demonstration</dd></div>}
          {stage === 3 && <div><dt>Topology relationship</dt><dd>LAB-CORE-01 → LAB-NODE-01</dd></div>}
        </dl>
        <details><summary>Security architecture and roadmap</summary>
          <p>The codebase includes authentication, audit log models and device credential handling. Next steps for this prototype include validating least-privilege roles, exercising representative device models and documenting adapter coverage.</p>
        </details>
      </section>
    </div>
  );
}
