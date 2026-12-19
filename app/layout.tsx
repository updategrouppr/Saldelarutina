import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Cabecera, Pie } from "@/components/Cabecera";

const mont = localFont({
  src: "./Mont.ttf",
  weight: "100 900",
  display: "swap",
  variable: "--font-mont",
});

export const metadata: Metadata = {
  title: { default: "Sal de la Rutina · Viaja más. Paga menos.", template: "%s · Sal de la Rutina" },
  description: "Ofertas de vuelos desde San Juan, Aguadilla y Ponce, con alertas a tu medida.",
  icons: { icon: "/simbolo.svg" },
};

export const viewport: Viewport = { themeColor: "#101114" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PR" className={mont.variable}>
      <body>
        <StoreProvider>
          <Cabecera />
          <main id="contenido">{children}</main>
          <Pie />
        </StoreProvider>
      </body>
    </html>
  );
}
