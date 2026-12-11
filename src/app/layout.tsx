import type { Metadata, Viewport } from "next";
import { Inter, Literata, Bricolage_Grotesque, Noto_Serif, Noto_Serif_Hebrew } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PwaRegister } from "@/components/Pwa";
import { AuthCallback } from "@/components/AuthCallback";
import { BottomNav } from "@/components/AppNav";
import { InstallBanner } from "@/components/Install";
import { fontSizeScript, langScript } from "@/lib/early";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const reading = Literata({ variable: "--font-reading", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "800"] });
const greek = Noto_Serif({ variable: "--font-greek", subsets: ["greek", "greek-ext", "latin"], weight: ["400", "600"], preload: false });
const hebrew = Noto_Serif_Hebrew({ variable: "--font-hebrew", subsets: ["hebrew"], weight: ["400", "600"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://soloestudando.com"),
  title: { default: "Solo Estudando — estudo bíblico nas línguas originais", template: "%s · Solo Estudando" },
  description:
    "Estude qualquer passagem na raiz: texto hebraico e grego, léxico, morfologia, contexto histórico, comentários de Calvino, Matthew Henry e John Gill, e as confissões reformadas.",
  appleWebApp: { capable: true, title: "Solo Estudando", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1420" },
  ],
};

const themeScript = `try{var t=localStorage.getItem('br-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${inter.variable} ${reading.variable} ${display.variable} ${greek.variable} ${hebrew.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + fontSizeScript + langScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Header />
        <AuthCallback />
        <div className="flex-1">{children}</div>
        <Footer />
        {/* espaço para a barra de baixo do celular */}
        <div className="h-[calc(4rem+env(safe-area-inset-bottom))] xl:hidden" aria-hidden />
        <BottomNav />
        <InstallBanner />
        <PwaRegister />
      </body>
    </html>
  );
}
