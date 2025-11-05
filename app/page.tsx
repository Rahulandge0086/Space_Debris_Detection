"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

export default function UploadPage() {
  const [inputImage, setInputImage] = useState<string | null>(null)
  const [outputImage, setOutputImage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setInputImage(event.target?.result as string)
        setOutputImage(null)
        setError(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleProcessImage = async () => {
    if (!selectedFile) return

    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("image", selectedFile)

      // Send to your Next.js backend API route
      const response = await fetch("/api/process-image", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || "Failed to process image")
      }

      // Receive the processed image (from Colab via backend)
      const blob = await response.blob()
      const outputUrl = URL.createObjectURL(blob)
      setOutputImage(outputUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <main className="flex items-center justify-center min-h-screen bg-background p-4">
        <div className="w-full max-w-6xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Space Debries Detector</h1>
            <p className="text-muted-foreground">Upload an image to get started</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Card */}
            <Card className="p-6 shadow-sm flex flex-col">
              <h2 className="text-xl font-semibold text-foreground mb-4">Input Image</h2>
              <div className="flex-1 flex flex-col">
                {inputImage ? (
                  <div className="flex flex-col gap-4 flex-1">
                    <div className="relative bg-muted rounded-lg overflow-hidden flex-1 flex items-center justify-center">
                      <img
                        src={inputImage || "/placeholder.svg"}
                        alt="Input preview"
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                      Change Image
                    </Button>
                  </div>
                ) : (
                  <div
                    className="flex-1 border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="text-center">
                      <p className="text-muted-foreground mb-2">Click to upload or drag and drop</p>
                      <p className="text-sm text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                )}
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                  aria-label="Upload image"
                />
              </div>
            </Card>

            {/* Output Card */}
            <Card className="p-6 shadow-sm flex flex-col">
              <h2 className="text-xl font-semibold text-foreground mb-4">Output Image</h2>
              <div className="flex-1 flex flex-col">
                {isLoading ? (
                  <div className="space-y-3 flex-1">
                    <Skeleton className="w-full h-full rounded-lg" />
                  </div>
                ) : outputImage ? (
                  <div className="bg-muted rounded-lg overflow-hidden flex-1 flex items-center justify-center">
                    <img
                      src={outputImage || "/placeholder.svg"}
                      alt="Output result"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="bg-muted rounded-lg flex-1 flex items-center justify-center">
                    <p className="text-muted-foreground">Processed image will appear here</p>
                  </div>
                )}
                {error && <p className="text-destructive text-sm mt-3">{error}</p>}
              </div>
            </Card>
          </div>

          {inputImage && (
            <div className="mt-6 flex gap-3">
              <Button onClick={handleProcessImage} disabled={isLoading} className="flex-1" size="lg">
                {isLoading ? "Processing..." : "Process Image"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setInputImage(null)
                  setOutputImage(null)
                  setError(null)
                  setSelectedFile(null)
                  if (fileInputRef.current) fileInputRef.current.value = ""
                }}
                size="lg"
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </main>
    </>

  )
}
