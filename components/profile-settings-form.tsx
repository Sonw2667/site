"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, Upload } from "lucide-react"
import { updateProfile } from "@/lib/actions"

interface Profile {
  id: string
  username: string
  display_name?: string
  bio?: string
  avatar_url?: string
  website_url?: string
}

interface ProfileSettingsFormProps {
  profile: Profile | null
  userEmail: string
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 text-lg rounded-lg h-12"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Saving...
        </>
      ) : (
        "Save Changes"
      )}
    </Button>
  )
}

export default function ProfileSettingsForm({ profile, userEmail }: ProfileSettingsFormProps) {
  const [state, formAction] = useActionState(updateProfile, null)

  return (
    <div className="space-y-6">
      {/* Profile Picture */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-xl text-card-foreground">Profile Picture</CardTitle>
          <CardDescription className="text-muted-foreground">
            Update your profile picture to personalize your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage
                src={profile?.avatar_url || "/placeholder.svg"}
                alt={profile?.display_name || profile?.username}
              />
              <AvatarFallback className="text-xl">
                {(profile?.display_name || profile?.username || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Upload New Picture
              </Button>
              <p className="text-sm text-muted-foreground">JPG, PNG or GIF. Max size 2MB.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Information */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-xl text-card-foreground">Profile Information</CardTitle>
          <CardDescription className="text-muted-foreground">
            Update your personal information and profile details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            {state?.error && (
              <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg text-sm">
                {state.error}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg text-sm">
                {state.success}
              </div>
            )}

            <div className="grid gap-6">
              {/* Email (Read-only) */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-card-foreground">Email Address</label>
                <Input
                  type="email"
                  value={userEmail}
                  disabled
                  className="bg-muted text-muted-foreground cursor-not-allowed"
                />
                <p className="text-xs text-muted-foreground">Email cannot be changed from this page</p>
              </div>

              {/* Username */}
              <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-medium text-card-foreground">
                  Username *
                </label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  defaultValue={profile?.username || ""}
                  required
                  className="bg-input border-border text-foreground"
                />
                <p className="text-xs text-muted-foreground">
                  Your unique username. This will be part of your profile URL.
                </p>
              </div>

              {/* Display Name */}
              <div className="space-y-2">
                <label htmlFor="display_name" className="block text-sm font-medium text-card-foreground">
                  Display Name
                </label>
                <Input
                  id="display_name"
                  name="display_name"
                  type="text"
                  defaultValue={profile?.display_name || ""}
                  className="bg-input border-border text-foreground"
                />
                <p className="text-xs text-muted-foreground">
                  Your display name. This is how others will see your name.
                </p>
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <label htmlFor="bio" className="block text-sm font-medium text-card-foreground">
                  Bio
                </label>
                <Textarea
                  id="bio"
                  name="bio"
                  defaultValue={profile?.bio || ""}
                  rows={4}
                  maxLength={500}
                  className="bg-input border-border text-foreground resize-none"
                  placeholder="Tell people about yourself..."
                />
                <p className="text-xs text-muted-foreground">Maximum 500 characters</p>
              </div>

              {/* Website */}
              <div className="space-y-2">
                <label htmlFor="website_url" className="block text-sm font-medium text-card-foreground">
                  Website
                </label>
                <Input
                  id="website_url"
                  name="website_url"
                  type="url"
                  defaultValue={profile?.website_url || ""}
                  placeholder="https://yourwebsite.com"
                  className="bg-input border-border text-foreground"
                />
                <p className="text-xs text-muted-foreground">Your personal website or social media link</p>
              </div>

              {/* Avatar URL */}
              <div className="space-y-2">
                <label htmlFor="avatar_url" className="block text-sm font-medium text-card-foreground">
                  Avatar URL
                </label>
                <Input
                  id="avatar_url"
                  name="avatar_url"
                  type="url"
                  defaultValue={profile?.avatar_url || ""}
                  placeholder="https://example.com/avatar.jpg"
                  className="bg-input border-border text-foreground"
                />
                <p className="text-xs text-muted-foreground">Direct link to your profile picture</p>
              </div>
            </div>

            <SubmitButton />
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
