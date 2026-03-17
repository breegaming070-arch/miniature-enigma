'use client'

import { useState } from 'react'
import { Zap, Shield, Smartphone, Download, Ban, Infinity, type LucideIcon } from 'lucide-react'

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: Ban,
    title: 'Tanpa Watermark',
    description: 'Download video tanpa watermark dari TikTok, Instagram, dan Facebook'
  },
  {
    icon: Zap,
    title: 'Multi Platform',
    description: 'Support TikTok, Instagram, Facebook, dan YouTube dalam satu tempat'
  },
  {
    icon: Shield,
    title: '100% Aman',
    description: 'Tidak perlu login atau install aplikasi apapun'
  },
  {
    icon: Download,
    title: 'Video & Foto',
    description: 'Download video dan foto dengan kualitas HD original'
  },
  {
    icon: Smartphone,
    title: 'Semua Device',
    description: 'Bisa diakses dari HP, tablet, atau komputer'
  },
  {
    icon: Infinity,
    title: 'Unlimited',
    description: 'Download sepuasnya tanpa batasan jumlah'
  }
]

export function Features() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const handleClick = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index)
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 w-full max-w-4xl mx-auto">
      {features.map((feature, index) => {
        const isActive = activeIndex === index
        const Icon = feature.icon
        
        return (
          <div
            key={index}
            onClick={() => handleClick(index)}
            className={`p-4 md:p-5 rounded-xl bg-card border transition-all duration-300 cursor-pointer select-none ${
              isActive 
                ? 'border-primary shadow-lg shadow-primary/20 scale-[1.02] -translate-y-1 z-10' 
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div 
              className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center mb-3 transition-all duration-300 ${
                isActive 
                  ? 'bg-primary scale-110 shadow-lg shadow-primary/30' 
                  : 'bg-primary/10'
              }`}
            >
              <Icon 
                className={`w-5 h-5 md:w-6 md:h-6 transition-all duration-300 ${
                  isActive ? 'text-primary-foreground scale-110' : 'text-primary'
                }`} 
              />
            </div>
            <h3 className="font-semibold text-sm md:text-base text-foreground mb-1">{feature.title}</h3>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
          </div>
        )
      })}
    </div>
  )
}
