"use client"

import VideoCard from "@/components/video-card"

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

interface VideoGridProps {
  videos: Video[]
  columns?: number
}

export default function VideoGrid({ videos, columns = 4 }: VideoGridProps) {
  if (!videos || videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No videos found</p>
      </div>
    )
  }

  const gridCols = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    6: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
  }

  return (
    <div className={`grid gap-6 ${gridCols[columns as keyof typeof gridCols] || gridCols[4]}`}>
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  )
}
