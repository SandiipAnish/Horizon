// lib/auth.ts
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  ConfirmationResult,
  RecaptchaVerifier
} from "firebase/auth"
import { auth, db } from "./firebase"
import { doc, setDoc } from "firebase/firestore"

export type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth"

export async function signIn(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password)
  return userCredential.user
}

export async function signUp(
  email: string,
  password: string,
  firstName?: string,
  lastName?: string
) {
  // Create the user account in Firebase Auth
  console.log("DEBUG: Calling createUserWithEmailAndPassword...");
  const userCredential = await createUserWithEmailAndPassword(auth, email, password)
  console.log("DEBUG: createUserWithEmailAndPassword success. UID:", userCredential.user.uid);

  // Save additional user data to Firestore (non-blocking - don't wait if it fails)
  // This allows the user to proceed even if Firestore write is slow or fails
  if (firstName || lastName) {
    console.log("DEBUG: Saving user profile to Firestore...");
    setDoc(doc(db, "users", userCredential.user.uid), {
      email,
      firstName,
      lastName,
      createdAt: new Date().toISOString(),
      emailVerified: false, // Will be set to true after OTP verification
    }).then(() => console.log("DEBUG: Firestore profile saved"))
      .catch((error) => {
        // Log error but don't block sign-up
        console.error("Failed to save user profile to Firestore:", error)
        // User account is still created in Auth, profile can be saved later
      })
  }

  return userCredential.user
}

// Phone Number OTP Authentication Functions
export async function sendOTP(phoneNumber: string, recaptchaVerifier: RecaptchaVerifier): Promise<ConfirmationResult> {
  try {
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier)
    return confirmationResult
  } catch (error: any) {
    console.error("Error sending OTP:", error)
    throw error
  }
}

export async function verifyOTP(confirmationResult: ConfirmationResult, code: string) {
  try {
    const userCredential = await confirmationResult.confirm(code)
    return userCredential.user
  } catch (error: any) {
    console.error("Error verifying OTP:", error)
    throw error
  }
}

export function createRecaptchaVerifier(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: "normal",
    callback: () => {
      // reCAPTCHA solved, allow signInWithPhoneNumber
    },
    "expired-callback": () => {
      // Response expired, ask user to solve reCAPTCHA again
      console.error("reCAPTCHA expired. Please try again.")
    }
  })
}

export async function signOut() {
  return auth.signOut()
}