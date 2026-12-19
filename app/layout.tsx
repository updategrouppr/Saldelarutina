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
      <head>
        {/* Travelpayouts: verificación del sitio y enlaces de afiliado */}
        <script
          data-cmp-ab="2"
          dangerouslySetInnerHTML={{
            __html: `(function () { var script = document.createElement("script"); script.async = 1; script.setAttribute("data-cmp-ab","2"); script.src = 'https://emrldco.com/NjIwMjAx.js?t=620201'; document.head.appendChild(script); })();`,
          }}
        />
      </head>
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
