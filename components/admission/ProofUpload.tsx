"use client";

import { useId, useState } from "react";
import { ADM_FORM_URL } from "@/lib/admission-config";
import type { AdmissionCopy } from "@/lib/i18n-admission";

/**
 * Transfer proof, on the payment panel: the buyer picks a screenshot, it is
 * shrunk to a small JPEG in the browser and sent to the order sheet's script
 * (docs/admission-sheet.gs, action "proof"), which stores it privately and
 * shows it in a cell of that order's row. Sending again replaces the picture.
 */

type Copy = AdmissionCopy["tickets"];
type Shot = { preview: string; base64: string };

/** a JPEG no wider or taller than 1100px, small enough for the script */
async function shrink(file: File): Promise<Shot | null> {
  if (!file.type.startsWith("image/")) return null;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1100 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff"; // a transparent PNG would turn black as JPEG
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    let q = 0.82;
    let url = c.toDataURL("image/jpeg", q);
    while (url.length > 700_000 && q > 0.4) {
      q -= 0.1;
      url = c.toDataURL("image/jpeg", q);
    }
    return { preview: url, base64: url.split(",")[1] ?? "" };
  } catch {
    return null;
  }
}

export function ProofUpload({
  copy,
  order,
  email,
  sent,
  onSent,
}: {
  copy: Copy;
  order: string;
  email: string;
  sent: boolean;
  onSent: () => void;
}) {
  const id = useId();
  const [shot, setShot] = useState<Shot | null>(null);
  const [state, setState] = useState<"idle" | "reading" | "sending">("idle");
  const [error, setError] = useState("");

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setState("reading");
    const out = await shrink(file);
    setState("idle");
    setShot(out);
    if (!out) setError(copy.proofBad);
  };

  const send = async () => {
    if (!shot || state !== "idle") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch(ADM_FORM_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // a "simple" request: no CORS preflight
        body: JSON.stringify({ action: "proof", order, email, proof: { mime: "image/jpeg", data: shot.base64 } }),
      });
      const json = await res.json();
      if (json?.ok) {
        setShot(null);
        onSent();
      } else if (json?.error === "not_found") setError(copy.proofNotFound);
      else if (json?.error === "proof_big" || json?.error === "proof_type") setError(copy.proofBad);
      else setError(copy.proofError);
    } catch {
      setError(copy.proofError);
    } finally {
      setState("idle");
    }
  };

  return (
    <div className="adm-proof">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-pink)]">{copy.proofTitle}</p>
      <p role="status" className="mt-2 text-sm leading-relaxed text-white">
        {sent && !shot ? `✓ ${copy.proofDone}` : copy.proofLead}
      </p>
      {shot && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shot.preview} alt={copy.proofPreview} className="adm-proof-preview" />
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          id={id}
          type="file"
          accept="image/*"
          className="adm-file sr-only"
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            e.target.value = ""; // the same file can be picked again after an error
          }}
        />
        <label htmlFor={id} className={`adm-btn adm-btn-sm ${shot || sent ? "adm-btn-line" : "adm-btn-solid"}`}>
          {state === "reading" ? copy.proofReading : shot || sent ? copy.proofChange : copy.proofChoose}
        </label>
        {shot && (
          <button type="button" className="adm-btn adm-btn-sm adm-btn-solid" onClick={send} disabled={state !== "idle"}>
            {state === "sending" ? copy.proofSending : copy.proofSend}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-[color:var(--adm-pink)]">
          {error}
        </p>
      )}
    </div>
  );
}
