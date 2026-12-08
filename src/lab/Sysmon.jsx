import { useEffect, useState } from "react";
import { Debrief } from "./CyberLab.jsx";

const baseline = [
  { id: "N1", event: 1, time: "09:14:03", host: "LAB-WS-01", activity: "explorer.exe opened editor.exe", detail: "Interactive session on the lab workstation.", severity: "Info" },
  { id: "N2", event: 11, time: "09:14:08", host: "LAB-WS-01", activity: "editor.exe created notes.txt", detail: "File written to the user's Documents folder.", severity: "Info" },
];
const evidence = [
  { id: "E1", event: 1, time: "09:16:14", host: "LAB-WS-01", activity: "mail-viewer.exe spawned powershell.exe", detail: "Parent process is the mail viewer. The lab redacts the arguments. Process GUID P-418 links later records to this execution.", severity: "High" },
  { id: "E2", event: 11, time: "09:16:16", host: "LAB-WS-01", activity: "powershell.exe created review.tmp", detail: "Process GUID P-418 wrote to the user's temporary directory two seconds after launch.", severity: "Medium" },
  { id: "E3", event: 3, time: "09:16:19", host: "LAB-WS-01", activity: "powershell.exe connected to 203.0.113.42:443", detail: "Process GUID P-418 initiated an outbound connection to a documentation address. The record describes connection metadata.", severity: "High" },
];
const labels = { 1: "Process creation", 3: "Network connection", 11: "File creation" };

export default function Sysmon() {
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [extra, setExtra] = useState(0);
  const [eventId, setEventId] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [pinned, setPinned] = useState([]);
  const [decision, setDecision] = useState("");
  const [result, setResult] = useState("");

  useEffect(() => {
    if (!running || count >= evidence.length) return;
    const timer = window.setTimeout(() => setCount(count + 1), 850);
    return () => window.clearTimeout(timer);
  }, [running, count]);

  const events = [...baseline, ...evidence.slice(0, count), ...Array.from({ length: extra }, (_, i) => ({
    id: `A${i + 1}`, event: 1, time: `09:17:${String(i).padStart(2, "0")}`, host: "LAB-WS-02",
    activity: "explorer.exe opened settings.exe", detail: "Synthetic baseline activity on a separate host.", severity: "Info",
  }))];
  const visible = events.filter((row) => (!eventId || String(row.event) === eventId)
    && [row.id, row.activity, row.host, row.detail, row.severity].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const state = result === "complete" ? "Investigated" : count ? "Open alert" : running ? "Replaying" : "Ready";

  function reset() {
    setCount(0);
    setRunning(false);
    setExtra(0);
    setEventId("");
    setQuery("");
    setSelected(null);
    setPinned([]);
    setDecision("");
    setResult("");
  }

  function submit(event) {
    event.preventDefault();
    setResult(decision === "escalate" && pinned.includes("E1") && (pinned.includes("E2") || pinned.includes("E3"))
      ? "complete" : "retry");
  }

  return (
    <>
      <section className="lab-panel">
        <small className="lab-caption">Simulation extension · Windows Sysmon event investigation</small>
        <h2>Suspicious PowerShell activity</h2>
        <p>Replay endpoint activity, inspect the alert, and pin records that support your disposition.</p>
        <div className="lab-controls">
          <button className="lab-action" disabled={running || count === evidence.length} onClick={() => setRunning(true)}>{count > 0 ? "Resume replay" : "Start simulation"}</button>
          <button disabled={!running || count === evidence.length} onClick={() => setRunning(false)}>Pause</button>
          <button disabled={extra === 10} onClick={() => setExtra(extra + 1)}>Generate normal activity</button>
          <button onClick={reset}>Reset</button>
        </div>
        <div className="lab-stats" aria-live="polite">
          <span><strong>{events.length}</strong> events</span>
          <span><strong>{new Set(events.map((row) => row.host)).size}</strong> endpoints</span>
          <span><strong>{state}</strong> incident state</span>
        </div>
        <div className="lab-bars" aria-label="Activity by Sysmon event ID">
          {Object.entries(labels).map(([id, label]) => {
            const total = events.filter((row) => String(row.event) === id).length;
            return <div key={id}><span>{label}</span><meter min={0} max={events.length} value={total} aria-label={label}>{total}</meter><strong>{total}</strong></div>;
          })}
        </div>
      </section>
      <div className="lab-split">
        <section className="lab-panel">
          <h2>Endpoint event timeline</h2>
          <div className="lab-controls lab-filters">
            <label>Search events<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <label>Event ID<select value={eventId} onChange={(event) => setEventId(event.target.value)}>
              <option value="">All events</option>
              {Object.entries(labels).map(([id, label]) => <option key={id} value={id}>{id} · {label}</option>)}
            </select></label>
          </div>
          <div className="lab-table-wrap">
            <table>
              <thead><tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Severity</th></tr></thead>
              <tbody>{visible.map((row) => (
                <tr key={row.id}><td>{row.time}</td><td><button aria-pressed={selected?.id === row.id} onClick={() => setSelected(row)}>{row.id} · {row.activity}</button><small>{row.event} · {row.host}</small></td><td data-level={row.severity}>{row.severity}</td></tr>
              ))}</tbody>
            </table>
          </div>
          {visible.length === 0 && <p role="status">No events match those filters.</p>}
        </section>
        <section className="lab-panel">
          <h2>Investigation</h2>
          {selected ? (
            <>
              <h3>{selected.id} · {labels[selected.event]}</h3>
              <p>{selected.detail}</p>
              <button aria-pressed={pinned.includes(selected.id)} onClick={() => setPinned(pinned.includes(selected.id) ? pinned.filter((id) => id !== selected.id) : [...pinned, selected.id])}>
                {pinned.includes(selected.id) ? "Unpin evidence" : "Pin as evidence"}
              </button>
            </>
          ) : <p>Select an event in the timeline to inspect it.</p>}
          <p>Pinned evidence · {pinned.join(", ") || "None"}</p>
          {count > 0 && result !== "complete" && (
            <form onSubmit={submit} className="lab-form">
              <label>Disposition<select required value={decision} onChange={(event) => setDecision(event.target.value)}>
                <option value="">Choose a disposition</option><option value="benign">Close as expected activity</option><option value="escalate">Escalate for endpoint investigation</option>
              </select></label>
              <button className="lab-action" disabled={count < evidence.length}>Submit disposition</button>
            </form>
          )}
          {result === "retry" && <p role="status">Review the parent process and pin a second event with the same process GUID before choosing a disposition.</p>}
          {result === "complete" && <p role="status"><strong>Incident marked as investigated.</strong></p>}
        </section>
      </div>
      {result === "complete" && <Debrief><p>The alert flagged PowerShell spawned by a mail viewer. E1 ties the execution to that parent, while E2 and E3 add file and network evidence through the same process GUID. Escalate for attachment review and endpoint triage. Application controls and parent-child analytics can reduce the chance of recurrence.</p></Debrief>}
    </>
  );
}
