'use client'

import { useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Music, CheckCircle, AlertCircle } from 'lucide-react'
import { cn, getAudioDuration } from '@/lib/utils'
import type { Song } from '@/types'

interface UploadModalProps {
  onClose: () => void
  onSuccess: (song: Song) => void
}

interface UploadFile {
  file: File
  status: 'idle' | 'uploading' | 'done' | 'error'
  progress: number
  error?: string
}

export function UploadModal({ onClose, onSuccess }: UploadModalProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const addFiles = (files: FileList | File[]) => {
    const mp3Files = Array.from(files).filter(
      (f) => f.type === 'audio/mpeg' || f.name.endsWith('.mp3')
    )
    setUploadFiles((prev) => [
      ...prev,
      ...mp3Files.map((f) => ({ file: f, status: 'idle' as const, progress: 0 })),
    ])
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    addFiles(e.dataTransfer.files)
  }, [])

  const uploadFile = async (uploadFile: UploadFile, index: number) => {
    const { file } = uploadFile

    setUploadFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, status: 'uploading', progress: 0 } : f))
    )

    try {
      // Get duration
      const duration = await getAudioDuration(file)

      // Upload to Supabase Storage
      const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const { data: storageData, error: storageError } = await supabase.storage
        .from('songs')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (storageError) throw storageError

      setUploadFiles((prev) =>
        prev.map((f, i) => (i === index ? { ...f, progress: 70 } : f))
      )

      // Get public URL
      const { data: { publicUrl } } = supabase.storage.from('songs').getPublicUrl(fileName)

      // Insert into DB
      const title = file.name.replace(/\.mp3$/i, '').replace(/_/g, ' ').replace(/-/g, ' ')
      const { data: song, error: dbError } = await supabase
        .from('songs')
        .insert({ title, file_url: publicUrl, duration })
        .select()
        .single()

      if (dbError) throw dbError

      setUploadFiles((prev) =>
        prev.map((f, i) => (i === index ? { ...f, status: 'done', progress: 100 } : f))
      )

      onSuccess(song)
    } catch (err: any) {
      setUploadFiles((prev) =>
        prev.map((f, i) =>
          i === index ? { ...f, status: 'error', error: err.message ?? 'Upload failed' } : f
        )
      )
    }
  }

  const uploadAll = async () => {
    const idleFiles = uploadFiles
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f.status === 'idle')

    for (const { f, i } of idleFiles) {
      await uploadFile(f, i)
    }
  }

  const removeFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const hasIdle = uploadFiles.some((f) => f.status === 'idle')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(var(--border))]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-[hsl(var(--foreground))]">Upload Songs</h2>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">MP3 files only</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[hsl(var(--accent))] flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all',
              isDragging
                ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5'
                : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--accent))]'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,audio/mpeg"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
            <div className="w-12 h-12 rounded-2xl bg-[hsl(var(--muted))] flex items-center justify-center mx-auto mb-3">
              <Music className="w-6 h-6 text-[hsl(var(--muted-foreground))]" />
            </div>
            <p className="font-medium text-sm text-[hsl(var(--foreground))]">
              {isDragging ? 'Drop your MP3 files here' : 'Drag & drop MP3 files'}
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">or click to browse</p>
          </div>

          {/* File list */}
          {uploadFiles.length > 0 && (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {uploadFiles.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(var(--muted))]/50"
                >
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                    f.status === 'done' ? 'bg-green-500/15' :
                    f.status === 'error' ? 'bg-red-500/15' :
                    'bg-[hsl(var(--primary))]/10'
                  )}>
                    {f.status === 'done' ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : f.status === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    ) : (
                      <Music className="w-4 h-4 text-[hsl(var(--primary))]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{f.file.name}</p>
                    {f.status === 'uploading' && (
                      <div className="mt-1 h-1 bg-[hsl(var(--border))] rounded-full overflow-hidden">
                        <div
                          className="h-full gradient-primary rounded-full transition-all duration-300"
                          style={{ width: `${f.progress}%` }}
                        />
                      </div>
                    )}
                    {f.status === 'error' && (
                      <p className="text-xs text-red-400">{f.error}</p>
                    )}
                    {f.status === 'done' && (
                      <p className="text-xs text-green-400">Uploaded successfully</p>
                    )}
                  </div>

                  {f.status === 'idle' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFile(i) }}
                      className="w-6 h-6 rounded flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-red-400 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[hsl(var(--border))] text-sm text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] transition-all"
            >
              Cancel
            </button>
            {hasIdle && (
              <button
                onClick={uploadAll}
                className="flex-1 py-2.5 px-4 rounded-xl gradient-primary text-white text-sm font-medium hover:opacity-90 transition-all"
              >
                Upload {uploadFiles.filter(f => f.status === 'idle').length} File{uploadFiles.filter(f => f.status === 'idle').length !== 1 ? 's' : ''}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
