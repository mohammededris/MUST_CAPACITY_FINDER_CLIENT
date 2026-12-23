import { Navbar } from "../components/Navbar";
import { useUser, useAuth } from "@clerk/react";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js";
import "./Home.css";
import { Footer } from "../components/Footer";
import { usePageMeta } from "../hooks/usePageMeta";

const countryDisplayNames = new Intl.DisplayNames(["en"], {
  type: "region",
});

const countries = getCountries()
  .map((country) => ({
    code: country,
    name: countryDisplayNames.of(country) ?? country,
    callingCode: getCountryCallingCode(country),
  }))
  .sort((first, second) => first.name.localeCompare(second.name));

const searchCachePrefix = "must-capacity-search";

const readSearchCache = (key) => {
  try {
    const cachedValue = sessionStorage.getItem(key);
    const parsedValue = cachedValue ? JSON.parse(cachedValue) : null;
    return Array.isArray(parsedValue) ? parsedValue : null;
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
};

const writeSearchCache = (key, value) => {
  sessionStorage.setItem(key, JSON.stringify(value));
};

const normalizePhoneForApi = (value, country) => {
  const phoneNumber = parsePhoneNumberFromString(value, country);

  if (!phoneNumber || !phoneNumber.isValid()) {
    throw new Error(
      "Please enter a valid phone number for the selected country.",
    );
  }

  return phoneNumber.number.replace(/\D/g, "");
};

const getApiErrorMessage = async (response, fallbackMessage) => {
  const responseText = await response.text().catch(() => "");

  if (responseText) {
    try {
      const data = JSON.parse(responseText);
      const validationErrors = Array.isArray(data.errors)
        ? data.errors
            .map((error) => error.message || error.msg || error)
            .join(", ")
        : null;

      if (data.message || data.error || validationErrors) {
        return data.message || data.error || validationErrors;
      }
    } catch {
      return responseText.trim();
    }
  }

  return `${fallbackMessage} (HTTP ${response.status})`;
};

function SearchableSelect({
  id,
  name = id,
  value,
  options,
  placeholder,
  onChange,
  disabled,
  isLoading = false,
}) {
  const listId = `${id}-options`;

  return (
    <>
      <input
        className={`search-select ${isLoading ? "is-skeleton" : ""}`}
        type="search"
        id={id}
        name={name}
        list={listId}
        value={value}
        onChange={onChange}
        placeholder={isLoading ? "Loading..." : placeholder}
        autoComplete="off"
        required
        disabled={disabled}
        aria-busy={isLoading}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  );
}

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
  const serviceNoticeRef = useRef(null);
  const shouldScrollToActivity = useRef(false);
  const refreshControllerRef = useRef(null);
  const refreshRequestRef = useRef(0);

  const [showSuccess, setShowSuccess] = useState(false);
  const [showServiceNotice, setShowServiceNotice] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [toggledId, setToggledId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState("EG");
  const [subjects, setSubjects] = useState([]);
  const [courseNumbers, setCourseNumbers] = useState([]);
  const [crns, setCrns] = useState([]);
  const [editCourseNumbers, setEditCourseNumbers] = useState([]);
  const [editCrns, setEditCrns] = useState([]);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
  const [isLoadingCourseNumbers, setIsLoadingCourseNumbers] = useState(false);
  const [isLoadingCrns, setIsLoadingCrns] = useState(false);
  const [isLoadingEditCourseNumbers, setIsLoadingEditCourseNumbers] =
    useState(false);
  const [isLoadingEditCrns, setIsLoadingEditCrns] = useState(false);
  const [searchOptionsError, setSearchOptionsError] = useState(null);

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

  const alertLimit = courseData?.alertLimit ?? 1;
  const notifications = Array.isArray(courseData?.notifications)
    ? courseData.notifications
    : [];
  const alertCount = notifications.length;
  const limitReached = alertCount >= alertLimit;

  const ensureUserMetadata = useCallback(async () => {
    if (!user) return;

    const metadataKey = `metadataChecked:${user.id}`;
    const alreadyChecked = sessionStorage.getItem(metadataKey);
    if (alreadyChecked) return;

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
      // not fatal — don't block the rest of the page
    }
  }, [getToken, user?.id]);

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

      await submitted();
      setToggledId(id);
    } catch (error) {
      console.error("Error toggling alert:", error);
    } finally {
      setTogglingId(null);
    }
  };

  const editCourse = async (id, updatedData) => {
    try {
      if (!subjects.includes(updatedData.subject)) {
        throw new Error("Please select a subject from the list.");
      }

      if (!editCourseNumbers.includes(updatedData.courseCode)) {
        throw new Error("Please select a course code from the list.");
      }

      if (!editCrns.includes(updatedData.crn)) {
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
            ...updatedData,
            subject: updatedData.subject.trim().toUpperCase(),
            courseCode: updatedData.courseCode.trim().toUpperCase(),
            whatsAppNumber: normalizePhoneForApi(
              updatedData.whatsAppNumber,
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
      await submitted();
      return true;
    } catch (error) {
      console.error("Error editing course:", error);
      setEditError(error.message);
      return false;
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubjectChange = (event) => {
    setFormData((previousData) => ({
      ...previousData,
      subject: event.target.value,
      courseCode: "",
      crn: "",
    }));
    setCourseNumbers([]);
    setCrns([]);
    setSearchOptionsError(null);
  };

  const handleCourseNumberChange = (event) => {
    setFormData((previousData) => ({
      ...previousData,
      courseCode: event.target.value,
      crn: "",
    }));
    setCrns([]);
    setSearchOptionsError(null);
  };

  const handleEditSubjectChange = (event) => {
    setEditForm((previousForm) => ({
      ...previousForm,
      subject: event.target.value,
      courseCode: "",
      crn: "",
    }));
    setEditCourseNumbers([]);
    setEditCrns([]);
  };

  const handleEditCourseNumberChange = (event) => {
    setEditForm((previousForm) => ({
      ...previousForm,
      courseCode: event.target.value,
      crn: "",
    }));
    setEditCrns([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (!subjects.includes(formData.subject)) {
        throw new Error("Please select a subject from the list.");
      }

      if (!courseNumbers.includes(formData.courseCode)) {
        throw new Error("Please select a course code from the list.");
      }

      if (!crns.includes(formData.crn)) {
        throw new Error("Please select a CRN from the list.");
      }

      const userName = formData.userName || user?.fullName || "User";
      if (!userName.trim()) {
        throw new Error(
          "Your account name is missing. Please reload the page and try again.",
        );
      }

      const payload = {
        ...formData,
        subject: formData.subject.trim().toUpperCase(),
        courseCode: formData.courseCode.trim().toUpperCase(),
        userName,
        whatsAppNumber: normalizePhoneForApi(
          formData.whatsAppNumber,
          phoneCountry,
        ),
      };
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error(
          await getApiErrorMessage(response, "Failed to submit registration"),
        );
      }

      await response.text();
      const refreshed = await submitted();
      if (!refreshed) {
        throw new Error(
          "Course submitted successfully, but your course list could not be refreshed. Please reload the page.",
        );
      }
      shouldScrollToActivity.current = true;
      setShowSuccess(true);
      setShowSharePopup(true);
    } catch (err) {
      const errorMessage =
        err instanceof TypeError
          ? "Could not reach the server. Please check your connection or try again later."
          : err.message;
      setSubmitError(errorMessage);
      console.error("Error submitting registration:", {
        message: err.message,
        apiUrl: import.meta.env.VITE_API_URL,
        error: err,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitted = useCallback(async () => {
    const requestId = ++refreshRequestRef.current;
    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;
    setRefreshError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/courses`,
        {
          signal: controller.signal,
          method: "get",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await getToken()}`,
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

  const startEditing = (notification) => {
    const savedPhone = notification.whatsAppNumber ?? "";
    const phoneNumber = parsePhoneNumberFromString(
      savedPhone.startsWith("+") ? savedPhone : `+${savedPhone}`,
    );

    setEditingId(notification._id);
    setEditError(null);
    setEditPhoneCountry(phoneNumber?.country ?? "EG");
    setEditCourseNumbers([]);
    setEditCrns([]);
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

    setEditForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const saveEdit = async (id) => {
    setEditError(null);
    const wasSaved = await editCourse(id, editForm);
    if (wasSaved) setEditingId(null);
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
    if (!showSuccess) return;

    const timer = setTimeout(() => {
      setShowSuccess(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showSuccess]);

  useEffect(() => {
    if (showServiceNotice) serviceNoticeRef.current?.focus();
  }, [showServiceNotice]);

  useEffect(() => {
    submitted();
  }, [submitted]);

  useEffect(() => {
    if (!toggledId) return;

    const timer = setTimeout(() => {
      setToggledId(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toggledId]);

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

  useEffect(() => {
    if (user) ensureUserMetadata();
  }, [ensureUserMetadata, user]);

  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    const loadSubjects = async () => {
      const cachedSubjects = readSearchCache(`${searchCachePrefix}:subjects`);

      if (cachedSubjects?.length) {
        setSubjects(cachedSubjects);
        return;
      }

      setIsLoadingSubjects(true);
      setSearchOptionsError(null);

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/search`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${await getToken()}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Unable to load subjects");
        }

        const data = await response.json();
        if (!isCancelled) {
          setSubjects(data);
          writeSearchCache(`${searchCachePrefix}:subjects`, data);
        }
      } catch (error) {
        if (!isCancelled && error.name !== "AbortError") {
          setSearchOptionsError(error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingSubjects(false);
        }
      }
    };

    loadSubjects();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [getToken]);

  useEffect(() => {
    if (!subjects.includes(formData.subject)) return undefined;

    let isCancelled = false;
    const controller = new AbortController();

    const loadCourseNumbers = async () => {
      const cacheKey = `${searchCachePrefix}:courses:${formData.subject}`;
      const cachedCourseNumbers = readSearchCache(cacheKey);

      if (cachedCourseNumbers) {
        setCourseNumbers(cachedCourseNumbers);
        return;
      }

      setIsLoadingCourseNumbers(true);
      setSearchOptionsError(null);

      try {
        const params = new URLSearchParams({
          searchSubject: formData.subject,
        });
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/search?${params}`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${await getToken()}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Unable to load course numbers");
        }

        const data = await response.json();
        if (!isCancelled) {
          setCourseNumbers(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (error) {
        if (!isCancelled && error.name !== "AbortError") {
          setSearchOptionsError(error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingCourseNumbers(false);
        }
      }
    };

    loadCourseNumbers();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [getToken, formData.subject, subjects]);

  useEffect(() => {
    if (
      !subjects.includes(formData.subject) ||
      !courseNumbers.includes(formData.courseCode)
    ) {
      return undefined;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const loadCrns = async () => {
      const cacheKey = `${searchCachePrefix}:crns:${formData.subject}:${formData.courseCode}`;
      const cachedCrns = readSearchCache(cacheKey);

      if (cachedCrns) {
        setCrns(cachedCrns);
        return;
      }

      setIsLoadingCrns(true);
      setSearchOptionsError(null);

      try {
        const params = new URLSearchParams({
          searchSubject: formData.subject,
          searchcourseNumber: formData.courseCode,
        });
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/search?${params}`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${await getToken()}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Unable to load CRNs");
        }

        const data = await response.json();
        if (!isCancelled) {
          setCrns(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (error) {
        if (!isCancelled && error.name !== "AbortError") {
          setSearchOptionsError(error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingCrns(false);
        }
      }
    };

    loadCrns();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    getToken,
    formData.subject,
    formData.courseCode,
    subjects,
    courseNumbers,
  ]);

  useEffect(() => {
    if (!editingId || !subjects.includes(editForm.subject)) {
      return undefined;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const loadEditCourseNumbers = async () => {
      const cacheKey = `${searchCachePrefix}:courses:${editForm.subject}`;
      const cachedCourseNumbers = readSearchCache(cacheKey);

      if (cachedCourseNumbers) {
        setEditCourseNumbers(cachedCourseNumbers);
        return;
      }

      setIsLoadingEditCourseNumbers(true);

      try {
        const params = new URLSearchParams({
          searchSubject: editForm.subject,
        });
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/search?${params}`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${await getToken()}`,
            },
          },
        );

        if (!response.ok) throw new Error("Unable to load course numbers");

        const data = await response.json();
        if (!isCancelled) {
          setEditCourseNumbers(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (error) {
        if (!isCancelled && error.name !== "AbortError") {
          setSearchOptionsError(error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingEditCourseNumbers(false);
        }
      }
    };

    loadEditCourseNumbers();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [editForm.subject, editingId, getToken, subjects]);

  useEffect(() => {
    if (
      !editingId ||
      !subjects.includes(editForm.subject) ||
      !editCourseNumbers.includes(editForm.courseCode)
    ) {
      return undefined;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const loadEditCrns = async () => {
      const cacheKey = `${searchCachePrefix}:crns:${editForm.subject}:${editForm.courseCode}`;
      const cachedCrns = readSearchCache(cacheKey);

      if (cachedCrns) {
        setEditCrns(cachedCrns);
        return;
      }

      setIsLoadingEditCrns(true);

      try {
        const params = new URLSearchParams({
          searchSubject: editForm.subject,
          searchcourseNumber: editForm.courseCode,
        });
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/search?${params}`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${await getToken()}`,
            },
          },
        );

        if (!response.ok) throw new Error("Unable to load CRNs");

        const data = await response.json();
        if (!isCancelled) {
          setEditCrns(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (error) {
        if (!isCancelled && error.name !== "AbortError") {
          setSearchOptionsError(error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingEditCrns(false);
        }
      }
    };

    loadEditCrns();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    editForm.courseCode,
    editForm.subject,
    editingId,
    getToken,
    subjects,
    editCourseNumbers,
  ]);

  if (!user) {
    return null;
  }

  return (
    <main className="home-page">
      <Navbar />

      {/* {showServiceNotice && (
        <div className="service-notice-backdrop">
          <aside
            ref={serviceNoticeRef}
            className="service-notice"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-notice-title"
            tabIndex="-1"
          >
            <div className="service-notice-mark" aria-hidden="true">
              !
            </div>
            <div className="service-notice-content">
              <p className="service-notice-label">Important service update</p>
              <h2 className="service-notice-title" id="service-notice-title">
                WhatsApp alerts are temporarily unavailable
              </h2>
              <p className="service-notice-message">
                We are having some issues with our WhatsApp service. We are
                switching to email alerts. You can still submit your requests.
                Please be patient while we work on fixing it.
              </p>
              <button
                className="service-notice-confirm"
                type="button"
                onClick={() => setShowServiceNotice(false)}
              >
                I understand
              </button>
            </div>
          </aside>
        </div>
      )} */}

      <div className="home-shell">
        <header className="home-hero">
          <div className="home-hero-copy">
            <h1 className="home-title">Hello, {user.fullName}.</h1>
            <p className="home-subtitle">
              Track open seats and get instant WhatsApp alerts the moment a spot
              opens.
            </p>
          </div>

          <div className="home-quota-bar">
            {isLoadingCourses ? (
              <span
                className="skeleton skeleton-pill"
                style={{ width: 138, height: 36 }}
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
            <a
              className="quota-upgrade-link"
              href="https://wa.me/201145889968?text=Hi%2C%20I%20would%20like%20to%20increase%20my%20alert%20limit."
              target="_blank"
              rel="noreferrer"
            >
              Increase limit
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </header>

        <div className="home-workspace">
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
            ) : notifications.length ? (
              <div className="course-list">
                {notifications.map((notification, index) => (
                  <article
                    className={`course-card ${notification.stopAlert ? "is-paused" : ""}`}
                    key={notification._id ?? index}
                  >
                    {editingId === notification._id ? (
                      <div className="edit-form">
                        <div className="composer-course-grid">
                          <label className="form-field">
                            <span>Subject</span>
                            <SearchableSelect
                              id={`edit-subject-${notification._id}`}
                              value={editForm.subject}
                              options={subjects}
                              placeholder="Search subjects"
                              onChange={handleEditSubjectChange}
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
                              onChange={handleEditCourseNumberChange}
                              disabled={
                                !editForm.subject || isLoadingEditCourseNumbers
                              }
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
                                editForm.courseCode
                                  ? "Search CRNs"
                                  : "Select course first"
                              }
                              onChange={handleEditChange}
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
                                  setEditPhoneCountry(event.target.value)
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
                                onChange={handleEditChange}
                                required
                              />
                            </div>
                          </label>

                          <div className="edit-actions">
                            <button
                              className="edit-course-button"
                              type="button"
                              onClick={() => saveEdit(notification._id)}
                            >
                              Save changes
                            </button>

                            <button
                              className="toggle-alert-button"
                              type="button"
                              onClick={() => setEditingId(null)}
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
                              CRN <strong>{notification.crn}</strong>
                            </span>
                            <span className="meta-sep" aria-hidden="true">
                              ·
                            </span>
                            <span>
                              WhatsApp{" "}
                              <strong>{notification.whatsAppNumber}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="course-actions">
                          <button
                            className="action-btn is-subtle"
                            type="button"
                            onClick={() => startEditing(notification)}
                            disabled={
                              isSubmitting || togglingId === notification._id
                            }
                          >
                            Edit
                          </button>

                          <button
                            className={`action-btn ${notification.stopAlert ? "is-resume" : "is-pause"}`}
                            type="button"
                            onClick={() =>
                              toggleAlert(
                                notification._id,
                                notification.stopAlert,
                              )
                            }
                            disabled={
                              isSubmitting || togglingId === notification._id
                            }
                            aria-busy={togglingId === notification._id}
                          >
                            {togglingId === notification._id ? (
                              <span className="button-loading">
                                <span className="spinner spinner-dark" />
                                {notification.stopAlert
                                  ? "Starting..."
                                  : "Stopping..."}
                              </span>
                            ) : notification.stopAlert ? (
                              "Start Alert"
                            ) : (
                              "Stop Alert"
                            )}
                          </button>
                        </div>

                        {toggledId === notification._id && (
                          <p className="course-feedback success-message">
                            {notification.stopAlert
                              ? "Alert stopped."
                              : "Alert started."}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p className="empty-state-title">No alerts yet</p>
                <p className="empty-state-text">
                  Add a course below and we will notify you on WhatsApp the
                  instant a seat opens.
                </p>
              </div>
            )}
          </section>

          <section className="home-panel registration-panel">
            <div className="composer-header">
              <div>
                <p className="panel-kicker">New request</p>
                <h2 className="panel-title">Register a course</h2>
                <p className="panel-description">
                  Enter the subject, course code, and CRN exactly as shown on
                  the MUST portal.
                </p>
              </div>

              <button
                type="button"
                className={`guide-toggle-btn ${showGuide ? "is-open" : ""}`}
                onClick={() => setShowGuide((prev) => !prev)}
                aria-expanded={showGuide}
                aria-controls="registration-guide-panel"
              >
                <span className="guide-toggle-icon" aria-hidden="true">
                  ?
                </span>
                {showGuide ? "Hide guide" : "Where to find these?"}
              </button>
            </div>

            {showGuide && (
              <figure
                id="registration-guide-panel"
                className="registration-guide"
              >
                <img
                  src="/guide.png"
                  alt="Example showing where to find the subject, course code, and CRN"
                />
                <figcaption>
                  Match these three highlighted values from your course search
                  results before submitting.
                </figcaption>
              </figure>
            )}

            <form className="registration-form" onSubmit={handleSubmit}>
              <div className="composer-course-grid">
                <div className="form-field">
                  <label htmlFor="subject">Subject</label>
                  <SearchableSelect
                    id="subject"
                    value={formData.subject}
                    options={subjects}
                    placeholder="e.g. CSE5"
                    onChange={handleSubjectChange}
                    disabled={
                      isSubmitting ||
                      (subjects.length === 0 && isLoadingSubjects)
                    }
                    isLoading={subjects.length === 0 && isLoadingSubjects}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="courseCode">Course code</label>
                  <SearchableSelect
                    id="courseCode"
                    value={formData.courseCode}
                    options={courseNumbers}
                    placeholder={
                      formData.subject ? "e.g. 00" : "Select subject first"
                    }
                    onChange={handleCourseNumberChange}
                    disabled={
                      isSubmitting ||
                      !formData.subject ||
                      isLoadingCourseNumbers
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
                      formData.courseCode ? "e.g. 4547" : "Select course first"
                    }
                    onChange={handleChange}
                    disabled={
                      isSubmitting || !formData.courseCode || isLoadingCrns
                    }
                    isLoading={isLoadingCrns}
                  />
                </div>
              </div>

              {searchOptionsError && (
                <p className="inline-banner is-error" role="alert">
                  {searchOptionsError}
                </p>
              )}

              <div className="composer-footer-row">
                <div className="form-field composer-phone-field">
                  <label htmlFor="whatsAppNumber">WhatsApp number</label>
                  <div className="phone-input-row">
                    <select
                      className="country-select"
                      aria-label="Phone country"
                      value={phoneCountry}
                      onChange={(event) => setPhoneCountry(event.target.value)}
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
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <button
                  className="submit-button"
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
                  {alertLimit === 1 ? "" : "s"}. Contact us on WhatsApp to
                  increase your limit.
                </p>
              )}

              {showSuccess && (
                <p className="success-message">
                  Course submitted successfully.
                </p>
              )}
            </form>
          </section>
        </div>

        {showSharePopup && (
          <div className="share-overlay" role="dialog" aria-modal="true">
            <div className="share-popup">
              <button
                className="share-close"
                type="button"
                onClick={() => setShowSharePopup(false)}
                aria-label="Close popup"
              >
                ×
              </button>

              <p className="panel-kicker">Thank you</p>
              <h2>Help us spread the word</h2>
              <p>
                Your course request was submitted successfully. Share MUST
                Capacity Alerter with a friend and help support the project.
              </p>

              <div className="share-actions">
                <button
                  className="share-button"
                  type="button"
                  onClick={handleShare}
                >
                  Share website
                </button>
                <button
                  className="share-later-button"
                  type="button"
                  onClick={() => setShowSharePopup(false)}
                >
                  Maybe later
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

/*
<main className="home-page">
      <Navbar />
      <h1>Hello, {user.fullName}!</h1>
      <div></div>
      <div>
        <form className="registration-form" onSubmit={handleSubmit}>
          <h1>Register</h1>
          <label htmlFor="subject">Subject:</label>
          <input
            type="text"
            placeholder="CSE5"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />

          <label htmlFor="courseCode">Course Code:</label>
          <input
            type="text"
            placeholder="56"
            id="courseCode"
            name="courseCode"
            value={formData.courseCode}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />

          <label htmlFor="crn">CRN:</label>
          <input
            type="text"
            placeholder="4565"
            id="crn"
            name="crn"
            value={formData.crn}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />

          <label htmlFor="whatsAppNumber">WhatsApp Number:</label>
          <input
            type="number"
            placeholder="Enter your WhatsApp number"
            id="whatsAppNumber"
            name="whatsAppNumber"
            value={formData.whatsAppNumber}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />

          {submitError && <p className="form-error">{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="button-loading">
                <span className="spinner" />
                Submitting...
              </span>
            ) : (
              "Submit"
            )}
          </button>
        </form>
      </div>

      <div>
        {courseData && (
          <div>
            {courseData.notifications.map((notification, index) => (
              <div key={index}>
                <p>Subject: {notification.subject}</p>
                <p>Course Code: {notification.courseCode}</p>
                <p>CRN: {notification.crn}</p>
                <p>WhatsApp Number: {notification.whatsAppNumber}</p>
              </div>
            ))}
          </div>
        )}
        {showSuccess}
        {console.log("Course Data:", courseData)}
      </div>
    </main>
 */
