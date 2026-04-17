import React from "react";
import { Link, NavLink } from "react-router-dom";
import "./Home.css";

/* ─── Static data ─────────────────────────────────────────── */
const techStack = [
  { label: "ESP32", icon: "⚡" },
  { label: "Wokwi Simulator", icon: "🔬" },
  { label: "ThingSpeak", icon: "📡" },
  { label: "Spring Boot", icon: "☕" },
  { label: "MySQL", icon: "🗄️" },
  { label: "React", icon: "⚛️" },
  { label: "ML Forecast", icon: "🤖" },
];

const features = [
  {
    num: "01",
    title: "Live Device Telemetry",
    text: "Voltage, current, power, and energy stream in real time as the ESP32 rotates across every registered appliance.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 13h4l2.4-4.8L13 18l2.5-6H21v2h-4.2L12.8 23 9.2 12 8.2 15H3v-2Z" />
      </svg>
    ),
    accent: "#3dd9b7",
  },
  {
    num: "02",
    title: "ThingSpeak Sync",
    text: "Pull ThingSpeak feeds into Spring Boot, enrich them with room and appliance metadata, and surface them as dashboard signals.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17 1.01 7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14zm-4.2-5.78v1.75l3.2-2.99L12.8 9v1.78C9.14 11.24 7.4 13.97 6.8 16.7c1.6-1.95 3.82-2.84 6-2.48z" />
      </svg>
    ),
    accent: "#23b7ff",
  },
  {
    num: "03",
    title: "Bill Forecast & Alerts",
    text: "Forecast next month's bill, detect heavy-load appliances, and emit room-level warnings — all from synced history.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
      </svg>
    ),
    accent: "#f472b6",
  },
];

const steps = [
  {
    num: "1",
    title: "Register Rooms & Devices",
    text: "Create rooms and devices so every IoT reading resolves to a real appliance and location in the building.",
  },
  {
    num: "2",
    title: "Simulate & Sync",
    text: "Run Wokwi, let it push readings to ThingSpeak, then hit Sync on the dashboard to ingest the latest feed.",
  },
  {
    num: "3",
    title: "Review & Present",
    text: "Inspect live telemetry, power timelines, room usage, bill prediction, and AI warnings — all in one view.",
  },
];

