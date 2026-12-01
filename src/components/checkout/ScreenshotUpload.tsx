"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowsClockwise, ImageSquare, Trash, UploadSimple } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { canPreview, resolveImageType, validateScreenshot, type UploadError } from "@/lib/upload";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/cn";

async function canDecode(file: File): Promise<boolean> {
  try {
    if ("createImageBitmap" in window) {
      const bmp = await createImageBitmap(file);
      bmp.close();
      return true;
    }
  } catch {
    return false;
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    img.src = url;
  });
}

export function ScreenshotUpload({ missing, inputRef }: { missing: boolean; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const { t } = useI18n();
  const file = useUI((s) => s.screenshot);
  const setFile = useUI((s) => s.setScreenshot);
  const [error, setError] = useState<UploadError | "read" | null>(null);
  const [reading, setReading] = useState(false);
  const id = useId();
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;

  const type = file ? resolveImageType(file) : "";
  const previewable = !!file && canPreview(type);

  const preview = useMemo(() => (file && previewable ? URL.createObjectURL(file) : null), [file, previewable]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const err = validateScreenshot(f);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    if (canPreview(resolveImageType(f))) {
      setReading(true);
      const ok = await canDecode(f);
      setReading(false);
      if (!ok) {
        setError("read");
        return;
      }
    }
    setFile(f);
  }

  const shownError = error ? t.payment.upload.errors[error] : missing && !file ? t.payment.upload.required : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="title-3 text-brand-900">
          {t.payment.upload.title} <span className="text-danger" aria-hidden>*</span>
        </label>
        <span className="caption-5 text-muted">{t.payment.upload.hint}</span>
      </div>
      <input
        ref={ref}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        className="sr-only"
        onChange={onPick}
        aria-invalid={!!shownError || undefined}
        aria-describedby={shownError ? `${id}-err` : undefined}
        required
      />

      {reading ? (
        <div className="flex h-40 animate-pulse items-center justify-center rounded-3xl bg-brand-50 caption-1 text-muted" aria-live="polite">
          {t.payment.upload.reading}
        </div>
      ) : file ? (
        <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-2">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={t.payment.upload.previewAlt} className="max-h-80 w-full rounded-2xl bg-brand-50 object-contain" />
          ) : (
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-4">
              <ImageSquare size={28} className="shrink-0 text-brand-700" aria-hidden />
              <p className="caption-2 text-muted">{t.payment.upload.noPreview}</p>
            </div>
          )}
          <p className="px-2 caption-5 text-muted ltr truncate">{file.name}</p>
          <div className="flex gap-2 px-1 pb-1">
            <button
              type="button"
              onClick={() => ref.current?.click()}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line px-3 py-2 button-sm text-brand-800 hover:bg-brand-50"
            >
              <ArrowsClockwise size={18} aria-hidden />
              {t.payment.upload.replace}
            </button>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setError(null);
              }}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line px-3 py-2 button-sm text-danger hover:bg-danger-bg"
            >
              <Trash size={18} aria-hidden />
              {t.payment.upload.remove}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className={cn(
            "flex h-40 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed bg-white px-4 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-50",
            shownError ? "border-danger" : "border-brand-200",
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <UploadSimple size={24} aria-hidden />
          </span>
          <span className="button-md text-brand-800">{t.payment.upload.choose}</span>
        </button>
      )}
      {shownError && (
        <p id={`${id}-err`} role="alert" className="caption-4 text-danger">{shownError}</p>
      )}
    </div>
  );
}
