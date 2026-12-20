import type { Metadata } from "next";
import { Caveat, Dancing_Script } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-handwriting",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-signature",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón Postal del Polo Norte",
  description:
    "Escribe tu carta a Santa Claus y recibe al instante una postal navideña desde el taller del Polo Norte.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${caveat.variable} ${dancingScript.variable}`}>
      <body className="antialiased selection:bg-[#7a1320]/20 selection:text-[#5c0d17]">
        {children}
      </body>
    </html>
  );
}
