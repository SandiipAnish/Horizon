"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { gsap } from "gsap"
import { Mail, Phone, Lock, User, ArrowRight, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { signIn, signUp, sendOTP, createRecaptchaVerifier, ConfirmationResult } from "@/lib/auth"
import { generateOTP, storeEmailOTP } from "@/lib/emailOTP"
import { OTPVerification } from "@/components/auth/OTPVerification"
import { EmailOTPVerification } from "@/components/auth/EmailOTPVerification"

interface AuthFormProps {
  type: "sign-in" | "sign-up"
}

export function AuthForm({ type }: AuthFormProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null)
  const [showOTP, setShowOTP] = useState(false)
  const [showEmailOTP, setShowEmailOTP] = useState(false)
  const [signedUpUser, setSignedUpUser] = useState<{ email: string; userId: string } | null>(null)
  const recaptchaVerifierRef = useRef<any>(null)
  const recaptchaContainerRef = useRef<HTMLDivElement>(null)

  const isSignUp = type === "sign-up"

  // GSAP animations on mount
  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }
      )
    }
  }, [])

  // Animate form content when switching methods
  useEffect(() => {
    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }
      )
    }
  }, [authMethod])

  // Initialize reCAPTCHA when switching to phone auth
  useEffect(() => {
    if (authMethod === "phone" && recaptchaContainerRef.current && !recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current = createRecaptchaVerifier("recaptcha-container")
        recaptchaVerifierRef.current.render()
      } catch (error) {
        console.error("Error initializing reCAPTCHA:", error)
      }
    }

    return () => {
      if (recaptchaVerifierRef.current && authMethod !== "phone") {
        try {
          recaptchaVerifierRef.current.clear()
          recaptchaVerifierRef.current = null
        } catch (error) {
          console.error("Error clearing reCAPTCHA:", error)
        }
      }
    }
  }, [authMethod])

  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, "")
    if (digits.length === 0) return ""
    return `+${digits}`
  }

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!phoneNumber || phoneNumber.length < 10) {
      setError("Please enter a valid phone number")
      return
    }

    if (!recaptchaVerifierRef.current) {
      setError("reCAPTCHA not initialized. Please refresh the page.")
      return
    }

    setLoading(true)

    try {
      const formattedPhone = formatPhoneNumber(phoneNumber)
      const confirmation = await sendOTP(formattedPhone, recaptchaVerifierRef.current)
      setConfirmationResult(confirmation)
      setShowOTP(true)
    } catch (err: any) {
      let message = "Failed to send verification code. Please try again."

      if (err?.code) {
        switch (err.code) {
          case "auth/invalid-phone-number":
            message = "Invalid phone number. Please check and try again."
            break
          case "auth/too-many-requests":
            message = "Too many attempts. Please try again later."
            break
          case "auth/network-request-failed":
            message = "Network error. Please check your connection and try again."
            break
          default:
            message = err?.message || "Failed to send verification code. Please try again."
        }
      }

      setError(message)
      try {
        recaptchaVerifierRef.current?.clear()
        recaptchaVerifierRef.current = createRecaptchaVerifier("recaptcha-container")
        recaptchaVerifierRef.current.render()
      } catch (recaptchaError) {
        console.error("Error resetting reCAPTCHA:", recaptchaError)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (isSignUp) {
        console.log("DEBUG: Starting signUp request...");
        const user = await signUp(email, password, firstName || undefined, lastName || undefined)
        console.log("DEBUG: signUp returned user:", user.uid);

        try {
          console.log("DEBUG: Generating and storing OTP on client...");

          // Using static imports
          // const { generateOTP, storeEmailOTP } = await import("@/lib/emailOTP");

          const otp = generateOTP();
          console.log("DEBUG: Generated OTP:", otp);

          // Log for development visibility
          console.log("=".repeat(50))
          console.log(`📧 EMAIL OTP FOR ${email}`)
          console.log(`OTP Code: ${otp}`)
          console.log("=".repeat(50))

          await storeEmailOTP(email, otp, user.uid);
          console.log("DEBUG: OTP stored successfully");

          setSignedUpUser({ email, userId: user.uid })
          setShowEmailOTP(true)
        } catch (otpError: any) {
          console.error("Error storing email OTP:", otpError)
          // Even if storing fails, we might want to show the OTP screen or handle error
          // For now, let's assume if it fails, we show error
          setError("Failed to generate OTP. Please try again.");
        }
      } else {
        await signIn(email, password)
        router.push("/home")
      }
    } catch (err: any) {
      let message = "An error occurred. Please try again."

      if (err?.code) {
        switch (err.code) {
          case "auth/email-already-in-use":
            message = "This email is already registered. Please sign in instead."
            break
          case "auth/invalid-email":
            message = "Invalid email address. Please check and try again."
            break
          case "auth/weak-password":
            message = "Password is too weak. Please use at least 6 characters."
            break
          case "auth/user-not-found":
            message = "No account found with this email. Please sign up first."
            break
          case "auth/wrong-password":
            message = "Incorrect password. Please try again."
            break
          case "auth/network-request-failed":
            message = "Network error. Please check your connection and try again."
            break
          case "auth/too-many-requests":
            message = "Too many attempts. Please try again later."
            break
          default:
            message = err?.message || (isSignUp ? "Failed to create account. Please try again." : "Failed to sign in. Please check your credentials.")
        }
      } else {
        message = err?.message || (isSignUp ? "Failed to create account. Please try again." : "Failed to sign in. Please check your credentials.")
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleResendEmailOTP = async () => {
    if (!signedUpUser) return
    try {
      const { generateOTP, storeEmailOTP } = await import("@/lib/emailOTP");
      const otp = generateOTP();
      console.log("=".repeat(50))
      console.log(`📧 RESEND EMAIL OTP FOR ${signedUpUser.email}`)
      console.log(`OTP Code: ${otp}`)
      console.log("=".repeat(50))

      await storeEmailOTP(signedUpUser.email, otp, signedUpUser.userId);
    } catch (error: any) {
      console.error("Error resending email OTP:", error)
      throw error
    }
  }

  const handleBackFromOTP = () => {
    setShowOTP(false)
    setConfirmationResult(null)
    setError(null)
    try {
      recaptchaVerifierRef.current?.clear()
      recaptchaVerifierRef.current = createRecaptchaVerifier("recaptcha-container")
      recaptchaVerifierRef.current.render()
    } catch (recaptchaError) {
      console.error("Error resetting reCAPTCHA:", recaptchaError)
    }
  }

  if (showOTP && confirmationResult) {
    return (
      <OTPVerification
        phoneNumber={phoneNumber}
        confirmationResult={confirmationResult}
        onBack={handleBackFromOTP}
      />
    )
  }

  if (showEmailOTP && signedUpUser) {
    return (
      <EmailOTPVerification
        email={signedUpUser.email}
        userId={signedUpUser.userId}
        onResend={handleResendEmailOTP}
      />
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card ref={cardRef} className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {isSignUp ? "Create your account" : "Welcome back"}
          </CardTitle>
          <CardDescription className="text-base">
            {isSignUp
              ? "Sign up to get started with your banking journey"
              : "Sign in to continue to your account"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs value={authMethod} onValueChange={(value) => {
            setAuthMethod(value as "email" | "phone")
            setError(null)
          }} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </TabsTrigger>
              <TabsTrigger value="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone
              </TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="mt-6">
              <form ref={formRef} onSubmit={handleEmailSubmit} className="space-y-4">
                {isSignUp && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        First name
                      </Label>
                      <Input
                        id="firstName"
                        type="text"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="John"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Last name
                      </Label>
                      <Input
                        id="lastName"
                        type="text"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Doe"
                        className="h-11"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="h-11"
                  />
                </div>

                {error && (
                  <Alert variant="destructive" className="animate-in slide-in-from-top-2">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 text-base font-semibold group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isSignUp ? "Creating account..." : "Signing in..."}
                    </>
                  ) : (
                    <>
                      {isSignUp ? "Create account" : "Sign in"}
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone" className="mt-6">
              <form ref={formRef} onSubmit={handlePhoneSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                    required
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your phone number with country code (e.g., +1234567890)
                  </p>
                </div>

                <div id="recaptcha-container" ref={recaptchaContainerRef}></div>

                {error && (
                  <Alert variant="destructive" className="animate-in slide-in-from-top-2">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 text-base font-semibold group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending code...
                    </>
                  ) : (
                    <>
                      Send verification code
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="text-center text-sm">
            {isSignUp ? (
              <>
                Already have an account?{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-semibold"
                  onClick={() => router.push("/sign-in")}
                >
                  Sign in
                </Button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-semibold"
                  onClick={() => router.push("/sign-up")}
                >
                  Sign up
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuthForm
