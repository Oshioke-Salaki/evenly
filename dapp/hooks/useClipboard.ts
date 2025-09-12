import { useState } from "react";

export function useClipboard(timeout: number = 2000) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text: string, type: string = "text") => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), timeout);
    } catch (err) {
      console.error(`Failed to copy ${type}: `, err);
    }
  };

  return { copied, copyToClipboard };
}
