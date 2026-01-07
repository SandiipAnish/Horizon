// lib/emailOTP.ts
import { db } from "./firebase"
import { doc, setDoc, getDoc, deleteDoc } from "firebase/firestore"

// Generate a 6-digit OTP code
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Store OTP in Firestore with expiration (10 minutes)
export async function storeEmailOTP(email: string, otp: string, userId: string): Promise<void> {
  const otpDoc = {
    email,
    otp,
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
    verified: false
  }

  await setDoc(doc(db, "emailOTPs", userId), otpDoc)
}

// Verify OTP code
export async function verifyEmailOTP(userId: string, code: string): Promise<boolean> {
  try {
    const otpDocRef = doc(db, "emailOTPs", userId)
    const otpDoc = await getDoc(otpDocRef)

    if (!otpDoc.exists()) {
      return false
    }

    const otpData = otpDoc.data()
    const now = new Date()
    const expiresAt = new Date(otpData.expiresAt)

    // Check if OTP is expired
    if (now > expiresAt) {
      await deleteDoc(otpDocRef).catch(() => { }) // Ignore offline errors
      return false
    }

    // Check if OTP matches
    if (otpData.otp !== code) {
      return false
    }

    // Mark as verified and delete the OTP document
    await setDoc(doc(db, "users", userId), {
      emailVerified: true,
      emailVerifiedAt: new Date().toISOString()
    }, { merge: true }).catch((error) => {
      // Log but don't fail if offline - Firestore will sync when online
      const isOfflineError = error?.code === "unavailable" || error?.message?.includes("offline")
      if (!isOfflineError) {
        console.error("Error updating user verification status:", error)
      }
    })

    await deleteDoc(otpDocRef).catch(() => { }) // Ignore offline errors
    return true
  } catch (error: any) {
    const isOfflineError =
      error?.code === "unavailable" ||
      error?.message?.includes("offline") ||
      error?.message?.includes("Failed to get document because the client is offline")

    if (isOfflineError) {
      console.warn("Firestore offline - OTP verification requires network connection")
      return false
    }

    console.error("Error verifying email OTP:", error)
    return false
  }
}

// Get OTP for resending
export async function getEmailOTP(userId: string): Promise<string | null> {
  try {
    const otpDocRef = doc(db, "emailOTPs", userId)
    const otpDoc = await getDoc(otpDocRef)

    if (!otpDoc.exists()) {
      return null
    }

    const otpData = otpDoc.data()
    const now = new Date()
    const expiresAt = new Date(otpData.expiresAt)

    // Check if OTP is expired
    if (now > expiresAt) {
      await deleteDoc(otpDocRef)
      return null
    }

    return otpData.otp
  } catch (error) {
    console.error("Error getting email OTP:", error)
    return null
  }
}

