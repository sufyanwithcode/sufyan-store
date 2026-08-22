import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Sufyan Store — Online Supermarket",
    template: "%s · Sufyan Store",
  },
  description:
    "Sufyan Store — a modern online supermarket. Fresh groceries, household, personal care and more, delivered fast.",
  openGraph: {
    title: "Sufyan Store — Online Supermarket",
    description: "Fresh groceries delivered fast.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Sufyan Store" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
