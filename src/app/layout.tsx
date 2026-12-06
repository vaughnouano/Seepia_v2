import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Seepia Rentals — Camera Rental in Mandaue",
  description:
    "Rent Canon G7X Mark III, DJI OSMO Pocket 4, and Kodak FZ55 PIXPRO in Mandaue. Compact, premium cameras for travel, lifestyle content, and timeless memories.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans antialiased min-h-screen">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#fffefe",
              border: "2px solid #fadae5",
              color: "#99435c",
              fontFamily: "var(--font-poppins), sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
