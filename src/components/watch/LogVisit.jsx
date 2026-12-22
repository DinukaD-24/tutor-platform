"use client";
import { useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LogVisit({ videoId }) {
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;

    const supabase = createClient();
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!data?.session) return; // Skip for unauthenticated guests to avoid 401 noise
        return fetch("/api/student/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoId }),
        });
      })
      .catch((err) => console.error("Failed to log video view:", err));
  }, [videoId]);

  return null;
}
