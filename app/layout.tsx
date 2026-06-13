import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jenga Hub — AI Education Platform",
  description: "Learn AI with mentor pods, holo-classrooms, quizzes and Claude as your tutor.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body style={{ fontFamily: "'Satoshi', sans-serif" }}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
