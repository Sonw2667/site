"use client"

import { Card } from "@/components/ui/card"
import { Eye, ThumbsUp, Upload, Users } from "lucide-react"

interface Stats {
  videos: number
  views: number
  likes: number
  subscribers: number
  subscribing: number
}

interface ProfileStatsProps {
  stats: Stats
}

export default function ProfileStats({ stats }: ProfileStatsProps) {
  const statItems = [
    {
      icon: Upload,
      label: "Videos",
      value: stats.videos,
      color: "text-blue-500",
    },
    {
      icon: Eye,
      label: "Total Views",
      value: stats.views,
      color: "text-green-500",
    },
    {
      icon: ThumbsUp,
      label: "Total Likes",
      value: stats.likes,
      color: "text-red-500",
    },
    {
      icon: Users,
      label: "Subscribers",
      value: stats.subscribers,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
      {statItems.map((item) => (
        <Card key={item.label} className="bg-card border-border p-4">
          <div className="flex items-center gap-3">
            <item.icon className={`h-6 w-6 ${item.color}`} />
            <div>
              <p className="text-lg font-semibold text-card-foreground">{item.value.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">{item.label}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
