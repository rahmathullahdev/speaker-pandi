'use client'

import { Music2, Volume2 } from 'lucide-react'

interface AudioEnableScreenProps {
  shopName: string
  onEnable: () => void
}

export function AudioEnableScreen({ shopName, onEnable }: AudioEnableScreenProps) {
  return (
    <div className="min-h-screen bg-[hsl(var(--background))] bg-grid flex items-center justify-center overflow-hidden relative">
      {/* Background radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl" />
      </div>
      <div className="absolute top-0 left-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-700/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 text-center px-6 max-w-sm mx-auto">
        {/* Animated rings */}
        <div className="relative flex items-center justify-center mb-10">
          <div className="absolute w-32 h-32 rounded-full border border-purple-500/20 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute w-24 h-24 rounded-full border border-purple-500/30 animate-ping" style={{ animationDuration: '2s' }} />
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center shadow-2xl shadow-purple-500/40 animate-pulse-glow">
            <Music2 className="w-10 h-10 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[hsl(var(--foreground))] mb-2">
          Music Broadcast System
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">
          Connected to
        </p>
        <p className="text-xl font-semibold gradient-text mb-8">{shopName}</p>

        <div className="glass-card rounded-2xl p-6 mb-8 text-left space-y-2">
          <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wider font-medium mb-3">
            What happens next
          </p>
          {[
            'Audio playback will be unlocked',
            'Realtime broadcast listener connects',
            'Music plays when admin hits broadcast',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-[hsl(var(--primary))]/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-[hsl(var(--primary))] text-[10px] font-bold">{i + 1}</span>
              </div>
              <p className="text-sm text-[hsl(var(--foreground))]">{item}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onEnable}
          className="w-full py-4 px-8 rounded-2xl gradient-primary text-white font-semibold text-lg hover:opacity-90 hover:shadow-xl hover:shadow-purple-500/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3"
        >
          <Volume2 className="w-5 h-5" />
          Enable Audio Playback
        </button>

        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-4">
          This screen is required by browsers to allow audio autoplay
        </p>
      </div>
    </div>
  )
}
