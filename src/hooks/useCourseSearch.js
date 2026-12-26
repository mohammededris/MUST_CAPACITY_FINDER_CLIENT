import { useEffect, useState } from "react";
import {
  readSearchCache,
  searchCachePrefix,
  writeSearchCache,
} from "../utils/courseForm";

async function fetchSearchList({ getToken, params, signal, errorLabel }) {
  const query = params ? `?${new URLSearchParams(params)}` : "";
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/v1/search${query}`,
    {
      signal,
      headers: {
        Authorization: `Bearer ${await getToken()}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(errorLabel);
  }

  return response.json();
}

export function useSubjects(getToken) {
  const [subjects, setSubjects] = useState([]);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    const load = async () => {
      const cacheKey = `${searchCachePrefix}:subjects`;
      const cached = readSearchCache(cacheKey);
      if (cached?.length) {
        setSubjects(cached);
        return;
      }

      setIsLoadingSubjects(true);
      setError(null);

      try {
        const data = await fetchSearchList({
          getToken,
          signal: controller.signal,
          errorLabel: "Unable to load subjects",
        });
        if (!isCancelled) {
          setSubjects(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (err) {
        if (!isCancelled && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingSubjects(false);
        }
      }
    };

    load();
    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [getToken]);

  return { subjects, isLoadingSubjects, subjectsError: error };
}

export function useCourseOptions({
  getToken,
  subjects,
  subject,
  courseCode,
  enabled = true,
}) {
  const [courseNumbers, setCourseNumbers] = useState([]);
  const [crns, setCrns] = useState([]);
  const [isLoadingCourseNumbers, setIsLoadingCourseNumbers] = useState(false);
  const [isLoadingCrns, setIsLoadingCrns] = useState(false);
  const [error, setError] = useState(null);

  const resetCourseOptions = () => {
    setCourseNumbers([]);
    setCrns([]);
    setError(null);
  };

  const resetCrns = () => {
    setCrns([]);
    setError(null);
  };

  useEffect(() => {
    if (!enabled || !subjects.includes(subject)) return undefined;

    let isCancelled = false;
    const controller = new AbortController();

    const load = async () => {
      const cacheKey = `${searchCachePrefix}:courses:${subject}`;
      const cached = readSearchCache(cacheKey);
      if (cached) {
        setCourseNumbers(cached);
        return;
      }

      setIsLoadingCourseNumbers(true);
      setError(null);

      try {
        const data = await fetchSearchList({
          getToken,
          params: { searchSubject: subject },
          signal: controller.signal,
          errorLabel: "Unable to load course numbers",
        });
        if (!isCancelled) {
          setCourseNumbers(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (err) {
        if (!isCancelled && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingCourseNumbers(false);
        }
      }
    };

    load();
    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [enabled, getToken, subject, subjects]);

  useEffect(() => {
    if (
      !enabled ||
      !subjects.includes(subject) ||
      !courseNumbers.includes(courseCode)
    ) {
      return undefined;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const load = async () => {
      const cacheKey = `${searchCachePrefix}:crns:${subject}:${courseCode}`;
      const cached = readSearchCache(cacheKey);
      if (cached) {
        setCrns(cached);
        return;
      }

      setIsLoadingCrns(true);
      setError(null);

      try {
        const data = await fetchSearchList({
          getToken,
          params: {
            searchSubject: subject,
            searchcourseNumber: courseCode,
          },
          signal: controller.signal,
          errorLabel: "Unable to load CRNs",
        });
        if (!isCancelled) {
          setCrns(data);
          writeSearchCache(cacheKey, data);
        }
      } catch (err) {
        if (!isCancelled && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingCrns(false);
        }
      }
    };

    load();
    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [courseCode, courseNumbers, enabled, getToken, subject, subjects]);

  return {
    courseNumbers,
    crns,
    isLoadingCourseNumbers,
    isLoadingCrns,
    optionsError: error,
    resetCourseOptions,
    resetCrns,
  };
}
