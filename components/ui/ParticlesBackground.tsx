"use client";

import { useState, useEffect } from 'react';

interface Particle {
  id: string;
  left: string;
  top: string;
  animationDelay: string;
  animationDuration: string;
}

export default function ParticlesBackground() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const generateParticles = () => {
      // Small particles
      const smallParticles = Array.from({ length: 50 }, (_, i) => ({
        id: `particle-${i}`,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 20}s`,
        animationDuration: `${15 + Math.random() * 10}s`
      }));

      // Larger orbs
      const largeParticles = Array.from({ length: 20 }, (_, i) => ({
        id: `orb-${i}`,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 15}s`,
        animationDuration: `${20 + Math.random() * 15}s`
      }));

      // Geometric shapes
      const shapes = Array.from({ length: 10 }, (_, i) => ({
        id: `shape-${i}`,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 10}s`,
        animationDuration: `${30 + Math.random() * 20}s`
      }));

      setParticles([...smallParticles, ...largeParticles, ...shapes]);
    };

    generateParticles();
  }, []);

  if (!particles.length) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Small Floating Particles */}
      {particles.slice(0, 50).map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-white/30 rounded-full animate-float"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.animationDelay,
            animationDuration: particle.animationDuration
          }}
        />
      ))}
      
      {/* Larger Orbs */}
      {particles.slice(50, 70).map((particle) => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 bg-blue-300/20 rounded-full animate-float-reverse"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.animationDelay,
            animationDuration: particle.animationDuration
          }}
        />
      ))}

      {/* Geometric Shapes */}
      {particles.slice(70).map((particle) => (
        <div
          key={particle.id}
          className="absolute w-3 h-3 border border-white/20 rotate-45 animate-spin-slow"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.animationDelay,
            animationDuration: particle.animationDuration
          }}
        />
      ))}
    </div>
  );
}