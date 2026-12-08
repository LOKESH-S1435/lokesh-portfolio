import { useState } from "react";
import { Debrief } from "./CyberLab.jsx";

const devices = [
  { id: "FW-01", role: "Firewall", x: 260, y: 30 },
  { id: "CORE-01", role: "Core switch", x: 260, y: 105, parent: "FW-01" },
  { id: "DIST-01", role: "Distribution switch", x: 165, y: 185, parent: "CORE-01" },
  { id: "SRV-01", role: "Server", x: 400, y: 185, parent: "CORE-01" },
  { id: "ACCESS-01", role: "Access switch", x: 165, y: 270, parent: "DIST-01" },
  { id: "WS-01", role: "Endpoint", x: 80, y: 350, parent: "ACCESS-01" },
];
const unknown = { id: "WS-NEW", role: "Unverified endpoint", x: 285, y: 350, parent: "ACCESS-01" };
const accessPoint = { id: "AP-01", role: "Authorized access point", x: 435, y: 350, parent: "ACCESS-01" };
const baseline = "Baseline poll completed. Six devices reachable.";
const discoveryEvent = "Discovery import added authorized access point AP-01.";
const upstreamImpact = {
  "FW-01": [],
  "CORE-01": ["DIST-01", "ACCESS-01", "WS-01", "SRV-01", "WS-NEW", "AP-01"],
  "DIST-01": ["ACCESS-01", "WS-01", "WS-NEW", "AP-01"],
};
const modes = {
  uplink: { event: "DIST-01 uplink lost carrier. The branch stopped responding.", target: "DIST-01", answer: "Identify failed uplink", repair: "Restore uplink", diagnosis: "CORE-01 can still reach the server. DIST-01 and its downstream devices lost their shared upstream path. Restore the uplink, verify polling recovery, and monitor for link flaps." },
  switch: { event: "CORE-01 and its dependent devices stopped responding.", target: "CORE-01", answer: "Identify failed switch", repair: "Restore core switch", diagnosis: "The common point of failure is CORE-01. Verify polling recovery for the core and downstream devices and review redundancy for critical paths." },
  firewall: { event: "FW-01 stopped responding. Campus paths still report local reachability.", target: "FW-01", answer: "Identify failed firewall", repair: "Restore firewall", diagnosis: "The firewall alert is isolated at the edge in this topology. Verify gateway availability after recovery and review failover coverage." },
  unknown: { event: "Discovery found an endpoint missing from the authorized inventory.", target: "WS-NEW", answer: "Flag unexpected endpoint", repair: "Quarantine simulated endpoint", diagnosis: "Compare discovered endpoints with the authorized inventory before assigning ownership. Quarantine the simulated endpoint and enforce admission controls for access ports." },
  latency: { event: "Latency rose on the server path across three consecutive samples.", target: "SRV-01", answer: "Identify slow server path", repair: "Restore normal latency", diagnosis: "Several high-latency samples indicate a persistent deviation. Check interface utilization and queue drops, then verify the baseline after recovery." },
  loss: { event: "The server path reported packet loss across three consecutive samples.", target: "SRV-01", answer: "Identify lossy server path", repair: "Restore normal packet delivery", diagnosis: "Packet loss is isolated to the server path in this replay. Compare upstream and downstream counters and verify that loss clears after repair." },
};

