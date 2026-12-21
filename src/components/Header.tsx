import {
  Home,
  BarChart3,
  SlidersHorizontal,
  Wallet,
  Settings,
  Star,
  type LucideIcon,
  List,
} from "lucide-react";
import { NavLink } from "react-router";
import { dbPromise } from "../db";
import React, { useEffect, useState } from "react";

interface HeaderProps {
  setIsSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

interface NavLinkData {
  lable: string;
  to: string;
  icon: LucideIcon;
  end?: boolean,
}
interface Connectivity {
  network: string;
  pool: string;
}

export function Header({ setIsSettingsOpen }: HeaderProps) {
  const [selectedConnectivity, setSelectedConnectivity] = useState<Connectivity>({
    network: "eth",
    pool: "eth_0x96c711603887913f45bc06de445cb1cbdee1bd73"
  })
  const [isMobileNavMenuOpen, setIsMobileNavMenuOpen] = useState(false)

  useEffect(() => {
    async function loadSelectedConnectivity() {
      const db = await dbPromise;
      const user = await db.get("users", "local-user")
      setSelectedConnectivity({
        network: user?.trade.selectedNetwork ?? "eth",
        pool: user?.trade.selectedPool ?? "eth_0x96c711603887913f45bc06de445cb1cbdee1bd73"
      })
    }

    loadSelectedConnectivity();
  }, [])

  const navLinks: NavLinkData[] = [
    { lable: "Dashboard", to: "/", icon: Home, end: true },
    { lable: "Market", to: "/market", icon: BarChart3, end: false },
    { lable: "Trading", to: `/trade?network=${selectedConnectivity?.network}&pool=${selectedConnectivity?.pool}`, icon: SlidersHorizontal, end: false },
    { lable: "Portfolio", to: "/portfolio", icon: Wallet, end: false },
    { lable: "Watchlist", to: "/watchlist", icon: Star, end: false },
  ]

  return (
    <header className="font-body sticky top-0 z-50 w-full overflow-x-clip bg-canvas px-4 py-3 sm:px-6">
      <div className="theme-card mx-auto flex max-w-350 items-center justify-between rounded-2xl border px-4 py-2 sm:px-5 relative">
        {/* Left: Brand + Navigation */}
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide sm:gap-5">
          {/* Logo */}
          <div className="flex shrink-0 items-center gap-2.5 cursor-pointer">
            <div className="flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-5"
                viewBox="0 0 64 64">
                <defs>
                  <linearGradient id="cryptora-gradient"
                    x1="15" y1="0" x2="48" y2="64"
                    gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#E9A5FF" />
                    <stop offset="50%" stopColor="#C34BFA" />
                    <stop offset="100%" stopColor="#8B00E8" />
                  </linearGradient>
                </defs>

                <path
                  fill="url(#cryptora-gradient)"
                  d="
                  M32 2
                  L61 19
                  L47 27
                  L32 18
                  L15 28
                  L15 36
                  L32 46
                  L47 37
                  L61 45
                  L32 62    
                  L2 45
                  L2 19
                  Z
                "
                />
              </svg>
            </div>
            <span className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              Cryptora
            </span>
          </div>

          {/* Divider */}
          <div className="h-5 w-px shrink-0 bg-card-border" />

          {/* Nav Links */}
          <nav className="hidden items-center gap-1 sm:flex">
            {navLinks.map((navLink) => {
              return (
                <NavLink
                  key={navLink.lable}
                  to={navLink.to}
                  end={navLink.end}
                  className={({ isActive }) =>
                    `hover-card flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${isActive ? "bg-accent-soft text-accent" : "text-muted hover:text-foreground "
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <navLink.icon className={`h-4 w-4 ${isActive ? "text-accent" : "text-muted"}`} />
                      <span>{navLink.lable}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Right: Divider + Settings */}
        <div className="flex shrink-0 items-center gap-3 pl-3 sm:gap-4 sm:pl-4">
          <div className="h-5 w-px bg-card-border" />
          <button
            type="button"
            aria-label="Settings"
            className="hover-card flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-surface/60 text-muted transition-colors hover:text-foreground cursor-pointer"
            onClick={() => setIsSettingsOpen(prev => !prev)}
          >
            <Settings className="h-4 w-4" />
          </button>

          <div className=" flex h-5 w-px bg-card-border sm:hidden" />
          <button
            type="button"
            aria-label="Settings"
            className="hover-card flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-surface/60 text-muted transition-colors hover:text-foreground cursor-pointer sm:hidden"
            onClick={() => setIsMobileNavMenuOpen(prev => !prev)}
          >
            <List className=" h-4 w-4 " />
          </button>
        </div>

        {/* Mobile Nav Menu */}
        <nav
          aria-hidden={!isMobileNavMenuOpen}
          className={`theme-card absolute right-0 top-14 flex flex-col items-center gap-1 rounded-xl border border-accent/40 p-2 transition-all duration-200 ease-out sm:hidden ${isMobileNavMenuOpen
            ? "translate-x-0 opacity-100 pointer-events-auto"
            : "translate-x-full opacity-0 pointer-events-none"
            }`}
        >

          {navLinks.map((navLink) => {
            return (
              <NavLink
                key={navLink.lable}
                to={navLink.to}
                end={navLink.end}
                onClick={() => { setIsMobileNavMenuOpen(false) }}
                className={({ isActive }) =>
                  `hover-card flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${isActive ? "bg-accent-soft text-accent" : "text-muted hover:text-foreground "
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <navLink.icon className={`h-4 w-4 ${isActive ? "text-accent" : "text-muted"}`} />
                    <span>{navLink.lable}</span>
                  </>
                )}
              </NavLink>
            )
          })}

        </nav>
      </div>
    </header>
  );
}
