'use client';

import React, { useEffect, useState } from 'react';
import { useGamification } from '@/context/gamification-context';
import { motion, AnimatePresence } from 'framer-motion';

export function LevelUpAnimation() {
  const { level, isLevelingUp, setIsLevelingUp } = useGamification();
  const [particles, setParticles] = useState<any[]>([]);
  const [sparks, setSparks] = useState<any[]>([]);

  useEffect(() => {
    if (isLevelingUp) {
      // Create fire particles
      const newParticles = Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 20 + 10,
        delay: Math.random() * 2,
        duration: Math.random() * 2 + 1,
      }));
      setParticles(newParticles);
      
      // Create sparks for explosion
      const newSparks = Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 5 + 2,
        duration: Math.random() * 0.5 + 0.5,
      }));
      setSparks(newSparks);

      const timer = setTimeout(() => {
        setIsLevelingUp(false);
      }, 3000); // Animation duration

      return () => clearTimeout(timer);
    }
  }, [isLevelingUp, setIsLevelingUp]);

  if (!isLevelingUp) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-none overflow-hidden">
      {/* Fire Particles Rising */}
      {particles.map(p => (
        <div 
          key={p.id}
          className="fire-particle"
          style={{
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
      
      {/* Spark Explosion */}
      <div className="absolute inset-0">
        {sparks.map(s => (
          <div
            key={s.id}
            className="spark"
            style={{
              left: `${s.x}vw`,
              top: `${s.y}vh`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Level Up Text */}
      <div className="relative text-center level-up-text">
        <h1 className="text-4xl font-bold text-gray-300">LEVEL UP</h1>
        <p className="text-8xl font-black text-white" style={{ filter: 'drop-shadow(0 0 15px hsl(var(--primary)))' }}>
          {level}
        </p>
      </div>
    </div>
  );
}
