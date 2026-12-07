UPDATE "users"
SET "avatar_url" = substring("avatar_url" from '(/uploads/avatars/.*)$')
WHERE "avatar_url" ~ '^https?://[^/]+/uploads/avatars/';
