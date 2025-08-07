"use client";
import React, { useRef, Suspense } from "react";
import { useEffect } from "react";
import SearchBar from "@/components/ui/SearchBar";
import ParticlesBackground from "@/components/ui/ParticlesBackground";
function HeroSection() {
    const heroRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
      const handleScroll = () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
  
        if (heroRef.current) {
          heroRef.current.style.transform = `translateY(${rate}px)`;
        }
  
        if (overlayRef.current) {
          const opacity = Math.max(0.4, 0.8 - scrolled * 0.001);
          overlayRef.current.style.opacity = opacity.toString();
        }
      };
  
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    return(
        <section className="relative h-screen overflow-hidden">
        {/* Parallax Background */}
        <div
          ref={heroRef}
          className="absolute inset-0 w-full h-[120%] bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')",
          }}
        />
        {/* Animated Gradient Overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-gradient-to-br from-blue-900/70 via-blue-800/60 to-indigo-900/80 animate-gradient-shift"
        />
        {/* Particles Background */}
        {typeof ParticlesBackground !== "undefined" && <ParticlesBackground />}
        {/* Content */}
        <div className="relative z-20 flex flex-col items-center justify-center h-full px-4 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Main Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight animate-fade-in-up">
              <span className="block bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent drop-shadow-2xl animate-glow">
                Home buying
              </span>
              <span className="block bg-gradient-to-r from-blue-300 via-blue-200 to-white bg-clip-text text-transparent drop-shadow-2xl animate-glow-delayed">
                redefined!
              </span>
            </h1>
            {/* Subtitle */}
            <p className="text-xl md:text-2xl lg:text-3xl text-blue-100 max-w-3xl mx-auto drop-shadow-lg animate-fade-in-up animation-delay-300 leading-relaxed">
              Purchasing your dream home just got{" "}
              <span className="font-semibold text-blue-200">easier</span> and{" "}
              <span className="font-semibold text-blue-200">safer</span>
            </p>
            {/* Search Bar */}
             <div className="animate-fade-in-up animation-delay-600">
             <SearchBar />
          </div>
          </div>
          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-1 h-12 bg-gradient-to-b from-white/50 to-transparent rounded-full">
              <div className="w-1 h-3 bg-white rounded-full animate-scroll-indicator"></div>
            </div>
          </div>
        </div>
      </section>
    )
}

  function HeroSectionWithSuspense() {
    return (
      <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
        <HeroSection />
      </Suspense>
    );
  }

  export default HeroSectionWithSuspense;