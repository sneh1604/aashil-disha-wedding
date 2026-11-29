import Image from "next/image";
import Link from "next/link";
import { coupleNames, weddingDate } from "@/lib/config";

export default function Home() {
  const date = new Date(`${weddingDate}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="wedding-shell relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-12">
        <div className="flower-petal -left-12 top-10 text-8xl">🌸</div>
        <div className="flower-petal -right-8 bottom-12 text-7xl">❀</div>

        <section className="fade-up w-full max-w-md text-center">
          <div className="mb-5 text-4xl">🌸</div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.34em] text-[var(--gold)]">
            Wedding Memories
          </p>
          <h1 className="font-heading text-5xl leading-[1.02] font-bold text-[var(--rose)] sm:text-6xl">
            {coupleNames}
          </h1>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--ink)]/70">
            {date}
          </p>
          <div className="mx-auto my-7 h-px w-20 bg-[var(--gold)]/45" />

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/upload"
              className="wedding-card fade-up rounded-[22px] px-3 py-7 text-[var(--ink)] transition-transform active:scale-[.98]"
            >
              <div className="mb-3 text-4xl">📸</div>
              <div className="font-heading text-lg font-bold text-[var(--rose)]">
                Share a Photo
              </div>
              <div className="mt-1 text-xs text-[var(--ink)]/65">
                Upload a memory
              </div>
            </Link>

            <Link
              href="/gallery"
              className="wedding-card fade-up rounded-[22px] px-3 py-7 text-[var(--ink)] transition-transform active:scale-[.98]"
            >
              <div className="mb-3 text-4xl">🖼️</div>
              <div className="font-heading text-lg font-bold text-[var(--rose)]">
                View Gallery
              </div>
              <div className="mt-1 text-xs text-[var(--ink)]/65">
                See every moment
              </div>
            </Link>

            <Link
              href="/projector"
              className="wedding-card col-span-2 flex items-center gap-4 rounded-[22px] px-5 py-5 text-left text-[var(--ink)] transition-transform active:scale-[.98]"
            >
              <div className="text-4xl">🎞️</div>
              <div>
                <div className="font-heading text-lg font-bold text-[var(--rose)]">
                  Live Slideshow
                </div>
                <div className="mt-1 text-xs text-[var(--ink)]/65">
                  Open on the venue screen
                </div>
              </div>
            </Link>
          </div>

          <p className="mt-8 text-sm text-[var(--ink)]/55">
            Made with love for every guest{" "}
            <span aria-hidden="true">♥</span>
          </p>
        </section>
      </main>
    </div>
  );
}
