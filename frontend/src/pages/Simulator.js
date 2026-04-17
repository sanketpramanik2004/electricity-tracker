import React, { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { api } from "../services/api";
import "./Simulator.css";

function Simulator() {
  const [devices, setDevices] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const response = await api.get("/api/devices");
        setDevices(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError("Unable to load devices. Create them in Setup before running the Wokwi simulation.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const activeDevices = useMemo(() => devices.filter((item) => item.active), [devices]);

  const handleSync = async () => {
    try {
      setSyncing(true);
      setStatus("");
      setError("");
      const response = await api.post("/api/electricity/sync-thingspeak");
      setStatus(`ThingSpeak sync complete. Saved ${response.data?.saved || 0} new readings and skipped ${response.data?.skipped || 0}.`);
    } catch (err) {
      setError("Unable to sync ThingSpeak right now. Check that the backend is running and your channel has entries.");
    } finally {
      setSyncing(false);
    }
  };

  const actions = (
    <button className="action-button" type="button" onClick={handleSync} disabled={syncing}>
      {syncing ? "Syncing..." : "Sync ThingSpeak"}
    </button>
  );

  return (
    <AppShell
      title="IoT Simulation Flow"
      subtitle="Wokwi sends current and voltage to ThingSpeak. This page helps you map device IDs and pull those readings into the dashboard."
      actions={actions}
    >
      {loading ? <div className="status-banner info">Loading registered devices...</div> : null}
      {status ? <div className="status-banner success">{status}</div> : null}
      {error ? <div className="status-banner error">{error}</div> : null}

      <section className="simulator-overview">
        <article className="overview-card">
          <span>Registered Devices</span>
          <strong>{devices.length}</strong>
          <small>Create these in Setup and use their IDs in Wokwi field1</small>
        </article>
        <article className="overview-card">
          <span>Active Devices</span>
          <strong>{activeDevices.length}</strong>
          <small>These are the devices expected to show in your dashboard groupings</small>
        </article>
        <article className="overview-card">
          <span>ThingSpeak Fields</span>
          <strong>5</strong>
          <small>deviceId, voltage, current, power, energy</small>
        </article>
      </section>

      <section className="simulator-grid">
        <section className="panel simulator-panel panel-wide">
          <div className="panel-header">
            <h2>How to Run the Demo</h2>
            <p>Use this page as the bridge between your Wokwi circuit and the dashboard, not as a manual input form.</p>
          </div>

          <div className="flow-list">
            <div className="flow-step">
              <strong>1. Create devices in Setup</strong>
              <p>Register rooms and appliances first so each ThingSpeak reading can resolve to a real device ID.</p>
            </div>
            <div className="flow-step">
              <strong>2. Paste those device IDs into Wokwi</strong>
              <p>Map your ESP32 sketch so ThingSpeak field1 sends the correct `deviceId` for AC, fan, light, fridge, or any other appliance.</p>
            </div>
            <div className="flow-step">
              <strong>3. Run Wokwi and send readings</strong>
              <p>The ESP32 should measure or simulate voltage and current, compute power and interval energy, and publish those values to ThingSpeak.</p>
            </div>
            <div className="flow-step">
              <strong>4. Click Sync ThingSpeak here</strong>
              <p>This stores the latest channel entries in your backend so the dashboard charts and predictions update.</p>
            </div>
          </div>
        </section>

        <aside className="panel simulator-side">
          <div className="panel-header">
            <h2>ThingSpeak Mapping</h2>
            <p>Keep your Wokwi sketch and backend aligned.</p>
          </div>

          <div className="snapshot-list">
            <div className="snapshot-row">
              <span>Field 1</span>
              <strong>deviceId</strong>
            </div>
            <div className="snapshot-row">
              <span>Field 2</span>
              <strong>voltage</strong>
            </div>
            <div className="snapshot-row">
              <span>Field 3</span>
              <strong>current</strong>
            </div>
            <div className="snapshot-row">
              <span>Field 4</span>
              <strong>power</strong>
            </div>
            <div className="snapshot-row">
              <span>Field 5</span>
              <strong>energy</strong>
            </div>
          </div>
        </aside>

        <section className="panel queue-panel panel-span-full">
          <div className="panel-header">
            <h2>Device ID Reference</h2>
            <p>Copy these IDs into your Wokwi sketch appliance array.</p>
          </div>

          {devices.length === 0 ? (
            <div className="empty-state">No devices found yet. Open Setup and create your rooms and appliances first.</div>
          ) : (
            <div className="table-wrap">
              <div className="device-table">
                <div className="device-table-head">
                  <span>ID</span>
                  <span>Name</span>
                  <span>Type</span>
                  <span>Room</span>
                  <span>Status</span>
                </div>

                {devices.map((device) => (
                  <div className="device-table-row" key={device.id}>
                    <strong>{device.id}</strong>
                    <strong>{device.name}</strong>
                    <span>{device.applianceType || "General"}</span>
                    <span>{device.room?.name || "Unassigned"}</span>
                    <span className={`status-pill${device.active ? " active" : ""}`}>{device.active ? "Active" : "Inactive"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </section>
    </AppShell>
  );
}

export default Simulator;
