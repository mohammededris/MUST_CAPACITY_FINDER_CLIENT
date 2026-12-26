import { countries } from "../../utils/courseForm";
import { SearchableSelect } from "./SearchableSelect";

export function CourseFormCard({
  isEmptyState,
  formData,
  phoneCountry,
  subjects,
  courseNumbers,
  crns,
  isLoadingSubjects,
  isLoadingCourseNumbers,
  isLoadingCrns,
  searchOptionsError,
  isSubmitting,
  limitReached,
  alertLimit,
  submitError,
  showSuccess,
  showGuide,
  onOpenGuide,
  onSubjectChange,
  onCourseNumberChange,
  onChange,
  onPhoneCountryChange,
  onSubmit,
}) {
  return (
    <section className="home-panel registration-panel">
      <div className="composer-header">
        <div className="composer-heading">
          <p className="panel-kicker">
            {isEmptyState ? "Get started" : "New request"}
          </p>
          <h2 className="panel-title">
            {isEmptyState ? "Create your first alert" : "Register a course"}
          </h2>
        </div>

        <button
          type="button"
          className={`guide-toggle-btn ${showGuide ? "is-open" : ""}`}
          onClick={onOpenGuide}
          aria-haspopup="dialog"
          aria-expanded={showGuide}
        >
          <span className="guide-toggle-icon" aria-hidden="true">
            ?
          </span>
          Where to find?
        </button>
      </div>

      <form className="registration-form" onSubmit={onSubmit}>
        <div className={isEmptyState ? "composer-course-grid" : "form-stack"}>
          <div className="form-field">
            <label htmlFor="subject">Subject</label>
            <SearchableSelect
              id="subject"
              value={formData.subject}
              options={subjects}
              placeholder="e.g. CSE5"
              onChange={onSubjectChange}
              disabled={
                isSubmitting || (subjects.length === 0 && isLoadingSubjects)
              }
              isLoading={subjects.length === 0 && isLoadingSubjects}
            />
          </div>

          {isEmptyState ? (
            <>
              <div className="form-field">
                <label htmlFor="courseCode">Course code</label>
                <SearchableSelect
                  id="courseCode"
                  value={formData.courseCode}
                  options={courseNumbers}
                  placeholder={formData.subject ? "e.g. 00" : "Select subject"}
                  onChange={onCourseNumberChange}
                  disabled={
                    isSubmitting || !formData.subject || isLoadingCourseNumbers
                  }
                  isLoading={isLoadingCourseNumbers}
                />
              </div>

              <div className="form-field">
                <label htmlFor="crn">CRN</label>
                <SearchableSelect
                  id="crn"
                  value={formData.crn}
                  options={crns}
                  placeholder={
                    formData.courseCode ? "e.g. 4547" : "Select course"
                  }
                  onChange={onChange}
                  disabled={
                    isSubmitting || !formData.courseCode || isLoadingCrns
                  }
                  isLoading={isLoadingCrns}
                />
              </div>
            </>
          ) : (
            <div className="composer-pair-grid">
              <div className="form-field">
                <label htmlFor="courseCode">Course code</label>
                <SearchableSelect
                  id="courseCode"
                  value={formData.courseCode}
                  options={courseNumbers}
                  placeholder={formData.subject ? "e.g. 00" : "Select subject"}
                  onChange={onCourseNumberChange}
                  disabled={
                    isSubmitting || !formData.subject || isLoadingCourseNumbers
                  }
                  isLoading={isLoadingCourseNumbers}
                />
              </div>

              <div className="form-field">
                <label htmlFor="crn">CRN</label>
                <SearchableSelect
                  id="crn"
                  value={formData.crn}
                  options={crns}
                  placeholder={
                    formData.courseCode ? "e.g. 4547" : "Select course"
                  }
                  onChange={onChange}
                  disabled={
                    isSubmitting || !formData.courseCode || isLoadingCrns
                  }
                  isLoading={isLoadingCrns}
                />
              </div>
            </div>
          )}
        </div>

        {searchOptionsError && (
          <p className="inline-banner is-error" role="alert">
            {searchOptionsError}
          </p>
        )}

        <div className={isEmptyState ? "composer-footer-row" : "form-stack"}>
          <div className="form-field">
            <label htmlFor="whatsAppNumber">WhatsApp number</label>
            <div
              className={isEmptyState ? "phone-input-row" : "phone-input-stack"}
            >
              <select
                className="country-select"
                aria-label="Phone country"
                value={phoneCountry}
                onChange={(event) => onPhoneCountryChange(event.target.value)}
                disabled={isSubmitting}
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
                placeholder="01012345678"
                id="whatsAppNumber"
                name="whatsAppNumber"
                value={formData.whatsAppNumber}
                onChange={onChange}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <button
            className={`submit-button ${isEmptyState ? "" : "submit-button-full"}`}
            type="submit"
            disabled={isSubmitting || limitReached}
          >
            {isSubmitting ? (
              <span className="button-loading">
                <span className="spinner" />
                Submitting...
              </span>
            ) : limitReached ? (
              "Limit reached"
            ) : (
              "Submit request"
            )}
          </button>
        </div>

        {submitError && (
          <p className="inline-banner is-error" role="alert">
            {submitError}
          </p>
        )}

        {limitReached && (
          <p className="form-hint-warning">
            You&apos;ve reached your limit of {alertLimit} alert
            {alertLimit === 1 ? "" : "s"}. Request a higher limit below.
          </p>
        )}

        {showSuccess && (
          <p className="success-message">Course submitted successfully.</p>
        )}
      </form>
    </section>
  );
}
