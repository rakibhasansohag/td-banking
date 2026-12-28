import MobileNav from "@/components/MobileNav";
import DemoBar from "@/components/DemoBar";
import { getDemoBanking } from "@/lib/demo";
import Sidebar from "@/components/Sidebar";
import { getLoggedInUser } from "@/lib/actions/auth.actions";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const loggedIn = await getLoggedInUser();

  if (!loggedIn) redirect("/sign-in");

  return (
    <main className="flex h-dvh w-full min-w-0 font-inter">
      <Sidebar user={loggedIn} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="root-layout">
          <Image src="/icons/logo.svg" width={30} height={30} alt="logo" />
          <div>
            <MobileNav user={loggedIn} />
          </div>
        </div>
        {loggedIn.preview && <DemoBar remainingMs={(await getDemoBanking()).expiresAt - Date.now()} />}
        {children}
      </div>
    </main>
  );
}
