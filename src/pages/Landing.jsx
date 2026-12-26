import "./Landing.css";
import { SignInButton, SignUpButton, Show } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { usePageMeta } from "../hooks/usePageMeta";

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

const REQUIRED_FIELDS = [
  {
    field: "Subject Code",
    example: "CSE3",
    where: "Prefix shown next to the course name on the MUST course listing.",
  },
  {
    field: "Course Number",
    example: "03",
    where: "Course number paired with the Subject Code for your course.",
  },
  {
    field: "CRN",
    example: "12345",
    where: "Unique Course Reference Number identifying your exact section.",
  },
  {
    field: "WhatsApp Number",
    example: "+20 10XXXXXXXX",
    where: "Active WhatsApp number including its country code.",
  },
];

const FAQS = [
  {
    question: "What is MUST Capacity Alerter?",
    answer:
      "MUST Capacity Alerter is a free web tool by AnyLabs that monitors closed courses at Misr University for Science and Technology (MUST) 24/7 and sends an instant WhatsApp alert when a seat opens.",
  },
  {
    question: "Is MUST Capacity Alerter free for students?",
    answer:
      "Yes. Creating an account, submitting a course alert, and receiving WhatsApp notifications are completely free for students.",
  },
  {
    question: "Which details do I need to track a course?",
    answer:
      "You need the course Subject Code (for example, CSE3), Course Number (for example, 03), CRN from the MUST course listing, and your WhatsApp number with its country code.",
  },
  {
    question: "How many courses can I monitor at once?",
    answer:
      "Each account can monitor one course at a time by default. If you need to track more courses, you can request a limit increase via WhatsApp from your alerts dashboard.",
  },
  {
    question: "How do I find my course CRN at MUST?",
    answer:
      "Open the official MUST registration portal course listing and locate the closed section you want to join. The CRN is the unique numeric Course Reference Number listed beside that section's Subject Code and Course Number.",
  },
  {
    question: "Is MUST Capacity Alerter an official MUST service?",
    answer:
      "No. It is an independent, student-built tool created by AnyLabs (Mohammed Nasser) for MUST students in 6th of October City, Giza, Egypt. Once alerted, always register directly through the official MUST portal.",
  },
  {
    question: "Can I edit, pause, or stop my alert?",
    answer:
      "Yes. From your alerts dashboard, you can edit your submitted course details, start or pause monitoring, and stop alerts at any time as soon as you secure a seat.",
  },
  {
    question: "What happens to my WhatsApp number and account data?",
    answer:
      "Authentication is handled securely by Clerk, and your WhatsApp number is used exclusively to send course seat alerts. We never sell or share your personal details with advertisers. See our Privacy Policy & Terms for details.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  usePageMeta({
    title: "MUST Capacity Alerter | Instant Seat Alerts for MUST Courses",
    description:
      "Free 24/7 course seat monitoring for MUST students. Track closed courses by Subject Code, Course Number, and CRN, and get instant WhatsApp alerts when a seat opens.",
    path: "/",
  });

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

        <section className="fields-section" aria-labelledby="required-fields-title">
          <div className="section-heading">
            <span className="section-eyebrow">Quick reference</span>
            <h2 id="required-fields-title">What you need to track a course.</h2>
          </div>

          <div className="fields-table-wrap">
            <table className="fields-table">
              <thead>
                <tr>
                  <th scope="col">Field</th>
                  <th scope="col">Example</th>
                  <th scope="col">Where to find it</th>
                </tr>
              </thead>
              <tbody>
                {REQUIRED_FIELDS.map((item) => (
                  <tr key={item.field}>
                    <td>
                      <strong>{item.field}</strong>
                    </td>
                    <td>
                      <code>{item.example}</code>
                    </td>
                    <td>{item.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="faq-section" aria-labelledby="faq-title">
          <div className="section-heading">
            <span className="section-eyebrow">FAQ</span>
            <h2 id="faq-title">Common questions.</h2>
          </div>

          <div className="faq-grid">
            {FAQS.map((item) => (
              <article className="faq-card" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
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
