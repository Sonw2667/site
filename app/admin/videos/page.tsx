import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import VideoModeration from "@/components/video-moderation"

export default async function AdminVideosPage() {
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

  // Get all videos with user and category info
  const { data: videos } = await supabase
    .from("videos")
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url),
      categories (name, slug)
    `)
    .order("created_at", { ascending: false })

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Video Management</h1>
          <p className="text-muted-foreground">Manage and moderate video content</p>
        </div>

        <VideoModeration videos={videos || []} />
      </div>
    </AdminLayout>
  )
}
