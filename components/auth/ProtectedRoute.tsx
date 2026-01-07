// components/auth/ProtectedRoute.tsx
"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { doc, getDoc, getFirestore } from "firebase/firestore"
import { useAuth } from "@/context/AuthContext"

const db = getFirestore()

// Cache for email verification status
const verificationCache = new Map<string, { verified: boolean; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [checkingVerification, setCheckingVerification] = useState(false)
  const hasCheckedRef = useRef(false)

  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) {
      return
    }

    // If no user, redirect immediately
    if (!user) {
      router.push("/sign-in")
      return
    }

    // Check email verification with caching (non-blocking)
    const checkEmailVerification = async () => {
      // Check cache first
      const cached = verificationCache.get(user.uid)
      const now = Date.now()
      
      if (cached && (now - cached.timestamp) < CACHE_DURATION) {
        if (!cached.verified) {
          router.push("/sign-up?verify=true")
          return
        }
        // Cached and verified, allow access immediately
        return
      }

      // If not cached or expired, check Firestore in background
      setCheckingVerification(true)
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid))
        const userData = userDoc.data()
        const isVerified = userData?.emailVerified !== false
        
        // Cache the result
        verificationCache.set(user.uid, {
          verified: isVerified,
          timestamp: now
        })
        
        if (!isVerified) {
          router.push("/sign-up?verify=true")
          return
        }
      } catch (error: any) {
        // Handle offline/network errors gracefully
        const isOfflineError = 
          error?.code === "unavailable" || 
          error?.message?.includes("offline") ||
          error?.message?.includes("Failed to get document because the client is offline")
        
        if (isOfflineError) {
          console.warn("Firestore offline - using cached verification status or allowing access")
          // If offline and no cache, assume verified to not block user access
          // This is safe because Firebase Auth already verified the user
          if (!cached) {
            verificationCache.set(user.uid, {
              verified: true,
              timestamp: now
            })
          }
        } else {
          console.error("Error checking email verification:", error)
          // On other errors, assume verified to not block access
          verificationCache.set(user.uid, {
            verified: true,
            timestamp: now
          })
        }
      } finally {
        setCheckingVerification(false)
      }
    }

    // Only check once per mount
    if (!hasCheckedRef.current) {
      hasCheckedRef.current = true
      checkEmailVerification()
    }
  }, [user, authLoading, router])

  // Show loading only if auth is loading
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // If no user after loading, don't render (redirect is happening)
  if (!user) {
    return null
  }

  // Render children immediately, verification check happens in background
  // If verification fails, redirect will happen via useEffect
  return <>{children}</>
}