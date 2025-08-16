-- Script to promote an existing user to super admin
-- IMPORTANT: You must first create a regular user account through the signup process
-- Then replace 'your-username-here' with your actual username

-- Method 1: Promote user by username (recommended)
UPDATE profiles 
SET is_admin = true, is_moderator = true, is_verified = true
WHERE username = 'your-username-here';

-- Method 2: Promote user by checking if they exist first
-- Uncomment the lines below and replace 'your-username-here' with your actual username
-- DO $$
-- BEGIN
--   IF EXISTS (SELECT 1 FROM profiles WHERE username = 'your-username-here') THEN
--     UPDATE profiles 
--     SET is_admin = true, is_moderator = true, is_verified = true
--     WHERE username = 'your-username-here';
--     RAISE NOTICE 'User promoted to admin successfully';
--   ELSE
--     RAISE NOTICE 'User not found. Please create an account first through the signup process';
--   END IF;
-- END $$;

-- Verify the admin user was created
SELECT username, is_admin, is_moderator, is_verified 
FROM profiles 
WHERE is_admin = true;
