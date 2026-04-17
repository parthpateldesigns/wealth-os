-- ============================================================
-- WealthOS — Supabase Database Schema
-- ============================================================
-- Run this in your Supabase SQL editor to set up the tables.
-- Make sure Row Level Security (RLS) is enabled.
-- ============================================================

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assets table
CREATE TABLE IF NOT EXISTS assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mutual_fund', 'stock', 'cash')),
  name TEXT NOT NULL,
  category TEXT CHECK (category IN (
    'large_cap', 'mid_cap', 'small_cap', 'flexi_cap',
    'international', 'debt', 'hybrid', 'index', 'other'
  )),
  ticker TEXT,
  quantity NUMERIC,
  avg_price NUMERIC,
  invested_amount NUMERIC NOT NULL DEFAULT 0,
  current_value NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SIP records
CREATE TABLE IF NOT EXISTS sip_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  fund_name TEXT NOT NULL,
  category TEXT CHECK (category IN (
    'large_cap', 'mid_cap', 'small_cap', 'flexi_cap',
    'international', 'debt', 'hybrid', 'index', 'other'
  )),
  monthly_amount NUMERIC NOT NULL,
  start_date DATE NOT NULL,
  current_value NUMERIC NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE sip_records ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only read/update their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Assets: full CRUD for own assets
CREATE POLICY "Users can view own assets"
  ON assets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assets"
  ON assets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assets"
  ON assets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own assets"
  ON assets FOR DELETE
  USING (auth.uid() = user_id);

-- SIP Records: full CRUD for own SIPs
CREATE POLICY "Users can view own SIPs"
  ON sip_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own SIPs"
  ON sip_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own SIPs"
  ON sip_records FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own SIPs"
  ON sip_records FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- Indexes for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_assets_user_id ON assets(user_id);
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(type);
CREATE INDEX IF NOT EXISTS idx_sip_records_user_id ON sip_records(user_id);
CREATE INDEX IF NOT EXISTS idx_sip_records_category ON sip_records(category);
