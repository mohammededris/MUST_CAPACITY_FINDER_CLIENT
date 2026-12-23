import "./Landing.css";
import { SignInButton, SignUpButton, Show } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

const STEPS = [
  {
    number: "01",
    title: "Sign up",
    description: "Create an account in seconds to get started.",
  },
  {
    number: "02",
    title: "Submit a request",
    description:
      "Enter the Subject Code (e.g., CSE3) and Course Number (e.g., 03) you need.",
    note: "Each user can monitor one course at a time.",
  },
  {
    number: "03",
    title: "Get notified",
    description:
      "We check the system 24/7. When a seat opens, you'll get an instant WhatsApp message.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <Navbar variant="landing" />

      <main className="landing-main">
        <section className="hero-section">
          <div className="hero-copy">
            <h1>
              Never miss an <span className="accent-text">open seat</span> at
              MUST.
            </h1>

            <p className="hero-subtitle">
              Finding a seat in a closed course shouldn&apos;t be a struggle. We
              monitor the portal around the clock and send you an instant
              WhatsApp alert the moment a spot opens.
            </p>

            <Show when="signed-out">
              <div className="hero-actions">
                <SignUpButton forceRedirectUrl="/home">
                  <button type="button" className="btn-primary">
                    Get started free
                  </button>
                </SignUpButton>
                <SignInButton forceRedirectUrl="/home">
                  <button type="button" className="btn-secondary">
                    Sign in
                  </button>
                </SignInButton>
              </div>
            </Show>

            <Show when="signed-in">
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate("/home")}
                >
                  Go to your alerts
                </button>
              </div>
            </Show>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="preview-card">
              <div className="preview-card-header">
                <span className="preview-status">
                  <span className="preview-status-dot" />
                  Monitoring active
                </span>
                <span className="preview-tag">AnyLabs</span>
              </div>

              <div className="preview-course">
                <div className="preview-course-code">CSE3 03</div>
                <div className="preview-course-label">
                  Tracked course request
                </div>
                <div className="preview-pill">Checking 24/7</div>
              </div>

              <div className="preview-toast">
                <div className="preview-toast-icon">✓</div>
                <div className="preview-toast-body">
                  <strong>Seat opened — WhatsApp sent</strong>
                  <span>CSE3 03 has an available seat. Register now.</span>
                </div>
                <time>Now</time>
              </div>
            </div>
          </div>
        </section>

        <section className="steps-section" aria-labelledby="how-it-works-title">
          <div className="section-heading">
            <span className="section-eyebrow">How it works</span>
            <h2 id="how-it-works-title">Three simple steps.</h2>
          </div>

          <div className="steps-grid">
            {STEPS.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                {step.note && <p className="step-note">* {step.note}</p>}
              </article>
            ))}
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-card">
            <Show when="signed-out">
              <h2>Ready to get started?</h2>
              <p>
                Set up your course alert in under a minute and let us do the
                checking for you.
              </p>
              <div className="cta-actions">
                <SignUpButton forceRedirectUrl="/home">
                  <button type="button" className="btn-accent">
                    Create account
                  </button>
                </SignUpButton>
                <SignInButton forceRedirectUrl="/home">
                  <button type="button" className="btn-ghost-light">
                    Sign in
                  </button>
                </SignInButton>
              </div>
            </Show>

            <Show when="signed-in">
              <h2>What are you doing here?</h2>
              <p>
                Head straight to your dashboard to manage your course alert.
              </p>
              <div className="cta-actions">
                <button
                  type="button"
                  className="btn-accent"
                  onClick={() => navigate("/home")}
                >
                  Open alerts
                </button>
              </div>
            </Show>
          </div>
        </section>
      </main>

      <Footer variant="landing" />
    </div>
  );
}
