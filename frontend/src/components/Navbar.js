import React from "react";
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <div className="compact-nav">
      <div className="compact-brand">
        <strong>Electricity Tracker</strong>
        <span>Smart monitoring</span>
      </div>

      <div className="compact-links">
        <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
          Home
        </NavLink>
        <NavLink to="/simulate" className={({ isActive }) => (isActive ? "active" : "")}>
          Simulator
        </NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
          Dashboard
        </NavLink>
        <NavLink to="/devices" className={({ isActive }) => (isActive ? "active" : "")}>
          Setup
        </NavLink>
      </div>
    </div>
  );
}

export default Navbar;
