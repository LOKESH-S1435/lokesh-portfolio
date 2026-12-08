import { useRef, useState } from "react";
import { Debrief } from "./CyberLab.jsx";

const clean = "project=training-lab\napi_token=REDACTED\n";
const modified = clean + "mode=modified\n";
const workflow = [
  ["Discover", "A synthetic project folder contains settings.txt and an identical copy."],
  ["Audit", "The two files match. The training credential is the field named api_token."],
  ["Test", "An isolated working copy is used to keep the source intact."],
  ["Back up", "A simulated private backup retains the pre-migration working copy."],
  ["Sanitize", "The publication copy replaces the sample credential with a redaction."],
  ["Migrate", "The sanitized publication copy is staged for a simulated private repository."],
  ["Verify", "Compare a fresh SHA-256 digest with the trusted digest for the sanitized file."],
  ["Restore", "Use a verified copy for a restore test and track outstanding dependencies."],
];

async function sha256(value) {
  const bytes = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function Migration() {
  const [step, setStep] = useState(0);
  const [tampered, setTampered] = useState(false);
  const [check, setCheck] = useState(null);
  const [checking, setChecking] = useState(false);
  const request = useRef(0);

  function clearCheck() {
    request.current += 1;
    setCheck(null);
    setChecking(false);
  }

  async function verify() {
    const version = ++request.current;
    setChecking(true);
    try {
      const [expected, actual] = await Promise.all([sha256(clean), sha256(tampered ? modified : clean)]);
      if (version === request.current) setCheck({ expected, actual });
    } catch {
      if (version === request.current) setCheck({ error: "SHA-256 verification requires HTTPS or localhost in this browser." });
    } finally {
      if (version === request.current) setChecking(false);
    }
  }

  return (
    <>
      <section className="lab-panel">
        <h2>Secure migration case study</h2>
        <p>The project audited and migrated development files using isolated working copies, backups and integrity checks. Restore dependencies and handover tasks remained open.</p>
        <div className="lab-stats">
          <span><strong>3</strong> drives audited</span><span><strong>8</strong> private repositories migrated</span>
          <span><strong>1,050</strong> files backed up</span><span><strong>356</strong> uploaded files verified</span>
          <span><strong>9</strong> audit deliverables</span>
        </div>
        <small>Historical figures supplied by the project owner.</small>
      </section>
      <div className="lab-split">
        <section className="lab-panel">
          <small className="lab-caption">Simulation extension · Sample migration workflow</small>
          <h2>Migration workflow</h2>
          <ol className="lab-log">
            {workflow.slice(0, step + 1).map(([name, description]) => <li key={name}><strong>{name}</strong> · {description}</li>)}
          </ol>
          <div className="lab-controls">
            <button className="lab-action" disabled={step >= 6} onClick={() => setStep(step + 1)}>
              {step < 6 ? workflow[step + 1][0] + " sample files" : "Workflow prepared"}
            </button>
            <button onClick={() => { setStep(0); setTampered(false); clearCheck(); }}>Reset</button>
          </div>
        </section>
        <section className="lab-panel">
          <h2>File integrity check</h2>
          <p>Review the sample configuration and verify the publication copy after sanitization.</p>
          <pre>{step < 4 ? clean.replace("REDACTED", "FAKE_LAB_VALUE") : tampered ? modified : clean}</pre>
          <div className="lab-controls">
            <button disabled={step < 6} onClick={() => {
              setTampered(!tampered); setStep(6); clearCheck();
            }}>{tampered ? "Restore trusted sample" : "Simulate tampering"}</button>
            <button className="lab-action" disabled={step < 6 || checking} onClick={verify}>{checking ? "Verifying…" : "Verify SHA-256"}</button>
            <button disabled={!check?.expected || check.expected !== check.actual || step === 7} onClick={() => setStep(7)}>Record restore readiness</button>
          </div>
          {check && <div role="status">
            {check.error ? <p>{check.error}</p> : <>
              <h3>{check.expected === check.actual ? "Hashes match" : "Integrity mismatch"}</h3>
              <dl className="lab-data"><div><dt>Expected SHA-256</dt><dd><code>{check.expected}</code></dd></div><div><dt>Actual SHA-256</dt><dd><code>{check.actual}</code></dd></div></dl>
            </>}
          </div>}
        </section>
      </div>
      {check?.expected && <Debrief><p>Verification compares the file with a trusted reference. A mismatch calls for restoring a known-good copy and checking it again. Protect the reference digest independently and test restores before handover.</p></Debrief>}
    </>
  );
}
