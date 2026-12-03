# Modelagem do banco de dados

Banco: PostgreSQL. Script completo em [`database/schema.sql`](../database/schema.sql).

```mermaid
erDiagram
    USERS ||--o{ POSTS : "publica"
    USERS ||--o{ COMMENTS : "escreve"
    USERS ||--o{ LIKES : "curte"
    POSTS ||--o{ COMMENTS : "recebe"
    POSTS ||--o{ LIKES : "recebe"

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar headline
        varchar avatar_url
        varchar cover_url
        varchar phone
        varchar linkedin
        varchar instagram
        boolean show_phone
        boolean show_linkedin
        boolean show_instagram
        timestamptz created_at
    }
    POSTS {
        int id PK
        int user_id FK
        varchar title
        text content
        varchar category
        varchar image_url
        timestamptz created_at
        timestamptz updated_at
    }
    LIKES {
        int id PK
        int user_id FK
        int post_id FK
    }
    COMMENTS {
        int id PK
        int user_id FK
        int post_id FK
        text content
        timestamptz created_at
        timestamptz updated_at
    }
```

## Regras de integridade

- `users.email` é único (e sempre salvo em minúsculas).
- `likes` tem restrição única `(user_id, post_id)`: um usuário curte uma publicação no máximo uma vez.
- Todas as chaves estrangeiras usam `ON DELETE CASCADE`: ao excluir uma publicação, suas curtidas e comentários são removidos junto.
- `password_hash` guarda apenas o hash bcrypt; nunca é devolvido pela API.
- Imagens ficam em disco (`uploads/`); o banco guarda só o caminho (`/uploads/avatars/<uuid>.jpg`).

## Campos que vêm do protótipo (Figma)

- `users.headline`: frase abaixo do nome no perfil ("you are what you eat").
- `users.cover_url`: imagem de capa do perfil.
- `users.phone`, `linkedin`, `instagram` e as chaves `show_*`: tela "My Profile_info" (privacy). Quando uma chave está desligada, o contato não aparece no perfil visto por outras pessoas.
- `posts.title`: título do artigo. `posts.category`: categoria da Home (Nutrition, Mobility, Sleep...). `posts.image_url`: capa do artigo.
- Os favoritos (coração) usam a própria tabela `likes`.
