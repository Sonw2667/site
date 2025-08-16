-- Insert sample categories
INSERT INTO public.categories (name, slug, description, sort_order) VALUES
('Entertainment', 'entertainment', 'Fun and entertaining videos', 1),
('Music', 'music', 'Music videos and performances', 2),
('Gaming', 'gaming', 'Gaming content and streams', 3),
('Education', 'education', 'Educational and tutorial content', 4),
('Sports', 'sports', 'Sports highlights and content', 5),
('Technology', 'technology', 'Tech reviews and tutorials', 6)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample tags
INSERT INTO public.tags (name, slug) VALUES
('trending', 'trending'),
('popular', 'popular'),
('new', 'new'),
('featured', 'featured'),
('viral', 'viral'),
('comedy', 'comedy'),
('tutorial', 'tutorial'),
('review', 'review')
ON CONFLICT (slug) DO NOTHING;
