/*
  # FaceTube Manager - Tabela de Canais

  1. Nova Tabela
    - `channels`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key para auth.users)
      - `name` (text) - Nome do canal
      - `niche` (text) - Nicho do canal
      - `status` (text) - Status do canal (ativo, pausado, planejamento)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Habilitar RLS na tabela `channels`
    - Usuários autenticados podem criar seus próprios canais
    - Usuários podem visualizar apenas seus próprios canais
    - Usuários podem atualizar apenas seus próprios canais
    - Usuários podem deletar apenas seus próprios canais
*/

CREATE TABLE IF NOT EXISTS channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  niche text NOT NULL,
  status text NOT NULL DEFAULT 'planejamento',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own channels"
  ON channels FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own channels"
  ON channels FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own channels"
  ON channels FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own channels"
  ON channels FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS channels_user_id_idx ON channels(user_id);