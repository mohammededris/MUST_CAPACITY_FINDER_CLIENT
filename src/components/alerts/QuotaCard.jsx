export function QuotaCard({ isLoading, alertCount, alertLimit, limitReached }) {
  return (
    <section className="quota-side-card" aria-label="Alert quota">
      <div className="quota-side-top">
        <span className="quota-side-label">Alert quota</span>
        <span
          className={`quota-side-dot ${limitReached ? "is-full" : ""}`}
          aria-hidden="true"
        />
      </div>
      <div className="quota-side-value">
        {isLoading ? "Loading..." : `${alertCount} / ${alertLimit} used`}
      </div>
      <a
        className="quota-side-btn"
        href="https://wa.me/201145889968?text=Hi%2C%20I%20would%20like%20to%20increase%20my%20alert%20limit."
        target="_blank"
        rel="noreferrer"
      >
        Increase limit
      </a>
    </section>
  );
}
