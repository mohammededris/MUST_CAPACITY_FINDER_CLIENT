import "./navbar.css";
import { Show, UserButton } from "@clerk/react";

import { Link, NavLink } from "react-router-dom";
import { AnyLabsLogo } from "./AnyLabsLogo";

export function Navbar({ variant = "" }) {
  const navClass = variant === "landing" ? "nav-landing" : undefined;

  return (
    <nav className={navClass} aria-label="Main navigation">
      <Link to="/" className="nav-brand" aria-label="AnyLabs — MUST Capacity Alerter">
        <AnyLabsLogo size={68} className="nav-anylabs" />
        <span className="nav-brand-divider" aria-hidden="true" />
        <span className="nav-logo">MUST Capacity Alerter</span>
      </Link>
      <div className="nav-links">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/home">Alerts</NavLink>
        <NavLink to="/support">Support us</NavLink>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </nav>
  );
}
