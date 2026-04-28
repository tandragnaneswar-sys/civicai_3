import * as React from "react"
import { cn } from "../../lib/utils"
import { UploadCloud, File as FileIcon, X, CheckCircle2, AlertCircle } from "lucide-react"
import { uploadFile } from "../../lib/cloudinary"
import type { CloudinaryUploadResult } from "../../lib/cloudinary"

export interface FileQueueItem {
  id: string
  file: File
  status: "queued" | "uploading" | "success" | "error"
  progress: number
  error?: string
  result?: CloudinaryUploadResult
}

export interface DropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  folder?: string
  onChange?: (queue: FileQueueItem[]) => void
}

export function Dropzone({ className, folder = "general", onChange, ...props }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = React.useState(false)
  const [queue, setQueue] = React.useState<FileQueueItem[]>([])
  const inputRef = React.useRef<HTMLInputElement>(null)

  const processFiles = (files: File[]) => {
    const newItems: FileQueueItem[] = files.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      status: "queued",
      progress: 0,
    }))

    setQueue((prev) => {
      const updated = [...prev, ...newItems]
      onChange?.(updated)
      return updated
    })

    newItems.forEach((item) => {
      startUpload(item.id, item.file)
    })
  }

  const startUpload = async (id: string, file: File) => {
    setQueue((prev) => prev.map((q): FileQueueItem => q.id === id ? { ...q, status: "uploading" } : q))
    
    try {
      const result = await uploadFile(file, folder, (progress) => {
        setQueue((prev) => {
          const updated = prev.map((q): FileQueueItem => q.id === id ? { ...q, progress } : q)
          onChange?.(updated)
          return updated
        })
      })

      setQueue((prev) => {
        const updated = prev.map((q): FileQueueItem => q.id === id ? { ...q, status: "success", progress: 100, result } : q)
        onChange?.(updated)
        return updated
      })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Upload failed"
      setQueue((prev) => {
        const updated = prev.map((q): FileQueueItem => q.id === id ? { ...q, status: "error", error: message } : q)
        onChange?.(updated)
        return updated
      })
    }
  }

  const handleRemoveFile = (id: string) => {
    setQueue((prev) => {
      const updated = prev.filter((q) => q.id !== id)
      onChange?.(updated)
      return updated
    })
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files))
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files))
    }
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <div
        className={cn(
          "relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors",
          isDragActive ? "border-data-blue bg-data-blue/5" : "border-border bg-surface hover:bg-surface-elevated"
        )}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            inputRef.current?.click()
          }
        }}
        tabIndex={0}
        role="button"
        aria-label="Upload files"
      >
        <input
          type="file"
          className="hidden"
          ref={inputRef}
          onChange={handleChange}
          multiple
        />
        <UploadCloud className={cn("mb-4 h-10 w-10", isDragActive ? "text-data-blue" : "text-text-secondary")} />
        <p className="mb-1 text-sm font-medium text-text-primary">
          Click to upload or drag and drop
        </p>
        <p className="text-xs text-text-secondary">
          Images, PDFs, or Audio (max. 10MB)
        </p>
      </div>

      {queue.length > 0 && (
        <div className="mt-4 space-y-3">
          {queue.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border border-border bg-surface p-3 shadow-sm">
              <div className="flex items-center space-x-3 overflow-hidden">
                <FileIcon className="h-6 w-6 shrink-0 text-data-blue" />
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium text-text-primary">{item.file.name}</span>
                  <span className="text-xs text-text-secondary">{(item.file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {item.status === "uploading" && (
                  <div className="w-24">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div 
                        className="h-full bg-data-blue transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                )}
                {item.status === "success" && <CheckCircle2 className="h-5 w-5 text-active-green" />}
                {item.status === "error" && (
                  <span title={item.error}>
                    <AlertCircle className="h-5 w-5 text-urgent-red" />
                  </span>
                )}
                
                <button 
                  onClick={(e) => { e.stopPropagation(); handleRemoveFile(item.id); }}
                  className="rounded p-1 text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
