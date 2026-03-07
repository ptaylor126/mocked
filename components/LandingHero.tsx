"use client";

import { useState } from "react";

export default function LandingHero() {
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="text-xl font-bold tracking-tight">Mocked</div>
        <a
          href="/sign-in"
          className="text-sm text-neutral-400 hover:text-white transition-colors"
        >
          Sign in
        </a>
      </nav>

      {/* Hero content */}
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-32">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.1]">
            Device mockups
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-200 to-neutral-500">
              in seconds.
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-neutral-400 max-w-xl mx-auto">
            Upload a screen recording or screenshot. Pick a device. Download a
            clean mockup.{" "}
            <span className="text-white font-medium">$3.99, one-time.</span>
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="px-8 py-4 bg-white text-black font-semibold text-lg rounded-xl hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Redirecting..." : "Get Mocked — $3.99"}
            </button>
            <a
              href="/sign-in"
              className="text-neutral-400 hover:text-white transition-colors text-sm"
            >
              Already purchased? Sign in
            </a>
          </div>
        </div>

        {/* Before/After visual */}
        <div className="mt-20 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6">
            {/* Before */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-full aspect-[9/16] bg-neutral-800 rounded-xl border border-neutral-700 flex items-center justify-center overflow-hidden">
                <div className="text-center px-4">
                  <div className="text-4xl mb-3">📱</div>
                  <p className="text-sm text-neutral-400">
                    Raw screen recording
                  </p>
                </div>
              </div>
              <span className="text-xs text-neutral-500 uppercase tracking-wider">
                Before
              </span>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center">
              <svg
                className="w-12 h-12 text-neutral-600 rotate-90 md:rotate-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </div>

            {/* After */}
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-full aspect-[9/16] rounded-xl flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: "#1ABC9C" }}
              >
                <div className="w-[70%] aspect-[1310/2710] bg-neutral-900 rounded-[2rem] border-4 border-neutral-700 flex items-center justify-center">
                  <div className="text-center px-4">
                    <div className="text-4xl mb-3">✨</div>
                    <p className="text-sm text-neutral-300">Clean mockup</p>
                  </div>
                </div>
              </div>
              <span className="text-xs text-neutral-500 uppercase tracking-wider">
                After
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
