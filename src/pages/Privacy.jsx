import "./Privacy.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { usePageMeta } from "../hooks/usePageMeta";

export default function Privacy() {
  usePageMeta({
    title: "Privacy Policy & Terms | MUST Capacity Alerter",
    description:
      "Learn how MUST Capacity Alerter handles account details, WhatsApp numbers, and course alert requests for MUST students.",
    path: "/privacy",
  });

  return (
    <div className="privacy-page">
      <Navbar />

      <main className="privacy-content">
        <p className="panel-kicker">Legal &amp; Trust</p>
        <h1>Privacy Policy &amp; Terms</h1>
        <p className="privacy-updated">Last updated: December 26, 2026</p>

        <section className="privacy-section">
          <h2>Independent Student Tool</h2>
          <p>
            MUST Capacity Alerter is an independent, free tool built by AnyLabs
            (developed by Mohammed Nasser) for students at Misr University for
            Science and Technology (MUST) in 6th of October City, Giza, Egypt.
            It is not officially affiliated with, endorsed by, or operated by
            MUST.
          </p>
        </section>

        <section className="privacy-section">
          <h2>Information We Collect</h2>
          <ul>
            <li>
              <strong>Account details:</strong> Sign-in and authentication are
              handled securely by Clerk (such as your email address and basic
              profile identifier).
            </li>
            <li>
              <strong>Course alert requests:</strong> The Subject Code, Course
              Number, and CRN you submit to monitor.
            </li>
            <li>
              <strong>WhatsApp number:</strong> Provided solely to send you an
              automated alert when a monitored course seat opens.
            </li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>How We Use Your Data</h2>
          <p>
            Your information is used exclusively to operate your course alerts
            and send WhatsApp notifications. We do not sell, rent, or share your
            phone number or email address with third-party advertisers.
          </p>
        </section>

        <section className="privacy-section">
          <h2>Control &amp; Deletion</h2>
          <p>
            You can edit, pause, or delete your active course alert request at
            any time from your dashboard. If you want your account data removed
            or have privacy questions, email{" "}
            <a href="mailto:mohammededris@anylabs.dev">
              mohammededris@anylabs.dev
            </a>
            .
          </p>
        </section>

        <section className="privacy-section">
          <h2>Terms of Use</h2>
          <p>
            MUST Capacity Alerter is provided on an &ldquo;as is&rdquo; basis.
            While we monitor the course listing around the clock, seat
            availability changes rapidly and notifications cannot guarantee
            registration. Always register directly through the official MUST
            portal once alerted.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
