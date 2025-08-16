"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Search, Shield, ShieldCheck, UserX, Crown, Eye, Video } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface User {
  id: string
  username: string
  display_name?: string
  bio?: string
  avatar_url?: string
  is_verified: boolean
  is_admin: boolean
  is_moderator: boolean
  video_count: number
  total_views: number
  created_at: string
}

interface UserManagementProps {
  users: User[]
  currentUserId: string
  isAdmin: boolean
}

export default function UserManagement({ users, currentUserId, isAdmin }: UserManagementProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  // Filter and sort users
  const filteredUsers = users
    .filter((user) => {
      const matchesSearch =
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        false

      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "admin" && user.is_admin) ||
        (roleFilter === "moderator" && user.is_moderator) ||
        (roleFilter === "verified" && user.is_verified) ||
        (roleFilter === "regular" && !user.is_admin && !user.is_moderator)

      return matchesSearch && matchesRole
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case "most_videos":
          return b.video_count - a.video_count
        case "most_views":
          return b.total_views - a.total_views
        case "username":
          return a.username.localeCompare(b.username)
        case "newest":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  const getRoleBadge = (user: User) => {
    if (user.is_admin) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <Crown className="h-3 w-3" />
          Admin
        </Badge>
      )
    }
    if (user.is_moderator) {
      return (
        <Badge variant="default" className="flex items-center gap-1">
          <Shield className="h-3 w-3" />
          Moderator
        </Badge>
      )
    }
    return <Badge variant="secondary">User</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="moderator">Moderator</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="regular">Regular</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="most_videos">Most Videos</SelectItem>
              <SelectItem value="most_views">Most Views</SelectItem>
              <SelectItem value="username">Username A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* User List */}
      <Card className="bg-card border-border">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-card-foreground">
            {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""}
          </h3>
        </div>

        <div className="divide-y divide-border">
          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No users found matching your criteria.</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user.id} className="p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <Avatar className="w-12 h-12">
                      <AvatarImage
                        src={user.avatar_url || "/placeholder.svg"}
                        alt={user.display_name || user.username}
                      />
                      <AvatarFallback>{(user.display_name || user.username).charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>

                    {/* User Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-card-foreground">{user.display_name || user.username}</h4>
                        {user.is_verified && <ShieldCheck className="h-4 w-4 text-primary" />}
                      </div>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Video className="h-3 w-3" />
                          {user.video_count} videos
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {user.total_views.toLocaleString()} views
                        </div>
                        <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Role and Actions */}
                  <div className="flex items-center gap-3">
                    {getRoleBadge(user)}

                    {/* Actions */}
                    {user.id !== currentUserId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Profile
                          </DropdownMenuItem>

                          {isAdmin && (
                            <>
                              <DropdownMenuSeparator />

                              {!user.is_verified && (
                                <DropdownMenuItem>
                                  <ShieldCheck className="h-4 w-4 mr-2" />
                                  Verify User
                                </DropdownMenuItem>
                              )}

                              {!user.is_moderator && !user.is_admin && (
                                <DropdownMenuItem>
                                  <Shield className="h-4 w-4 mr-2" />
                                  Make Moderator
                                </DropdownMenuItem>
                              )}

                              {user.is_moderator && !user.is_admin && (
                                <DropdownMenuItem>
                                  <Crown className="h-4 w-4 mr-2" />
                                  Make Admin
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator />

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <UserX className="h-4 w-4 mr-2" />
                                    Ban User
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Ban User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to ban {user.display_name || user.username}? This will
                                      prevent them from accessing the platform.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                      Ban User
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
