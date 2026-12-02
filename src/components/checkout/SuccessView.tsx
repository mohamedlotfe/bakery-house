"use client";
import { HourglassMedium, WhatsappLogo } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { useCheckout } from "@/store/checkout";
import { useUI } from "@/store/ui";
import { ButtonLink, buttonClass } from "../ui/Button";
import { CopyButton } from "../ui/CopyButton";
import { ShareScreenshot } from "./ShareScreenshot";
import { formatE164 } from "@/lib/phone";

export function SuccessView() {
  const { t, price, num, href } = useI18n();
  const order = useCheckout((s) => s.lastOrder);
  const screenshot = useUI((s) => s.screenshot);

  if (!order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 pb-16 pt-36 text-center">
        <h1 className="heading-5 text-brand-900">{t.success.noOrderTitle}</h1>
        <p className="body-3 text-muted">{t.success.noOrderBody}</p>
        <ButtonLink href={href("/menu/")} size="lg">{t.success.backToMenu}</ButtonLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-28 md:px-6 md:pt-32">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-warning-bg text-warning">
          <HourglassMedium size={32} weight="duotone" aria-hidden />
        </span>
        <h1 className="heading-5 md:heading-4 text-brand-900">{t.success.title}</h1>
        <p className="max-w-[680px] body-3 text-muted">{t.success.body}</p>
        <p className="rounded-full bg-success-bg px-3 py-1 caption-1 text-success">{t.success.saved}</p>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <a href={order.whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg", "w-full")}>
          <WhatsappLogo size={22} aria-hidden />
          {t.success.reopen}
        </a>
        <ShareScreenshot orderRef={order.ref} />
        {!screenshot && <p className="text-center caption-5 text-muted">{t.success.screenshotLost}</p>}
      </div>

      <dl className="mt-8 grid gap-3 rounded-3xl border border-line bg-white p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <dt className="body-6 text-muted">{t.success.ref}</dt>
          <dd className="flex items-center gap-2">
            <span className="body-4 ltr tabular-nums text-brand-900">{order.ref}</span>
            <CopyButton value={order.ref} label={t.success.ref} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="body-6 text-muted">{t.success.status}</dt>
          <dd className="rounded-full bg-warning-bg px-3 py-1 caption-3 text-warning">{t.success.statusValue}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="body-6 text-muted">{t.success.orderStatus}</dt>
          <dd className="body-5 text-ink text-end">{t.success.orderStatusValue}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="body-6 text-muted">{t.details.phone}</dt>
          <dd className="body-5 ltr text-ink">{formatE164(order.customer.phoneE164)}</dd>
        </div>
      </dl>

      <section aria-labelledby="summary-title" className="mt-6 rounded-3xl border border-line bg-white p-4 md:p-6">
        <h2 id="summary-title" className="title-2 text-brand-900">{t.success.summary}</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-3">
              <div className="flex flex-col">
                <span className="body-5 text-ink">
                  {num(l.qty)} × {l.name}
                </span>
                {l.options.map((o) => (
                  <span key={o.group} className="caption-5 text-muted">
                    {o.group}: {o.values.join(order.locale === "ar" ? "، " : ", ")}
                  </span>
                ))}
              </div>
              <span className="body-5 text-ink">{price(l.subtotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex justify-between body-6 text-muted">
            <dt>{t.cart.subtotal}</dt>
            <dd>{price(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between body-6 text-muted">
            <dt>{t.cart.delivery}</dt>
            <dd>{price(order.delivery)}</dd>
          </div>
          <div className="flex justify-between body-1 text-brand-900">
            <dt>{t.success.total}</dt>
            <dd>{price(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="checklist-title" className="mt-6 rounded-3xl bg-brand-50 p-4 md:p-6">
        <h2 id="checklist-title" className="title-3 text-brand-900">{t.success.checklistTitle}</h2>
        <ol className="mt-3 flex flex-col gap-2">
          {t.success.checklist.map((c, i) => (
            <li key={c} className="flex gap-3 body-6 text-ink">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white caption-3 text-brand-800">{num(i + 1)}</span>
              {c}
            </li>
          ))}
        </ol>
        <p className="mt-4 caption-2 text-muted">{t.success.notConfirmed}</p>
      </section>

      <div className="mt-8 flex justify-center">
        <ButtonLink href={href("/menu/")} variant="secondary">{t.success.backToMenu}</ButtonLink>
      </div>
    </div>
  );
}
