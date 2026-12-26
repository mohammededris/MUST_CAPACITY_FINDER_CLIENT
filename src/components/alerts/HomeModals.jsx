export function GuideModal({ onClose }) {
  return (
    <div
      className="share-overlay guide-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="guide-modal">
        <button
          className="share-close"
          type="button"
          onClick={onClose}
          aria-label="Close guide"
        >
          ×
        </button>

        <p className="panel-kicker">Quick guide</p>
        <h2 id="guide-modal-title">Where to get these values</h2>
        <p className="guide-modal-desc">
          Match the highlighted Subject, Course Code, and CRN from your MUST
          portal course search results.
        </p>

        <figure className="guide-modal-figure">
          <img
            src="/guide.png"
            alt="Example showing where to find the subject, course code, and CRN on the MUST portal"
          />
        </figure>

        <div className="guide-modal-actions">
          <button className="share-button" type="button" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShareModal({ onShare, onClose }) {
  return (
    <div className="share-overlay" role="dialog" aria-modal="true">
      <div className="share-popup">
        <button
          className="share-close"
          type="button"
          onClick={onClose}
          aria-label="Close popup"
        >
          ×
        </button>

        <p className="panel-kicker">Thank you</p>
        <h2>Help us spread the word</h2>
        <p>
          Your course request was submitted successfully. Share MUST Capacity
          Alerter with a friend and help support the project.
        </p>

        <div className="share-actions">
          <button className="share-button" type="button" onClick={onShare}>
            Share website
          </button>
          <button
            className="share-later-button"
            type="button"
            onClick={onClose}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
