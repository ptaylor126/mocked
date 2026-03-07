"use client";

import { UserButton } from "@clerk/nextjs";

export default function AppHeader() {
  return (
    <header className="border-b border-neutral-800 px-6 py-3 flex items-center justify-between shrink-0">
      <a href="/" className="text-lg font-bold tracking-tight">
        Mocked
      </a>
      <UserButton />
    </header>
  );
}
