"use client"

import { useActionState, useState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Play, Mail } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { signIn, resetPassword } from "@/lib/actions"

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
          Signing in...
        </>
      ) : (
        "Sign In"
      )}
    </Button>
  )
}

function ResetButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} variant="outline" className="w-full bg-transparent">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Sending reset email...
        </>
      ) : (
        <>
          <Mail className="mr-2 h-4 w-4" />
          Send Reset Email
        </>
      )}
    </Button>
  )
}

export default function LoginForm() {
  const router = useRouter()
  const [state, formAction] = useActionState(signIn, null)
  const [resetState, resetAction] = useActionState(resetPassword, null)
  const [showResetForm, setShowResetForm] = useState(false)

  // Handle successful login by redirecting
  useEffect(() => {
    if (state?.success) {
      router.push("/")
    }
  }, [state, router])

  return (
    <div className="w-full max-w-md space-y-8">
      {/* Logo and Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Play className="h-10 w-10 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">VideoShare</h1>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            {showResetForm ? "Reset Password" : "Welcome back"}
          </h2>
          <p className="text-muted-foreground">
            {showResetForm
              ? "Enter your email to receive a password reset link"
              : "Sign in to your account to continue"}
          </p>
        </div>
      </div>

      {/* Login/Reset Form Card */}
      <Card className="bg-card border-border">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl text-card-foreground">{showResetForm ? "Reset Password" : "Sign In"}</CardTitle>
        </CardHeader>
        <CardContent>
          {!showResetForm ? (
            <form action={formAction} className="space-y-4">
              {state?.error && (
                <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg text-sm">
                  {state.error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="identifier" className="block text-sm font-medium text-card-foreground">
                    Email or Username
                  </label>
                  <Input
                    id="identifier"
                    name="identifier"
                    type="text"
                    placeholder="Enter your email or username"
                    required
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-medium text-card-foreground">
                    Password
                  </label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    required
                    className="bg-input border-border text-foreground focus:ring-ring"
                  />
                </div>
              </div>

              <SubmitButton />
            </form>
          ) : (
            <form action={resetAction} className="space-y-4">
              {resetState?.error && (
                <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg text-sm">
                  {resetState.error}
                </div>
              )}

              {resetState?.success && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg text-sm">
                  {resetState.success}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="reset-email" className="block text-sm font-medium text-card-foreground">
                  Email Address
                </label>
                <Input
                  id="reset-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  required
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                />
              </div>

              <ResetButton />
            </form>
          )}

          <div className="mt-6 space-y-4">
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowResetForm(!showResetForm)}
                className="text-primary hover:text-primary/80 font-medium text-sm"
              >
                {showResetForm ? "Back to Sign In" : "Forgot your password?"}
              </button>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground text-sm">
                Don't have an account?{" "}
                <a href="/auth/sign-up" className="text-primary hover:text-primary/80 font-medium">
                  Sign up here
                </a>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
