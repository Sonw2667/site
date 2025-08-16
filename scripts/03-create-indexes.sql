-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_videos_user_id ON public.videos(user_id);
CREATE INDEX IF NOT EXISTS idx_videos_category_id ON public.videos(category_id);
CREATE INDEX IF NOT EXISTS idx_videos_created_at ON public.videos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_view_count ON public.videos(view_count DESC);
CREATE INDEX IF NOT EXISTS idx_videos_trending ON public.videos(is_trending, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_featured ON public.videos(is_featured, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_user_video ON public.likes(user_id, video_id);
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON public.comments(video_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_subscriber ON public.subscriptions(subscriber_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_channel ON public.subscriptions(channel_id);
