"use client";

import { sidebarLinks } from "@/constants";
import { cn } from "@/lib/utils";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Footer from "./Footer";
import AddDemoBank from "./AddDemoBank";

const Sidebar = ({ user }: { user: { preview?: boolean; email: string; firstName: string; lastName: string; name: string } }) => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState<boolean | null>(null);
  const collapsed = isCollapsed ?? false;

  useEffect(() => {
    const tablet = window.matchMedia("(max-width: 1023px)");
    const syncWithViewport = () => setIsCollapsed(tablet.matches);

    syncWithViewport();
    tablet.addEventListener("change", syncWithViewport);
    return () => tablet.removeEventListener("change", syncWithViewport);
  }, []);

  return (
    <section className={cn("sidebar", collapsed && "sidebar-collapsed")} data-auto={isCollapsed === null || undefined}>
      <div className="sidebar-heading">
        <Link href="/" className="sidebar-brand" aria-label="TD Banking home">
          <Image
            src="/icons/logo.svg"
            width={34}
            height={34}
            alt=""
            className="size-7 shrink-0"
          />
          <span className="sidebar-logo">TD Banking</span>
        </Link>
        <button
          type="button"
          className="sidebar-toggle"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className={cn("size-5 transition-transform duration-300 motion-reduce:transition-none", collapsed && "rotate-180")}
          >
            <path d="m14 5-7 7 7 7M20 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <nav className="flex flex-1 flex-col gap-2" aria-label="Banking">
        {sidebarLinks?.map((item) => {
          const isActive =
            pathname === item.route || pathname.startsWith(`${item.route}/`);

          return (
            <Link
              href={item.route}
              key={item.label}
              className={cn("sidebar-link", { "bg-blue-700": isActive })}
              title={isCollapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="relative size-7 shrink-0">
                <Image
                  src={item.imgURL}
                  alt=""
                  fill
                  className={cn({
                    "brightness-[3] invert-0": isActive,
                  })}
                />
              </div>
              <p className={cn("sidebar-label", { "!text-white": isActive })}>
                {item.label}
              </p>
            </Link>
          );
        })}

        {!user.preview && <AddDemoBank variant="sidebar" collapsed={collapsed} />}
      </nav>

      <Footer user={user} collapsed={collapsed} />
    </section>
  );
};

export default Sidebar;