export default function BatWatch() {
  const [mode, setMode] = useState("");
  const [selected, setSelected] = useState("CORE-01");
  const [phase, setPhase] = useState("ready");
  const [feedback, setFeedback] = useState("");
  const [discovered, setDiscovered] = useState(false);
  const [events, setEvents] = useState([baseline]);
  const scenario = modes[mode];
  const active = phase === "open" || phase === "identified";
  const inventory = [...devices, ...(discovered ? [accessPoint] : []), ...(mode === "unknown" ? [unknown] : [])];
  const device = inventory.find(({ id }) => id === selected) ?? devices[1];
  const offline = active && scenario && ["uplink", "switch", "firewall"].includes(mode)
    ? inventory.filter(({ id }) => id === scenario.target || upstreamImpact[scenario.target].includes(id)).map(({ id }) => id) : [];
  const impaired = active && (mode === "loss" || mode === "latency");
  const latency = impaired && mode === "latency" ? [8, 9, 95, 111, 104] : [8, 9, 8, 10, 9];
  const loss = impaired && mode === "loss" ? [0, 0, 15, 20, 18] : [0, 0, 0, 0, 0];
  const serverReachable = !offline.includes("SRV-01");
  const recovered = ["verified", "resolved"].includes(phase);

  function start(next) {
    setMode(next);
    setSelected("CORE-01");
    setPhase("open");
    setFeedback("");
    setEvents([baseline, ...(discovered ? [discoveryEvent] : []), modes[next].event]);
  }

  function identify() {
    if (device.id !== scenario.target) {
      setFeedback("The selected device does not match the incident evidence. Compare the event log and affected paths.");
      return;
    }
    setFeedback("");
    setPhase("identified");
    setEvents([...events, `Analyst identified ${device.id}.`]);
  }

  return (
    <>
      <section className="lab-panel">
        <small className="lab-caption">Simulation extension · Fault injection and endpoint review</small>
        <h2>Campus incident monitoring</h2>
        <p>Start an incident, inspect the affected path, then verify recovery.</p>
        <div className="lab-controls">
          <button disabled={discovered || active} onClick={() => {
            setDiscovered(true);
            setSelected(accessPoint.id);
            setEvents([...events, discoveryEvent]);
          }}>Import simulated discovery</button>
          {Object.entries({ uplink: "Fail uplink", switch: "Fail core switch", firewall: "Fail firewall", unknown: "Discover unexpected endpoint", latency: "Increase latency", loss: "Introduce packet loss" })
            .map(([key, label]) => <button key={key} aria-pressed={mode === key} onClick={() => start(key)}>{label}</button>)}
          <button onClick={() => {
            setMode(""); setPhase("ready"); setSelected("CORE-01"); setFeedback(""); setDiscovered(false); setEvents([baseline]);
          }}>Reset</button>
        </div>
        <div className="lab-stats" aria-live="polite">
          <span><strong>{inventory.length}</strong> devices discovered</span>
          <span><strong>{offline.length}</strong> unreachable</span>
          <span><strong>{phase === "resolved" ? "Resolved" : phase === "verified" ? "Recovery verified" : active ? "Active" : "Ready"}</strong> incident state</span>
        </div>
      </section>
      <div className="lab-split">
        <section className="lab-panel">
          <h2>Campus topology</h2>
          <svg className="lab-topology" viewBox="0 0 520 385" aria-hidden="true">
            {inventory.filter((node) => node.parent).map((node) => {
              const parent = inventory.find(({ id }) => id === node.parent);
              return <line key={node.id} x1={parent.x} y1={parent.y} x2={node.x} y2={node.y}
                stroke={offline.includes(node.id) ? "#fb909d" : "#666480"} strokeWidth="2" strokeDasharray={offline.includes(node.id) ? "6 5" : undefined} />;
            })}
            {inventory.map((node) => (
              <g key={node.id} onClick={() => setSelected(node.id)}>
                <rect x={node.x - 52} y={node.y - 15} width="104" height="30" rx="7" fill={node.id === selected ? "#34235f" : "#161622"}
                  stroke={offline.includes(node.id) ? "#fb909d" : node.id === unknown.id && active ? "#ffd080" : "#a988f7"} />
                <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#f5f5f7">{node.id}</text>
              </g>
            ))}
          </svg>
          <div className="lab-controls" aria-label="Device inventory">
            {inventory.map((node) => <button key={node.id} aria-pressed={selected === node.id} onClick={() => setSelected(node.id)}>{node.id}</button>)}
          </div>
        </section>
        <section className="lab-panel">
          <h2>{device.id} · {device.role}</h2>
          <dl className="lab-data">
            <div><dt>Upstream</dt><dd>{device.parent ?? "Campus edge"}</dd></div>
            <div><dt>Poll status</dt><dd>{offline.includes(device.id) ? "Unreachable" : device.id === unknown.id ? (active ? "Unverified" : "Quarantined") : "Reachable"}</dd></div>
            <div><dt>Latest server path sample</dt><dd>{serverReachable ? `${latency.at(-1)} ms · ${loss.at(-1)}% loss` : "No response"}</dd></div>
          </dl>
          <h3>Server path samples</h3>
          {serverReachable ? (
            <div className="lab-bars">{latency.map((value, i) => (
              <div key={i}><span>Poll {i + 1}</span><meter aria-label={`Poll ${i + 1} ${mode === "loss" ? "packet loss" : "latency"}`} min={0} max={mode === "loss" ? 100 : 120} value={mode === "loss" ? loss[i] : value} /><span>{value} ms · {loss[i]}%</span></div>
            ))}</div>
          ) : <p>Polling will resume when the server path recovers.</p>}
          <h3>Incident log</h3>
          <ol className="lab-log">{events.map((event) => <li key={event}>{event}</li>)}</ol>
          {phase === "open" && <button className="lab-action" onClick={identify}>{scenario.answer}</button>}
          {phase === "identified" && <button className="lab-action" onClick={() => {
            setPhase("verified");
            setEvents([...events, mode === "unknown" ? "Follow-up inventory confirms the endpoint is quarantined." : "Follow-up poll confirms baseline reachability and performance."]);
          }}>{scenario.repair}</button>}
          {phase === "verified" && <button className="lab-action" onClick={() => { setPhase("resolved"); setEvents([...events, "Incident resolved."]); }}>Resolve incident</button>}
          {feedback && <p role="status">{feedback}</p>}
        </section>
      </div>
      {recovered && <Debrief><p>{scenario.diagnosis}</p></Debrief>}
    </>
  );
}
