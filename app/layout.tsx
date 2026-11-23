import type { Metadata } from "next";
import { Irish_Grover } from "next/font/google";
import "./globals.css";


const irishGrover = Irish_Grover({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-irish-grover",
});

export const metadata: Metadata = {
  title: "triple run",
  description: "hackclub - triple run",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${irishGrover.className} ${irishGrover.variable} h-full antialiased`}
    >
      <body className="min-h-full scroll-smooth">{children}</body>
    </html>
  );
}
