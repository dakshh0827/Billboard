"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import AppSidebar from "./AppSidebar";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const hideLayout = pathname === "/";
  const hideLayout2 = pathname === "/auth/signin";

  if (hideLayout) {
    return <main className="w-full">{children}</main>;
  }

  return (
    <>
      {!hideLayout2 && <AppSidebar />}
      <main className="w-full">
        <Navbar />
        <div className="px-4">{children}</div>
      </main>
    </>
  );
}