import { NextRequest, NextResponse } from 'next/server'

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
  mediaUrlWatermark?: string // Video with watermark
  mediaUrls?: string[] // For multiple images
  musicTitle?: string
  likes: string
  comments: string
  shares: string
  plays: string
  duration?: string
}

function detectPlatform(url: string): Platform | null {
  if (url.includes('tiktok.com') || url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) {
    return 'tiktok'
  }
  if (url.includes('instagram.com') || url.includes('instagr.am')) {
    return 'instagram'
  }
  if (url.includes('facebook.com') || url.includes('fb.watch') || url.includes('fb.com')) {
    return 'facebook'
  }
  if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('youtube-nocookie.com')) {
    return 'youtube'
  }
  return null
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

async function getTikTokData(url: string): Promise<MediaData | null> {
  try {
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`
    
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch video data')
    }
    
    const data = await response.json()
    
    if (data.code !== 0 || !data.data) {
      throw new Error('Invalid response from API')
    }
    
    const videoData = data.data
    
    // Check if it's images (slideshow)
    if (videoData.images && videoData.images.length > 0) {
      return {
        platform: 'tiktok',
        type: 'images',
        title: videoData.title || 'TikTok Images',
        thumbnail: videoData.images[0] || videoData.cover || '',
        author: videoData.author?.nickname || 'Unknown',
        authorAvatar: videoData.author?.avatar || '',
        mediaUrl: videoData.images[0] || '',
        mediaUrls: videoData.images,
        musicTitle: videoData.music_info?.title || 'Original Sound',
        likes: formatNumber(videoData.digg_count || 0),
        comments: formatNumber(videoData.comment_count || 0),
        shares: formatNumber(videoData.share_count || 0),
        plays: formatNumber(videoData.play_count || 0),
      }
    }
    
    return {
      platform: 'tiktok',
      type: 'video',
      title: videoData.title || 'TikTok Video',
      thumbnail: videoData.cover || videoData.origin_cover || '',
      author: videoData.author?.nickname || 'Unknown',
      authorAvatar: videoData.author?.avatar || '',
      mediaUrl: videoData.play || videoData.hdplay || '',
      mediaUrlWatermark: videoData.wmplay || '',
      musicTitle: videoData.music_info?.title || 'Original Sound',
      likes: formatNumber(videoData.digg_count || 0),
      comments: formatNumber(videoData.comment_count || 0),
      shares: formatNumber(videoData.share_count || 0),
      plays: formatNumber(videoData.play_count || 0),
    }
  } catch (error) {
    console.error('Error fetching TikTok data:', error)
    return null
  }
}

async function getInstagramData(url: string): Promise<MediaData | null> {
  try {
    // Use a public API for Instagram
    const apiUrl = `https://api.saveig.app/api/v1/media?url=${encodeURIComponent(url)}`
    
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      // Try alternative API
      return await getInstagramDataAlt(url)
    }
    
    const data = await response.json()
    
    if (!data || data.error) {
      return await getInstagramDataAlt(url)
    }

    const mediaItems = data.media || data.items || []
    const isVideo = mediaItems.some((m: { type: string }) => m.type === 'video')
    
    return {
      platform: 'instagram',
      type: isVideo ? 'video' : (mediaItems.length > 1 ? 'images' : 'image'),
      title: data.caption || data.title || 'Instagram Post',
      thumbnail: data.thumbnail || mediaItems[0]?.thumbnail || '',
      author: data.username || data.owner?.username || 'Unknown',
      authorAvatar: data.profile_pic || data.owner?.profile_pic_url || '',
      mediaUrl: mediaItems[0]?.url || '',
      mediaUrls: mediaItems.map((m: { url: string }) => m.url),
      likes: formatNumber(data.like_count || data.likes || 0),
      comments: formatNumber(data.comment_count || data.comments || 0),
      shares: '0',
      plays: formatNumber(data.view_count || data.views || 0),
    }
  } catch (error) {
    console.error('Error fetching Instagram data:', error)
    return await getInstagramDataAlt(url)
  }
}

