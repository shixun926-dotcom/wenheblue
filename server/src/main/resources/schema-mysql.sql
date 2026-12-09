CREATE TABLE IF NOT EXISTS comment (
  id BIGINT NOT NULL AUTO_INCREMENT,
  page_key VARCHAR(120) NOT NULL,
  nickname VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  website VARCHAR(240) NULL,
  content VARCHAR(1200) NOT NULL,
  parent_id BIGINT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'zh',
  ip_hash VARCHAR(64) NULL,
  user_agent VARCHAR(300) NULL,
  image_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_comment_page (page_key, created_at),
  KEY idx_comment_email (email),
  KEY idx_comment_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 老库补列：列已存在时会报错，需配合 spring.sql.init.continue-on-error=true
ALTER TABLE comment ADD COLUMN image_url VARCHAR(500) NULL;

-- ===== 共享农场 Shared Farm 一期 =====
CREATE TABLE IF NOT EXISTS game_user (
  pid VARCHAR(64) NOT NULL,
  name VARCHAR(24) NOT NULL,
  username VARCHAR(32) NULL,
  password_hash VARCHAR(80) NULL,
  is_guest TINYINT NOT NULL DEFAULT 1,
  coins INT NOT NULL DEFAULT 500,
  xp INT NOT NULL DEFAULT 0,
  land_count INT NOT NULL DEFAULT 0,
  token VARCHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at DATETIME NULL,
  PRIMARY KEY (pid),
  UNIQUE KEY uk_game_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS wallet_txn (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  delta INT NOT NULL,
  balance_after INT NOT NULL,
  reason VARCHAR(40) NOT NULL,
  biz_no VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_wallet_biz (biz_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS farm_land (
  plot_no VARCHAR(12) NOT NULL,
  x INT NOT NULL,
  y INT NOT NULL,
  zone VARCHAR(8) NOT NULL DEFAULT 'field',
  owner_pid VARCHAR(64) NULL,
  owner_name VARCHAR(24) NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'wild',
  land_level INT NOT NULL DEFAULT 1,
  claimed_at DATETIME NULL,
  PRIMARY KEY (plot_no),
  UNIQUE KEY uk_land_coord (x, y),
  KEY idx_land_owner (owner_pid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS land_crop (
  id BIGINT NOT NULL AUTO_INCREMENT,
  plot_no VARCHAR(12) NOT NULL,
  crop_id VARCHAR(16) NOT NULL,
  owner_pid VARCHAR(64) NOT NULL,
  planted_at DATETIME NOT NULL,
  mature_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_crop_plot (plot_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS land_message (
  id BIGINT NOT NULL AUTO_INCREMENT,
  plot_no VARCHAR(12) NOT NULL,
  msg_type VARCHAR(8) NOT NULL DEFAULT 'chat',
  author_pid VARCHAR(64) NOT NULL,
  author_name VARCHAR(24) NOT NULL,
  content VARCHAR(120) NOT NULL,
  likes INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_message_plot (plot_no, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS player_inventory (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  item_id VARCHAR(32) NOT NULL,
  count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uk_inventory_item (user_pid, item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 墨池：鱼（逻辑状态）与玩家账本
CREATE TABLE IF NOT EXISTS pond_fish (
  id VARCHAR(24) NOT NULL,
  species VARCHAR(16) NOT NULL,
  name VARCHAR(20) NOT NULL DEFAULT '',
  owner_pid VARCHAR(48) NOT NULL,
  owner_name VARCHAR(24) NOT NULL,
  growth INT NOT NULL DEFAULT 20,
  eats INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pond_fish_owner (owner_pid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS pond_player (
  pid VARCHAR(48) NOT NULL,
  name VARCHAR(24) NULL,
  coins INT NOT NULL DEFAULT 150,
  food INT NOT NULL DEFAULT 40,
  named_count INT NOT NULL DEFAULT 0,
  sold_count INT NOT NULL DEFAULT 0,
  earned INT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (pid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 墨池：撒进水里、还没被鱼吃掉的鱼食。位置是池内归一化坐标，客户端据此还原画面。
CREATE TABLE IF NOT EXISTS pond_pellet (
  id VARCHAR(24) NOT NULL,
  u DOUBLE NOT NULL DEFAULT 0,
  v DOUBLE NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
