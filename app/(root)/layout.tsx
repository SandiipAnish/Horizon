"use client"

import MobileNav from "@/components/group/MobileNav"
import Sidebar from "@/components/group/Sidebar"
import { TopBar } from "@/components/layout/TopBar"
import { useAuth } from "@/context/AuthContext"
import ProtectedRoute from "@/components/auth/ProtectedRoute"

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = useAuth()

  // You can extend this mapping to include more profile fields from Firestore if needed
  const mappedUser = user
    ? {
        $id: user.uid,
        email: user.email ?? "",
        userId: user.uid,
        dwollaCustomerUrl: "",
        dwollaCustomerId: "",
        firstName: user.displayName?.split(" ")[0] ?? "",
        lastName: user.displayName?.split(" ").slice(1).join(" ") ?? "",
        address1: "",
        city: "",
        state: "",
        postalCode: "",
        dateOfBirth: "",
        ssn: "",
      }
    : null

  return (
    <ProtectedRoute>
      <main className="flex h-screen w-full overflow-hidden font-inter">
        <Sidebar user={mappedUser} />

        <div className="flex size-full flex-col overflow-hidden">
          <TopBar />
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </main>
    </ProtectedRoute>
  )
}
