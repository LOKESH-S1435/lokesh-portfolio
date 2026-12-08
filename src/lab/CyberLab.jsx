import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from "react";
import "./lab.css";

const Sysmon = lazy(() => import("./Sysmon.jsx"));
const BatWatch = lazy(() => import("./BatWatch.jsx"));
const Building = lazy(() => import("./Building.jsx"));
const Architecture = lazy(() => import("./Architecture.jsx"));
const Migration = lazy(() => import("./Migration.jsx"));

const projects = [
  {
    id: "sysmon", title: "SysMon Live Security Monitor", category: "Endpoint security & SOC", status: "Flagship",
    task: "Investigate a suspicious PowerShell alert and support your conclusion with endpoint evidence.",
    problem: "Operators need endpoint visibility and a way to correlate unusual activity.",
    source: "The original Python agent collects endpoint metrics, process snapshots, connection summaries and filesystem changes. A Flask dashboard receives telemetry and streams updates.",
    extension: "Windows Sysmon event IDs, incident correlation and analyst disposition are simulation extensions.",
    stack: "Python · Flask · React simulation", action: "Investigate a Sysmon alert", Demo: Sysmon,
  },
  {
    id: "bat-watch", title: "BAT-WATCH NMS", category: "Network security visibility", status: "Flagship",
    task: "Trace a campus outage to its source or investigate an unexpected endpoint.",
    problem: "Device outages are easier to diagnose when polling results and network relationships can be correlated.",
    source: "The original FastAPI application implements device inventory, polling, discovery imports, topology and a WebSocket ping feed.",
    extension: "Fault injection, controlled recovery and the unknown-endpoint investigation are simulation extensions.",
    stack: "FastAPI · SQLAlchemy · WebSocket · React simulation", Demo: BatWatch,
  },
  {
    id: "building-nms", title: "Building NMS", category: "Infrastructure monitoring", status: "Featured project",
    task: "Inspect a 48-port switch and diagnose a degraded link or an STP event.",
    problem: "Operators need to distinguish physical ports from logical interfaces and identify the scope of an incident.",
    source: "The original FastAPI dashboard groups devices by floor, classifies interfaces and resolves device outage incidents when polling detects recovery.",
    extension: "The port negotiation investigation, VLAN data and STP loop scenario are simulation extensions.",
    stack: "FastAPI · SQLAlchemy · SQLite · React simulation", Demo: Building,
  },
  {
    id: "dna-nms", title: "DNA-NMS", category: "Enterprise architecture", status: "In development",
    task: "Follow synthetic device data from a vendor adapter into a shared inventory and topology.",
    problem: "Vendor-specific device data needs a common representation for enterprise monitoring.",
    source: "The repository contains shared adapter interfaces, device inventory and topology APIs, polling code and database migrations.",
    extension: "The walkthrough uses synthetic records. Vendor coverage varies by adapter.",
    stack: "React · TypeScript · FastAPI · PostgreSQL · Redis · Docker · Nginx", action: "Explore architecture", Demo: Architecture,
  },
  {
    id: "secure-migration", title: "Secure Project Migration & Digital Asset Recovery", category: "Data security & integrity", status: "Technical case study",
    task: "Audit and sanitize sample files, then detect a file integrity mismatch and verify recovery.",
    problem: "A project migration needs to protect credentials and preserve recoverable copies.",
    source: "The case study follows a documented audit, backup, repository migration and SHA-256 verification workflow. Handover readiness was still in progress.",
    extension: "The browser exercise uses mock files and real SHA-256 hashing.",
    stack: "Git · SHA-256 · Web Crypto", action: "Verify file integrity", Demo: Migration,
  },
];

function subscribe(listener) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function getRoute() {
  return window.location.hash;
}

export function CyberLabGallery() {
  return (
    <div className="lab lab-gallery">
      <header>
        <h2>Interactive Cyber Lab</h2>
        <p>Work through security and network incidents using synthetic data in your browser.</p>
      </header>
      <div className="lab-projects">
        {projects.map((project) => (
          <article className="lab-card" data-flagship={project.status === "Flagship" ? "" : undefined} key={project.id}>
            <small>{project.category} · {project.status}</small>
            <h3>{project.title}</h3>
            <p>{project.task}</p>
            <a className="lab-action" href={`#/projects/${project.id}`}>
              {project.action ?? `Launch ${project.title} demo`}
            </a>
            <details>
              <summary>Project details</summary>
              <p>{project.problem}</p>
              <p>{project.source}</p>
              <p>{project.extension}</p>
              <small>{project.stack} · {project.id === "secure-migration" ? "Case study" : "Private source"}</small>
            </details>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PortfolioRoutes({ children }) {
  const route = useSyncExternalStore(subscribe, getRoute);
  const isLab = route.startsWith("#/projects/");
  const project = projects.find(({ id }) => route === `#/projects/${id}`);
  const heading = useRef(null);
  const wasLab = useRef(false);

  useEffect(() => {
    if (isLab) {
      window.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    } else if (wasLab.current && route === "#projects") {
      document.getElementById("projects")?.scrollIntoView({ behavior: "instant" });
    }
    wasLab.current = isLab;
    document.title = isLab ? `${project?.title ?? "Cyber Lab"} | Lokesh S` : "lokesh-portfolio";
  }, [isLab, project, route]);

  if (!isLab) return children;
  const Demo = project?.Demo;
  return (
    <main className="lab lab-page">
      <a className="lab-back" href="#projects">← Back to portfolio projects</a>
      <header className="lab-page-header">
        <p className="lab-caption">Lokesh S. / Cyber Lab</p>
        <h1 ref={heading} tabIndex={-1}>{project?.title ?? "Project unavailable"}</h1>
        <p>Interactive Simulation | Synthetic Data | No Production Network Connection</p>
      </header>
      {Demo && <Suspense fallback={<p role="status">Loading project…</p>}><Demo key={project.id} /></Suspense>}
    </main>
  );
}

export function Debrief({ children }) {
  return <aside className="lab-debrief" aria-label="Investigation debrief"><h3>Debrief</h3>{children}</aside>;
}
