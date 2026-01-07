"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Shield, 
  TrendingUp, 
  CreditCard, 
  BarChart3, 
  AlertTriangle, 
  Zap,
  Lock,
  Smartphone,
  ArrowRight,
  CheckCircle2
} from "lucide-react"
import Link from "next/link"
import { gsap } from "gsap"
import { useRef } from "react"
import { FeatureCarousel } from "@/components/landing/FeatureCarousel"

export default function LandingPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const heroRef = useRef(null)
  const featuresRef = useRef(null)

  useEffect(() => {
    // Only redirect if user is authenticated - they should go to the protected home page
    // Wait for loading to complete to avoid redirecting unauthenticated users
    if (!loading && user) {
      router.push("/home")
    }
  }, [user, loading, router])

  // Always show landing page - it will redirect authenticated users via useEffect
  // This ensures unauthenticated users see the landing page immediately

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
      )
    }
    if (featuresRef.current) {
      gsap.fromTo(
        featuresRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, delay: 0.3, ease: "power3.out" }
      )
    }
  }, [])

  const features = [
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Advanced Fraud Detection",
      description: "Real-time fraud risk scoring using AI-powered algorithms to protect your transactions."
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: "Comprehensive Analytics",
      description: "Detailed insights with spending analysis, income tracking, and visual charts."
    },
    {
      icon: <CreditCard className="h-8 w-8" />,
      title: "Multi-Bank Management",
      description: "Connect and manage multiple bank accounts from a single, unified dashboard."
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Transaction Monitoring",
      description: "Track all your transactions with advanced filtering, search, and export capabilities."
    },
    {
      icon: <AlertTriangle className="h-8 w-8" />,
      title: "Anomaly Detection",
      description: "Get instant alerts for suspicious activities and unusual transaction patterns."
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Instant Transfers",
      description: "Send money securely with real-time fraud risk assessment before processing."
    },
    {
      icon: <Lock className="h-8 w-8" />,
      title: "Bank-Grade Security",
      description: "End-to-end encryption, 2FA, and KYC verification for maximum protection."
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: "Mobile Responsive",
      description: "Access your banking dashboard seamlessly across all devices and screen sizes."
    }
  ]

  const benefits = [
    "Real-time fraud detection and prevention",
    "Multi-account management in one place",
    "Advanced analytics and insights",
    "Secure and encrypted transactions",
    "24/7 transaction monitoring",
    "Easy-to-use interface"
  ]

  return (
    <div className="min-h-screen bg-sky-1">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-bank-gradient rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-xl font-bold text-black-1">
              HorizonPay
            </span>
          </div>
          <div className="flex items-center gap-4">
            {!user && (
              <>
                <Button variant="ghost" asChild className="text-gray-700 hover:text-bankGradient">
                  <Link href="/sign-in">Sign In</Link>
                </Button>
                <Button asChild className="bg-bank-gradient text-white hover:opacity-90">
                  <Link href="/sign-up">Get Started</Link>
                </Button>
              </>
            )}
            {user && (
              <Button asChild className="bg-bank-gradient text-white hover:opacity-90">
                <Link href="/home">Go to Dashboard</Link>
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section with Feature Carousel */}
      <section ref={heroRef} className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-black-1">
              Secure Banking
              <br />
              <span className="bg-bank-gradient bg-clip-text text-transparent">Made Simple</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-2xl mx-auto">
              A modern banking platform with advanced fraud detection, comprehensive analytics, 
              and seamless multi-account management. Experience the future of digital banking.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button 
                asChild 
                size="lg" 
                className="bg-bank-gradient text-white hover:opacity-90 text-lg px-8 py-6"
              >
                <Link href="/sign-up">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 text-lg px-8 py-6"
                asChild
              >
                <Link href="/sign-in">Sign In</Link>
              </Button>
            </div>
          </div>

          {/* Feature Carousel */}
          <div className="mt-16">
            <FeatureCarousel features={features} />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-20 border-t border-gray-200 bg-white my-20 rounded-3xl">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-black-1">
              Why Choose Horizon?
            </h2>
            <p className="text-xl text-gray-600">
              Experience banking reimagined with cutting-edge technology
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-bankGradient flex-shrink-0 mt-1" />
                <p className="text-lg text-gray-700">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-bank-gradient border-0 shadow-lg">
          <CardContent className="p-12 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of users who trust Horizon for their banking needs. 
              Get started in minutes with our secure authentication.
            </p>
            <Button 
              asChild
              size="lg" 
              className="bg-white text-bankGradient hover:bg-gray-100 text-lg px-8 py-6"
            >
              <Link href="/sign-up">
                Create Your Account
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="h-6 w-6 bg-bank-gradient rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <span className="text-lg font-bold text-black-1">
                HorizonPay
              </span>
            </div>
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} Horizon Banking. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

