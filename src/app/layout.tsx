import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactElement } from "react";
import { Toaster } from "sonner";

import { JournalKeyProvider } from "@/features/journal/components/journal-key-provider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Inktrospect — journaling prompts",
  description:
    "Thoughtful journaling prompts to help you look inward, one at a time.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">): ReactElement {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <NuqsAdapter>
          <JournalKeyProvider>{children}</JournalKeyProvider>
        </NuqsAdapter>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
