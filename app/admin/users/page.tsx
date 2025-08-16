import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import UserManagement from "@/components/user-management"

export default async function AdminUsersPage() {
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

  // Get all users with their stats
  const { data: users } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  // Get video counts for each user
  const usersWithStats = await Promise.all(
    (users || []).map(async (user) => {
      const { count: videoCount } = await supabase
        .from("videos")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)

      const { data: totalViews } = await supabase.from("videos").select("view_count").eq("user_id", user.id)

      const views = totalViews?.reduce((sum, video) => sum + video.view_count, 0) || 0

      return {
        ...user,
        video_count: videoCount || 0,
        total_views: views,
      }
    }),
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">Manage users, roles, and permissions</p>
        </div>

        <UserManagement users={usersWithStats} currentUserId={user.id} isAdmin={profile?.is_admin || false} />
      </div>
    </AdminLayout>
  )
}
