import { Copy, Search, Download } from 'lucide-react'

const steps = [
  {
    icon: Copy,
    step: '1',
    title: 'Copy Link',
    description: 'Buka aplikasi TikTok/Instagram/Facebook/YouTube, pilih video atau foto yang ingin didownload, lalu tap "Share" dan "Copy Link"'
  },
  {
    icon: Search,
    step: '2',
    title: 'Paste Link',
    description: 'Paste link yang sudah dicopy ke kolom input di atas, lalu klik tombol "Download"'
  },
  {
    icon: Download,
    step: '3',
    title: 'Download',
    description: 'Tunggu beberapa detik hingga media muncul, lalu klik tombol download untuk menyimpan ke device kamu'
  }
]

export function HowToUse() {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-xl md:text-2xl font-bold text-center text-foreground mb-8">
        Cara Download Video & Foto
      </h2>
      <div className="grid md:grid-cols-3 gap-4 md:gap-6">
        {steps.map((item, index) => (
          <div
            key={index}
            className="relative p-5 md:p-6 rounded-xl bg-card border border-border"
          >
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
              {item.step}
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <item.icon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-base md:text-lg text-foreground mb-2">{item.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
