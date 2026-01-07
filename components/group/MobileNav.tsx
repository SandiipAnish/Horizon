"use client"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { sidebarLinks } from "@/constants"
import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, LayoutDashboard, Building2, History, Send, Settings } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const iconMap: Record<string, React.ReactNode> = {
  Home: <Home className="h-5 w-5" />,
  Dashboard: <LayoutDashboard className="h-5 w-5" />,
  "My Banks": <Building2 className="h-5 w-5" />,
  Transactions: <History className="h-5 w-5" />,
  "Transfer Funds": <Send className="h-5 w-5" />,
  Settings: <Settings className="h-5 w-5" />,
}

export default function MobileNav({ user }: SiderbarProps) {
  const pathname = usePathname()
  const { user: authUser } = useAuth()

  const userInitials = authUser?.email
    ? authUser.email.split("@")[0].slice(0, 2).toUpperCase()
    : "U"

  return (
    <section className="w-full max-w-[264px]">
      <Sheet>
        <SheetTrigger>
          <Image
            src="/icons/hamburger.svg"
            width={30}
            height={30}
            alt="menu"
            className="cursor-pointer"
          />
        </SheetTrigger>
        <SheetContent side="left" className="border-none bg-white">
          <nav className="flex flex-col gap-4">
            <Link href="/" className="flex cursor-pointer items-center gap-1 px-4">
              <Image
                src="/icons/logo.svg"
                width={34}
                height={34}
                alt="Horizon logo"
              />
              <h1 className="text-26 font-ibm-plex-serif font-bold text-black-1">
                Horizon
              </h1>
            </Link>

            <div className="mobilenav-sheet">
              <SheetClose asChild>
                <nav className="flex h-full flex-col gap-6 pt-16 text-white">
                  {sidebarLinks.map((item) => {
                    const isActive =
                      pathname === item.route ||
                      pathname.startsWith(`${item.route}/`)
                    return (
                      <SheetClose asChild key={item.route}>
                        <Link
                          href={item.route}
                          key={item.label}
                          className={cn("mobilenav-sheet_close w-full", {
                            "bg-bank-gradient": isActive,
                          })}
                        >
                          <div className="flex items-center justify-center">
                            {iconMap[item.label] || <Home className="h-5 w-5" />}
                          </div>
                          <p
                            className={cn(
                              "text-16 font-semibold text-black-2",
                              {
                                "text-white": isActive,
                              }
                            )}
                          >
                            {item.label}
                          </p>
                        </Link>
                      </SheetClose>
                    )
                  })}

                  {/* User Section */}
                  <div className="mt-auto pt-4 border-t border-white/20">
                    <div className="flex items-center gap-3 px-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={authUser?.photoURL || ""}
                          alt={authUser?.email || ""}
                        />
                        <AvatarFallback>{userInitials}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <p className="text-sm font-semibold text-white">
                          {authUser?.displayName ||
                            authUser?.email?.split("@")[0] ||
                            "User"}
                        </p>
                        <p className="text-xs text-white/70">
                          {authUser?.email}
                        </p>
                      </div>
                    </div>
                  </div>
                </nav>
              </SheetClose>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </section>
  )
}
