"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Eye, ThumbsUp, Clock } from "lucide-react"
import Link from "next/link"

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

interface VideoCardProps {
  video: Video
}

export default function VideoCard({ video }: VideoCardProps) {
  const [imageError, setImageError] = useState(false)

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

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <Card className="bg-card border-border overflow-hidden hover:shadow-lg transition-shadow group">
      <Link href={`/video/${video.id}`}>
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          {video.thumbnail_url && !imageError ? (
            <img
              src={video.thumbnail_url || "/placeholder.svg"}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <Play className="h-12 w-12 text-muted-foreground" />
            </div>
          )}

          {/* Play Button Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="bg-primary/90 rounded-full p-3">
              <Play className="h-6 w-6 text-primary-foreground fill-current" />
            </div>
          </div>

          {/* Duration Badge */}
          {video.duration && (
            <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs font-medium">
              {formatDuration(video.duration)}
            </div>
          )}

          {/* Category Badge */}
          {video.categories && (
            <div className="absolute top-2 left-2">
              <Badge variant="secondary" className="text-xs">
                {video.categories.name}
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Title */}
          <h3 className="font-semibold text-card-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {video.title}
          </h3>

          {/* Creator */}
          <div className="flex items-center gap-2">
            {video.profiles.avatar_url ? (
              <img
                src={video.profiles.avatar_url || "/placeholder.svg"}
                alt={video.profiles.display_name || video.profiles.username}
                className="w-6 h-6 rounded-full"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                <span className="text-xs font-medium text-muted-foreground">
                  {(video.profiles.display_name || video.profiles.username).charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <span className="text-sm text-muted-foreground truncate">
              {video.profiles.display_name || video.profiles.username}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {formatViews(video.view_count)}
              </div>
              <div className="flex items-center gap-1">
                <ThumbsUp className="h-3 w-3" />
                {formatViews(video.like_count)}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTimeAgo(video.created_at)}
            </div>
          </div>
        </div>
      </Link>
    </Card>
  )
}
