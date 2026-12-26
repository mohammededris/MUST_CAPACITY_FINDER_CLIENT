import { countries } from "../../utils/courseForm";
import { SearchableSelect } from "./SearchableSelect";

export function AlertCard({
  notification,
  isEditing,
  isSubmitting,
  isToggling,
  isRecentlyToggled,
  subjects,
  isLoadingSubjects,
  editForm,
  editPhoneCountry,
  editCourseNumbers,
  editCrns,
  isLoadingEditCourseNumbers,
  isLoadingEditCrns,
  editError,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onEditSubjectChange,
  onEditCourseNumberChange,
  onEditChange,
  onEditPhoneCountryChange,
  onToggleAlert,
}) {
  return (
    <article
      className={`course-card ${notification.stopAlert ? "is-paused" : ""}`}
    >
      {isEditing ? (
        <div className="edit-form">
          <div className="composer-course-grid">
            <label className="form-field">
              <span>Subject</span>
              <SearchableSelect
                id={`edit-subject-${notification._id}`}
                value={editForm.subject}
                options={subjects}
                placeholder="Search subjects"
                onChange={onEditSubjectChange}
                isLoading={isLoadingSubjects}
              />
            </label>

            <label className="form-field">
              <span>Course code</span>
              <SearchableSelect
                id={`edit-courseCode-${notification._id}`}
                value={editForm.courseCode}
                options={editCourseNumbers}
                placeholder={
                  editForm.subject
                    ? "Search course codes"
                    : "Select subject first"
                }
                onChange={onEditCourseNumberChange}
                disabled={!editForm.subject || isLoadingEditCourseNumbers}
                isLoading={isLoadingEditCourseNumbers}
              />
            </label>

            <label className="form-field">
              <span>CRN</span>
              <SearchableSelect
                id={`edit-crn-${notification._id}`}
                name="crn"
                value={editForm.crn}
                options={editCrns}
                placeholder={
                  editForm.courseCode ? "Search CRNs" : "Select course first"
                }
                onChange={onEditChange}
                disabled={!editForm.courseCode || isLoadingEditCrns}
                isLoading={isLoadingEditCrns}
              />
            </label>
          </div>

          <div className="edit-bottom-row">
            <label className="form-field edit-phone-field">
              <span>WhatsApp number</span>
              <div className="phone-input-row">
                <select
                  className="country-select"
                  aria-label="Phone country"
                  value={editPhoneCountry}
                  onChange={(event) =>
                    onEditPhoneCountryChange(event.target.value)
                  }
                >
                  {countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name} (+{country.callingCode})
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="tel"
                  name="whatsAppNumber"
                  value={editForm.whatsAppNumber}
                  onChange={onEditChange}
                  required
                />
              </div>
            </label>

            <div className="edit-actions">
              <button
                className="edit-course-button"
                type="button"
                onClick={() => onSaveEdit(notification._id)}
              >
                Save changes
              </button>

              <button
                className="toggle-alert-button"
                type="button"
                onClick={onCancelEdit}
              >
                Cancel
              </button>
            </div>
          </div>

          {editError && <p className="form-error">{editError}</p>}
        </div>
      ) : (
        <div className="course-row">
          <div className="course-identity">
            <div className="course-headline">
              <span className="course-title">
                {notification.subject} {notification.courseCode}
              </span>
              <span
                className={`status-badge ${notification.stopAlert ? "is-paused" : "is-active"}`}
              >
                <span className="status-dot" aria-hidden="true" />
                {notification.stopAlert ? "Paused" : "Monitoring"}
              </span>
            </div>
            <div className="course-meta">
              <span>
                CRN <strong className="mono-val">{notification.crn}</strong>
              </span>
              <span className="meta-sep" aria-hidden="true">
                |
              </span>
              <span>
                WhatsApp{" "}
                <strong className="mono-val">
                  {notification.whatsAppNumber}
                </strong>
              </span>
            </div>
          </div>

          <div className="course-actions">
            <button
              className="action-btn is-subtle"
              type="button"
              onClick={() => onStartEdit(notification)}
              disabled={isSubmitting || isToggling}
            >
              Edit
            </button>

            <button
              className={`action-btn ${notification.stopAlert ? "is-resume" : "is-pause"}`}
              type="button"
              onClick={() =>
                onToggleAlert(notification._id, notification.stopAlert)
              }
              disabled={isSubmitting || isToggling}
              aria-busy={isToggling}
            >
              {isToggling ? (
                <span className="button-loading">
                  <span className="spinner spinner-dark" />
                  {notification.stopAlert ? "Starting..." : "Stopping..."}
                </span>
              ) : notification.stopAlert ? (
                "Start Alert"
              ) : (
                "Stop Alert"
              )}
            </button>
          </div>

          {isRecentlyToggled && (
            <p className="course-feedback success-message">
              {notification.stopAlert ? "Alert stopped." : "Alert started."}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
