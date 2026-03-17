'use client'

import { useState } from 'react'
import { UrlForm } from '@/components/url-form'
import { VideoPreview } from '@/components/video-preview'
import { Features } from '@/components/features'
import { HowToUse } from '@/components/how-to-use'
import { Download, Sparkles, Code } from 'lucide-react'
import { LoadingScreen } from '@/components/loading-screen'
import { ThemeToggle } from '@/components/theme-toggle'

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

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)
  const [mediaData, setMediaData] = useState<MediaData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleSubmit = async (url: string) => {
    setIsLoading(true)
    setError(null)
    setMediaData(null)

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch media')
      }

      setMediaData(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (url?: string, index?: number, withWatermark?: boolean) => {
    if (!mediaData) return

    setIsDownloading(true)
    
    try {
      // If downloading all images
      if (index === -1 && mediaData.mediaUrls && mediaData.mediaUrls.length > 0) {
        for (let i = 0; i < mediaData.mediaUrls.length; i++) {
          await downloadSingleFile(mediaData.mediaUrls[i], mediaData.type === 'images' ? 'image' : 'video', i + 1)
          // Small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 500))
        }
      } else {
        // Single download - check for watermark option
        let downloadUrl = url || mediaData.mediaUrl
        if (withWatermark && mediaData.mediaUrlWatermark) {
          downloadUrl = mediaData.mediaUrlWatermark
        }
        await downloadSingleFile(downloadUrl, mediaData.type === 'video' ? 'video' : 'image', index)
      }
    } catch (err) {
      console.error('Download error:', err)
      setError('Gagal mengunduh media. Silakan coba lagi.')
    } finally {
      setIsDownloading(false)
    }
  }

  const downloadSingleFile = async (url: string, type: 'video' | 'image', index?: number) => {
    try {
      // Use proxy API for download
      const proxyUrl = `/api/download?url=${encodeURIComponent(url)}&type=${type}`
      
      const response = await fetch(proxyUrl)
      
      if (!response.ok) {
        throw new Error('Download failed')
      }
      
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      
      const extension = type === 'video' ? 'mp4' : 'jpg'
      const suffix = index !== undefined ? `_${index}` : ''
      a.download = `${mediaData?.platform || 'download'}_${mediaData?.author || 'media'}${suffix}_${Date.now()}.${extension}`
      
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(blobUrl)
      document.body.removeChild(a)
    } catch (err) {
      // Fallback: try direct download
      try {
        const a = document.createElement('a')
        a.href = url
        a.download = `download_${Date.now()}.${type === 'video' ? 'mp4' : 'jpg'}`
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } catch {
        throw new Error('Download failed')
      }
    }
  }

  return (
    <>
      <LoadingScreen />
      <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Download className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl text-foreground">Cep76save</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="hidden sm:inline">Free & Unlimited</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20">
              <Code className="w-3 h-3 text-accent" />
              <span className="text-xs font-medium text-accent">&copy;By-CepStore</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            100% Gratis & Tanpa Watermark
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground text-balance max-w-4xl mx-auto leading-tight">
            Download Video & Foto dari
            <span className="text-primary block md:inline"> Semua Platform</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Download video TikTok, foto TikTok, video Instagram, video Facebook, dan video YouTube 
            dengan kualitas HD tanpa watermark. Cepat, mudah, dan gratis!
          </p>

          {/* URL Form */}
          <div className="pt-4 md:pt-6">
            <UrlForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>

          {/* Error Message */}
          {error && (
            <div className="max-w-xl mx-auto p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Media Preview Section - Full Width */}
      {mediaData && (
        <section className="px-4 pb-12 md:pb-16">
          <div className="container mx-auto">
            <VideoPreview 
              data={mediaData} 
              onDownload={handleDownload}
              isDownloading={isDownloading}
            />
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-12 md:py-16 px-4 border-t border-border bg-card/30">
        <div className="container mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xl md:text-2xl font-bold text-foreground">Kenapa Pilih Cep76save?</h2>
            <p className="text-muted-foreground text-sm md:text-base">
              Fitur lengkap untuk download media dari berbagai platform
            </p>
          </div>
          <Features />
        </div>
      </section>

      {/* How to Use Section */}
      <section className="py-12 md:py-16 px-4">
        <div className="container mx-auto">
          <HowToUse />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="container mx-auto text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Download className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Cep76save</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Cep76save adalah layanan gratis untuk download video dan foto dari TikTok, Instagram, Facebook, dan YouTube. 
            Kami tidak menyimpan media apapun di server kami.
          </p>
          <div className="pt-4 border-t border-border mt-4">
            <div className="flex items-center justify-center gap-2">
              <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
                <Code className="w-3 h-3 text-accent-foreground" />
              </div>
              <span className="text-sm font-semibold text-foreground">
                &copy;By-CepStore
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              All rights reserved. Not affiliated with TikTok, Instagram, Facebook, or YouTube.
            </p>
          </div>
        </div>
      </footer>
    </main>
    </>
  )
}
