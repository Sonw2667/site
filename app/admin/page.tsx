import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Video, Eye } from "lucide-react"
import AdminLayout from "@/components/admin-layout"
import AdminStats from "@/components/admin-stats"

export default async function AdminDashboard() {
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

  // Check if user is logged in and has admin access
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get user profile and check admin status
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile?.is_admin && !profile?.is_moderator) {
    redirect("/")
  }

  // Get dashboard statistics
  const { count: totalUsers } = await supabase.from("profiles").select("*", { count: "exact", head: true })

  const { count: totalVideos } = await supabase.from("videos").select("*", { count: "exact", head: true })

  const { count: pendingVideos } = await supabase
    .from("videos")
    .select("*", { count: "exact", head: true })
    .eq("is_approved", false)

  const { data: totalViewsData } = await supabase.from("videos").select("view_count")

  const totalViews = totalViewsData?.reduce((sum, video) => sum + video.view_count, 0) || 0

  // Get recent activity
  const { data: recentVideos } = await supabase
    .from("videos")
    .select(`
      *,
      profiles:user_id (username, display_name)
    `)
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: recentUsers } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  const stats = {
    totalUsers: totalUsers || 0,
    totalVideos: totalVideos || 0,
    pendingVideos: pendingVideos || 0,
    totalViews,
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of your video sharing platform</p>
        </div>

        {/* Stats Cards */}
        <AdminStats stats={stats} />

        {/* Recent Activity */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Videos */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Video className="h-5 w-5" />
                Recent Videos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentVideos?.map((video) => (
                  <div key={video.id} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-card-foreground truncate">{video.title}</p>
                      <p className="text-sm text-muted-foreground">
                        by {video.profiles?.display_name || video.profiles?.username}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Eye className="h-4 w-4" />
                      {video.view_count}
                    </div>
                  </div>
                )) || <p className="text-muted-foreground">No recent videos</p>}
              </div>
            </CardContent>
          </Card>

          {/* Recent Users */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Users className="h-5 w-5" />
                Recent Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentUsers?.map((user) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-card-foreground">{user.display_name || user.username}</p>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </div>
                )) || <p className="text-muted-foreground">No recent users</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
