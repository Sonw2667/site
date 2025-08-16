import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")

  if (!query || query.length < 2) {
    return NextResponse.json({ suggestions: [] })
  }

  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore })

    // Get video suggestions
    const { data: videos } = await supabase
      .from("videos")
      .select("id, title, thumbnail_url, profiles:user_id(username)")
      .eq("is_approved", true)
      .eq("is_private", false)
      .ilike("title", `%${query}%`)
      .limit(5)

    // Get tag suggestions
    const { data: tags } = await supabase
      .from("tags")
      .select("id, name")
      .ilike("name", `%${query}%`)
      .order("usage_count", { ascending: false })
      .limit(3)

    // Get user suggestions
    const { data: users } = await supabase
      .from("profiles")
      .select("id, username, display_name")
      .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
      .limit(3)

    const suggestions = [
      ...(videos || []).map((video) => ({
        id: video.id,
        title: video.title,
        type: "video" as const,
        thumbnail_url: video.thumbnail_url,
        username: video.profiles?.username,
      })),
      ...(tags || []).map((tag) => ({
        id: tag.id,
        title: tag.name,
        type: "tag" as const,
      })),
      ...(users || []).map((user) => ({
        id: user.id,
        title: user.display_name || user.username,
        type: "user" as const,
        username: user.username,
      })),
    ]

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error("Error fetching suggestions:", error)
    return NextResponse.json({ suggestions: [] })
  }
}
