"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Basket, Info, Paperclip, WarningCircle, WhatsappLogo } from "@phosphor-icons/react";
import { business } from "@/config/business";
import { useI18n } from "@/i18n/provider";
import { generateOrderRef } from "@/lib/order";
import { formatE164, formatLocal, validateEgyptianMobile } from "@/lib/phone";
import { computeTotals, priceLines } from "@/lib/pricing";
import { validateDetails, type DetailsErrors } from "@/lib/validation";
import { useCart } from "@/store/cart";
import { useCheckout, type Step } from "@/store/checkout";
import { useUI } from "@/store/ui";
import { useStock } from "@/store/stock";
import { overStock } from "@/lib/stock";
import { placeOrder, type ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "../ui/Button";
import { CopyButton } from "../ui/CopyButton";
import { LineItem } from "./LineItem";
import { Totals } from "./Totals";
import { ScreenshotUpload } from "./ScreenshotUpload";
import { ShareScreenshot } from "./ShareScreenshot";
import { SuccessView } from "./SuccessView";

const ORDER: Step[] = ["cart", "details", "payment"];

export function CheckoutFlow() {
  const { t } = useI18n();
  const cartReady = useCart((s) => s.hydrated);
  const checkoutReady = useCheckout((s) => s.hydrated);
  const lines = useCart((s) => s.lines);
  const step = useCheckout((s) => s.step);
  const stockMap = useStock((s) => s.remaining);
  const ready = cartReady && checkoutReady;
  const setStep = useCheckout((s) => s.setStep);
  const details = useCheckout((s) => s.details);

  // Keep the browser back button in sync with checkout steps
  const go = useCallback(
    (next: Step, replace = false) => {
      setStep(next);
      const url = `${location.pathname}${next === "cart" ? "" : `#${next}`}`;
      if (replace) history.replaceState(null, "", url);
      else history.pushState(null, "", url);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setStep],
  );

  // Keep the URL hash in step with guard redirects (no new history entry)
  useEffect(() => {
    if (!ready || step === "success") return;
    const want = step === "cart" ? "" : `#${step}`;
    if (location.hash !== want) history.replaceState(null, "", `${location.pathname}${want}`);
  }, [step, ready]);

  useEffect(() => {
    const onPop = () => {
      const h = location.hash.replace("#", "") as Step;
      setStep(ORDER.includes(h) ? h : "cart");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [setStep]);

  // Guard against impossible states after rehydration (adjusting state during render)
  if (ready) {
    if (step === "success" && lines.length > 0) setStep("cart");
    else if (step === "payment" && Object.keys(validateDetails(details)).length > 0) setStep("details");
    else if ((step === "details" || step === "payment") && overStock(lines, stockMap).length > 0) setStep("cart");
  }

  if (!ready) return <CheckoutSkeleton label={t.checkout.loading} />;
  if (step === "success") return <SuccessView />;
  if (lines.length === 0) return <EmptyCart />;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-40 pt-28 md:px-6 md:pt-32 lg:pb-16">
      <StepHeader step={step} onBack={step === "cart" ? undefined : () => history.back()} />
      {step === "cart" && <CartStep onNext={() => go("details")} />}
      {step === "details" && <DetailsStep onNext={() => go("payment")} />}
      {step === "payment" && <PaymentStep onSent={() => go("success", true)} onBack={(s) => go(s)} />}
    </div>
  );
}

function CheckoutSkeleton({ label }: { label: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-28 md:px-6 md:pt-32" aria-busy="true" aria-label={label}>
      <div className="h-9 w-40 animate-pulse rounded-full bg-brand-100" />
      <div className="mt-6 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-2 flex-1 animate-pulse rounded-full bg-brand-100" />
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3 rounded-3xl border border-line bg-white p-3">
              <div className="size-20 animate-pulse rounded-xl bg-brand-100" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-brand-100" />
                <div className="h-3 w-1/3 animate-pulse rounded-full bg-brand-50" />
                <div className="mt-auto h-9 w-28 animate-pulse rounded-full bg-brand-50" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-36 animate-pulse rounded-3xl bg-white" />
      </div>
    </div>
  );
}

function EmptyCart() {
  const { t, href } = useI18n();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 pb-16 pt-36 text-center md:pt-44">
      <span className="flex size-20 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Basket size={40} weight="duotone" aria-hidden />
      </span>
      <h1 className="heading-5 text-brand-900">{t.cart.emptyTitle}</h1>
      <p className="body-3 text-muted">{t.cart.emptyBody}</p>
      <ButtonLink href={href("/menu/")} size="lg" className="mt-2 w-full sm:w-auto">
        {t.cart.emptyCta}
      </ButtonLink>
    </div>
  );
}

function StepHeader({ step, onBack }: { step: Step; onBack?: () => void }) {
  const { t, dir, num } = useI18n();
  const idx = ORDER.indexOf(step);
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={t.checkout.back}
            className="-ms-2 inline-flex size-11 items-center justify-center rounded-full text-brand-900 hover:bg-brand-50"
          >
            <BackIcon size={22} aria-hidden />
          </button>
        )}
        <h1 className="heading-5 md:heading-4 text-brand-900">{t.checkout.title}</h1>
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label={t.checkout.stepOf(idx + 1, ORDER.length)}>
        {t.checkout.steps.map((label, i) => (
          <li key={label} className="flex flex-col gap-2" aria-current={i === idx ? "step" : undefined}>
            <span className={cn("h-1.5 rounded-full transition-colors duration-500", i <= idx ? "bg-brand-700" : "bg-brand-100")} />
            <span className={cn("caption-4", i === idx ? "text-brand-900" : "text-muted")}>
              {num(i + 1)}. {label}
            </span>
          </li>
        ))}
      </ol>
    </header>
  );
}

