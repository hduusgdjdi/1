/*
  # 创建手机号生成器国家表

  1. 新表
    - `phone_countries`
      - `id` (uuid, 主键)
      - `name` (text, 国家名称)
      - `code` (text, 国家代码, 如 US, CN)
      - `dial_code` (text, 区号, 如 +86)
      - `format` (text, 手机号格式规则)
      - `example` (text, 示例号码)
      - `prefix_rules` (jsonb, 前缀规则)
      - `length` (int, 号码长度)
      - `created_at` (timestamptz)

  2. 安全
    - 启用 RLS
    - 添加公开读取策略（无需认证）
*/

CREATE TABLE IF NOT EXISTS phone_countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  dial_code text NOT NULL,
  format text NOT NULL,
  example text NOT NULL,
  prefix_rules jsonb DEFAULT '[]'::jsonb,
  length int NOT NULL DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE phone_countries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read phone countries"
  ON phone_countries
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 创建索引优化搜索
CREATE INDEX IF NOT EXISTS idx_phone_countries_name ON phone_countries(name);
CREATE INDEX IF NOT EXISTS idx_phone_countries_code ON phone_countries(code);
CREATE INDEX IF NOT EXISTS idx_phone_countries_dial_code ON phone_countries(dial_code);
