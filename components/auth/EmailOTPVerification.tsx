"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { gsap } from "gsap"
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { verifyEmailOTP } from "@/lib/emailOTP"

interface EmailOTPVerificationProps {
  email: string
  userId: string
  onResend: () => Promise<void>
}

export function EmailOTPVerification({ email, userId, onResend }: EmailOTPVerificationProps) {
  const router = useRouter()
  const cardRef = useRef<HTMLDivElement>(null)
  const otpContainerRef = useRef<HTMLDivElement>(null)
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resendLoading, setResendLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }
      )
    }
  }, [])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendCooldown])

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return

    const newOtp = [...otp]
    newOtp[index] = value.replace(/\D/g, "")
    setOtp(newOtp)
    setError(null)

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
      // Animate next input
      gsap.fromTo(
        inputRefs.current[index + 1],
        { scale: 0.9 },
        { scale: 1, duration: 0.2, ease: "back.out(1.7)" }
      )
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    const newOtp = [...otp]

    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || ""
    }

    setOtp(newOtp)
    const focusIndex = Math.min(pastedData.length, 5)
    inputRefs.current[focusIndex]?.focus()

    // Animate all inputs
    inputRefs.current.forEach((ref, i) => {
      if (ref && i < pastedData.length) {
        gsap.fromTo(ref, { scale: 0.9 }, { scale: 1, duration: 0.2, delay: i * 0.05 })
      }
    })
  }

  const handleVerify = async () => {
    const code = otp.join("")

    if (code.length !== 6) {
      setError("Please enter the complete 6-digit code")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const isValid = await verifyEmailOTP(userId, code)

      if (!isValid) {
        setError("Invalid or expired verification code. Please try again.")
        setOtp(["", "", "", "", "", ""])
        inputRefs.current[0]?.focus()
        // Shake animation on error
        if (otpContainerRef.current) {
          gsap.to(otpContainerRef.current, {
            keyframes: { x: [-10, 10, -10, 10, 0] },
            duration: 0.5,
            ease: "power2.out"
          })
        }
        return
      }

      // Success animation
      if (cardRef.current) {
        gsap.to(cardRef.current, {
          scale: 1.05,
          duration: 0.3,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
          onComplete: () => {
            router.push("/home")
          }
        })
      } else {
        router.push("/home")
      }
    } catch (err: any) {
      setError(err?.message || "Failed to verify code. Please try again.")
      setOtp(["", "", "", "", "", ""])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0) return

    setResendLoading(true)
    setError(null)
    setResendCooldown(60)

    try {
      await onResend()
      setOtp(["", "", "", "", "", ""])
      inputRefs.current[0]?.focus()
    } catch (err: any) {
      setError(err?.message || "Failed to resend code. Please try again.")
      setResendCooldown(0)
    } finally {
      setResendLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card ref={cardRef} className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Verify your email</CardTitle>
          <CardDescription className="text-base">
            We sent a verification code to
            <br />
            <span className="font-semibold text-foreground">{email}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} className="space-y-6">
            <div ref={otpContainerRef} className="flex gap-3 justify-center">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="h-14 w-14 text-center text-2xl font-bold border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  disabled={loading}
                />
              ))}
            </div>

            {error && (
              <Alert variant="destructive" className="animate-in slide-in-from-top-2">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={loading || otp.join("").length !== 6}
              className="w-full h-11 text-base font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Verify Email
                </>
              )}
            </Button>
          </form>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">Didn't receive the code?</p>
            <Button
              variant="link"
              onClick={handleResend}
              disabled={resendLoading || resendCooldown > 0}
              className="h-auto p-0 font-semibold"
            >
              {resendLoading
                ? "Sending..."
                : resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
            </Button>
          </div>

          {process.env.NODE_ENV === "development" && (
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertDescription className="text-yellow-800 text-xs">
                <strong>Development Mode:</strong> Check your server console for the OTP code.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
