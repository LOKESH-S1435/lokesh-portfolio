import { useState } from "react";
import { Debrief } from "./CyberLab.jsx";

const switches = [{ id: "LAB-SW-01", floor: "Ground floor" }, { id: "LAB-SW-02", floor: "First floor" }];
const physicalPorts = Array.from({ length: 48 }, (_, index) => index + 1);
const vlans = { "10": "Management", "20": "Workstations", "30": "Shared devices" };
const carriesVlan = (number, vlan) => !vlan || number === 48 || (number < 25 ? vlan === "20" : vlan === "30");
const scenarios = {
  speed: { port: 18, title: "Link speed degraded", signal: "The switch detected a 10 Mbps negotiation on a previously healthy access link.", fix: "Replace patch lead", debrief: "A speed change isolated the problem to the access link. Replace the suspect patch lead, confirm 1 Gbps full duplex, and monitor renegotiation and error counters." },
  loop: { port: 42, title: "STP blocked an access port", signal: "A topology change was followed by an STP blocking event on one access port.", fix: "Remove redundant patch", debrief: "STP blocked the port to break the loop. Remove the redundant path and confirm forwarding after convergence. Use BPDU Guard on appropriate edge ports." },
  outage: { port: 48, title: "Switch unreachable", signal: "Polling lost reachability to the switch after its uplink went down.", fix: "Restore switch uplink", debrief: "An uplink recovery restored reachability. The follow-up poll automatically closed the device outage. Monitor link stability and consider redundant uplinks." },
};

export default function Building() {
  const [device, setDevice] = useState(switches[0]);
  const [port, setPort] = useState(1);
  const [vlan, setVlan] = useState("");
  const [scenarioKey, setScenarioKey] = useState("");
  const [phase, setPhase] = useState("ready");
  const [feedback, setFeedback] = useState("");
  const incident = scenarios[scenarioKey];
  const active = phase === "open" || phase === "identified";

  function portStatus(number) {
    if (active && number === incident.port) return ({ speed: "10 Mbps", loop: "STP blocked", outage: "Down" })[scenarioKey];
    if (active && scenarioKey === "outage") return "Unknown";
    if (number % 11 === 0) return "Disabled";
    if (number % 5 === 0) return "Disconnected";
    if (number % 7 === 0) return "100 Mbps";
    return "1 Gbps";
  }

  const status = portStatus(port);
  const linked = status.endsWith("bps");
  const visiblePorts = physicalPorts.filter((number) => carriesVlan(number, vlan));

  function changeScenario(next) {
    setScenarioKey(next);
    setPort(1);
    setVlan("");
    setPhase(next ? "open" : "ready");
    setFeedback("");
  }

  return (
    <>
      <section className="lab-panel">
        <small className="lab-caption">Simulation extension · Port negotiation, VLANs and STP</small>
        <h2>Floor and switch inventory</h2>
        <div className="lab-controls lab-filters">
          <label>Switch<select value={device.id} onChange={(event) => {
            setDevice(switches.find(({ id }) => id === event.target.value));
            changeScenario("");
          }}>{switches.map((item) => <option key={item.id} value={item.id}>{item.floor} · {item.id}</option>)}</select></label>
        </div>
        <div className="lab-controls">
          <button aria-pressed={scenarioKey === "speed"} onClick={() => changeScenario("speed")}>Degrade link speed</button>
          <button aria-pressed={scenarioKey === "loop"} onClick={() => changeScenario("loop")}>Simulate network loop</button>
          <button aria-pressed={scenarioKey === "outage"} onClick={() => changeScenario("outage")}>Simulate switch outage</button>
          <button onClick={() => changeScenario("")}>Reset</button>
        </div>
        <div className="lab-stats" aria-live="polite">
          <span><strong>{active && scenarioKey === "outage" ? "Unreachable" : "Online"}</strong> switch health</span>
          <span><strong>{active ? "1 active" : phase === "closed" ? "Resolved" : "0 active"}</strong> incidents</span>
        </div>
      </section>
      <div className="lab-split">
        <section className="lab-panel">
          <h2>{device.id} · 48 physical ports</h2>
          <div className="lab-controls lab-filters">
            <label>Filter by VLAN<select value={vlan} onChange={(event) => {
              const nextVlan = event.target.value;
              setVlan(nextVlan);
              if (!carriesVlan(port, nextVlan)) setPort(physicalPorts.find((number) => carriesVlan(number, nextVlan)));
            }}>
              <option value="">All VLANs</option>
              {Object.entries(vlans).map(([id, name]) => <option key={id} value={id}>{id} · {name}</option>)}
            </select></label>
          </div>
          {vlan && <p role="status">{visiblePorts.length} ports carry VLAN {vlan}, including the trunk uplink.</p>}
          <div className="lab-ports">
            {visiblePorts.map((number) => {
              const state = portStatus(number);
              return <button key={number} aria-pressed={port === number} aria-label={`Port ${number}, ${state}`} data-state={state} onClick={() => setPort(number)}>{number}</button>;
            })}
          </div>
          <p>Green · 1 Gbps &nbsp; Amber · 100/10 Mbps &nbsp; Red · Down or blocked &nbsp; Gray · Inactive or unknown</p>
          <details><summary>Trunk, stack and logical interfaces</summary>
            <ul><li>TRK1 · Aggregated uplink</li><li>STACK1 · Stack interface</li><li>VLAN20 · Logical interface</li></ul>
          </details>
        </section>
        <section className="lab-panel">
          <h2>Port {port}</h2>
          <dl className="lab-data">
            <div><dt>Class</dt><dd>Physical · {port === 48 ? "Trunk member" : "Access"}</dd></div>
            <div><dt>Status</dt><dd>{status}</dd></div>
            <div><dt>Duplex</dt><dd>{!linked ? "Unavailable" : status === "10 Mbps" ? "Half" : "Full"}</dd></div>
            <div><dt>PoE</dt><dd>{linked && port < 13 ? "Delivering power" : "Off"}</dd></div>
            <div><dt>VLAN</dt><dd>{port === 48 ? "Trunk · 10, 20, 30" : port < 25 ? "20 · Workstations" : "30 · Shared devices"}</dd></div>
          </dl>
          {incident && <><h3>{incident.title}</h3><p>{incident.signal}</p></>}
          {phase === "open" && <button className="lab-action" onClick={() => {
            if (port === incident.port) { setPhase("identified"); setFeedback(""); }
            else setFeedback("Inspect the port status and compare it with the incident symptom.");
          }}>Identify affected port</button>}
          {phase === "identified" && <button className="lab-action" onClick={() => {
            setPort(incident.port); setPhase("closed");
          }}>{incident.fix}</button>}
          {feedback && <p role="status">{feedback}</p>}
          {phase === "closed" && <p role="status">Follow-up poll verified recovery and resolved the incident.</p>}
        </section>
      </div>
      {phase === "closed" && <Debrief><p>{incident.debrief}</p></Debrief>}
    </>
  );
}
