"use client"

import { useCallback, useRef, useState } from "react"
import { Upload, FileBox, X, Loader2 } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { loadModel } from "@/lib/formats/model-loader"
import { cn } from "@/lib/utils"

const ACCEPTED_MODEL_EXTENSIONS = [".obj", ".fbx", ".gltf", ".glb"]
const ACCEPTED_EXTRA_EXTENSIONS = [".mtl", ".bin", ".png", ".jpg", ".jpeg", ".tga", ".dds"]

function isModelFile(name: string): boolean {
  const ext = name.substring(name.lastIndexOf(".")).toLowerCase()
  return ACCEPTED_MODEL_EXTENSIONS.includes(ext)
}

export function ModelUpload() {
  const { setModelFile, setParsedModel, setIsLoading, setLoadError, isLoading, loadError, modelFile, modelStats } = useAppStore()
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files)
      const modelFile = fileArray.find((f) => isModelFile(f.name))
      if (!modelFile) {
        setLoadError("No supported model file found. Accepted formats: OBJ, FBX, GLTF, GLB")
        return
      }

      const additionalFiles = fileArray.filter((f) => f !== modelFile)

      setModelFile(modelFile, additionalFiles)
      setIsLoading(true)
      setLoadError(null)

      try {
        const parsed = await loadModel(modelFile, additionalFiles)
        setParsedModel(parsed)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to parse model"
        setLoadError(message)
      }
    },
    [setModelFile, setParsedModel, setIsLoading, setLoadError]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files)
      }
    },
    [handleFiles]
  )

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const onClick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFiles(e.target.files)
      }
    },
    [handleFiles]
  )

  const resetModel = useCallback(() => {
    useAppStore.getState().reset()
    if (inputRef.current) inputRef.current.value = ""
  }, [])

  // If model is loaded, show stats
  if (modelFile && modelStats && !isLoading) {
    return (
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileBox className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm font-medium truncate">{modelFile.name}</span>
          </div>
          <button
            onClick={resetModel}
            className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Remove model"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Vertices</span>
          <span className="text-foreground font-mono">{modelStats.vertices.toLocaleString()}</span>
          <span>Faces</span>
          <span className="text-foreground font-mono">{modelStats.faces.toLocaleString()}</span>
          <span>Meshes</span>
          <span className="text-foreground font-mono">{modelStats.meshes}</span>
          <span>Materials</span>
          <span className="text-foreground font-mono">{modelStats.materials}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-3">
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onClick()
        }}
        className={cn(
          "relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 cursor-pointer transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-muted-foreground/50 hover:bg-secondary/30",
          isLoading && "pointer-events-none opacity-60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={[...ACCEPTED_MODEL_EXTENSIONS, ...ACCEPTED_EXTRA_EXTENSIONS].join(",")}
          multiple
          onChange={onInputChange}
          className="sr-only"
          aria-label="Upload 3D model file"
        />
        {isLoading ? (
          <>
            <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
            <span className="text-sm text-muted-foreground">Loading model...</span>
          </>
        ) : (
          <>
            <Upload className="h-8 w-8 text-muted-foreground" />
            <div className="text-center">
              <p className="text-sm text-foreground">Drop model here or click to browse</p>
              <p className="text-xs text-muted-foreground mt-1">OBJ, FBX, GLTF, GLB</p>
            </div>
          </>
        )}
      </div>
      {loadError && (
        <p className="mt-2 text-xs text-destructive">{loadError}</p>
      )}
    </div>
  )
}