async function getInstagramDataAlt(url: string): Promise<MediaData | null> {
  try {
    const apiUrl = `https://www.saveig.app/api/ajaxSearch`
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: `q=${encodeURIComponent(url)}&t=media&lang=en`
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch Instagram data')
    }
    
    const data = await response.json()
    
    if (!data || data.status !== 'ok') {
      throw new Error('Invalid response')
    }

    // Parse the HTML response to extract video/image URLs
    const html = data.data || ''
    const videoMatch = html.match(/href="([^"]*)"[^>]*download/gi)
    const urls: string[] = []
    
    if (videoMatch) {
      videoMatch.forEach((match: string) => {
        const urlMatch = match.match(/href="([^"]*)"/)
        if (urlMatch && urlMatch[1]) {
          urls.push(urlMatch[1])
        }
      })
    }

    const isVideo = urls.some(u => u.includes('.mp4') || u.includes('video'))
    
    return {
      platform: 'instagram',
      type: isVideo ? 'video' : (urls.length > 1 ? 'images' : 'image'),
      title: 'Instagram Post',
      thumbnail: '',
      author: 'Instagram User',
      authorAvatar: '',
      mediaUrl: urls[0] || '',
      mediaUrls: urls,
      likes: '0',
      comments: '0',
      shares: '0',
      plays: '0',
    }
  } catch (error) {
    console.error('Error fetching Instagram data (alt):', error)
    return null
  }
}

async function getFacebookData(url: string): Promise<MediaData | null> {
  try {
    // Use a public API for Facebook
    const apiUrl = `https://api.savefrom.vip/api/fb?url=${encodeURIComponent(url)}`
    
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      return await getFacebookDataAlt(url)
    }
    
    const data = await response.json()
    
    if (!data || data.error) {
      return await getFacebookDataAlt(url)
    }

    return {
      platform: 'facebook',
      type: 'video',
      title: data.title || 'Facebook Video',
      thumbnail: data.thumbnail || data.thumb || '',
      author: data.author || data.name || 'Facebook User',
      authorAvatar: '',
      mediaUrl: data.hd || data.sd || data.url || '',
      likes: formatNumber(data.likes || 0),
      comments: formatNumber(data.comments || 0),
      shares: formatNumber(data.shares || 0),
      plays: formatNumber(data.views || 0),
      duration: data.duration || '',
    }
  } catch (error) {
    console.error('Error fetching Facebook data:', error)
    return await getFacebookDataAlt(url)
  }
}

async function getFacebookDataAlt(url: string): Promise<MediaData | null> {
  try {
    const apiUrl = 'https://getmyfb.com/process'
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: `id=${encodeURIComponent(url)}&locale=en`
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch Facebook data')
    }
    
    const html = await response.text()
    
    // Parse video URL from response
    const hdMatch = html.match(/href="([^"]*)"[^>]*>HD/i)
    const sdMatch = html.match(/href="([^"]*)"[^>]*>SD/i)
    const titleMatch = html.match(/<h4[^>]*>([^<]*)<\/h4>/i)
    
    const videoUrl = hdMatch?.[1] || sdMatch?.[1] || ''
    
    return {
      platform: 'facebook',
      type: 'video',
      title: titleMatch?.[1] || 'Facebook Video',
      thumbnail: '',
      author: 'Facebook User',
      authorAvatar: '',
      mediaUrl: videoUrl,
      likes: '0',
      comments: '0',
      shares: '0',
      plays: '0',
    }
  } catch (error) {
    console.error('Error fetching Facebook data (alt):', error)
    return null
  }
}

