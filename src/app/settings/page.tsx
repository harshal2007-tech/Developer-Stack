import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsView } from "@/components/account-views";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label text-muted">Account</p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Settings</h1>
      <p className="mt-3 mb-10 text-muted">Theme, privacy and notification preferences.</p>
      <Suspense>
        <SettingsView />
      </Suspense>
    </div>
  );
}
