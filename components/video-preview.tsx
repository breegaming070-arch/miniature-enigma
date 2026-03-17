'use client'

import { Heart, MessageCircle, Share2, Play, Music2, Download, Eye, Image, Droplet, DropletOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState, useRef, useEffect } from 'react'

type Platform = 'tiktok' | 'instagram' | 'facebook' | 'youtube'
type MediaType = 'video' | 'image' | 'images'

interface MediaData {
  platform: Platform
  type: MediaType
  title: string
  thumbnail: string
  author: string
  authorAvatar: string
  mediaUrl: string
  mediaUrlWatermark?: string
  mediaUrls?: string[]
  musicTitle?: string
  likes: string
  comments: string
  shares: string
  plays: string
  duration?: string
}

interface MediaPreviewProps {
  data: MediaData
  onDownload: (url?: string, index?: number, withWatermark?: boolean) => void
  isDownloading: boolean
}

const platformColors: Record<Platform, string> = {
  tiktok: 'bg-[#ff0050]',
  instagram: 'bg-gradient-to-r from-[#f09433] via-[#e6683c] to-[#bc1888]',
  facebook: 'bg-[#1877f2]',
  youtube: 'bg-[#ff0000]',
}

const platformNames: Record<Platform, string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
}

export function VideoPreview({ data, onDownload, isDownloading }: MediaPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  
  // Swipe/drag state
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [translateX, setTranslateX] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)

  const isMultipleImages = data.type === 'images' && data.mediaUrls && data.mediaUrls.length > 1
  const totalImages = data.mediaUrls?.length || 1

  // Smooth entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50)
    return () => clearTimeout(timer)
  }, [])

  // Reset animation when data changes
  useEffect(() => {
    setIsVisible(false)
    setCurrentImageIndex(0)
    setTranslateX(0)
    const timer = setTimeout(() => setIsVisible(true), 50)
    return () => clearTimeout(timer)
  }, [data])

  // Update translateX when currentImageIndex changes
  useEffect(() => {
    setTranslateX(-currentImageIndex * 100)
  }, [currentImageIndex])

  // Touch/Mouse handlers for swipe
  const handleDragStart = (clientX: number) => {
    if (!isMultipleImages) return
    setIsDragging(true)
    setStartX(clientX)
    setDragOffset(0)
  }

  const handleDragMove = (clientX: number) => {
    if (!isDragging || !isMultipleImages || !containerRef.current) return
    const diff = clientX - startX
    const containerWidth = containerRef.current.offsetWidth
    const percentDiff = (diff / containerWidth) * 100
    setDragOffset(percentDiff)
  }

  const handleDragEnd = () => {
    if (!isDragging || !isMultipleImages) return
    setIsDragging(false)
    
    const threshold = 10
    
    if (dragOffset > threshold && currentImageIndex > 0) {
      setCurrentImageIndex(prev => prev - 1)
    } else if (dragOffset < -threshold && currentImageIndex < totalImages - 1) {
      setCurrentImageIndex(prev => prev + 1)
    }
    
    setDragOffset(0)
  }

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    handleDragStart(e.clientX)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    handleDragMove(e.clientX)
  }

  const handleMouseUp = () => {
    handleDragEnd()
  }

  const handleMouseLeave = () => {
    if (isDragging) handleDragEnd()
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientX)
  }

  const handleTouchEnd = () => {
    handleDragEnd()
  }

  const currentTranslate = translateX + dragOffset

  return (
    <div 
      className={`w-full max-w-5xl mx-auto transition-all duration-700 ease-out ${
        isVisible 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-8 scale-95'
      }`}
    >
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-2xl shadow-primary/5">
        {/* Platform Badge */}
        <div className={`p-4 border-b border-border flex items-center justify-between transition-all duration-500 delay-100 ${
          isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
        }`}>
          <div className={`px-3 py-1.5 rounded-full text-white text-sm font-medium ${platformColors[data.platform]}`}>
            {platformNames[data.platform]}
          </div>
          {data.type !== 'video' && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Image className="w-4 h-4" />
              <span>{data.type === 'images' ? `${data.mediaUrls?.length} Foto` : 'Foto'}</span>
            </div>
          )}
          {data.duration && (
            <div className="text-muted-foreground text-sm">{data.duration}</div>
          )}
        </div>

        {/* Author Info & Description - MOVED TO TOP */}
        <div className={`p-4 md:p-6 space-y-3 border-b border-border transition-all duration-500 delay-150 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          {/* Author Info */}
          <div className="flex items-center gap-3">
            {data.authorAvatar ? (
              <img
                src={data.authorAvatar}
                alt={data.author}
                className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-primary"
              />
            ) : (
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-xl font-bold text-primary">{data.author[0]?.toUpperCase() || '?'}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base md:text-lg text-foreground truncate">@{data.author}</h3>
              {data.musicTitle && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Music2 className="w-4 h-4" />
                  <span className="truncate">{data.musicTitle}</span>
                </div>
              )}
            </div>
          </div>

          {/* Title/Description */}
          <p className="text-foreground text-sm md:text-base leading-relaxed line-clamp-3">{data.title}</p>

          {/* Stats */}
          <div className="flex items-center gap-4 md:gap-6 text-muted-foreground text-sm">
            {data.plays !== '0' && (
              <div className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>{data.plays}</span>
              </div>
            )}
            {data.likes !== '0' && (
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-accent" />
                <span>{data.likes}</span>
              </div>
            )}
            {data.comments !== '0' && (
              <div className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>{data.comments}</span>
              </div>
            )}
            {data.shares !== '0' && (
              <div className="flex items-center gap-1.5">
                <Share2 className="w-4 h-4" />
                <span>{data.shares}</span>
              </div>
            )}
          </div>
        </div>

        {/* Media Container - Full Width */}
        <div 
          ref={containerRef}
          className={`relative w-full aspect-[9/16] md:aspect-video bg-secondary/50 overflow-hidden transition-all duration-500 delay-200 ${
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          {data.type === 'video' ? (
            // Video Preview
            !isPlaying ? (
              <div className="absolute inset-0 flex items-center justify-center">
                {data.thumbnail && (
                  <img
                    src={data.thumbnail}
                    alt={data.title}
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                )}
                <div className="absolute inset-0 bg-background/30 backdrop-blur-sm" />
                <button
                  onClick={() => setIsPlaying(true)}
                  className={`relative z-10 w-20 h-20 md:w-28 md:h-28 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-2xl ${
                    isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                  }`}
                >
                  <Play className="w-10 h-10 md:w-14 md:h-14 text-primary-foreground fill-current ml-1" />
                </button>
              </div>
            ) : (
              <video
                src={data.mediaUrl}
                controls
                autoPlay
                className="absolute inset-0 w-full h-full object-contain animate-in fade-in duration-300"
                onEnded={() => setIsPlaying(false)}
              />
            )
          ) : (
            // Image Preview with Swipe
            <div
              className={`relative w-full h-full ${isMultipleImages ? 'cursor-grab active:cursor-grabbing' : ''}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {isMultipleImages ? (
                // Swipeable gallery
                <div 
                  className="flex h-full select-none will-change-transform"
                  style={{ 
                    transform: `translateX(${currentTranslate}%)`,
                    transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                  }}
                >
                  {data.mediaUrls!.map((url, index) => (
                    <div 
                      key={index} 
                      className="min-w-full h-full flex items-center justify-center flex-shrink-0"
                    >
                      <img
                        src={url}
                        alt={`${data.title} - ${index + 1}`}
                        className="max-w-full max-h-full object-contain pointer-events-none select-none"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                // Single image
                <img
                  src={data.mediaUrls?.[0] || data.mediaUrl}
                  alt={data.title}
                  className="w-full h-full object-contain"
                />
              )}
              
              {/* Swipe indicator dots */}
              {isMultipleImages && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/60 backdrop-blur-sm rounded-full px-3 py-2">
                  {data.mediaUrls!.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentImageIndex 
                          ? 'bg-primary w-6' 
                          : 'bg-foreground/40 hover:bg-foreground/60'
                      }`}
                    />
                  ))}
                </div>
              )}
              
              {/* Swipe hint */}
              {isMultipleImages && (
                <div className={`absolute top-4 left-1/2 -translate-x-1/2 text-xs text-foreground/70 bg-background/60 backdrop-blur-sm rounded-full px-3 py-1.5 transition-opacity duration-500 ${
                  currentImageIndex === 0 ? 'opacity-100' : 'opacity-0'
                }`}>
                  Geser untuk melihat foto lainnya
                </div>
              )}
            </div>
          )}
        </div>

        {/* Download Buttons - STAY AT BOTTOM */}
        <div className={`p-4 md:p-6 transition-all duration-500 delay-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          {isMultipleImages ? (
            <div className="space-y-3">
              <Button
                onClick={() => onDownload(data.mediaUrls![currentImageIndex], currentImageIndex)}
                disabled={isDownloading}
                className="w-full h-12 md:h-14 text-base md:text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all hover:scale-[1.02]"
              >
                <Download className="w-5 h-5 md:w-6 md:h-6 mr-2" />
                {isDownloading ? 'Sedang Mengunduh...' : `Download Foto ${currentImageIndex + 1}`}
              </Button>
              <Button
                onClick={() => onDownload(undefined, -1)}
                disabled={isDownloading}
                variant="outline"
                className="w-full h-12 text-base font-semibold rounded-xl border-primary text-primary hover:bg-primary/10"
              >
                <Download className="w-5 h-5 mr-2" />
                Download Semua Foto ({data.mediaUrls?.length})
              </Button>
            </div>
          ) : data.type === 'video' ? (
            <div className="space-y-3">
              {/* Download Without Watermark */}
              <Button
                onClick={() => onDownload(undefined, undefined, false)}
                disabled={isDownloading}
                className="w-full h-12 md:h-14 text-base md:text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all hover:scale-[1.02]"
              >
                <DropletOff className="w-5 h-5 md:w-6 md:h-6 mr-2" />
                {isDownloading ? 'Sedang Mengunduh...' : 'Download Tanpa Watermark'}
              </Button>
              {/* Download With Watermark */}
              {data.mediaUrlWatermark && (
                <Button
                  onClick={() => onDownload(undefined, undefined, true)}
                  disabled={isDownloading}
                  variant="outline"
                  className="w-full h-12 text-base font-semibold rounded-xl border-muted-foreground/30 text-muted-foreground hover:bg-muted/50"
                >
                  <Droplet className="w-5 h-5 mr-2" />
                  Download Dengan Watermark
                </Button>
              )}
            </div>
          ) : (
            <Button
              onClick={() => onDownload()}
              disabled={isDownloading}
              className="w-full h-12 md:h-14 text-base md:text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all hover:scale-[1.02]"
            >
              <Download className="w-5 h-5 md:w-6 md:h-6 mr-2" />
              {isDownloading ? 'Sedang Mengunduh...' : 'Download Foto HD'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
