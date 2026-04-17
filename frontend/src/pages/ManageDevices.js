import React, { useCallback, useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { api } from "../services/api";
import "./ManageDevices.css";

const initialRoom = { name: "", areaSqft: "" };
const initialDevice = { name: "", applianceType: "", roomId: "", active: true };

function ManageDevices() {
  const [rooms, setRooms] = useState([]);
  const [devices, setDevices] = useState([]);
  const [roomForm, setRoomForm] = useState(initialRoom);
  const [deviceForm, setDeviceForm] = useState(initialDevice);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setError("");
      const [roomsRes, devicesRes] = await Promise.all([
        api.get("/api/rooms"),
        api.get("/api/devices")
      ]);

      setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
      setDevices(Array.isArray(devicesRes.data) ? devicesRes.data : []);
    } catch (err) {
      setError("Unable to load rooms and devices. Start the backend and verify the API URL.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const roomSummary = useMemo(() => rooms.reduce((sum, room) => sum + (Number(room.areaSqft) || 0), 0), [rooms]);
  const activeDevices = useMemo(() => devices.filter((device) => device.active).length, [devices]);

  const resetAlerts = () => {
    setMessage("");
    setError("");
  };

  const handleRoomSubmit = async (event) => {
    event.preventDefault();
    resetAlerts();

    if (!roomForm.name.trim()) {
      setError("Room name is required.");
      return;
    }

    try {
      await api.post("/api/rooms", {
        name: roomForm.name.trim(),
        areaSqft: Number(roomForm.areaSqft) || 0
      });
      setRoomForm(initialRoom);
      setMessage("Room created successfully.");
      await loadData();
    } catch (err) {
      setError("Could not create room.");
    }
  };

  const handleDeviceSubmit = async (event) => {
    event.preventDefault();
    resetAlerts();

    if (!deviceForm.name.trim()) {
      setError("Device name is required.");
      return;
    }

    try {
      await api.post("/api/devices", {
        name: deviceForm.name.trim(),
        applianceType: deviceForm.applianceType.trim() || "General",
        roomId: deviceForm.roomId ? Number(deviceForm.roomId) : null,
        active: deviceForm.active
      });
      setDeviceForm(initialDevice);
      setMessage("Device created successfully.");
      await loadData();
    } catch (err) {
      setError("Could not create device.");
    }
  };

  const handleDeleteRoom = async (room) => {
    resetAlerts();
    if (!window.confirm(`Delete room "${room.name}"? Devices will remain but lose their room assignment.`)) {
      return;
    }

    try {
      await api.delete(`/api/rooms/${room.id}`);
      setMessage("Room deleted.");
      await loadData();
    } catch (err) {
      setError("Could not delete room.");
    }
  };

  const handleDeleteDevice = async (device) => {
    resetAlerts();
    if (!window.confirm(`Delete device "${device.name}" and its stored readings?`)) {
      return;
    }

    try {
      await api.delete(`/api/devices/${device.id}`);
      setMessage("Device and related readings deleted.");
      await loadData();
    } catch (err) {
      setError("Could not delete device.");
    }
  };

  const handleResetAll = async () => {
    resetAlerts();
    if (!window.confirm("Delete all rooms, devices, and readings from the database?")) {
      return;
    }

    try {
      await api.delete("/api/electricity/reset-all");
      setMessage("All project data cleared.");
      await loadData();
    } catch (err) {
      setError("Could not clear all project data.");
    }
  };

  return (
    <AppShell
      title="Setup"
      subtitle="Create rooms and device IDs first. Wokwi sends sensor values to ThingSpeak, and the dashboard syncs those values into your project."
      actions={<button className="action-button danger" type="button" onClick={handleResetAll}>Reset All Data</button>}
    >
      {loading ? <div className="status-banner info">Loading room and device inventory...</div> : null}
      {message ? <div className="status-banner success">{message}</div> : null}
      {error ? <div className="status-banner error">{error}</div> : null}

      <section className="operations-overview">
        <article className="overview-card">
          <span>Rooms</span>
          <strong>{rooms.length}</strong>
          <small>{roomSummary.toLocaleString("en-IN")} sqft under management</small>
        </article>
        <article className="overview-card">
          <span>Devices</span>
          <strong>{devices.length}</strong>
          <small>{activeDevices} active endpoints</small>
        </article>
        <article className="overview-card">
          <span>IoT Flow</span>
          <strong>{devices.length > 0 ? "Ready" : "Needs setup"}</strong>
          <small>{devices.length > 0 ? "Use these IDs in Wokwi field1 deviceId mapping." : "Create rooms and devices before running Wokwi."}</small>
        </article>
      </section>

      <section className="operations-grid">
        <form className="panel form-panel" onSubmit={handleRoomSubmit}>
          <div className="panel-header">
            <h2>Add Room</h2>
            <p>Create physical spaces for reporting and room-level energy grouping.</p>
          </div>

          <label className="field">
            <span>Room Name</span>
            <input
              type="text"
              placeholder="Living Room"
              value={roomForm.name}
              onChange={(event) => setRoomForm({ ...roomForm, name: event.target.value })}
            />
          </label>

          <label className="field">
            <span>Area in Sqft</span>
            <input
              type="number"
              min="0"
              placeholder="180"
              value={roomForm.areaSqft}
              onChange={(event) => setRoomForm({ ...roomForm, areaSqft: event.target.value })}
            />
          </label>

          <button className="primary-button" type="submit">Create Room</button>
        </form>

        <form className="panel form-panel" onSubmit={handleDeviceSubmit}>
          <div className="panel-header">
            <h2>Add Device</h2>
            <p>Register each appliance so Wokwi can send the correct device ID to ThingSpeak.</p>
          </div>

          <label className="field">
            <span>Device Name</span>
            <input
              type="text"
              placeholder="Fridge-1"
              value={deviceForm.name}
              onChange={(event) => setDeviceForm({ ...deviceForm, name: event.target.value })}
            />
          </label>

          <label className="field">
            <span>Appliance Type</span>
            <input
              type="text"
              placeholder="Refrigeration"
              value={deviceForm.applianceType}
              onChange={(event) => setDeviceForm({ ...deviceForm, applianceType: event.target.value })}
            />
          </label>

          <label className="field">
            <span>Room</span>
            <select
              value={deviceForm.roomId}
              onChange={(event) => setDeviceForm({ ...deviceForm, roomId: event.target.value })}
            >
              <option value="">Unassigned</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
          </label>

          <label className="toggle-row">
            <input
              type="checkbox"
              checked={deviceForm.active}
              onChange={(event) => setDeviceForm({ ...deviceForm, active: event.target.checked })}
            />
            <span>Mark as active device</span>
          </label>

          <button className="primary-button" type="submit">Create Device</button>
        </form>

        <section className="panel form-panel">
          <div className="panel-header">
            <h2>Wokwi Mapping</h2>
            <p>Use these device IDs in your ESP32 sketch when you set ThingSpeak field1.</p>
          </div>

          <div className="mapping-list">
            {devices.length === 0 ? (
              <div className="empty-state">Create devices here first, then copy their IDs into your Wokwi sketch.</div>
            ) : (
              devices.map((device) => (
                <div className="mapping-row" key={device.id}>
                  <strong>{device.id}</strong>
                  <div>
                    <span>{device.name}</span>
                    <small>{device.applianceType || "General"}{device.room?.name ? ` - ${device.room.name}` : ""}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="panel data-panel">
          <div className="panel-header">
            <h2>Rooms</h2>
            <p>Stored locations returned by the room API.</p>
          </div>

          <div className="data-list">
            {rooms.length === 0 ? (
              <div className="empty-state">No rooms available.</div>
            ) : (
              rooms.map((room) => (
                <div className="data-row" key={room.id}>
                  <div>
                    <strong>{room.name}</strong>
                    <span>Room ID {room.id}</span>
                  </div>
                  <div className="row-meta">{Number(room.areaSqft || 0).toLocaleString("en-IN")} sqft</div>
                  <button className="icon-button danger" type="button" onClick={() => handleDeleteRoom(room)} aria-label={`Delete ${room.name}`}>
                    <TrashIcon />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="panel data-panel panel-wide">
          <div className="panel-header">
            <h2>Devices</h2>
            <p>These are the devices your Wokwi + ThingSpeak flow can enrich on the dashboard.</p>
          </div>

          {devices.length === 0 ? (
            <div className="empty-state">No devices registered yet.</div>
          ) : (
            <div className="table-wrap">
              <div className="device-table">
                <div className="device-table-head">
                  <span>ID</span>
                  <span>Name</span>
                  <span>Type</span>
                  <span>Room</span>
                  <span>Status</span>
                  <span>Action</span>
                </div>

                {devices.map((device) => (
                  <div className="device-table-row" key={device.id}>
                    <strong>{device.id}</strong>
                    <strong>{device.name}</strong>
                    <span>{device.applianceType || "General"}</span>
                    <span>{device.room?.name || "Unassigned"}</span>
                    <span className={`status-pill${device.active ? " active" : ""}`}>{device.active ? "Active" : "Inactive"}</span>
                    <button className="icon-button danger" type="button" onClick={() => handleDeleteDevice(device)} aria-label={`Delete ${device.name}`}>
                      <TrashIcon />
                    </button>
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

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 7h2v8h-2v-8Zm4 0h2v8h-2v-8ZM7 10h2v8H7v-8Z" />
    </svg>
  );
}

export default ManageDevices;