/** Two column layout on desktop; action bar pinned to the bottom on phones. */
function StepLayout({
  children,
  aside,
  action,
}: {
  children: React.ReactNode;
  aside: React.ReactNode;
  action: React.ReactNode;
}) {
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-10">
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
      <aside className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
        {aside}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0">
          {action}
        </div>
      </aside>
    </div>
  );
}

function ActionButton({ label, total, onClick, disabled }: { label: string; total: number; onClick: () => void; disabled?: boolean }) {
  const { price } = useI18n();
  return (
    <Button size="lg" className="w-full justify-between" onClick={onClick} disabled={disabled}>
      <span>{label}</span>
      <span>{price(total)}</span>
    </Button>
  );
}

function CartStep({ onNext }: { onNext: () => void }) {
  const { t, href } = useI18n();
  const lines = useCart((s) => s.lines);
  const priced = priceLines(lines);
  const totals = computeTotals(lines);
  const stockMap = useStock((s) => s.remaining);
  const blocked = overStock(lines, stockMap).length > 0;
  return (
    <StepLayout
      aside={<Totals totals={totals} />}
      action={
        <div className="flex flex-col gap-2">
          {blocked && (
            <p role="alert" className="flex items-center gap-2 caption-4 text-danger">
              <WarningCircle size={16} aria-hidden />
              {t.cart.fixToContinue}
            </p>
          )}
          <ActionButton label={t.checkout.toDetails} total={totals.total} onClick={onNext} disabled={blocked} />
        </div>
      }
    >
      <div className="flex items-center justify-between">
        <h2 className="title-1 text-brand-900">
          {t.cart.title} <span className="body-6 text-muted">({t.cart.items(totals.itemsCount)})</span>
        </h2>
        <Link href={href("/menu/")} className="rounded-full px-3 py-2 button-sm text-brand-700 hover:bg-brand-50">
          {t.cart.continueShopping}
        </Link>
      </div>
      <ul className="flex flex-col gap-3">
        {priced.map((l) => (
          <LineItem key={l.key} line={l} />
        ))}
      </ul>
    </StepLayout>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="title-4 text-brand-900">
        {label} {optional ? <span className="caption-5 text-muted">({optional})</span> : <span className="text-danger" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="flex items-center gap-1 caption-4 text-danger">
          <WarningCircle size={16} aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="caption-5 text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const inputCls = (invalid: boolean) =>
  cn(
    "w-full rounded-2xl border bg-white px-3 py-3 body-3 text-ink placeholder:text-muted/70",
    "transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-2 focus:outline-offset-0 focus:outline-brand-700",
    invalid ? "border-danger bg-danger-bg/40" : "border-line",
  );

function DetailsStep({ onNext }: { onNext: () => void }) {
  const { t } = useI18n();
  const details = useCheckout((s) => s.details);
  const setDetails = useCheckout((s) => s.setDetails);
  const lines = useCart((s) => s.lines);
  const totals = computeTotals(lines);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const errors: DetailsErrors = validateDetails(details);
  const show = (k: keyof DetailsErrors) => (submitted || touched[k]) && errors[k] ? t.details.errors[errors[k]!] : undefined;
  const phone = validateEgyptianMobile(details.phone);
  const formRef = useRef<HTMLFormElement>(null);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      const first = (["name", "phone", "address"] as const).find((k) => errors[k]);
      formRef.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus();
      return;
    }
    if (phone.valid) setDetails({ phone: formatLocal(phone.local) });
    onNext();
  }

  return (
    <StepLayout
      aside={<Totals totals={totals} />}
      action={<ActionButton label={t.checkout.toPayment} total={totals.total} onClick={() => submit()} />}
    >
      <div className="flex flex-col gap-1">
        <h2 className="title-1 text-brand-900">{t.details.title}</h2>
        <p className="body-6 text-muted">{t.details.subtitle}</p>
      </div>
      {submitted && Object.keys(errors).length > 0 && (
        <p role="alert" className="flex items-center gap-2 rounded-2xl bg-danger-bg p-3 body-5 text-danger">
          <WarningCircle size={20} aria-hidden />
          {t.details.errors.summary}
        </p>
      )}
      <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-4 md:p-6">
        <Field id="f-name" label={t.details.name} error={show("name")}>
          <input
            id="f-name"
            name="name"
            autoComplete="name"
            className={inputCls(!!show("name"))}
            placeholder={t.details.namePlaceholder}
            value={details.name}
            onChange={(e) => setDetails({ name: e.target.value })}
            onBlur={() => setTouched((s) => ({ ...s, name: true }))}
            aria-invalid={!!show("name") || undefined}
            aria-describedby={show("name") ? "f-name-err" : undefined}
            required
          />
        </Field>
        <Field
          id="f-phone"
          label={t.details.phone}
          error={show("phone")}
          hint={
            phone.valid ? (
              <>
                {t.details.phoneWillBe} <span className="ltr">{formatE164(phone.e164)}</span>
              </>
            ) : (
              t.details.phoneHint
            )
          }
        >
          <input
            id="f-phone"
            name="tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            dir="ltr"
            className={cn(inputCls(!!show("phone")), "text-start tracking-wide [direction:ltr] rtl:text-end")}
            placeholder={t.details.phonePlaceholder}
            value={details.phone}
            onChange={(e) => setDetails({ phone: e.target.value })}
            onBlur={() => setTouched((s) => ({ ...s, phone: true }))}
            aria-invalid={!!show("phone") || undefined}
            aria-describedby={show("phone") ? "f-phone-err" : "f-phone-hint"}
            required
          />
        </Field>
        <Field id="f-address" label={t.details.address} error={show("address")} hint={t.details.addressHint}>
          <textarea
            id="f-address"
            name="address"
            autoComplete="street-address"
            rows={3}
            className={cn(inputCls(!!show("address")), "resize-none")}
            placeholder={t.details.addressPlaceholder}
            value={details.address}
            onChange={(e) => setDetails({ address: e.target.value })}
            onBlur={() => setTouched((s) => ({ ...s, address: true }))}
            aria-invalid={!!show("address") || undefined}
            aria-describedby={show("address") ? "f-address-err" : "f-address-hint"}
            required
          />
        </Field>
        <Field id="f-notes" label={t.details.notes} optional={t.details.notesOptional}>
          <textarea
            id="f-notes"
            name="notes"
            rows={2}
            maxLength={500}
            className={cn(inputCls(false), "resize-none")}
            placeholder={t.details.notesPlaceholder}
            value={details.notes}
            onChange={(e) => setDetails({ notes: e.target.value })}
          />
        </Field>
        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden>{t.checkout.toPayment}</button>
      </form>
    </StepLayout>
  );
}

function PaymentStep({ onSent, onBack }: { onSent: () => void; onBack: (s: Step) => void }) {
  const { t, locale, price, num } = useI18n();
  const lines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clear);
  const details = useCheckout((s) => s.details);
  const ref = useCheckout((s) => s.ref);
  const setRef = useCheckout((s) => s.setRef);
  const setLastOrder = useCheckout((s) => s.setLastOrder);
  const screenshot = useUI((s) => s.screenshot);
  const [missing, setMissing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const setRemaining = useStock((s) => s.setRemaining);
  const showToast = useUI((s) => s.showToast);
  const reloadStock = useStock((s) => s.load);
  const uploadRef = useRef<HTMLInputElement>(null);
  const totals = computeTotals(lines);

  useEffect(() => {
    if (!ref) setRef(generateOrderRef());
  }, [ref, setRef]);

  async function onSend() {
    if (sending) return;
    if (!screenshot) {
      setMissing(true);
      uploadRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSending(true);
    setError(null);
    // The server saves the order and reserves today's stock, then returns the WhatsApp message
    const res = await placeOrder({ ref, locale, lines, customer: details });
    if (!res.ok) {
      setSending(false);
      if (res.error.kind === "sold_out") {
        // Show the fresh stock in the cart, where the customer can fix quantities
        showToast(t.payment.errors.soldOut);
        onBack("cart");
        setRemaining(res.error.stock);
        return;
      }
      setError(res.error);
      return;
    }
    const order = res.order;
    setLastOrder(order);
    setRef(null);
    clearCart();
    void reloadStock();
    onSent();
    // Open WhatsApp in a new tab when the browser allows it, otherwise in this tab
    const w = window.open(order.whatsappUrl, "_blank");
    if (w) w.opener = null;
    else window.location.assign(order.whatsappUrl);
  }

  const sendLink = (
    <div className="flex flex-col gap-2">
      {error && (
        <div role="alert" className="flex flex-col gap-2 rounded-2xl bg-danger-bg p-3">
          <p className="flex items-start gap-2 body-5 text-danger">
            <WarningCircle size={20} className="mt-0.5 shrink-0" aria-hidden />
            {error.kind === "sold_out"
              ? t.payment.errors.soldOut
              : error.kind === "too_many_orders"
                ? t.payment.errors.tooMany
                : error.kind === "invalid"
                  ? t.payment.errors.invalid
                  : t.payment.errors.network}
          </p>
          {(error.kind === "sold_out" || error.kind === "invalid") && (
            <Button variant="secondary" size="sm" className="self-start" onClick={() => onBack(error.kind === "sold_out" ? "cart" : "details")}>
              {error.kind === "sold_out" ? t.payment.errors.backToCart : t.payment.errors.backToDetails}
            </Button>
          )}
        </div>
      )}
      <Button
        size="lg"
        onClick={onSend}
        aria-busy={sending || undefined}
        disabled={sending}
        className={cn("w-full", !screenshot && "opacity-60")}
      >
        {sending ? (
          <span className="size-5 animate-spin rounded-full border-2 border-cream/40 border-t-cream" aria-hidden />
        ) : (
          <WhatsappLogo size={22} aria-hidden />
        )}
        {sending ? t.payment.sending : error?.kind === "network" ? t.payment.errors.retry : t.payment.send}
      </Button>
    </div>
  );

  return (
    <StepLayout
      aside={
        <>
          <Totals totals={totals} />
          <div className="hidden flex-col gap-3 rounded-3xl border border-warning/30 bg-warning-bg p-4 lg:flex">
            <AttachNotice />
          </div>
        </>
      }
      action={sendLink}
    >
      <div className="flex flex-col gap-1">
        <h2 className="title-1 text-brand-900">{t.payment.title}</h2>
        <p className="body-6 text-muted">{t.payment.subtitle}</p>
      </div>

      {/* Payment card */}
      <div className="flex flex-col gap-4 rounded-3xl bg-brand-700 p-4 text-cream md:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="caption-4 text-brand-100">{t.payment.method}</span>
          <span className="rounded-full bg-cream px-3 py-1 caption-3 text-brand-800">{t.payment.methodName}</span>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="caption-4 text-brand-100">{t.payment.walletNumber}</span>
            <span className="heading-6 md:heading-5 ltr tabular-nums">{formatLocal(business.vodafoneCashNumber)}</span>
          </div>
          <CopyButton value={business.vodafoneCashNumber} label={t.payment.walletNumber} />
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-brand-600 pt-4">
          <div className="flex flex-col gap-1">
            <span className="caption-4 text-brand-100">{t.payment.amount}</span>
            <span className="heading-5 md:heading-4">{price(totals.total)}</span>
          </div>
          <CopyButton value={String(totals.total)} label={t.payment.amount} />
        </div>
        {ref && (
          <div className="flex items-center justify-between gap-3 border-t border-brand-600 pt-4">
            <span className="caption-4 text-brand-100">{t.payment.orderRef}</span>
            <span className="body-4 ltr tabular-nums">{ref}</span>
          </div>
        )}
      </div>

      <p className="flex gap-2 rounded-2xl bg-white p-3 body-6 text-ink border border-line">
        <Info size={20} className="mt-0.5 shrink-0 text-brand-700" aria-hidden />
        {t.payment.exactAmount}
      </p>

      <div className="flex flex-col gap-3">
        <h3 className="title-3 text-brand-900">{t.payment.instructionsTitle}</h3>
        <ol className="flex flex-col gap-2">
          {t.payment.instructions.map((s, i) => (
            <li key={s} className="flex gap-3 body-6 text-ink">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 caption-3 text-brand-800">{num(i + 1)}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <section className="flex flex-col gap-3">
        <ScreenshotUpload missing={missing} inputRef={uploadRef} />
        <p className="caption-5 text-muted">{t.payment.localOnly}</p>
        <ShareScreenshot />
      </section>

      <div className="flex flex-col gap-3 rounded-3xl border border-warning/30 bg-warning-bg p-4 lg:hidden">
        <AttachNotice />
      </div>
    </StepLayout>
  );
}

function AttachNotice() {
  const { t } = useI18n();
  return (
    <>
      <p className="flex items-center gap-2 title-4 text-warning">
        <Paperclip size={20} aria-hidden />
        {t.payment.attachTitle}
      </p>
      <p className="body-6 text-ink">{t.payment.attachBody}</p>
    </>
  );
}

