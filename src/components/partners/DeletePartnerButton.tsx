"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Input } from "../ui/fields";

/** Permanently deletes a partner and their clients. Typing the Partner ID is required when clients exist. */
export function DeletePartnerButton({
  partnerId,
  name,
  partnerCode,
  clientCount,
}: {
  partnerId: string;
  name: string;
  partnerCode: string | null;
  clientCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const needsTyping = clientCount > 0 && !!partnerCode;
  const label = partnerCode ? `${name} (${partnerCode})` : name;

  function close() {
    if (busy) return;
    setOpen(false);
    setError(null);
    setTyped("");
  }

  async function onConfirm() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/partners/${partnerId}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error?.message ?? "Could not delete this partner.");
        return;
      }
      router.push("/admin/partners");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>
        <Trash2 className="w-4 h-4" /> Delete partner
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete partner?"
        message={`This permanently deletes ${label}${
          clientCount > 0 ? ` and all ${clientCount} of their client(s), including any with paid commissions` : ""
        }. This can't be undone. Export the Commissions CSV first if you need these records.`}
        confirmLabel={busy ? "Deleting…" : "Delete"}
        onCancel={close}
        onConfirm={onConfirm}
        busy={busy}
        confirmDisabled={needsTyping && typed.trim().toUpperCase() !== partnerCode}
      >
        {needsTyping && (
          <label className="block text-xs font-semibold text-slate-600">
            Type <span className="font-extrabold text-[#011550]">{partnerCode}</span> to confirm
            <Input className="mt-1" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </label>
        )}
        {error && (
          <p role="alert" className="text-xs font-semibold text-rose-600">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
