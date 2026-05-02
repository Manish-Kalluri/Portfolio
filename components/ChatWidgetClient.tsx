"use client";

import { useEffect, useState } from "react";
import Chatbot from "./Chatbot";

/**
 * Mounts the floating chatbot only on the client (after hydration).
 * This avoids SSR issues with createPortal and browser-only hooks.
 */
export default function ChatWidgetClient() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return <Chatbot />;
}
