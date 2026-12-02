"use client";
import Link from "next/link";
import { MapPin, ArrowLeft, ArrowRight, Basket, CheckCircle, Gift, Leaf, Plus, ShoppingBag, CreditCard, UserList, WhatsappLogo, Timer, Lightning } from "@phosphor-icons/react";
import { featuredIds, getProduct, type Product } from "@/data/menu";
import { business } from "@/config/business";
import { useI18n } from "@/i18n/provider";
import { buttonClass, ButtonLink } from "../ui/Button";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { ProductCard } from "../menu/ProductCard";
import { TaglineReveal } from "./TaglineReveal";

export function LandingPage() {
  return (
    <>
      <Hero />
      <Featured />
      <TaglineReveal />
      <About />
      <Why />
      <HowToOrder />
      <Faq />
      <FinalCta />
    </>
  );
}

function Arrow() {
  const { dir } = useI18n();
  return dir === "rtl" ? <ArrowLeft size={20} weight="bold" aria-hidden /> : <ArrowRight size={20} weight="bold" aria-hidden />;
}

function Hero() {
  const { t, href, price } = useI18n();
  return (
    <section aria-labelledby="hero-title" className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-28 md:px-6 md:pt-36 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="flex flex-col gap-6">
        <p className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-3 py-1 caption-4 text-brand-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-mark.png" alt="" width={160} height={168} className="h-5 w-auto" />
          {t.hero.eyebrow}
        </p>
        <h1 id="hero-title" className="max-w-[680px] heading-3 sm:heading-2 text-brand-900">
          <span className="block">{t.hero.titleLines[0]}</span>
          <span className="block text-brand-700">{t.hero.titleLines[1]}</span>
        </h1>
        <p className="max-w-[680px] body-3 text-muted md:title-2 md:font-normal">{t.hero.subtitle}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <ButtonLink href={href("/menu/")} size="lg" className="w-full sm:w-auto">
            <span>{t.hero.cta}</span>
            <Arrow />
          </ButtonLink>
          <p className="inline-flex items-center gap-2 caption-1 text-muted">
            <WhatsappLogo size={20} className="text-success" aria-hidden />
            {t.hero.proof}
          </p>
        </div>
        <p className="inline-flex items-center gap-2 self-start rounded-full bg-brand-50 px-3 py-2 caption-1 text-brand-800">
          <MapPin size={18} aria-hidden />
          {t.hero.area}
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-md lg:max-w-none">
        <div className="overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/products/honey-cake-960.webp"
            srcSet="/images/products/honey-cake-480.webp 480w, /images/products/honey-cake-960.webp 960w"
            sizes="(min-width: 1024px) 560px, 90vw"
            alt={t.hero.imageAlt}
            width={960}
            height={1160}
            fetchPriority="high"
            className="aspect-[4/5] w-full object-cover"
          />
        </div>
        {/* brand stamp */}
        <div className="absolute -top-4 end-4 flex size-28 items-center justify-center rounded-full border border-line bg-cream p-2 shadow-[0_12px_24px_-16px_rgb(79_33_39/0.5)] md:size-36">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-sm.png" alt={business.brandName} width={248} height={206} className="w-full" />
        </div>
        {/* second product */}
        <div className="absolute -bottom-6 start-[-0.5rem] w-36 rounded-3xl bg-cream p-1.5 shadow-[0_16px_32px_-16px_rgb(79_33_39/0.5)] md:w-44">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/products/chocolate-box-480.webp"
            alt={t.hero.secondImageAlt}
            width={480}
            height={387}
            className="aspect-square w-full rounded-[1.125rem] object-cover"
          />
        </div>
        <p className="absolute bottom-6 end-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 caption-3 text-brand-800 backdrop-blur">
          <Timer size={16} aria-hidden />
          {t.hero.deliveryChip} {price(business.deliveryFee)}
        </p>
      </div>
    </section>
  );
}

