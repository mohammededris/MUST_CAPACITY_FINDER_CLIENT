import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth, useUser } from "@clerk/react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import "./Home.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { usePageMeta } from "../hooks/usePageMeta";
import { useCourseOptions, useSubjects } from "../hooks/useCourseSearch";
import { getApiErrorMessage, normalizePhoneForApi } from "../utils/courseForm";
import { AlertCard } from "../components/alerts/AlertCard";
import { CourseFormCard } from "../components/alerts/CourseFormCard";
import { QuotaCard } from "../components/alerts/QuotaCard";
import { GuideModal, ShareModal } from "../components/alerts/HomeModals";

export default function Home() {
  const { user } = useUser();
  const { getToken } = useAuth();

  usePageMeta({
    title: "Your Alerts | MUST Capacity Alerter",
    description:
      "Manage your MUST course capacity requests and WhatsApp seat alerts.",
    path: "/home",
    robots: "noindex, nofollow",
  });

  const activityRef = useRef(null);
  const shouldScrollToActivity = useRef(false);
  const refreshControllerRef = useRef(null);
  const refreshRequestRef = useRef(0);

  const [showSuccess, setShowSuccess] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [toggledId, setToggledId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const [phoneCountry, setPhoneCountry] = useState("EG");
  const [formData, setFormData] = useState({
    subject: "",
    courseCode: "",
    crn: "",
    whatsAppNumber: "",
    userName: user?.fullName ?? "",
  });

  const [editingId, setEditingId] = useState(null);
  const [editError, setEditError] = useState(null);
  const [editPhoneCountry, setEditPhoneCountry] = useState("EG");
  const [editForm, setEditForm] = useState({
    subject: "",
    courseCode: "",
    crn: "",
    whatsAppNumber: "",
    userName: "",
  });

  const { subjects, isLoadingSubjects, subjectsError } = useSubjects(getToken);
  const createOptions = useCourseOptions({
    getToken,
    subjects,
    subject: formData.subject,
    courseCode: formData.courseCode,
  });
  const editOptions = useCourseOptions({
    getToken,
    subjects,
    subject: editForm.subject,
    courseCode: editForm.courseCode,
    enabled: Boolean(editingId),
  });

  const searchOptionsError =
    subjectsError || createOptions.optionsError || editOptions.optionsError;

  const alertLimit = courseData?.alertLimit ?? 1;
  const notifications = Array.isArray(courseData?.notifications)
    ? courseData.notifications
    : [];
  const alertCount = notifications.length;
  const limitReached = alertCount >= alertLimit;
  const isEmptyState = !isLoadingCourses && alertCount === 0;

  const userId = user?.id;
  const ensureUserMetadata = useCallback(async () => {
    if (!userId) return;

    const metadataKey = `metadataChecked:${userId}`;
    if (sessionStorage.getItem(metadataKey)) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/users`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(
          `Failed to initialize user metadata: ${response.status}`,
        );
      }

      sessionStorage.setItem(metadataKey, "true");
    } catch (err) {
      console.error("Error ensuring user metadata:", err);
    }
  }, [getToken, userId]);

  const fetchCourses = useCallback(async () => {
    const requestId = ++refreshRequestRef.current;
    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;

    try {
      const token = await getToken();
      if (requestId !== refreshRequestRef.current) return false;
      setRefreshError(null);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses`,
        {
          signal: controller.signal,
          method: "get",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch course data");
      }

      const data = await response.json();
      if (requestId !== refreshRequestRef.current) return false;

      setCourseData(data);
      return true;
    } catch (err) {
      if (err.name === "AbortError") return false;

      console.error("Cannot GET the course data:", err);
      if (requestId === refreshRequestRef.current) {
        setRefreshError("Unable to refresh your course requests.");
      }
      return false;
    } finally {
      if (requestId === refreshRequestRef.current) {
        setIsLoadingCourses(false);
      }
    }
  }, [getToken]);

  const toggleAlert = async (id, isCurrentlyStopped) => {
    if (togglingId === id) return;
    setTogglingId(id);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses/${isCurrentlyStopped ? "start" : "stop"}/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
          },
        },
      );
      if (!response.ok) {
        throw new Error(
          `Failed to toggle alert for course with ID ${id}. Status: ${response.status}`,
        );
      }

      await fetchCourses();
      setToggledId(id);
    } catch (error) {
      console.error("Error toggling alert:", error);
    } finally {
      setTogglingId(null);
    }
  };

  const saveEdit = async (id) => {
    setEditError(null);
    try {
      if (!subjects.includes(editForm.subject)) {
        throw new Error("Please select a subject from the list.");
      }
      if (!editOptions.courseNumbers.includes(editForm.courseCode)) {
        throw new Error("Please select a course code from the list.");
      }
      if (!editOptions.crns.includes(editForm.crn)) {
        throw new Error("Please select a CRN from the list.");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
          },
          body: JSON.stringify({
            ...editForm,
            subject: editForm.subject.trim().toUpperCase(),
            courseCode: editForm.courseCode.trim().toUpperCase(),
            whatsAppNumber: normalizePhoneForApi(
              editForm.whatsAppNumber,
              editPhoneCountry,
            ),
          }),
        },
      );
      if (!response.ok) {
        throw new Error(
          `Failed to edit course with ID ${id}. Status: ${response.status}`,
        );
      }
      await fetchCourses();
      setEditingId(null);
    } catch (error) {
      console.error("Error editing course:", error);
      setEditError(error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (!subjects.includes(formData.subject)) {
        throw new Error("Please select a subject from the list.");
      }
      if (!createOptions.courseNumbers.includes(formData.courseCode)) {
        throw new Error("Please select a course code from the list.");
      }
      if (!createOptions.crns.includes(formData.crn)) {
        throw new Error("Please select a CRN from the list.");
      }

      const userName = formData.userName || user?.fullName || "User";
      if (!userName.trim()) {
        throw new Error(
          "Your account name is missing. Please reload the page and try again.",
        );
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
          },
          body: JSON.stringify({
            ...formData,
            subject: formData.subject.trim().toUpperCase(),
            courseCode: formData.courseCode.trim().toUpperCase(),
            userName,
            whatsAppNumber: normalizePhoneForApi(
              formData.whatsAppNumber,
              phoneCountry,
            ),
          }),
        },
      );

      if (!response.ok) {
        throw new Error(
          await getApiErrorMessage(response, "Failed to submit registration"),
        );
      }

      await response.text();
      const refreshed = await fetchCourses();
      if (!refreshed) {
        throw new Error(
          "Course submitted successfully, but your course list could not be refreshed. Please reload the page.",
        );
      }
      shouldScrollToActivity.current = true;
      setShowSuccess(true);
      setShowSharePopup(true);
    } catch (err) {
      setSubmitError(
        err instanceof TypeError
          ? "Could not reach the server. Please check your connection or try again later."
          : err.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubjectChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      subject: event.target.value,
      courseCode: "",
      crn: "",
    }));
    createOptions.resetCourseOptions();
  };

  const handleCourseNumberChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      courseCode: event.target.value,
      crn: "",
    }));
    createOptions.resetCrns();
  };

  const startEditing = (notification) => {
    const savedPhone = notification.whatsAppNumber ?? "";
    const phoneNumber = parsePhoneNumberFromString(
      savedPhone.startsWith("+") ? savedPhone : `+${savedPhone}`,
    );

    setEditingId(notification._id);
    setEditError(null);
    setEditPhoneCountry(phoneNumber?.country ?? "EG");
    editOptions.resetCourseOptions();
    setEditForm({
      subject: notification.subject ?? "",
      courseCode: notification.courseCode ?? "",
      crn: notification.crn ?? "",
      whatsAppNumber: phoneNumber?.nationalNumber ?? savedPhone,
      userName: notification.userName ?? user.fullName,
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubjectChange = (event) => {
    setEditForm((prev) => ({
      ...prev,
      subject: event.target.value,
      courseCode: "",
      crn: "",
    }));
    editOptions.resetCourseOptions();
  };

  const handleEditCourseNumberChange = (event) => {
    setEditForm((prev) => ({
      ...prev,
      courseCode: event.target.value,
      crn: "",
    }));
    editOptions.resetCrns();
  };

  const handleShare = async () => {
    const shareData = {
      title: "MUST Capacity Alerter",
      text: "Use MUST Capacity Alerter to track course capacity requests.",
      url: window.location.origin,
    };

    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(window.location.origin);
      alert("Website link copied.");
    }
  };

  useEffect(() => {
    if (!showGuide) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowGuide(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showGuide]);

  useEffect(() => {
    if (!showSuccess) return undefined;
    const timer = setTimeout(() => setShowSuccess(false), 3000);
    return () => clearTimeout(timer);
  }, [showSuccess]);

  useEffect(() => {
    if (!toggledId) return undefined;
    const timer = setTimeout(() => setToggledId(null), 3000);
    return () => clearTimeout(timer);
  }, [toggledId]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) fetchCourses();
    });
    return () => {
      active = false;
    };
  }, [fetchCourses]);

  useEffect(() => {
    if (userId) ensureUserMetadata();
  }, [ensureUserMetadata, userId]);

  useEffect(() => {
    if (!courseData || !shouldScrollToActivity.current) return;
    if (window.matchMedia("(max-width: 700px)").matches) {
      activityRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
    shouldScrollToActivity.current = false;
  }, [courseData]);

  if (!user) return null;

  return (
    <main className="home-page">
      <Navbar />

      <div className="home-shell">
        <header className="home-hero">
          <div className="home-hero-copy">
            <h1 className="home-title">Hello, {user.fullName}.</h1>
            <p className="home-subtitle">
              Track open seats and get instant WhatsApp alerts the moment a spot
              opens.
            </p>
          </div>

          <div className="home-quota-mobile">
            {isLoadingCourses ? (
              <span
                className="skeleton skeleton-pill"
                style={{ width: 138, height: 34 }}
                aria-label="Loading alert quota"
              />
            ) : (
              <div className="quota-pill">
                <span
                  className={`quota-dot ${limitReached ? "is-full" : ""}`}
                  aria-hidden="true"
                />
                <span>
                  <strong>{alertCount}</strong> / {alertLimit} alert
                  {alertLimit === 1 ? "" : "s"} used
                </span>
              </div>
            )}
          </div>
        </header>

        <div className={`home-workspace ${isEmptyState ? "is-empty" : ""}`}>
          {!isEmptyState && (
            <section ref={activityRef} className="home-section alerts-section">
              <div className="section-header">
                <div className="section-heading-group">
                  <p className="panel-kicker">Your activity</p>
                  <h2 className="panel-title">Active alerts</h2>
                </div>
                {isLoadingCourses ? (
                  <span
                    className="skeleton skeleton-pill"
                    style={{ width: 82, height: 26 }}
                    aria-hidden="true"
                  />
                ) : (
                  <span className="course-count">
                    {alertCount} {alertCount === 1 ? "request" : "requests"}
                  </span>
                )}
              </div>

              {refreshError && (
                <p className="inline-banner is-error" role="alert">
                  {refreshError}
                </p>
              )}

              {isLoadingCourses ? (
                <div
                  className="course-list"
                  aria-busy="true"
                  aria-label="Loading active alerts"
                >
                  {[0, 1].map((item) => (
                    <div className="alert-skeleton-card" key={item}>
                      <div className="alert-skeleton-identity">
                        <div className="alert-skeleton-headline">
                          <span
                            className="skeleton"
                            style={{ width: 124, height: 24 }}
                          />
                          <span
                            className="skeleton skeleton-pill"
                            style={{ width: 82, height: 22 }}
                          />
                        </div>
                        <span
                          className="skeleton"
                          style={{ width: 220, height: 15 }}
                        />
                      </div>
                      <div className="alert-skeleton-actions">
                        <span
                          className="skeleton skeleton-pill"
                          style={{ width: 64, height: 38 }}
                        />
                        <span
                          className="skeleton skeleton-pill"
                          style={{ width: 100, height: 38 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="course-list">
                  {notifications.map((notification, index) => (
                    <AlertCard
                      key={notification._id ?? index}
                      notification={notification}
                      isEditing={editingId === notification._id}
                      isSubmitting={isSubmitting}
                      isToggling={togglingId === notification._id}
                      isRecentlyToggled={toggledId === notification._id}
                      subjects={subjects}
                      isLoadingSubjects={isLoadingSubjects}
                      editForm={editForm}
                      editPhoneCountry={editPhoneCountry}
                      editCourseNumbers={editOptions.courseNumbers}
                      editCrns={editOptions.crns}
                      isLoadingEditCourseNumbers={
                        editOptions.isLoadingCourseNumbers
                      }
                      isLoadingEditCrns={editOptions.isLoadingCrns}
                      editError={editError}
                      onStartEdit={startEditing}
                      onCancelEdit={() => setEditingId(null)}
                      onSaveEdit={saveEdit}
                      onEditSubjectChange={handleEditSubjectChange}
                      onEditCourseNumberChange={handleEditCourseNumberChange}
                      onEditChange={handleEditChange}
                      onEditPhoneCountryChange={setEditPhoneCountry}
                      onToggleAlert={toggleAlert}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          <aside
            className="home-sidebar"
            aria-label="Register course and quota"
          >
            <CourseFormCard
              isEmptyState={isEmptyState}
              formData={formData}
              phoneCountry={phoneCountry}
              subjects={subjects}
              courseNumbers={createOptions.courseNumbers}
              crns={createOptions.crns}
              isLoadingSubjects={isLoadingSubjects}
              isLoadingCourseNumbers={createOptions.isLoadingCourseNumbers}
              isLoadingCrns={createOptions.isLoadingCrns}
              searchOptionsError={searchOptionsError}
              isSubmitting={isSubmitting}
              limitReached={limitReached}
              alertLimit={alertLimit}
              submitError={submitError}
              showSuccess={showSuccess}
              showGuide={showGuide}
              onOpenGuide={() => setShowGuide(true)}
              onSubjectChange={handleSubjectChange}
              onCourseNumberChange={handleCourseNumberChange}
              onChange={handleChange}
              onPhoneCountryChange={setPhoneCountry}
              onSubmit={handleSubmit}
            />

            <div className="home-side-meta">
              <QuotaCard
                isLoading={isLoadingCourses}
                alertCount={alertCount}
                alertLimit={alertLimit}
                limitReached={limitReached}
              />
            </div>
          </aside>
        </div>

        {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
        {showSharePopup && (
          <ShareModal
            onShare={handleShare}
            onClose={() => setShowSharePopup(false)}
          />
        )}
      </div>

      <Footer />
    </main>
  );
}