/* ─── Component ───────────────────────────────────────────── */
function Home() {
  return (
    <div className="lp-root">
      {/* ── Navbar ── */}
      <nav className="lp-nav">
        <Link className="lp-nav-brand" to="/">
          <div className="lp-nav-mark">E</div>
          <span className="lp-nav-name">Electricity Tracker</span>
        </Link>

        <div className="lp-nav-links">
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>Home</NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>Dashboard</NavLink>
          <NavLink to="/simulate" className={({ isActive }) => (isActive ? "active" : "")}>Simulator</NavLink>
          <NavLink to="/devices" className={({ isActive }) => (isActive ? "active" : "")}>Setup</NavLink>
          <Link className="lp-nav-cta" to="/dashboard">Open Dashboard →</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="lp-hero">
        <div className="lp-hero-glow" />

        <div className="lp-hero-copy">
          {/* Live status badge */}
          <div className="lp-badge">
            <span className="lp-badge-dot" />
            IoT Energy Monitoring · Academic Project
          </div>

          <h1 className="lp-headline">
            Monitor. Sync.{" "}
            <span className="hl-teal">Predict</span>{" "}
            Your Energy.
          </h1>

          <p className="lp-subtext">
            A full-stack IoT platform — ESP32 simulation via Wokwi, ThingSpeak ingestion,
            Spring Boot analytics, and a live React dashboard. Built to demonstrate
            real-time energy monitoring end-to-end.
          </p>

          <div className="lp-hero-actions">
            <Link className="lp-btn-primary" to="/simulate">
              Launch Simulator →
            </Link>
            <Link className="lp-btn-secondary" to="/dashboard">
              View Dashboard
            </Link>
          </div>

          {/* Live stat pills */}
          <div className="lp-stats-strip">
            <div className="lp-stat">
              <strong>5</strong>
              <span>ThingSpeak Fields</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <strong>Real-time</strong>
              <span>IoT Sync</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <strong>ML</strong>
              <span>Bill Forecast</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <strong>REST</strong>
              <span>Spring Boot API</span>
            </div>
          </div>
        </div>

        {/* Right-side terminal visual */}
        <div className="lp-hero-visual">
          <div className="lp-terminal">
            <div className="lp-terminal-bar">
              <div className="lp-terminal-dot" />
              <div className="lp-terminal-dot" />
              <div className="lp-terminal-dot" />
              <span className="lp-terminal-title">wokwi-esp32 → thingspeak → spring boot</span>
            </div>
            <div className="lp-terminal-body">
              <div className="lp-code-row">
                <span className="lp-code-prompt">→</span>
                <span className="lp-code-key">field1</span>
                <span className="lp-code-eq">=</span>
                <span className="lp-code-val teal">deviceId : 2</span>
              </div>
              <div className="lp-code-row">
                <span className="lp-code-prompt">→</span>
                <span className="lp-code-key">field2</span>
                <span className="lp-code-eq">=</span>
                <span className="lp-code-val blue">232.4 V</span>
              </div>
              <div className="lp-code-row">
                <span className="lp-code-prompt">→</span>
                <span className="lp-code-key">field3</span>
                <span className="lp-code-eq">=</span>
                <span className="lp-code-val amber">4.10 A</span>
              </div>
              <div className="lp-code-row">
                <span className="lp-code-prompt">→</span>
                <span className="lp-code-key">field4</span>
                <span className="lp-code-eq">=</span>
                <span className="lp-code-val pink">952.8 W</span>
              </div>
              <div className="lp-code-row">
                <span className="lp-code-prompt">→</span>
                <span className="lp-code-key">field5</span>
                <span className="lp-code-eq">=</span>
                <span className="lp-code-val green">0.0026 kWh</span>
              </div>
            </div>
            <div className="lp-terminal-status">
              <div className="lp-status-pulse" />
              <span>Synced · 15s interval · 4 devices active</span>
            </div>
          </div>

          <div className="lp-metric-cards">
            <div className="lp-metric-card">
              <span className="lp-metric-label">Live Load</span>
              <span className="lp-metric-value teal">1.86 kW</span>
              <span className="lp-metric-sub">Across 4 devices</span>
            </div>
            <div className="lp-metric-card">
              <span className="lp-metric-label">Projected Bill</span>
              <span className="lp-metric-value amber">₹ 2,126</span>
              <span className="lp-metric-sub">End of month</span>
            </div>
            <div className="lp-metric-card">
              <span className="lp-metric-label">Carbon Footprint</span>
              <span className="lp-metric-value blue">123.5 kg</span>
              <span className="lp-metric-sub">CO₂ this month</span>
            </div>
            <div className="lp-metric-card">
              <span className="lp-metric-label">Top Consumer</span>
              <span className="lp-metric-value pink">AC-1</span>
              <span className="lp-metric-sub">563 W · Living Room</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech Stack Rail ── */}
      <div className="lp-tech-rail">
        <div className="lp-tech-rail-inner">
          {[...techStack, ...techStack].map((t, idx) => (
            <div className="lp-tech-pill" key={`${t.label}-${idx}`}>
              <span>{t.icon}</span>
              {t.label}
            </div>
          ))}
        </div>
      </div>

      {/* ── Features ── */}
      <section className="lp-section">
        <p className="lp-eyebrow">Core Capabilities</p>
        <h2 className="lp-section-title">What the platform does</h2>
        <p className="lp-section-desc">
          From ESP32 sensor readings to ML-based bill forecasting — the entire pipeline
          runs without any manual data wiring between components.
        </p>

        <div className="lp-features-grid">
          {features.map((f) => (
            <article className="lp-feature-card" key={f.num} style={{ "--accent": f.accent }}>
              <div className="lp-feature-icon-wrap" style={{ borderColor: `${f.accent}30`, background: `${f.accent}10` }}>
                <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: f.accent }}>
                  {f.icon.props.children}
                </svg>
              </div>
              <span className="lp-feature-num" style={{ color: f.accent }}>{f.num}</span>
              <h3 className="lp-feature-title">{f.title}</h3>
              <p className="lp-feature-text">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="lp-section-sm" style={{ borderTop: "1px solid rgba(148,163,184,0.07)" }}>
        <p className="lp-eyebrow">How It Works</p>
        <h2 className="lp-section-title">Three steps to demo ready</h2>

        <div className="lp-steps-wrap">
          {steps.map((s) => (
            <div className="lp-step" key={s.num}>
              <div className="lp-step-num">{s.num}</div>
              <div className="lp-step-body">
                <h3 className="lp-step-title">{s.title}</h3>
                <p className="lp-step-text">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Before / After ── */}
      <section className="lp-section" style={{ borderTop: "1px solid rgba(148,163,184,0.07)" }}>
        <div className="lp-compare-section">
          <div className="lp-compare-copy">
            <p className="lp-eyebrow">Before vs After Sync</p>
            <h2 className="lp-section-title">Raw feed becomes rich intelligence</h2>
            <p>
              The ESP32 sends bare sensor values to ThingSpeak. A single sync call from
              the dashboard resolves each reading to a room, appliance, cost impact, and
              warning automatically.
            </p>
            <Link className="lp-btn-primary" to="/simulate" style={{ width: "fit-content", marginTop: 8 }}>
              Try the Simulator →
            </Link>
          </div>

          <div className="lp-compare-visual">
            <div className="lp-compare-panel bad">
              <div className="lp-compare-header">⚡ Raw ThingSpeak Feed</div>
              <div className="lp-compare-body">
                <div>deviceId: 1</div>
                <div>voltage: 232.4</div>
                <div>current: 4.10</div>
                <div>power: 952.8</div>
                <div>energy: 0.0026</div>
              </div>
            </div>
            <div className="lp-compare-panel good">
              <div className="lp-compare-header">✦ Dashboard Intelligence</div>
              <div className="lp-compare-body">
                <div>room: <span className="hi">Living Room</span></div>
                <div>device: <span className="hi">AC-1</span></div>
                <div>⚠ warning: <span className="hi">High load</span></div>
                <div>bill est: <span className="hi">₹ 2,126</span></div>
                <div>carbon: <span className="hi">123.5 kg CO₂</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Architecture overview ── */}
      <section className="lp-section-sm" style={{ borderTop: "1px solid rgba(148,163,184,0.07)" }}>
        <p className="lp-eyebrow">System Architecture</p>
        <h2 className="lp-section-title">End-to-end data flow</h2>
        <div className="lp-arch-flow">
          {[
            { label: "Wokwi ESP32", sub: "Simulated sensor" },
            { label: "ThingSpeak", sub: "Cloud feed" },
            { label: "Spring Boot", sub: "REST + analytics" },
            { label: "MySQL", sub: "Persistent store" },
            { label: "React Dashboard", sub: "Live UI" },
          ].map((node, i, arr) => (
            <React.Fragment key={node.label}>
              <div className="lp-arch-node">
                <div className="lp-arch-box">{node.label}</div>
                <div className="lp-arch-sub">{node.sub}</div>
              </div>
              {i < arr.length - 1 && <div className="lp-arch-arrow">→</div>}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="lp-cta-section">
        <div className="lp-cta-panel">
          <div className="lp-cta-glow" />
          <p className="lp-eyebrow" style={{ justifyContent: "center" }}>Ready to Present?</p>
          <h2>Launch the simulator, sync fresh readings,<br />and walk into the dashboard story.</h2>
          <p>Set up rooms and devices, run Wokwi, sync ThingSpeak — the full demo in under 5 minutes.</p>
          <div className="lp-cta-actions">
            <Link className="lp-btn-primary" to="/simulate">Launch Simulator →</Link>
            <Link className="lp-btn-secondary" to="/devices">Manage Devices</Link>
            <Link className="lp-btn-secondary" to="/dashboard">Open Dashboard</Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <div className="lp-footer-brand">
          <div className="lp-nav-mark" style={{ width: 28, height: 28, fontSize: "0.7rem" }}>E</div>
          <div>
            <div className="lp-footer-brand-name">Electricity Tracker</div>
            <div className="lp-footer-tagline">ESP32 · ThingSpeak · Spring Boot · React · MySQL</div>
          </div>
        </div>
        <div className="lp-footer-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/simulate">Simulator</Link>
          <Link to="/devices">Setup</Link>
        </div>
        <div className="lp-footer-copy">Academic IoT Project · 2026</div>
      </footer>
    </div>
  );
}

export default Home;
