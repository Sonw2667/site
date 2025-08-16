import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Settings } from "lucide-react"

export default async function AdminSettings() {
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

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Platform Settings</h1>
          <p className="text-muted-foreground">Customize your platform's appearance and features</p>
        </div>

        {/* Header Navigation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Secondary Header Navigation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-live">Live Section</Label>
                  <p className="text-sm text-muted-foreground">Show live streaming section in navigation</p>
                </div>
                <Switch id="show-live" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-photos">Photos Section</Label>
                  <p className="text-sm text-muted-foreground">Show photos section in navigation</p>
                </div>
                <Switch id="show-photos" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-premium">Premium Videos</Label>
                  <p className="text-sm text-muted-foreground">Show premium videos section in navigation</p>
                </div>
                <Switch id="show-premium" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-dating">Dating Section</Label>
                  <p className="text-sm text-muted-foreground">Show dating section in navigation</p>
                </div>
                <Switch id="show-dating" />
              </div>
            </div>

            <div className="mt-6">
              <Button>Save Navigation Settings</Button>
            </div>
          </CardContent>
        </Card>

        {/* Platform Features */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="allow-uploads">User Uploads</Label>
                  <p className="text-sm text-muted-foreground">Allow users to upload videos</p>
                </div>
                <Switch id="allow-uploads" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="require-approval">Require Video Approval</Label>
                  <p className="text-sm text-muted-foreground">Videos need admin approval before going live</p>
                </div>
                <Switch id="require-approval" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enable-comments">Enable Comments</Label>
                  <p className="text-sm text-muted-foreground">Allow users to comment on videos</p>
                </div>
                <Switch id="enable-comments" defaultChecked />
              </div>
            </div>

            <div className="mt-6">
              <Button>Save Feature Settings</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
