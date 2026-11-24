import type { Metadata } from "next";
import { Irish_Grover } from "next/font/google";
import "./globals.css";


const irishGrover = Irish_Grover({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-irish-grover",
});

export const metadata: Metadata = {
  title: "trial run",
  description: "Hack Club - trial run",
  openGraph: {
    title: 'trial run',
    description: 'Hack Club trial-run ysws.',
    images: [
      {
        url: '/trial-run-logo.png',
        width: 512,
        height: 512,
        alt: 'Trial Run ysws',
      },
    ],
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${irishGrover.className} ${irishGrover.variable} h-full antialiased`}
    >
      <body className="min-h-full scroll-smooth">
        {children}
        <svg
          width="1"
          height="1"
          style={{ position: "absolute", overflow: "hidden" }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id="duotone-filter"
              colorInterpolationFilters="sRGB"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feColorMatrix
                type="matrix"
                values="
                  0.299 0.587 0.114 0 0
                  0.299 0.587 0.114 0 0
                  0.299 0.587 0.114 0 0
                  0 0 0 1 0
                "
              />
              <feComponentTransfer>
                <feFuncR type="table" tableValues="0 0.937" />
                <feFuncG type="table" tableValues="0.278 0.969" />
                <feFuncB type="table" tableValues="0.541 1" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      </body>
    </html>
  );
}
