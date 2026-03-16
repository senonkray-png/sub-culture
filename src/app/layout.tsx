import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SubCulture",
  description: "Stylish & Custom Clothing Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
