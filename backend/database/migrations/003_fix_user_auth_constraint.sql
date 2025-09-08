-- Migration: Fix user_auth table to add unique constraint on user_address

-- Add unique constraint to user_auth table
ALTER TABLE user_auth ADD CONSTRAINT user_auth_user_address_unique UNIQUE (user_address);

