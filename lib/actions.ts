"use server"

import { createServerActionClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

// Sign in action
export async function signIn(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const identifier = formData.get("identifier") // Can be email or username
  const password = formData.get("password")

  if (!identifier || !password) {
    return { error: "Email/username and password are required" }
  }

  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  try {
    let email = identifier.toString()

    // Check if identifier is a username (doesn't contain @)
    if (!identifier.toString().includes("@")) {
      // Look up email by username
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", identifier.toString())
        .single()

      if (profile) {
        // Get the user's email from auth.users
        const { data: user } = await supabase.auth.admin.getUserById(profile.id)
        if (user.user?.email) {
          email = user.user.email
        }
      } else {
        return { error: "Username not found" }
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password.toString(),
    })

    if (error) {
      return { error: error.message }
    }
  } catch (error) {
    console.error("Login error:", error)
    return { error: "Invalid credentials. Please try again." }
  }

  redirect("/")
}

// Sign up action
export async function signUp(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")
  const password = formData.get("password")
  const username = formData.get("username")

  if (!email || !password || !username) {
    return { error: "Email, password, and username are required" }
  }

  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.toString(),
      password: password.toString(),
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
          `${typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}`,
        data: {
          username: username.toString(),
          display_name: username.toString(),
        },
      },
    })

    if (error) {
      return { error: error.message }
    }

    if (data.user) {
      try {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          username: username.toString(),
          display_name: username.toString(),
        })

        if (profileError) {
          console.log("Profile creation will be handled by database trigger or manual setup")
        }
      } catch (error) {
        console.log("Profiles table not ready yet, will be created when database is set up")
      }

      // Redirect after successful sign up outside try-catch
      redirect("/")
    }

    return { success: "Check your email to confirm your account." }
  } catch (error) {
    console.error("Sign up error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

// Sign out action
export async function signOut() {
  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  await supabase.auth.signOut()
  redirect("/auth/login")
}

// Upload video action
export async function uploadVideo(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const title = formData.get("title")
  const description = formData.get("description")
  const embed_url = formData.get("embed_url")
  const thumbnail_url = formData.get("thumbnail_url")
  const duration = formData.get("duration")
  const category_id = formData.get("category_id")
  const tagsJson = formData.get("tags")

  if (!title || !embed_url) {
    return { error: "Title and embed URL are required" }
  }

  // Validate embed URL format
  const embedUrlStr = embed_url.toString()
  const isValidEmbedUrl =
    embedUrlStr.includes("youtube.com/embed/") ||
    embedUrlStr.includes("player.vimeo.com/video/") ||
    embedUrlStr.includes("dailymotion.com/embed/") ||
    embedUrlStr.startsWith("https://")

  if (!isValidEmbedUrl) {
    return { error: "Please provide a valid embed URL from a supported platform" }
  }

  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  try {
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in to upload videos" }
    }

    // Parse tags
    let tags: string[] = []
    try {
      if (tagsJson) {
        tags = JSON.parse(tagsJson.toString())
      }
    } catch {
      // Ignore tag parsing errors
    }

    // Insert video
    const videoData = {
      user_id: user.id,
      title: title.toString(),
      description: description?.toString() || null,
      embed_url: embedUrlStr,
      thumbnail_url: thumbnail_url?.toString() || null,
      duration: duration ? Number.parseInt(duration.toString()) : null,
      category_id: category_id?.toString() || null,
    }

    const { data: video, error: videoError } = await supabase.from("videos").insert(videoData).select().single()

    if (videoError) {
      console.error("Video upload error:", videoError)
      return { error: "Failed to upload video. Please try again." }
    }

    // Handle tags if provided
    if (tags.length > 0 && video) {
      // First, create or get existing tags
      const tagPromises = tags.map(async (tagName) => {
        const slug = tagName.toLowerCase().replace(/[^a-z0-9]+/g, "-")

        // Try to get existing tag
        let { data: existingTag } = await supabase.from("tags").select("id").eq("slug", slug).single()

        if (!existingTag) {
          // Create new tag
          const { data: newTag } = await supabase.from("tags").insert({ name: tagName, slug }).select("id").single()

          existingTag = newTag
        }

        return existingTag?.id
      })

      const tagIds = (await Promise.all(tagPromises)).filter(Boolean)

      // Create video-tag relationships
      if (tagIds.length > 0) {
        const videoTags = tagIds.map((tagId) => ({
          video_id: video.id,
          tag_id: tagId,
        }))

        await supabase.from("video_tags").insert(videoTags)
      }
    }

    // Update user's video count
    await supabase.rpc("increment_user_video_count", { user_id: user.id })

    return { success: "Video uploaded successfully! It will be available shortly." }
  } catch (error) {
    console.error("Upload error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

// Update profile action
export async function updateProfile(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const username = formData.get("username")
  const display_name = formData.get("display_name")
  const bio = formData.get("bio")
  const website_url = formData.get("website_url")
  const avatar_url = formData.get("avatar_url")

  if (!username) {
    return { error: "Username is required" }
  }

  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  try {
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in to update your profile" }
    }

    // Check if username is taken by another user
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username.toString())
      .neq("id", user.id)
      .single()

    if (existingProfile) {
      return { error: "Username is already taken" }
    }

    // Update profile
    const { error } = await supabase
      .from("profiles")
      .update({
        username: username.toString(),
        display_name: display_name?.toString() || null,
        bio: bio?.toString() || null,
        website_url: website_url?.toString() || null,
        avatar_url: avatar_url?.toString() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)

    if (error) {
      console.error("Profile update error:", error)
      return { error: "Failed to update profile. Please try again." }
    }

    return { success: "Profile updated successfully!" }
  } catch (error) {
    console.error("Profile update error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

// Password reset action
export async function resetPassword(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")

  if (!email) {
    return { error: "Email is required" }
  }

  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.toString(), {
      redirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || "http://localhost:3000"}/auth/reset-password`,
    })

    if (error) {
      return { error: error.message }
    }

    return { success: "Password reset email sent! Check your inbox for further instructions." }
  } catch (error) {
    console.error("Password reset error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}
