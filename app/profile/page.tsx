import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Upload, Eye, ThumbsUp, Users, Calendar } from "lucide-react"
import Link from "next/link"
import VideoGrid from "@/components/video-grid"
import ProfileHeader from "@/components/profile-header"
import ProfileStats from "@/components/profile-stats"
import VideoManagement from "@/components/video-management"

export default async function ProfilePage() {
  // If Supabase is not configured, show setup message
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4 text-foreground">Connect Supabase to get started</h1>
          <p className="text-muted-foreground">Please configure your Supabase integration to continue.</p>
        </div>
      </div>
    )
  }

  // Check if user is logged in
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // If no user, redirect to login
  if (!user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get user's videos
  const { data: userVideos } = await supabase
    .from("videos")
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url),
      categories (name, slug)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Get user's liked videos
  const { data: likedVideos } = await supabase
    .from("likes")
    .select(`
      videos (
        *,
        profiles:user_id (username, display_name, avatar_url),
        categories (name, slug)
      )
    `)
    .eq("user_id", user.id)
    .eq("is_like", true)
    .order("created_at", { ascending: false })

  // Get subscription stats
  const { count: subscriberCount } = await supabase
    .from("subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("channel_id", user.id)

  const { count: subscribingCount } = await supabase
    .from("subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("subscriber_id", user.id)

  // Calculate total views and likes
  const totalViews = userVideos?.reduce((sum, video) => sum + video.view_count, 0) || 0
  const totalLikes = userVideos?.reduce((sum, video) => sum + video.like_count, 0) || 0

  const stats = {
    videos: userVideos?.length || 0,
    views: totalViews,
    likes: totalLikes,
    subscribers: subscriberCount || 0,
    subscribing: subscribingCount || 0,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
            <div className="flex items-center gap-3">
              <Button asChild variant="outline" size="sm">
                <Link href="/upload">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Video
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/profile/settings">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Profile Header */}
        <ProfileHeader profile={profile} stats={stats} isOwnProfile={true} />

        {/* Profile Stats */}
        <ProfileStats stats={stats} />

        {/* Content Tabs */}
        <Tabs defaultValue="videos" className="mt-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="videos">My Videos ({stats.videos})</TabsTrigger>
            <TabsTrigger value="liked">Liked ({likedVideos?.length || 0})</TabsTrigger>
            <TabsTrigger value="manage">Manage</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="mt-6">
            {userVideos && userVideos.length > 0 ? (
              <VideoGrid videos={userVideos} />
            ) : (
              <div className="text-center py-12">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No videos yet</h3>
                <p className="text-muted-foreground mb-4">Start sharing your content with the community!</p>
                <Button asChild>
                  <Link href="/upload">Upload Your First Video</Link>
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="liked" className="mt-6">
            {likedVideos && likedVideos.length > 0 ? (
              <VideoGrid videos={likedVideos.map((item) => item.videos).filter(Boolean)} />
            ) : (
              <div className="text-center py-12">
                <ThumbsUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No liked videos</h3>
                <p className="text-muted-foreground mb-4">Videos you like will appear here.</p>
                <Button asChild>
                  <Link href="/browse">Discover Videos</Link>
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="manage" className="mt-6">
            <VideoManagement videos={userVideos || []} />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <Eye className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold text-card-foreground">{totalViews.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                  </div>
                </div>
              </div>

              <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <ThumbsUp className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold text-card-foreground">{totalLikes.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Likes</p>
                  </div>
                </div>
              </div>

              <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold text-card-foreground">{stats.subscribers}</p>
                    <p className="text-sm text-muted-foreground">Subscribers</p>
                  </div>
                </div>
              </div>

              <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <Calendar className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold text-card-foreground">
                      {profile?.created_at ? new Date(profile.created_at).getFullYear() : "N/A"}
                    </p>
                    <p className="text-sm text-muted-foreground">Member Since</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Videos */}
            {userVideos && userVideos.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-foreground mb-4">Top Performing Videos</h3>
                <VideoGrid
                  videos={[...userVideos].sort((a, b) => b.view_count - a.view_count).slice(0, 4)}
                  columns={4}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
