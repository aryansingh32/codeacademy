-- Phase 3: DSA OS SaaS Seed Data
-- Created: 2026-02-13
-- Goal: Seed default configuration and settings for the SaaS platform

-- ==========================================
-- 1. SYSTEM CONFIG
-- ==========================================
insert into public.system_config (key, value, description) values
('app_name', '"DSA OS SaaS"', 'Application Name'),
('maintenance_mode', 'false', 'System-wide maintenance mode'),
('support_email', '"support@dsaos.com"', 'Support contact email'),
('privacy_policy_url', '"https://dsaos.com/privacy"', 'Privacy Policy Link'),
('terms_url', '"https://dsaos.com/terms"', 'Terms of Service Link')
on conflict (key) do nothing;

-- ==========================================
-- 2. GAMIFICATION SETTINGS
-- ==========================================
insert into public.gamification_settings (setting_key, value, description) values
('xp_rules', '{
  "easy": 10,
  "medium": 25,
  "hard": 50,
  "epic": 100,
  "streak_bonus": 15,
  "referral_bonus": 50,
  "project_step": 20,
  "profile_completion": 50
}', 'XP awarded for various actions'),
('streak_rules', '{
  "reset_hour_utc": 0,
  "freeze_cost": 500,
  "can_buy_freeze": true
}', 'Streak reset time and freeze costs'),
('level_formula', '{
  "base": 100,
  "exponent": 0.5
}', 'Formula parameters for level calculation')
on conflict (setting_key) do nothing;

-- ==========================================
-- 3. REFERRAL SETTINGS
-- ==========================================
insert into public.referral_settings (setting_key, value, description) values
('general', '{
  "reward_amount": 50,
  "currency": "INR",
  "min_withdrawal": 500,
  "max_referrals_per_user": 100,
  "system_enabled": true
}', 'General referral system settings')
on conflict (setting_key) do nothing;

-- ==========================================
-- 4. CATEGORIES CONFIG
-- ==========================================
insert into public.categories_config (key, name, icon, color, xp_multiplier, description, sort_order) values
('dsa', 'DSA', '🧮', '#f59e0b', 1.2, 'Data Structures & Algorithms', 1),
('flutter', 'Flutter', '📱', '#3b82f6', 1.0, 'Mobile App Development', 2),
('springboot', 'Spring Boot', '☕', '#22c55e', 1.0, 'Backend Development', 3),
('portfolio', 'Portfolio', '💼', '#ec4899', 0.8, 'Personal Branding', 4),
('freelancing', 'Freelancing', '💰', '#14b8a6', 1.1, 'Client Work', 5),
('linkedin', 'LinkedIn', '🔗', '#0077b5', 0.7, 'Professional Networking', 6),
('communication', 'Communication', '🗣️', '#f97316', 0.8, 'Soft Skills', 7)
on conflict (key) do nothing;

-- ==========================================
-- 5. BADGES CONFIG
-- ==========================================
insert into public.badges_config (key, name, icon, description, requirement, xp_bonus) values
('streak3', '3-Day Streak', '🔥', 'Maintain a 3-day streak', '{"type": "streak", "value": 3}', 50),
('streak7', 'Week Warrior', '⚡', 'Maintain a 7-day streak', '{"type": "streak", "value": 7}', 100),
('streak14', 'Fortnight Fighter', '💪', 'Maintain a 14-day streak', '{"type": "streak", "value": 14}', 200),
('streak30', 'Monthly Master', '🏆', 'Maintain a 30-day streak', '{"type": "streak", "value": 30}', 500),
('dsa10', 'Problem Solver', '🧩', 'Solve 10 DSA problems', '{"type": "dsa_solved", "value": 10}', 100),
('dsa50', 'Algorithm Adept', '🎯', 'Solve 50 DSA problems', '{"type": "dsa_solved", "value": 50}', 300),
('dsa100', 'DSA Master', '🏅', 'Solve 100 DSA problems', '{"type": "dsa_solved", "value": 100}', 1000)
on conflict (key) do nothing;

-- ==========================================
-- 6. PRICING PLANS
-- ==========================================
insert into public.pricing_plans (name, price, duration_days, features, is_active, plan_type, description, sort_order) values
('Pro Monthly', 29900, 30, '["All DSA Questions", "Priority Support", "Advanced Analytics"]', true, 'subscription', 'Best for short-term prep', 1),
('Pro Yearly', 249900, 365, '["All DSA Questions", "Priority Support", "Advanced Analytics", "Mentorship Access"]', true, 'subscription', 'Best value for serious learners', 2),
('Lifetime Access', 499900, 3650, '["Everything Forever", "Future Updates Included"]', true, 'one_time', 'One-time payment for lifetime access', 3)
on conflict do nothing; -- ID is auto-generated so conflict handling is tricky without known IDs. 
-- In a real reset we'd truncate first. Here we assume fresh DB or manual cleanup if needed.

-- ==========================================
-- 7. FEATURE FLAGS
-- ==========================================
insert into public.feature_flags (flag_key, enabled, description) values
('signup_enabled', true, 'Allow new user signups'),
('referrals_enabled', true, 'Global switch for referral system'),
('payments_enabled', true, 'Global switch for payment processing'),
('maintenance_banner', false, 'Show maintenance banner to users')
on conflict (flag_key) do nothing;
