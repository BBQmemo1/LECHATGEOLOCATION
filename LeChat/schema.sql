-- Base / charset
CREATE DATABASE IF NOT EXISTS geo_tag
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE geo_tag;

-- 1) USERS
CREATE TABLE IF NOT EXISTS users (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username     VARCHAR(64)     NOT NULL,
  email        VARCHAR(190)    NOT NULL,
  pass_hash    VARCHAR(255)    NOT NULL,
  created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_users_email (email),
  UNIQUE KEY uniq_users_username (username)
) ENGINE=InnoDB;

-- 2) SESSIONS
CREATE TABLE IF NOT EXISTS sessions (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name           VARCHAR(120)    NOT NULL,
  code           CHAR(4)         NOT NULL,
  is_public      TINYINT(1)      NOT NULL DEFAULT 1,
  owner_user_id  BIGINT UNSIGNED NOT NULL,
  created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_sessions_code (code),
  KEY idx_sessions_public_created (is_public, created_at),
  KEY idx_sessions_owner (owner_user_id),
  CONSTRAINT fk_sessions_owner
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3) SESSION_PLAYER
CREATE TABLE IF NOT EXISTS session_player (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id  BIGINT UNSIGNED NOT NULL,
  user_id     BIGINT UNSIGNED NOT NULL,
  joined_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_session_user (session_id, user_id),
  KEY idx_sp_session (session_id),
  KEY idx_sp_user (user_id),
  CONSTRAINT fk_sp_session
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  CONSTRAINT fk_sp_user
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4) PLAYER_LOCATION
CREATE TABLE IF NOT EXISTS player_location (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     BIGINT UNSIGNED NOT NULL,
  session_id  BIGINT UNSIGNED NOT NULL,
  latitude    DECIMAL(10,7)   NOT NULL,
  longitude   DECIMAL(10,7)   NOT NULL,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_loc_session_user (session_id, user_id),
  KEY idx_pl_session (session_id),
  KEY idx_pl_user (user_id),
  CONSTRAINT fk_pl_session
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  CONSTRAINT fk_pl_user
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  CHECK (latitude  BETWEEN -90  AND 90),
  CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;
