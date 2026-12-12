import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section
        data-sec="Not found"
        className="bg-ink text-paper flex min-h-svh flex-col justify-end gap-[6vh] px-[max(20px,4vw)] pt-[22vh] pb-[8vh]"
      >
        <span className="mono-label text-muted">(404) Page not found</span>
        <h1 className="headline text-[min(30vw,420px)] leading-[.78]">404</h1>
        <Link
          href="/"
          data-cursor="Go"
          className="tap mono-label text-paper hover:text-accent hover:border-accent w-max border-b border-current pb-1.5 text-[13px]"
        >
          ← Back home
        </Link>
      </section>
    </main>
  );
}
