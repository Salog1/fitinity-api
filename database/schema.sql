-- Fitinity Community - modelagem do banco (PostgreSQL)
-- Se você já criou as tabelas com uma versão anterior, apague-as (DROP TABLE comments, likes, posts, users CASCADE;)
-- e rode `npm run db:init` novamente.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  headline      VARCHAR(150),          -- frase abaixo do nome no perfil ("you are what you eat")
  avatar_url    VARCHAR(255),
  cover_url     VARCHAR(255),          -- imagem de capa do perfil
  phone         VARCHAR(30),
  linkedin      VARCHAR(255),
  instagram     VARCHAR(100),
  show_phone     BOOLEAN NOT NULL DEFAULT TRUE,   -- chaves de privacidade da tela "My Profile_info"
  show_linkedin  BOOLEAN NOT NULL DEFAULT TRUE,
  show_instagram BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS posts (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      VARCHAR(150) NOT NULL,
  content    TEXT NOT NULL,
  category   VARCHAR(50),              -- ex.: Nutrition, Mobility, Sleep
  image_url  VARCHAR(255),             -- imagem de capa do artigo
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS likes (
  id      SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT likes_user_post_unique UNIQUE (user_id, post_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts (LOWER(category));
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments (post_id, created_at);
CREATE INDEX IF NOT EXISTS idx_likes_post_id ON likes (post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes (user_id);
