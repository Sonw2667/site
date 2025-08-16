"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Play,
  Upload,
  Search,
  Rss,
  History,
  Zap,
  ThumbsUp,
  RotateCcw,
  Trophy,
  Filter,
  Bell,
  Mail,
  ChevronDown,
  Video,
  Grid3X3,
  Tv,
  TrendingUp,
  Clock,
  Crown,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function VideoShare() {
  const [user, setUser] = useState(null)
  const [allVideos, setAllVideos] = useState([])
  const [categories, setCategories] = useState([])
  const [hasError, setHasError] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  const isTableNotFoundError = (error: any) => {
    return (
      error?.message?.includes("Could not find the table") ||
      error?.message?.includes("schema cache") ||
      error?.code === "42P01"
    )
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const {
          data: { user: userData },
        } = await supabase.auth.getUser()
        setUser(userData)

        try {
          const { data: videosData, error: videosError } = await supabase
            .from("videos")
            .select(`
              *,
              profiles:user_id (username, display_name, avatar_url),
              categories (name, slug)
            `)
            .eq("is_approved", true)
            .eq("is_private", false)
            .order("created_at", { ascending: false })
            .limit(48)

          if (videosError) {
            if (isTableNotFoundError(videosError)) {
              setHasError(true)
            } else {
              console.error("Error fetching videos:", videosError)
            }
          } else {
            setAllVideos(videosData || [])
          }
        } catch (error) {
          if (isTableNotFoundError(error)) {
            setHasError(true)
          } else {
            console.error("Error fetching videos:", error)
          }
        }

        try {
          const { data: categoriesData, error: categoriesError } = await supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("name", { ascending: true })

          if (categoriesError) {
            if (!isTableNotFoundError(categoriesError)) {
              console.error("Error fetching categories:", categoriesError)
            }
          } else {
            setCategories(categoriesData || [])
          }
        } catch (error) {
          if (!isTableNotFoundError(error)) {
            console.error("Error fetching categories:", error)
          }
        }
      } catch (error) {
        console.error("Error in fetchData:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-background border-b border-border">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <Play className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">VideoShare</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-12">
          <div className="text-center max-w-md mx-auto">
            <h2 className="text-2xl font-bold mb-4">Database Setup Required</h2>
            <p className="text-muted-foreground mb-6">
              Welcome to VideoShare! To get started, you need to set up your database tables by running the SQL scripts.
            </p>
            <div className="bg-card border border-border rounded-lg p-4 text-left">
              <p className="text-sm text-muted-foreground mb-2">Run these scripts in order:</p>
              <ol className="text-sm space-y-1">
                <li>1. scripts/01-create-tables.sql</li>
                <li>2. scripts/02-create-junction-tables.sql</li>
                <li>3. scripts/03-create-indexes.sql</li>
                <li>4. scripts/04-create-functions.sql</li>
                <li>5. scripts/05-enable-rls.sql</li>
                <li>6. scripts/06-seed-data.sql</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <Play className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">VideoShare</span>
            </Link>

            <div className="flex-1 max-w-2xl mx-8">
              <div className="relative flex">
                {/* Search type dropdown */}
                <div className="relative">
                  <select className="h-12 pl-4 pr-8 bg-muted border border-r-0 border-border rounded-l-full text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer">
                    <option value="videos">Videos</option>
                    <option value="profiles">Profiles</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>

                {/* Search input */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search for videos"
                    className="w-full h-12 pl-4 pr-12 bg-muted border border-border rounded-r-full text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <Button
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 rounded-full h-10 w-10 p-0"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Right side - conditional based on auth */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <div className="relative group">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted rounded transition-colors">
                      <div className="w-4 h-4">⚙️</div>
                      <span className="text-base">🇰🇪</span>
                      <span>EN</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                    <div className="absolute top-full right-0 mt-1 w-64 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="p-2">
                        <div className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <div className="w-4 h-4 text-muted-foreground">🌐</div>
                          <span className="text-sm">Language: English</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <span className="text-base">🇰🇪</span>
                          <span className="text-sm">Location: Kenya</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notifications */}
                  <Button variant="ghost" size="sm">
                    <Bell className="h-5 w-5" />
                  </Button>

                  {/* Messages */}
                  <Button variant="ghost" size="sm">
                    <Mail className="h-5 w-5" />
                  </Button>

                  {/* Profile Avatar */}
                  <Button asChild variant="ghost" size="sm" className="rounded-full">
                    <Link href="/profile">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                        {user.email?.[0]?.toUpperCase() || "U"}
                      </div>
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <div className="relative group">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted rounded transition-colors">
                      <div className="w-4 h-4">⚙️</div>
                      <span className="text-base">🇺🇸</span>
                      <span>EN</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                    <div className="absolute top-full right-0 mt-1 w-64 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="p-2">
                        <div className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <div className="w-4 h-4 text-muted-foreground">🌐</div>
                          <span className="text-sm">Language: English</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <span className="text-base">🇺🇸</span>
                          <span className="text-sm">Location: United States</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button asChild variant="ghost" size="sm">
                    <Link href="/auth/login">Login</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/auth/sign-up">Sign Up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="bg-muted/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-6 py-3 text-sm">
              {/* Videos dropdown */}
              <div className="relative group">
                <button className="flex items-center gap-2 text-primary font-medium whitespace-nowrap hover:text-primary/80 transition-colors">
                  <Video className="h-4 w-4" />
                  Videos
                  <ChevronDown className="h-3 w-3" />
                </button>
                <div className="absolute top-full left-0 mt-1 w-48 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100]">
                  <Link
                    href="/videos/new"
                    className="flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors"
                  >
                    <Clock className="h-4 w-4" />
                    New Videos
                  </Link>
                  <Link
                    href="/videos/trending"
                    className="flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors"
                  >
                    <TrendingUp className="h-4 w-4" />
                    Trending Videos
                  </Link>
                  <Link
                    href="/videos/best"
                    className="flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Best Videos
                  </Link>
                </div>
              </div>

              {/* Categories dropdown */}
              <div className="relative group">
                <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                  <Grid3X3 className="h-4 w-4" />
                  Categories
                  <ChevronDown className="h-3 w-3" />
                </button>
                <div className="absolute top-full left-0 mt-1 w-64 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100]">
                  <div className="p-2 border-b border-border">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search categories..."
                        className="w-full pl-10 pr-3 py-2 bg-muted border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        onChange={(e) => {
                          const searchTerm = e.target.value.toLowerCase()
                          const categoryLinks = e.target.closest(".group")?.querySelectorAll("[data-category]")
                          categoryLinks?.forEach((link) => {
                            const categoryName = link.getAttribute("data-category")?.toLowerCase()
                            if (categoryName?.includes(searchTerm)) {
                              link.style.display = "block"
                            } else {
                              link.style.display = "none"
                            }
                          })
                        }}
                      />
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/category/${category.slug}`}
                          data-category={category.name}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors"
                        >
                          {category.icon && <span className="text-sm">{category.icon}</span>}
                          {category.name}
                          {category.badge && (
                            <span
                              className={`text-xs px-1 rounded ml-auto ${
                                category.badge === "4K"
                                  ? "bg-primary text-primary-foreground"
                                  : category.badge === "HD"
                                    ? "bg-blue-500 text-white"
                                    : category.badge === "VR"
                                      ? "bg-purple-500 text-white"
                                      : "bg-muted-foreground text-background"
                              }`}
                            >
                              {category.badge}
                            </span>
                          )}
                        </Link>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-sm text-muted-foreground">No categories available</div>
                    )}
                  </div>
                </div>
              </div>

              <Link
                href="/top-uploaders"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
              >
                <Crown className="h-4 w-4" />
                Top Uploaders
              </Link>

              <Link
                href="/channels"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
              >
                <Tv className="h-4 w-4" />
                Channels
              </Link>

              {/* These will be shown/hidden based on admin settings */}

              {/* Upload button on the right */}
              <div className="ml-auto">
                {user && (
                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90">
                    <Link href="/upload" className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Upload
                    </Link>
                  </Button>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden lg:block w-56 bg-muted/20 border-r border-border min-h-screen">
          <div className="p-4">
            {/* Top section with user actions */}
            <nav className="space-y-2 mb-6">
              <Link
                href="/subscriptions"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <Rss className="h-4 w-4" />
                Subscriptions
              </Link>
              <Link
                href="/liked"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <ThumbsUp className="h-4 w-4" />
                Liked
              </Link>
              <Link
                href="/history"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <History className="h-4 w-4" />
                Watch History
              </Link>
            </nav>

            <hr className="border-border mb-4" />

            {/* Video sections */}
            <nav className="space-y-2 mb-6">
              <Link
                href="/newest"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <Zap className="h-4 w-4" />
                Newest Videos
              </Link>
              <Link
                href="/best"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <ThumbsUp className="h-4 w-4" />
                Best Videos
              </Link>
              <Link
                href="/moments"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Moments
              </Link>
              <Link
                href="/top-uploaders"
                className="flex items-center gap-3 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
              >
                <Trophy className="h-4 w-4" />
                Top Uploaders
              </Link>
            </nav>

            {/* Filter search */}
            <div className="mb-4">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Filter by category..."
                  className="w-full pl-10 pr-3 py-2 bg-background border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  onChange={(e) => {
                    const searchTerm = e.target.value.toLowerCase()
                    const categoryLinks = document.querySelectorAll("[data-sidebar-category]")
                    categoryLinks.forEach((link) => {
                      const categoryName = link.getAttribute("data-sidebar-category")?.toLowerCase()
                      if (categoryName?.includes(searchTerm)) {
                        link.style.display = "flex"
                      } else {
                        link.style.display = "none"
                      }
                    })
                  }}
                />
              </div>
            </div>

            <nav className="space-y-1">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/category/${category.slug}`}
                    data-sidebar-category={category.name}
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
                  >
                    {category.icon && <span className="text-sm">{category.icon}</span>}
                    {category.name}
                    {category.badge && (
                      <span
                        className={`text-xs px-1 rounded ml-auto ${
                          category.badge === "4K"
                            ? "bg-primary text-primary-foreground"
                            : category.badge === "HD"
                              ? "bg-blue-500 text-white"
                              : category.badge === "VR"
                                ? "bg-purple-500 text-white"
                                : "bg-muted-foreground text-background"
                        }`}
                      >
                        {category.badge}
                      </span>
                    )}
                  </Link>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-muted-foreground">No categories available</div>
              )}
            </nav>
          </div>
        </aside>

        <main className="flex-1 p-4">
          {allVideos && allVideos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {allVideos.map((video) => (
                <Link
                  key={video.id}
                  href={`/video/${video.id}`}
                  className="group block bg-card rounded-lg overflow-hidden hover:bg-accent transition-colors"
                >
                  <div className="aspect-video bg-muted relative">
                    {video.thumbnail_url ? (
                      <img
                        src={video.thumbnail_url || "/placeholder.svg"}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    {video.duration && (
                      <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                        {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, "0")}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {video.profiles?.display_name || video.profiles?.username || "Anonymous"}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{video.view_count || 0} views</span>
                      <span>•</span>
                      <span>{new Date(video.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold mb-4">No videos yet</h2>
              <p className="text-muted-foreground mb-6">Be the first to upload a video!</p>
              <Button asChild>
                <Link href="/upload">Upload Video</Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
