"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PaidUserGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [checkedPaid, setCheckedPaid] = useState(false);

  const isPaid = user?.publicMetadata?.paid === true || checkedPaid;

  useEffect(() => {
    if (!isLoaded || isPaid || checking) return;

    // If user isn't marked as paid, check Stripe in case they paid before signing up
    async function checkPayment() {
      setChecking(true);
      try {
        const res = await fetch("/api/check-payment", { method: "POST" });
        const data = await res.json();
        if (data.paid) {
          setCheckedPaid(true);
          // Reload user to get updated metadata
          await user?.reload();
        }
      } catch {
        // Ignore errors
      }
      setChecking(false);
    }
    checkPayment();
  }, [isLoaded, isPaid, checking, user]);

  if (!isLoaded || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  if (!isPaid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Purchase Required</h2>
          <p className="text-neutral-400">
            You need to purchase Mocked to access the tool.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-white text-black font-medium rounded-lg hover:bg-neutral-200 transition-colors"
          >
            Go to Homepage
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