function Featured() {
  const { t, href } = useI18n();
  const items = featuredIds.map((id) => getProduct(id)).filter((p): p is Product => !!p);
  return (
    <section aria-labelledby="featured-title" className="py-16">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4 md:px-6">
        <SectionHeading eyebrow={t.featured.eyebrow} title={t.featured.title} subtitle={t.featured.subtitle} id="featured-title" />
        <Link href={href("/menu/")} className="hidden shrink-0 items-center gap-2 rounded-full px-3 py-2 button-sm text-brand-700 hover:bg-brand-50 md:inline-flex">
          {t.featured.viewAll}
          <Arrow />
        </Link>
      </div>
      <ul className="no-scrollbar mx-auto mt-8 flex max-w-6xl snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-6 lg:grid-cols-3">
        {items.map((p) => (
          <li key={p.id} className="w-[72%] shrink-0 snap-start sm:w-[45%] md:w-auto">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
      <div className="mt-6 px-4 md:hidden">
        <ButtonLink href={href("/menu/")} variant="secondary" className="w-full">
          {t.featured.viewAll}
          <Arrow />
        </ButtonLink>
      </div>
    </section>
  );
}

function About() {
  const { t } = useI18n();
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-2 lg:gap-16">
      <Reveal className="order-2 lg:order-1">
        <div className="overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/products/breakfast-box-960.webp"
            srcSet="/images/products/breakfast-box-480.webp 480w, /images/products/breakfast-box-960.webp 960w"
            sizes="(min-width: 1024px) 560px, 92vw"
            alt={t.about.imageAlt}
            width={960}
            height={1050}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover md:aspect-[4/3] lg:aspect-[4/5]"
          />
        </div>
      </Reveal>
      <Reveal className="order-1 flex flex-col gap-6 lg:order-2">
        <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} id="about-title" />
        {t.about.body.map((p, i) => (
          <p key={i} className="body-3 text-muted">{p}</p>
        ))}
        <ul className="flex flex-wrap gap-2">
          {t.about.points.map((p) => (
            <li key={p} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 caption-1 text-brand-900">
              <CheckCircle size={18} weight="fill" className="text-brand-700" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function Why() {
  const { t } = useI18n();
  const icons = [Timer, Leaf, Gift, Lightning];
  return (
    <section aria-labelledby="why-title" className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <SectionHeading eyebrow={t.why.eyebrow} title={t.why.title} id="why-title" align="center" />
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {t.why.items.map((item, i) => {
          const Icon = icons[i];
          return (
            <Reveal as="li" key={item.title} delay={i * 80} className="flex gap-4 rounded-3xl border border-line bg-white p-6 sm:flex-col">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon size={24} weight="duotone" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="title-2 text-brand-900">{item.title}</h3>
                <p className="body-6 text-muted">{item.body}</p>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

function HowToOrder() {
  const { t, num, href } = useI18n();
  const icons = [Basket, Plus, UserList, CreditCard, WhatsappLogo];
  return (
    <section id="how" aria-labelledby="how-title" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} id="how-title" align="center" />
        <ol className="relative mx-auto mt-10 flex max-w-md flex-col gap-6 lg:max-w-none lg:flex-row lg:gap-4">
          {t.how.steps.map((s, i) => {
            const Icon = icons[i];
            return (
              <Reveal as="li" key={s.title} delay={i * 80} className="relative flex gap-4 lg:flex-1 lg:flex-col lg:items-center lg:text-center">
                {i < t.how.steps.length - 1 && (
                  <span aria-hidden className="absolute start-6 top-14 h-[calc(100%-2rem)] w-px bg-line lg:start-[calc(50%+2rem)] lg:top-6 lg:h-px lg:w-[calc(100%-4rem)]" />
                )}
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-cream">
                  <Icon size={22} aria-hidden />
                  <span className="absolute -top-1 -end-1 flex size-5 items-center justify-center rounded-full border border-line bg-cream caption-3 text-brand-800">
                    {num(i + 1)}
                  </span>
                </span>
                <div className="flex flex-col gap-1 pt-1">
                  <h3 className="title-3 text-brand-900">{s.title}</h3>
                  <p className="body-6 text-muted">{s.body}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
        <div className="mt-10 flex justify-center">
          <ButtonLink href={href("/menu/")} size="md">
            <ShoppingBag size={20} aria-hidden />
            {t.hero.cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const { t } = useI18n();
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl px-4 py-20 md:px-6">
      <SectionHeading eyebrow={t.faq.eyebrow} title={t.faq.title} id="faq-title" align="center" />
      <div className="mt-10 flex flex-col gap-3">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group rounded-2xl border border-line bg-white open:bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3 title-3 text-brand-900 [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus size={20} aria-hidden className="shrink-0 text-brand-700 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45" />
            </summary>
            <p className="px-4 pb-4 body-6 text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  const { t, href } = useI18n();
  return (
    <section aria-labelledby="final-title" className="px-4 md:px-6">
      <Reveal className="mx-auto flex max-w-6xl flex-col items-center gap-6 overflow-hidden rounded-3xl bg-brand-700 px-6 py-16 text-center text-cream md:py-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo-mark.png" alt="" width={160} height={168} className="h-16 w-auto rounded-full bg-cream p-2" />
        <h2 id="final-title" className="heading-4 md:heading-3">{t.finalCta.title}</h2>
        <p className="max-w-[680px] body-3 text-brand-100">{t.finalCta.body}</p>
        <Link href={href("/menu/")} className={buttonClass("inverse", "lg")}>
          {t.finalCta.cta}
          <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}
