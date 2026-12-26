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
    description: "Create a free account in seconds to get started.",
  },
  {
    number: "02",
    title: "Submit a request",
    description:
      "Pick your Subject Code (e.g., CSE3), Course Number (e.g., 03), and CRN from the MUST listing.",
    note: "One course monitored per account by default.",
  },
  {
    number: "03",
    title: "Get notified",
    description:
      "We check the portal 24/7. The moment a seat opens, we send an instant WhatsApp alert.",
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
            <h1>Never miss an open seat at MUST.</h1>

            <p className="hero-subtitle">
              Finding a seat in a closed course shouldn&apos;t mean refreshing
              the portal all day. We watch your section around the clock and
              send an instant WhatsApp alert when a spot opens.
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
                  Open your alerts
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
                <span className="preview-crn">CRN 12345</span>
              </div>

              <div className="preview-course">
                <div className="preview-course-top">
                  <span className="preview-course-code">CSE3 03</span>
                  <span className="preview-pill">Checking 24/7</span>
                </div>
                <div className="preview-course-label">
                  Tracked course section on the MUST portal
                </div>
              </div>

              <div className="preview-toast">
                <div className="preview-toast-icon">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 4.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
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
            <p className="section-label">How it works</p>
            <h2 id="how-it-works-title">Three simple steps.</h2>
          </div>

          <div className="steps-grid">
            {STEPS.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                {step.note && <p className="step-note">{step.note}</p>}
              </article>
            ))}
          </div>
        </section>

        <section
          className="fields-section"
          aria-labelledby="required-fields-title"
        >
          <div className="section-heading">
            <p className="section-label">Quick reference</p>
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
            <p className="section-label">FAQ</p>
            <h2 id="faq-title">Common questions.</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => (
              <details
                className="faq-item"
                key={item.question}
                open={idx === 0}
              >
                <summary className="faq-question">
                  <span>{item.question}</span>
                  <svg
                    className="faq-chevron"
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 7.5L10 12.5L15 7.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </summary>
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-card">
            <Show when="signed-out">
              <h2>Ready to track your course?</h2>
              <p>
                Set up your alert in under a minute and let us watch the portal
                for you.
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
              <h2>Ready to check your alerts?</h2>
              <p>
                Head straight to your dashboard to manage or edit your course
                request.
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
