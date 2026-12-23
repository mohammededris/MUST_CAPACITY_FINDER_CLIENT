import "./navbar.css";
import { Show, UserButton } from "@clerk/react";

import { Link } from "react-router-dom";
import { AnyLabsLogo } from "./AnyLabsLogo";

export function Navbar({ variant = "" }) {
  const navClass = variant === "landing" ? "nav-landing" : undefined;

  return (
    <nav className={navClass}>
      <Link to="/" className="nav-brand" aria-label="AnyLabs — MUST Capacity Alerter">
        <AnyLabsLogo size={68} className="nav-anylabs" />
        <span className="nav-brand-divider" aria-hidden="true" />
        <span className="nav-logo">MUST Capacity Alerter</span>
      </Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/home">Alerts</Link>
        <Link to="/support">Support us</Link>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </nav>
  );
}
