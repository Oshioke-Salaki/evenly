import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import GlobalConnectModal from "@/components/GlobalConnectModal";

export const metadata: Metadata = {
  title: "BrokeTogether",
  description: "BrokeTogether",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="">
        <AuthProvider>
          {children}
          <GlobalConnectModal />
        </AuthProvider>
      </body>
    </html>
  );
}