async function getYouTubeData(url: string): Promise<MediaData | null> {
  try {
    // Extract video ID
    let videoId = ''
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([^&\n?#]+)/,
      /youtube\.com\/shorts\/([^&\n?#]+)/
    ]
    
    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) {
        videoId = match[1]
        break
      }
    }
    
    if (!videoId) {
      throw new Error('Could not extract video ID')
    }

    // Use yt-dlp compatible API
    const apiUrl = `https://api.vevioz.com/api/button/videos?url=${encodeURIComponent(url)}`
    
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      return await getYouTubeDataAlt(url, videoId)
    }
    
    const data = await response.json()
    
    if (!data || data.error) {
      return await getYouTubeDataAlt(url, videoId)
    }

    return {
      platform: 'youtube',
      type: 'video',
      title: data.title || 'YouTube Video',
      thumbnail: data.thumbnail || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      author: data.author || data.channel || 'YouTube Channel',
      authorAvatar: '',
      mediaUrl: data.url || data.links?.[0]?.url || '',
      likes: formatNumber(data.likes || 0),
      comments: formatNumber(data.comments || 0),
      shares: '0',
      plays: formatNumber(data.views || 0),
      duration: data.duration || '',
    }
  } catch (error) {
    console.error('Error fetching YouTube data:', error)
    
    // Extract video ID for fallback
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([^&\n?#]+)/)
    const videoId = match?.[1] || ''
    
    return await getYouTubeDataAlt(url, videoId)
  }
}

async function getYouTubeDataAlt(url: string, videoId: string): Promise<MediaData | null> {
  try {
    const apiUrl = `https://www.y2mate.com/mates/analyzeV2/ajax`
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: `k_query=${encodeURIComponent(url)}&k_page=home&hl=en&q_auto=1`
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch YouTube data')
    }
    
    const data = await response.json()
    
    if (!data || data.status !== 'ok') {
      throw new Error('Invalid response')
    }

    // Get the best quality video link
    const links = data.links?.mp4 || {}
    const qualities = ['1080', '720', '480', '360']
    let videoUrl = ''
    
    for (const q of qualities) {
      if (links[q]) {
        videoUrl = links[q].k
        break
      }
    }

    return {
      platform: 'youtube',
      type: 'video',
      title: data.title || 'YouTube Video',
      thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      author: data.a || 'YouTube Channel',
      authorAvatar: '',
      mediaUrl: videoUrl,
      likes: '0',
      comments: '0',
      shares: '0',
      plays: '0',
      duration: data.t || '',
    }
  } catch (error) {
    console.error('Error fetching YouTube data (alt):', error)
    
    // Return basic info with thumbnail
    return {
      platform: 'youtube',
      type: 'video',
      title: 'YouTube Video',
      thumbnail: videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '',
      author: 'YouTube Channel',
      authorAvatar: '',
      mediaUrl: '',
      likes: '0',
      comments: '0',
      shares: '0',
      plays: '0',
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    
    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      )
    }
    
    const platform = detectPlatform(url)
    
    if (!platform) {
      return NextResponse.json(
        { error: 'Platform tidak didukung. Silakan masukkan URL dari TikTok, Instagram, Facebook, atau YouTube.' },
        { status: 400 }
      )
    }
    
    let mediaData: MediaData | null = null
    
    switch (platform) {
      case 'tiktok':
        mediaData = await getTikTokData(url)
        break
      case 'instagram':
        mediaData = await getInstagramData(url)
        break
      case 'facebook':
        mediaData = await getFacebookData(url)
        break
      case 'youtube':
        mediaData = await getYouTubeData(url)
        break
    }
    
    if (!mediaData || (!mediaData.mediaUrl && (!mediaData.mediaUrls || mediaData.mediaUrls.length === 0))) {
      return NextResponse.json(
        { error: 'Tidak dapat mengambil media. Pastikan URL valid dan coba lagi.' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ data: mediaData })
  } catch (error) {
    console.error('Error processing request:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses permintaan' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mediaUrl = searchParams.get('url')
  const type = searchParams.get('type') || 'video'
  
  if (!mediaUrl) {
    return NextResponse.json({ error: 'Media URL is required' }, { status: 400 })
  }
  
  try {
    const response = await fetch(mediaUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.tiktok.com/'
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch media')
    }
    
    const buffer = await response.arrayBuffer()
    
    const contentType = type === 'image' ? 'image/jpeg' : 'video/mp4'
    const extension = type === 'image' ? 'jpg' : 'mp4'
    const filename = `download_${Date.now()}.${extension}`
    
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.byteLength.toString(),
      },
    })
  } catch (error) {
    console.error('Error downloading media:', error)
    return NextResponse.json(
      { error: 'Failed to download media' },
      { status: 500 }
    )
  }
}
