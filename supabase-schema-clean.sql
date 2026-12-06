-- Clean up existing objects first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();
DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
DROP TRIGGER IF EXISTS update_wifi_usage_updated_at ON wifi_usage;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP VIEW IF EXISTS monthly_summaries;

-- Remove tables from realtime publication if they exist (ignore errors)
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE transactions;
EXCEPTION WHEN undefined_table THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE wifi_usage;
EXCEPTION WHEN undefined_table THEN NULL; END $$;

DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS wifi_usage;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- WiFi Usage table
CREATE TABLE wifi_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  data_used_gb DECIMAL(10, 2) NOT NULL,
  cost DECIMAL(10, 2) NOT NULL,
  provider TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wifi_usage ENABLE ROW LEVEL SECURITY;

-- Policies: users can only access their own data
CREATE POLICY "Users can view own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" ON transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions" ON transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions" ON transactions
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own wifi_usage" ON wifi_usage
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wifi_usage" ON wifi_usage
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wifi_usage" ON wifi_usage
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own wifi_usage" ON wifi_usage
  FOR DELETE USING (auth.uid() = user_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wifi_usage_updated_at
  BEFORE UPDATE ON wifi_usage
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Monthly summary view
CREATE VIEW monthly_summaries AS
SELECT
  t.user_id,
  to_char(t.date, 'YYYY-MM') AS month,
  COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'), 0) AS income,
  COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense'), 0) AS expenses,
  COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'), 0) -
  COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense'), 0) AS balance,
  COALESCE(SUM(w.cost), 0) AS wifi_cost,
  COALESCE(SUM(w.data_used_gb), 0) AS wifi_data_gb
FROM transactions t
LEFT JOIN wifi_usage w
  ON w.user_id = t.user_id
  AND to_char(w.date, 'YYYY-MM') = to_char(t.date, 'YYYY-MM')
GROUP BY t.user_id, to_char(t.date, 'YYYY-MM');

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE wifi_usage;

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- No additional profile table needed, RLS handles isolation
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();