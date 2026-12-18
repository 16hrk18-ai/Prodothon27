"use client";

import { useToast } from "@/design-system/Toast";

export function ShareButton({ title, text }: { title: string; text?: string }) {
  const toast = useToast();

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: text ?? title, url });
        return;
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // user closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard.");
    } catch {
      toast.error("Couldn’t copy automatically. Copy the address from your browser bar.");
    }
  }

  return (
    <button type="button" className="btn" onClick={share}>
      Share <span aria-hidden="true">↗</span>
    </button>
  );
}
