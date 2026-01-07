"use client"

import { sidebarLinks } from "@/constants"
import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, LayoutDashboard, Building2, History, Send, Settings, LogOut } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const iconMap: Record<string, React.ReactNode> = {
  Home: <Home className="h-5 w-5" />,
  Dashboard: <LayoutDashboard className="h-5 w-5" />,
  "My Banks": <Building2 className="h-5 w-5" />,
  Transactions: <History className="h-5 w-5" />,
  "Transfer Funds": <Send className="h-5 w-5" />,
  Settings: <Settings className="h-5 w-5" />,
}

export default function Sidebar({ user }: SiderbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user: authUser } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut(auth)
      router.push("/sign-in")
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  const userInitials = authUser?.email
    ? authUser.email.split("@")[0].slice(0, 2).toUpperCase()
    : "U"

  return (
    <section className="sidebar">
      <nav className="flex flex-col gap-4 h-full">
        <Link href="/" className="flex mb-12 cursor-pointer items-center gap-2">
          <Image
            src="/icons/logo.svg"
            width={34}
            height={34}
            alt="Horizon logo"
            className="size-[24px] max-xl:size-14"
          />
          <h1 className="sidebar-logo">Horizon</h1>
        </Link>

        <div className="flex-1">
          {sidebarLinks.map((item) => {
            const isActive = pathname === item.route || pathname.startsWith(`${item.route}/`)
            return (
              <Link
                href={item.route}
                key={item.label}
                className={cn("sidebar-link", {
                  "bg-bank-gradient": isActive,
                })}
              >
                <div className="relative size-6 flex items-center justify-center">
                  {iconMap[item.label] || <Home className="h-5 w-5" />}
                </div>
                <p
                  className={cn("sidebar-label", {
                    "!text-white": isActive,
                  })}
                >
                  {item.label}
                </p>
              </Link>
            )
          })}
        </div>

        {/* User Footer */}
        <div className="mt-auto pt-4 border-t">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="sidebar-link w-full">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={authUser?.photoURL || ""} alt={authUser?.email || ""} />
                  <AvatarFallback className="text-xs">{userInitials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start max-xl:hidden">
                  <p className="sidebar-label text-xs">
                    {authUser?.displayName || authUser?.email?.split("@")[0] || "User"}
                  </p>
                  <p className="text-xs text-muted-foreground max-xl:hidden">
                    {authUser?.email}
                  </p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">
                    {authUser?.displayName || "User"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {authUser?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/settings")}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </section>
  )
}
