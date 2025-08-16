-- Insert default categories
INSERT INTO public.categories (name, slug, description, sort_order) VALUES
  ('Entertainment', 'entertainment', 'Fun and entertaining videos', 1),
  ('Music', 'music', 'Music videos and performances', 2),
  ('Gaming', 'gaming', 'Gaming content and reviews', 3),
  ('Education', 'education', 'Educational and tutorial content', 4),
  ('Sports', 'sports', 'Sports highlights and content', 5),
  ('Technology', 'technology', 'Tech reviews and tutorials', 6),
  ('Comedy', 'comedy', 'Funny and comedic content', 7),
  ('News', 'news', 'News and current events', 8),
  ('Lifestyle', 'lifestyle', 'Lifestyle and vlog content', 9),
  ('Other', 'other', 'Miscellaneous content', 10)
ON CONFLICT (slug) DO NOTHING;

-- Insert some common tags
INSERT INTO public.tags (name, slug) VALUES
  ('Trending', 'trending'),
  ('Popular', 'popular'),
  ('New', 'new'),
  ('Hot', 'hot'),
  ('Viral', 'viral'),
  ('Featured', 'featured'),
  ('HD', 'hd'),
  ('4K', '4k'),
  ('Amateur', 'amateur'),
  ('Professional', 'professional')
ON CONFLICT (slug) DO NOTHING;
