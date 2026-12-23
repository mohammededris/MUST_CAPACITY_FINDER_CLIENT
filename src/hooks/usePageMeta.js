import { useEffect } from "react";

function setMetaTag(selector, attributes, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function usePageMeta({
  title,
  description,
  path = "/",
  robots = "index, follow",
}) {
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${path}`;

    if (title) {
      document.title = title;
      setMetaTag('meta[property="og:title"]', { property: "og:title" }, title);
      setMetaTag('meta[name="twitter:title"]', { name: "twitter:title" }, title);
    }

    if (description) {
      setMetaTag(
        'meta[name="description"]',
        { name: "description" },
        description,
      );
      setMetaTag(
        'meta[property="og:description"]',
        { property: "og:description" },
        description,
      );
      setMetaTag(
        'meta[name="twitter:description"]',
        { name: "twitter:description" },
        description,
      );
    }

    setMetaTag('meta[name="robots"]', { name: "robots" }, robots);
    setMetaTag('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    setCanonical(canonicalUrl);
  }, [title, description, path, robots]);
}
