import "./Footer.css";
import { AnyLabsLogo } from "./AnyLabsLogo";

export function Footer({ variant = "" }) {
  const footerClass =
    variant === "landing"
      ? "footer-container footer-landing"
      : "footer-container";

  return (
    <footer className={footerClass}>
      <div className="footer-brand">
        <AnyLabsLogo size={96} />
      </div>

      <div className="footer-social">
        <a
          href="https://github.com/mohammededris"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a
          href="https://www.linkedin.com/in/mohammed-nasser-4752bb24b/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
      </div>

      <div className="footer-author">
        <p>developed by Mohammed Nasser</p>
      </div>

      <div className="footer-copyright">
        <p>© 2026 MUST Capacity Alerter · AnyLabs. All rights reserved.</p>
      </div>
    </footer>
  );
}
