import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import VideoGrid from "@/components/video-grid"
import SearchFilters from "@/components/search-filters"
import SearchBar from "@/components/search-bar"

interface SearchParams {
  q?: string
  category?: string
  sort?: string
  tags?: string
  duration?: string
  date?: string
  page?: string
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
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

  const query = searchParams.q || ""

  // Get categories and tags for filters
  const { data: categories } = await supabase.from("categories").select("*").eq("is_active", true).order("sort_order")
  const { data: popularTags } = await supabase
    .from("tags")
    .select("*")
    .order("usage_count", { ascending: false })
    .limit(20)

  // Build search query
  let videoQuery = supabase
    .from("videos")
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url),
      categories (name, slug),
      video_tags (tags (name, slug))
    `)
    .eq("is_approved", true)
    .eq("is_private", false)

  // Apply text search
  if (query) {
    videoQuery = videoQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%`)
  }

  // Apply category filter
  if (searchParams.category && searchParams.category !== "all") {
    videoQuery = videoQuery.eq("category_id", searchParams.category)
  }

  // Apply duration filter
  if (searchParams.duration) {
    switch (searchParams.duration) {
      case "short":
        videoQuery = videoQuery.lte("duration", 300) // 5 minutes
        break
      case "medium":
        videoQuery = videoQuery.gte("duration", 300).lte("duration", 1200) // 5-20 minutes
        break
      case "long":
        videoQuery = videoQuery.gte("duration", 1200) // 20+ minutes
        break
    }
  }

  // Apply date filter
  if (searchParams.date) {
    const now = new Date()
    let dateFilter: Date
    switch (searchParams.date) {
      case "today":
        dateFilter = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        break
      case "week":
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case "month":
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case "year":
        dateFilter = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        dateFilter = new Date(0)
    }
    videoQuery = videoQuery.gte("created_at", dateFilter.toISOString())
  }

  // Apply sorting
  const sort = searchParams.sort || "relevance"
  switch (sort) {
    case "newest":
      videoQuery = videoQuery.order("created_at", { ascending: false })
      break
    case "oldest":
      videoQuery = videoQuery.order("created_at", { ascending: true })
      break
    case "most_viewed":
      videoQuery = videoQuery.order("view_count", { ascending: false })
      break
    case "most_liked":
      videoQuery = videoQuery.order("like_count", { ascending: false })
      break
    case "relevance":
    default:
      // For relevance, we'll order by a combination of factors
      videoQuery = videoQuery.order("view_count", { ascending: false }).order("created_at", { ascending: false })
      break
  }

  // Pagination
  const page = Number.parseInt(searchParams.page || "1")
  const limit = 20
  const offset = (page - 1) * limit

  videoQuery = videoQuery.range(offset, offset + limit - 1)

  const { data: videos, error } = await videoQuery

  if (error) {
    console.error("Error fetching search results:", error)
  }

  // Filter by tags if specified (post-processing since Supabase doesn't handle this well in the query)
  let filteredVideos = videos || []
  if (searchParams.tags) {
    const selectedTags = searchParams.tags.split(",")
    filteredVideos = filteredVideos.filter((video) =>
      video.video_tags?.some((vt: any) => selectedTags.includes(vt.tags.slug)),
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Search Results</h1>
          </div>

          {/* Search Bar */}
          <SearchBar className="max-w-2xl" placeholder={query || "Search videos..."} />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <aside className="w-80 shrink-0">
            <SearchFilters categories={categories || []} tags={popularTags || []} />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Results Info */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-foreground mb-2">
                {query ? `Search results for "${query}"` : "All videos"}
              </h2>
              <p className="text-muted-foreground">{filteredVideos.length} videos found</p>
            </div>

            {/* No Results */}
            {filteredVideos.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-foreground mb-2">No videos found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search terms or filters to find what you're looking for.
                </p>
                <Button asChild>
                  <Link href="/browse">Browse All Videos</Link>
                </Button>
              </div>
            )}

            {/* Video Grid */}
            {filteredVideos.length > 0 && <VideoGrid videos={filteredVideos} />}

            {/* Pagination */}
            {filteredVideos.length === limit && (
              <div className="mt-8 text-center">
                <Button asChild>
                  <Link href={`/search?${new URLSearchParams({ ...searchParams, page: (page + 1).toString() })}`}>
                    Load More
                  </Link>
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
