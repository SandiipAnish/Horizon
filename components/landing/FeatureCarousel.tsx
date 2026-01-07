"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { gsap } from "gsap"

interface Feature {
  icon: React.ReactNode
  title: string
  description: string
}

interface FeatureCarouselProps {
  features: Feature[]
}

export function FeatureCarousel({ features }: FeatureCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    // Animate cards on mount and when index changes
    cardRefs.current.forEach((card, index) => {
      if (card) {
        if (index === currentIndex) {
          gsap.to(card, {
            opacity: 1,
            scale: 1,
            x: 0,
            zIndex: 10,
            duration: 0.6,
            ease: "power2.out"
          })
        } else {
          const offset = index - currentIndex
          gsap.to(card, {
            opacity: 0,
            scale: 0.85,
            x: offset * 100,
            zIndex: 1,
            duration: 0.6,
            ease: "power2.out"
          })
        }
      }
    })
  }, [currentIndex])

  useEffect(() => {
    // Initial animation
    if (carouselRef.current) {
      gsap.fromTo(
        carouselRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
      )
    }
  }, [])

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % features.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + features.length) % features.length)
  }

  // Auto-rotate carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % features.length)
    }, 5000) // Change slide every 5 seconds

    return () => clearInterval(interval)
  }, [features.length])

  return (
    <div className="relative w-full max-w-4xl mx-auto" ref={carouselRef}>
      {/* Carousel Container */}
      <div className="relative overflow-visible h-[400px]">
        {features.map((feature, index) => (
          <div
            key={index}
            ref={(el) => (cardRefs.current[index] = el)}
            className="absolute inset-0 w-full px-6"
            style={{
              left: `${(index - currentIndex) * 100}%`,
            }}
          >
            <Card className="bg-white border border-gray-200 shadow-lg h-full max-w-md mx-auto">
              <CardHeader className="text-center pt-6">
                <div className="flex justify-center mb-4">
                  <div className="h-16 w-16 bg-bank-gradient rounded-full flex items-center justify-center text-white">
                    {feature.icon}
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-black-1 mb-3">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center text-gray-600 text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-center items-center gap-4 mt-8">
        <Button
          variant="outline"
          size="icon"
          onClick={prevSlide}
          className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-bankGradient rounded-full h-12 w-12 text-gray-700"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        {/* Dots Indicator */}
        <div className="flex gap-2">
          {features.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-3 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? "w-8 bg-bankGradient"
                  : "w-3 bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={nextSlide}
          className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-bankGradient rounded-full h-12 w-12 text-gray-700"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>
    </div>
  )
}
