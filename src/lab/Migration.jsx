import { useRef, useState } from "react";
import { Debrief } from "./CyberLab.jsx";

const sampleConfig = "project=training-lab\napi_token=FAKE_LAB_VALUE\n";
const sampleFiles = [
  { path: "settings.txt", content: sampleConfig },
  { path: "archive/settings-copy.txt", content: sampleConfig },
  { path: "README.txt", content: "Synthetic training project\n" },
];
const fakeSecret = /^api_token=FAKE_[A-Z_]+$/m;
const workflow = [
  { action: "Discover sample files", result: "Discovered the synthetic project inventory." },
  { action: "Scan for duplicates and fake secrets", result: "Compared file contents and inspected sample configuration fields." },
  { action: "Prepare working copies", result: "Isolated the files for a test migration." },
  { action: "Create backup", result: "Retained a snapshot of the original sample inventory." },
  { action: "Sanitize working copies", result: "Redacted fake credentials in the migration copies." },
  { action: "Stage simulated migration", result: "Copied the sanitized configuration into a simulated private repository." },
];

async function sha256(value) {
  const bytes = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function Migration() {
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState([]);
  const [working, setWorking] = useState([]);
  const [backup, setBackup] = useState([]);
  const [staged, setStaged] = useState(null);
  const [restored, setRestored] = useState(false);
  const [check, setCheck] = useState(null);
  const [checking, setChecking] = useState(false);
  const request = useRef(0);
  const clean = working.find(({ path }) => path === "settings.txt")?.content;
  const tampered = staged !== null && staged !== clean;

  function clearCheck() {
    request.current += 1;
    setCheck(null);
    setChecking(false);
  }

  async function verify() {
    const version = ++request.current;
    setChecking(true);
    try {
      const [expected, actual] = await Promise.all([sha256(clean), sha256(staged)]);
      if (version === request.current) setCheck({ expected, actual });
    } catch {
      if (version === request.current) setCheck({ error: "SHA-256 verification requires HTTPS or localhost in this browser." });
    } finally {
      if (version === request.current) setChecking(false);
    }
  }

  function advance() {
    switch (step) {
      case 0: setFiles(sampleFiles); break;
      case 2: setWorking(files.map((file) => ({ ...file }))); break;
      case 3: setBackup(working.map((file) => ({ ...file }))); break;
      case 4: setWorking(working.map((file) => ({ ...file, content: file.content.replace(fakeSecret, "api_token=REDACTED") }))); break;
      case 5: setStaged(clean); break;
    }
    setStep(step + 1);
  }

  function reset() {
    setStep(0);
    setFiles([]);
    setWorking([]);
    setBackup([]);
    setStaged(null);
    setRestored(false);
    clearCheck();
  }

  function updateStaged() {
    const original = backup.find(({ path }) => path === "settings.txt").content;
    setStaged(tampered ? original.replace(fakeSecret, "api_token=REDACTED") : staged + "mode=modified\n");
    setRestored(false);
    clearCheck();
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
          {step > 0 && <ol className="lab-log">
            {workflow.slice(0, step).map(({ action, result }) => <li key={action}>{result}</li>)}
          </ol>}
          <div className="lab-controls">
            {workflow[step] && <button className="lab-action" onClick={advance}>{workflow[step].action}</button>}
            <button onClick={reset}>Reset</button>
          </div>
          {files.length > 0 && <>
            <h3>Sample inventory</h3>
            <ul className="lab-log">
              {files.map(({ path, content }, index) => {
                const duplicate = files.slice(0, index).find((file) => file.content === content);
                return <li key={path}><code>{path}</code>{step >= 2 && <>
                  {duplicate && <> · Duplicate of <code>{duplicate.path}</code></>}
                  {fakeSecret.test(content) && " · Fake secret detected"}
                </>}</li>;
              })}
            </ul>
          </>}
          {backup.length > 0 && <p role="status">Backup snapshot saved · {backup.length} sample files</p>}
        </section>
        <section className="lab-panel">
          <h2>File integrity check</h2>
          <p>Review the sample configuration and verify the publication copy after sanitization.</p>
          {files.length > 0 && <pre>{staged ?? clean ?? files[0].content}</pre>}
          <div className="lab-controls">
            <button disabled={staged === null} onClick={updateStaged}>{tampered ? "Restore from backup" : "Simulate tampering"}</button>
            <button className="lab-action" disabled={staged === null || checking} onClick={verify}>{checking ? "Verifying…" : "Verify SHA-256"}</button>
            <button disabled={!check?.expected || check.expected !== check.actual || restored} onClick={() => setRestored(true)}>Record restore readiness</button>
          </div>
          {restored && <p role="status">Restore readiness recorded for the verified sample.</p>}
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
