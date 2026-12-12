import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const GLYPHS = "#/*+<>_=01$%";
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Glyph scramble that resolves left to right. Only touches an element's leading text node. */
export function scramble(el: Element | null) {
  const node = el?.firstChild;
  if (!(el instanceof HTMLElement) || !node || node.nodeType !== Node.TEXT_NODE) return;
  const orig = el.dataset.orig && el.dataset.busy ? el.dataset.orig : (node.nodeValue ?? "");
  el.dataset.orig = orig;
  el.dataset.busy = "1";
  let f = 0;
  clearInterval(Number(el.dataset.timer));
  const timer = window.setInterval(() => {
    f++;
    if (!node.parentNode || f / 2 >= orig.length) {
      node.nodeValue = orig;
      delete el.dataset.busy;
      clearInterval(timer);
      return;
    }
    node.nodeValue = [...orig]
      .map((ch, i) =>
        ch === " " || i < f / 2 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      )
      .join("");
  }, 26);
  el.dataset.timer = String(timer);
}

const firstChild = (el: Element) => el.firstElementChild as HTMLElement | null;

/** Hide reveal targets now; return a function that plays the reveal for one element. */
function prepareReveals(els: HTMLElement[]) {
  const all = (sel: string) => els.filter((el) => el.matches(sel));
  all("[data-frag]").forEach((f) =>
    f.querySelectorAll("[data-ch]").forEach((c) =>
      gsap.set(c, {
        opacity: 0,
        filter: "blur(6px)",
        x: rand(-70, 70),
        y: rand(-90, 90),
        rotation: rand(-45, 45),
        scale: rand(0.3, 1.3),
      }),
    ),
  );
  all("[data-mask]").forEach((el) => {
    const c = firstChild(el);
    if (c) gsap.set(c, { yPercent: 105 });
  });
  all("[data-fade]").forEach((el) => gsap.set(el, { opacity: 0, y: 28 }));
  all("[data-img]").forEach((el) => {
    const c = firstChild(el);
    if (c) gsap.set(c, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.25 });
  });

  return (el: HTMLElement, wait: number) => {
    const base = wait + Number(el.dataset.delay ?? 0) / 1000;
    if (el.hasAttribute("data-frag")) {
      el.querySelectorAll("[data-ch]").forEach((c, i) =>
        gsap.to(c, {
          opacity: 1,
          filter: "blur(0px)",
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 1.15,
          ease: "expo.out",
          delay: base + i * 0.024 + Math.random() * 0.14,
        }),
      );
    } else if (el.hasAttribute("data-mask")) {
      gsap.to(firstChild(el), { yPercent: 0, duration: 1.1, ease: "expo.out", delay: base });
    } else if (el.hasAttribute("data-fade")) {
      gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", delay: base });
    } else if (el.hasAttribute("data-img")) {
      const c = firstChild(el);
      gsap.to(c, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.3,
        ease: "power4.inOut",
        delay: base,
      });
      gsap.to(c, { scale: 1, duration: 1.7, ease: "expo.out", delay: base });
    } else if (el.hasAttribute("data-scr")) {
      gsap.delayedCall(base, () => scramble(el));
    }
  };
}

/**
 * Wires every scroll effect on the current page. Call inside gsap.context so a route
 * change reverts it. `startDelay` holds back reveals already in view while a loader or wipe plays.
 * On a hard load, content already in view stays as server-painted (no flash, LCP not delayed).
 */
export function initScrollEffects(startDelay: number, firstLoad: boolean) {
  const els = Array.from(
    document.querySelectorAll<HTMLElement>(
      "[data-frag],[data-mask],[data-fade],[data-img],[data-scr]",
    ),
  ).filter((el) => !firstLoad || el.getBoundingClientRect().top >= window.innerHeight);
  const reveal = prepareReveals(els);
  const t0 = performance.now();
  // One observer for all reveals: no per-element layout reads (ScrollTrigger is kept for scrubbed effects).
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        reveal(e.target as HTMLElement, Math.max(0, startDelay - (performance.now() - t0) / 1000));
      }),
    { rootMargin: "0px 0px -4% 0px" },
  );
  els.forEach((el) => io.observe(el));

  // Big type drifts sideways with scroll.
  document.querySelectorAll<HTMLElement>("[data-hmove]").forEach((el) => {
    const k = Number(el.dataset.hmove) * 16;
    gsap.fromTo(
      el,
      { x: `${-k}vw` },
      {
        x: `${k}vw`,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });

  // Words light up as the paragraph scrolls through; key words turn accent.
  document.querySelectorAll<HTMLElement>("[data-hl]").forEach((el) => {
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-hw]"));
    const paint = (p: number) => {
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => {
        w.style.opacity = i < lit ? "1" : ".38";
        w.style.color = i < lit && w.dataset.k === "1" ? "var(--color-accent)" : "";
      });
    };
    words.forEach((w) => (w.style.transition = "opacity .4s, color .4s"));
    paint(0);
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      end: "bottom 50%",
      onUpdate: (s) => paint(s.progress),
    });
  });

  document.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
    const amt = Number(el.dataset.par);
    gsap.fromTo(
      el,
      { yPercent: amt },
      {
        yPercent: -amt,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });

  // Touch has no hover: light the row crossing the reading line instead.
  let rows: IntersectionObserver | undefined;
  if (window.matchMedia("(hover: none)").matches) {
    rows = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-lit", e.isIntersecting)),
      { rootMargin: "-55% 0px -44% 0px" },
    );
    document.querySelectorAll("[data-row]").forEach((el) => rows?.observe(el));
  }

  // Sticky stacks: each panel shrinks and darkens as the next one covers it (≥768px only).
  const mm = gsap.matchMedia();
  // Phones don't stack: images and chapter numbers grow into place as they scroll in.
  mm.add("(max-width: 767px)", () => {
    document.querySelectorAll<HTMLElement>("[data-zoom]").forEach((el) =>
      gsap.fromTo(
        el,
        { scale: 0.88 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true },
        },
      ),
    );
  });
  mm.add("(min-width: 768px)", () => {
    const stack = (sel: string, scale: number, dim: number, start: string, end: string) => {
      const items = Array.from(document.querySelectorAll<HTMLElement>(sel));
      items.forEach((el, i) => {
        const next = items[i + 1];
        if (!next || !el.firstElementChild) return;
        gsap.fromTo(
          el.firstElementChild,
          { scale: 1, filter: "brightness(1)" },
          {
            scale,
            filter: `brightness(${dim})`,
            ease: "none",
            scrollTrigger: { trigger: next, start, end, scrub: true },
          },
        );
      });
    };
    stack("[data-card]", 0.94, 0.88, "top 90%", "top 10%");
    stack("[data-chap]", 0.92, 0.65, "top bottom", "top top");
  });

  document.querySelectorAll<HTMLElement>("[data-tl]").forEach((el) => {
    gsap.fromTo(
      el.querySelector("[data-tlfill]"),
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: true },
      },
    );
    el.querySelectorAll("[data-tld]").forEach((d) =>
      ScrollTrigger.create({ trigger: d, start: "top 60%", toggleClass: "is-on" }),
    );
  });

  return () => {
    io.disconnect();
    rows?.disconnect();
    mm.revert();
  };
}
