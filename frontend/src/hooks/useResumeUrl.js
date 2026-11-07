import { useEffect, useState } from "react";
import { PROFILE } from "../data/portfolioData";
import { publicApi } from "../services/api";

// Shares a single fetch across Hero & About during page lifetime
let cachedResumePromise = null;

function fetchResumeUrl() {
  if (!cachedResumePromise) {
    cachedResumePromise = publicApi
      .getSettings()
      .then((data) => data?.resumeUrl || PROFILE.resumeLocalUrl)
      .catch(() => PROFILE.resumeLocalUrl);
  }
  return cachedResumePromise;
}

export function useResumeUrl() {
  const [resumeUrl, setResumeUrl] = useState(PROFILE.resumeLocalUrl);

  useEffect(() => {
    let active = true;
    fetchResumeUrl().then((url) => {
      if (active && url) setResumeUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const isLocal = resumeUrl.startsWith("/");
  return { resumeUrl, isLocal };
}

