"use client"

import type React from "react"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, Upload, X, Plus } from "lucide-react"
import { uploadVideo } from "@/lib/actions"
import { useState } from "react"
import Link from "next/link"

interface Category {
  id: string
  name: string
  slug: string
}

interface VideoUploadFormProps {
  categories: Category[]
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 text-lg rounded-lg h-12"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Uploading...
        </>
      ) : (
        <>
          <Upload className="mr-2 h-5 w-5" />
          Upload Video
        </>
      )}
    </Button>
  )
}

export default function VideoUploadForm({ categories }: VideoUploadFormProps) {
  const [state, formAction] = useActionState(uploadVideo, null)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [minutes, setMinutes] = useState("")
  const [seconds, setSeconds] = useState("")

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim()) && tags.length < 10) {
      setTags([...tags, tagInput.trim()])
      setTagInput("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addTag()
    }
  }

  const totalDuration = (Number.parseInt(minutes) || 0) * 60 + (Number.parseInt(seconds) || 0)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Link */}
      <div>
        <Link href="/" className="text-primary hover:text-primary/80 font-medium">
          ← Back to Home
        </Link>
      </div>

      {/* Upload Form Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-2xl text-card-foreground">Upload Video via Embed Code</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            {/* Hidden fields */}
            <input type="hidden" name="tags" value={JSON.stringify(tags)} />
            <input type="hidden" name="category_id" value={selectedCategory} />
            <input type="hidden" name="duration" value={totalDuration.toString()} />

            {state?.error && (
              <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg text-sm">
                {state.error}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg text-sm">
                {state.success}
              </div>
            )}

            {/* Title */}
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium text-card-foreground">
                Video Title *
              </label>
              <Input
                id="title"
                name="title"
                type="text"
                placeholder="Enter a catchy title for your video"
                required
                maxLength={255}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="thumbnail" className="block text-sm font-medium text-card-foreground">
                Thumbnail Image *
              </label>
              <Input
                id="thumbnail"
                name="thumbnail"
                type="file"
                accept="image/*"
                required
                className="bg-input border-border text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              <p className="text-xs text-muted-foreground">Upload a thumbnail image for your video (JPG, PNG, GIF)</p>
            </div>

            {/* Embed Code */}
            <div className="space-y-2">
              <label htmlFor="embed_url" className="block text-sm font-medium text-card-foreground">
                Video Embed Code/URL *
              </label>
              <Input
                id="embed_url"
                name="embed_url"
                type="url"
                placeholder="https://www.youtube.com/embed/... or https://player.vimeo.com/video/..."
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
              />
              <p className="text-xs text-muted-foreground">
                Paste the embed URL from YouTube, Vimeo, or other video platforms
              </p>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-card-foreground">Category *</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory} required>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-card-foreground">Tags</label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Add a tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                />
                <Button type="button" onClick={addTag} variant="outline" size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground">Add up to 10 tags to help people find your video</p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-card-foreground">Duration *</label>
              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="0"
                    min="0"
                    max="59"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Minutes</p>
                </div>
                <span className="text-card-foreground font-medium">:</span>
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="0"
                    min="0"
                    max="59"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Seconds</p>
                </div>
              </div>
              {totalDuration > 0 && (
                <p className="text-xs text-muted-foreground">
                  Total duration: {Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, "0")} (
                  {totalDuration} seconds)
                </p>
              )}
            </div>

            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg text-card-foreground">Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Only upload content you own or have permission to share</p>
          <p>• Use descriptive titles and tags to help others find your content</p>
          <p>• Ensure your embed URLs are from trusted video platforms</p>
          <p>• Provide accurate duration and appropriate thumbnails</p>
          <p>• Choose the most relevant category for better discoverability</p>
        </CardContent>
      </Card>
    </div>
  )
}
