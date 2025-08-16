"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { X, Filter } from "lucide-react"

interface Category {
  id: string
  name: string
  slug: string
}

interface Tag {
  id: string
  name: string
  slug: string
  usage_count: number
}

interface SearchFiltersProps {
  categories: Category[]
  tags: Tag[]
}

export default function SearchFilters({ categories, tags }: SearchFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedTags, setSelectedTags] = useState<string[]>(searchParams.get("tags")?.split(",").filter(Boolean) || [])

  const currentCategory = searchParams.get("category") || "all"
  const currentSort = searchParams.get("sort") || "relevance"
  const currentDuration = searchParams.get("duration") || "all"
  const currentDate = searchParams.get("date") || "all"

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== "all") {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete("page") // Reset pagination
    router.push(`/search?${params.toString()}`)
  }

  const updateTags = (tagSlug: string, checked: boolean) => {
    let newTags: string[]
    if (checked) {
      newTags = [...selectedTags, tagSlug]
    } else {
      newTags = selectedTags.filter((t) => t !== tagSlug)
    }
    setSelectedTags(newTags)

    const params = new URLSearchParams(searchParams.toString())
    if (newTags.length > 0) {
      params.set("tags", newTags.join(","))
    } else {
      params.delete("tags")
    }
    params.delete("page") // Reset pagination
    router.push(`/search?${params.toString()}`)
  }

  const clearFilters = () => {
    setSelectedTags([])
    const params = new URLSearchParams()
    const query = searchParams.get("q")
    if (query) {
      params.set("q", query)
    }
    router.push(`/search?${params.toString()}`)
  }

  const hasActiveFilters =
    currentCategory !== "all" ||
    currentSort !== "relevance" ||
    currentDuration !== "all" ||
    currentDate !== "all" ||
    selectedTags.length > 0

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Category Filter */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-card-foreground">Category</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currentCategory} onValueChange={(value) => updateFilters("category", value)}>
            <SelectTrigger className="bg-input border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Sort Filter */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-card-foreground">Sort By</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currentSort} onValueChange={(value) => updateFilters("sort", value)}>
            <SelectTrigger className="bg-input border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="most_viewed">Most Viewed</SelectItem>
              <SelectItem value="most_liked">Most Liked</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Duration Filter */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-card-foreground">Duration</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currentDuration} onValueChange={(value) => updateFilters("duration", value)}>
            <SelectTrigger className="bg-input border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Duration</SelectItem>
              <SelectItem value="short">Short (Under 5 min)</SelectItem>
              <SelectItem value="medium">Medium (5-20 min)</SelectItem>
              <SelectItem value="long">Long (20+ min)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Upload Date Filter */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-card-foreground">Upload Date</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currentDate} onValueChange={(value) => updateFilters("date", value)}>
            <SelectTrigger className="bg-input border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Tags Filter */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-card-foreground">Popular Tags</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {tags.map((tag) => (
              <div key={tag.id} className="flex items-center space-x-2">
                <Checkbox
                  id={tag.slug}
                  checked={selectedTags.includes(tag.slug)}
                  onCheckedChange={(checked) => updateTags(tag.slug, checked as boolean)}
                />
                <label
                  htmlFor={tag.slug}
                  className="text-sm text-card-foreground cursor-pointer flex-1 flex items-center justify-between"
                >
                  <span>{tag.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {tag.usage_count}
                  </Badge>
                </label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-card-foreground">Selected Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tagSlug) => {
                const tag = tags.find((t) => t.slug === tagSlug)
                return (
                  <Badge key={tagSlug} variant="default" className="flex items-center gap-1">
                    {tag?.name || tagSlug}
                    <button onClick={() => updateTags(tagSlug, false)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
