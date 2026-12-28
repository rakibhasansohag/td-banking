import MobileNav from "@/components/MobileNav";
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
        {loggedIn.preview && (
          <div className="flex shrink-0 items-center justify-between gap-2 bg-blue-50 px-5 py-2 text-sm text-blue-950 sm:px-8">
            <span>Read-only demo · Sample data</span>
            <a className="shrink-0 font-semibold underline underline-offset-4" href="/sign-up">Create account</a>
          </div>
        )}
        {children}
      </div>
    </main>
  );
}
