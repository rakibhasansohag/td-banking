export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { CSSProperties } from "react";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-serif/400.css";
import "@fontsource/ibm-plex-serif/700.css";
import "./globals.css";
import { Toaster } from "sonner";

const fontVariables: CSSProperties & Record<"--font-inter" | "--font-ibm-plex-serif", string> = {
  "--font-inter": '"Inter Variable", sans-serif',
  "--font-ibm-plex-serif": '"IBM Plex Serif", serif',
};

export const metadata: Metadata = {
  metadataBase: new URL("https://td-banking.rakibhasansohag.com"),
  openGraph: {
    title: "TD Banking | Interactive demo",
    description: "Explore spending, send simulated money and download a receipt without signing up.",
    images: [{ url: "/screens/overview.png", width: 1440, height: 1050, alt: "TD Banking account overview and spending charts" }],
  },
  twitter: { card: "summary_large_image", images: ["/screens/overview.png"] },
  title: "TD Banking",
  description: "TD Banking is a simulated banking experience for exploring account and payment workflows.",
  icons: {
    icon: "/icons/logo.svg",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={(await cookies()).get("td-theme")?.value === "Dark" ? "dark" : undefined}>
      <body style={fontVariables}>
        <Toaster position="top-center" expand={false} richColors />
        {children}
      </body>
    </html>
  );
}
