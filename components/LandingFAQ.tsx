"use client";

import { useState } from "react";

const faqs = [
  {
    q: "What formats are supported?",
    a: "Upload MP4 or MOV screen recordings, or PNG and JPG screenshots. Video exports as MP4 or WebM, images export as PNG. Output is always 1080×1920 — perfect for Reels, Stories, and App Store screenshots.",
  },
  {
    q: "Where does processing happen?",
    a: "Everything runs in your browser. Your files are never uploaded to any server. Mocked uses the Canvas API and MediaRecorder API to composite and capture locally.",
  },
  {
    q: "Can I use mockups commercially?",
    a: "Yes. Your exported mockups are yours to use however you want — App Store, social media, landing pages, pitch decks, client work.",
  },
  {
    q: "Is this a subscription?",
    a: "No. $3.99 one-time. Pay once, use forever. No limits on exports.",
  },
];

export default function LandingFAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-24 px-6 bg-neutral-900/50">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">
          FAQ
        </h2>
        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="border border-neutral-800 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-neutral-800/50 transition-colors"
              >
                <span className="font-medium">{faq.q}</span>
                <svg
                  className={`w-5 h-5 text-neutral-400 transition-transform ${
                    open === i ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>
              {open === i && (
                <div className="px-6 pb-4 text-neutral-400 text-sm leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
