import { Link } from "react-router-dom";

import "./Footer.css";
import { AnyLabsLogo } from "./AnyLabsLogo";

export function Footer({ variant = "" }) {
  const footerClass =
    variant === "landing"
      ? "footer-container footer-landing"
      : "footer-container";

  return (
    <>
      <div className={footerClass}>
        <div className="footer-brand">
          <AnyLabsLogo size={96} />
        </div>

        <div className="footer-social">
          <Link to="https://github.com/mohammededris" target="_blank">
            GitHub
          </Link>
          <Link
            to="https://www.linkedin.com/in/mohammed-nasser-4752bb24b/"
            target="_blank"
          >
            LinkedIn
          </Link>
        </div>

        <div className="footer-author">
          <p>developed by Mohammed Nasser</p>
        </div>

        <div className="footer-copyright">
          <p>© 2026 MUST Capacity Alerter · AnyLabs. All rights reserved.</p>
        </div>
      </div>
    </>
  );
}
