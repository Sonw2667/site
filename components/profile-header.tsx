"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LinkIcon, Calendar, UserPlus, UserMinus, Edit } from "lucide-react"
import Link from "next/link"

interface Profile {
  id: string
  username: string
  display_name?: string
  bio?: string
  avatar_url?: string
  website_url?: string
  is_verified: boolean
  created_at: string
}

interface Stats {
  videos: number
  views: number
  likes: number
  subscribers: number
  subscribing: number
}

interface ProfileHeaderProps {
  profile: Profile | null
  stats: Stats
  isOwnProfile: boolean
  isSubscribed?: boolean
  onSubscribe?: () => void
}

export default function ProfileHeader({
  profile,
  stats,
  isOwnProfile,
  isSubscribed = false,
  onSubscribe,
}: ProfileHeaderProps) {
  const [subscribed, setSubscribed] = useState(isSubscribed)

  const handleSubscribe = () => {
    setSubscribed(!subscribed)
    onSubscribe?.()
  }

  if (!profile) {
    return (
      <Card className="bg-card border-border p-6">
        <div className="text-center">
          <p className="text-muted-foreground">Profile not found</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <Avatar className="w-24 h-24 md:w-32 md:h-32">
              <AvatarImage
                src={profile.avatar_url || "/placeholder.svg"}
                alt={profile.display_name || profile.username}
              />
              <AvatarFallback className="text-2xl">
                {(profile.display_name || profile.username).charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Profile Info */}
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-card-foreground">{profile.display_name || profile.username}</h1>
                {profile.is_verified && (
                  <Badge variant="default" className="bg-primary text-primary-foreground">
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">@{profile.username}</p>
            </div>

            {/* Bio */}
            {profile.bio && <p className="text-card-foreground leading-relaxed">{profile.bio}</p>}

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Joined {new Date(profile.created_at).toLocaleDateString()}
              </div>
              {profile.website_url && (
                <a
                  href={profile.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:text-primary/80"
                >
                  <LinkIcon className="h-4 w-4" />
                  Website
                </a>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="font-semibold text-card-foreground">{stats.videos.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">Videos</span>
              </div>
              <div>
                <span className="font-semibold text-card-foreground">{stats.subscribers.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">Subscribers</span>
              </div>
              <div>
                <span className="font-semibold text-card-foreground">{stats.subscribing.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">Following</span>
              </div>
              <div>
                <span className="font-semibold text-card-foreground">{stats.views.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">Total Views</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {isOwnProfile ? (
                <Button asChild variant="outline">
                  <Link href="/profile/settings">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Link>
                </Button>
              ) : (
                <Button onClick={handleSubscribe} variant={subscribed ? "outline" : "default"}>
                  {subscribed ? (
                    <>
                      <UserMinus className="h-4 w-4 mr-2" />
                      Unsubscribe
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Subscribe
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
