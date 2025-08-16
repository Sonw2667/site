"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Eye, ThumbsUp, ThumbsDown, Share, Flag } from "lucide-react"

interface Video {
  id: string
  title: string
  description?: string
  embed_url: string
  thumbnail_url?: string
  duration?: number
  view_count: number
  like_count: number
  dislike_count: number
  created_at: string
  profiles: {
    username: string
    display_name?: string
    avatar_url?: string
  }
  categories?: {
    name: string
    slug: string
  }
}

interface VideoPlayerProps {
  video: Video
  showPlayer?: boolean
}

export default function VideoPlayer({ video, showPlayer = false }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(showPlayer)
  const [currentViews, setCurrentViews] = useState(video.view_count)

  const handlePlay = () => {
    setIsPlaying(true)
    // Increment view count
    setCurrentViews((prev) => prev + 1)
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return ""
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const getEmbedUrl = (url: string) => {
    // Ensure autoplay and other parameters for better UX
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      const separator = url.includes("?") ? "&" : "?"
      return `${url}${separator}autoplay=1&rel=0`
    }
    if (url.includes("vimeo.com")) {
      const separator = url.includes("?") ? "&" : "?"
      return `${url}${separator}autoplay=1`
    }
    return url
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      {/* Video Player / Thumbnail */}
      <div className="relative aspect-video bg-muted">
        {isPlaying ? (
          <iframe
            src={getEmbedUrl(video.embed_url)}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={video.title}
          />
        ) : (
          <div className="relative w-full h-full cursor-pointer group" onClick={handlePlay}>
            {video.thumbnail_url ? (
              <img
                src={video.thumbnail_url || "/placeholder.svg"}
                alt={video.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <Play className="h-16 w-16 text-muted-foreground" />
              </div>
            )}

            {/* Play Button Overlay */}
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/30 transition-colors">
              <div className="bg-primary/90 rounded-full p-4 group-hover:bg-primary transition-colors">
                <Play className="h-8 w-8 text-primary-foreground fill-current" />
              </div>
            </div>

            {/* Duration Badge */}
            {video.duration && (
              <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-sm">
                {formatDuration(video.duration)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Video Info */}
      <div className="p-4 space-y-3">
        {/* Title and Category */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-card-foreground line-clamp-2">{video.title}</h3>
          {video.categories && (
            <Badge variant="secondary" className="text-xs">
              {video.categories.name}
            </Badge>
          )}
        </div>

        {/* Creator Info */}
        <div className="flex items-center gap-3">
          {video.profiles.avatar_url ? (
            <img
              src={video.profiles.avatar_url || "/placeholder.svg"}
              alt={video.profiles.display_name || video.profiles.username}
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <span className="text-sm font-medium text-muted-foreground">
                {(video.profiles.display_name || video.profiles.username).charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-card-foreground">
              {video.profiles.display_name || video.profiles.username}
            </p>
            <p className="text-xs text-muted-foreground">{new Date(video.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Description */}
        {video.description && <p className="text-sm text-muted-foreground line-clamp-3">{video.description}</p>}

        {/* Stats and Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {formatViews(currentViews)}
            </div>
            <div className="flex items-center gap-1">
              <ThumbsUp className="h-4 w-4" />
              {formatViews(video.like_count)}
            </div>
            <div className="flex items-center gap-1">
              <ThumbsDown className="h-4 w-4" />
              {formatViews(video.dislike_count)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Share className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Flag className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
