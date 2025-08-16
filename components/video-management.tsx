"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { MoreHorizontal, Edit, Trash2, Eye, EyeOff, Search } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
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
  is_featured: boolean
  is_trending: boolean
  is_approved: boolean
  is_private: boolean
  created_at: string
  categories?: {
    name: string
    slug: string
  }
}

interface VideoManagementProps {
  videos: Video[]
}

export default function VideoManagement({ videos }: VideoManagementProps) {
  const [selectedVideos, setSelectedVideos] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  // Filter and sort videos
  const filteredVideos = videos
    .filter((video) => {
      const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "public" && !video.is_private) ||
        (statusFilter === "private" && video.is_private) ||
        (statusFilter === "pending" && !video.is_approved)
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case "most_viewed":
          return b.view_count - a.view_count
        case "most_liked":
          return b.like_count - a.like_count
        case "title":
          return a.title.localeCompare(b.title)
        case "newest":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedVideos(filteredVideos.map((video) => video.id))
    } else {
      setSelectedVideos([])
    }
  }

  const handleSelectVideo = (videoId: string, checked: boolean) => {
    if (checked) {
      setSelectedVideos([...selectedVideos, videoId])
    } else {
      setSelectedVideos(selectedVideos.filter((id) => id !== videoId))
    }
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A"
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getStatusBadge = (video: Video) => {
    if (!video.is_approved) {
      return <Badge variant="destructive">Pending Review</Badge>
    }
    if (video.is_private) {
      return <Badge variant="secondary">Private</Badge>
    }
    return <Badge variant="default">Public</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search your videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="most_viewed">Most Viewed</SelectItem>
              <SelectItem value="most_liked">Most Liked</SelectItem>
              <SelectItem value="title">Title A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedVideos.length > 0 && (
        <Card className="bg-card border-border p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-card-foreground">
              {selectedVideos.length} video{selectedVideos.length !== 1 ? "s" : ""} selected
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Make Private
              </Button>
              <Button variant="outline" size="sm">
                Make Public
              </Button>
              <Button variant="destructive" size="sm">
                Delete Selected
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Video List */}
      <Card className="bg-card border-border">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-4">
            <Checkbox
              checked={selectedVideos.length === filteredVideos.length && filteredVideos.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <h3 className="font-semibold text-card-foreground">
              {filteredVideos.length} video{filteredVideos.length !== 1 ? "s" : ""}
            </h3>
          </div>
        </div>

        <div className="divide-y divide-border">
          {filteredVideos.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No videos found matching your criteria.</p>
            </div>
          ) : (
            filteredVideos.map((video) => (
              <div key={video.id} className="p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={selectedVideos.includes(video.id)}
                    onCheckedChange={(checked) => handleSelectVideo(video.id, checked as boolean)}
                  />

                  {/* Thumbnail */}
                  <div className="w-20 h-12 bg-muted rounded overflow-hidden flex-shrink-0">
                    {video.thumbnail_url ? (
                      <img
                        src={video.thumbnail_url || "/placeholder.svg"}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Video Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-card-foreground truncate">{video.title}</h4>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{video.view_count.toLocaleString()} views</span>
                          <span>{video.like_count.toLocaleString()} likes</span>
                          <span>{formatDuration(video.duration)}</span>
                          <span>{new Date(video.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {getStatusBadge(video)}
                          {video.categories && (
                            <Badge variant="outline" className="text-xs">
                              {video.categories.name}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/video/${video.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            {video.is_private ? (
                              <>
                                <Eye className="h-4 w-4 mr-2" />
                                Make Public
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-4 w-4 mr-2" />
                                Make Private
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
