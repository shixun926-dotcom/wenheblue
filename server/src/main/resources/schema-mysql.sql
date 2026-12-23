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
ALTER TABLE comment ADD COLUMN user_pid VARCHAR(64) NULL;
ALTER TABLE comment ADD COLUMN avatar_url VARCHAR(512) NULL;
ALTER TABLE comment ADD INDEX idx_comment_user (user_pid);

-- ===== 站点账号体系：账号复用 game_user，会话独立，避免与游戏登录互相顶号 =====
CREATE TABLE IF NOT EXISTS site_session (
  token VARCHAR(64) NOT NULL,
  user_pid VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (token),
  KEY idx_site_session_user (user_pid),
  KEY idx_site_session_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 账号类限流计数：按 key（IP / 账号 / 注册）跨实例共享，重启不丢失
CREATE TABLE IF NOT EXISTS auth_attempt (
  attempt_key VARCHAR(128) NOT NULL,
  window_start DATETIME NOT NULL,
  fail_count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (attempt_key),
  KEY idx_auth_attempt_window (window_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 短信/邮箱验证码：按账号存 6 位码，有效期与校验次数受限
CREATE TABLE IF NOT EXISTS verification_code (
  account VARCHAR(128) NOT NULL,
  code VARCHAR(8) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (account)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS post_like (
  id BIGINT NOT NULL AUTO_INCREMENT,
  page_key VARCHAR(120) NOT NULL,
  user_pid VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_post_like_user (page_key, user_pid),
  KEY idx_post_like_page (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS download_resource (
  slug VARCHAR(80) NOT NULL,
  file_name VARCHAR(200) NOT NULL,
  url VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS download_log (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  slug VARCHAR(80) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_download_log_user (user_pid, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO download_resource (slug, file_name, url)
SELECT 'webase-front-v155', 'webase-front.zip',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/webase-front/webase-front.zip'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'webase-front-v155');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'crossdesk-win-x64', 'CrossDesk-v1.7.8-1-win-x64-setup.exe',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/crossdesk/CrossDesk-v1.7.8-1-win-x64-setup.exe'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'crossdesk-win-x64');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'crossdesk-android-arm64', 'crossdesk-android-arm64-v1.7.8-1-20261201.apk',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/crossdesk/crossdesk-android-arm64-v1.7.8-1-20261201.apk'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'crossdesk-android-arm64');

-- 兼容旧数据：把指向 wenheblue.cn 直链的 APK 迁到 OSS bucket 后短签
UPDATE download_resource
SET url = 'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/crossdesk/crossdesk-android-arm64-v1.7.8-1-20261201.apk'
WHERE slug = 'crossdesk-android-arm64'
  AND url LIKE 'https://wenheblue.cn/downloads/crossdesk-android-arm64%';
INSERT INTO download_resource (slug, file_name, url)
SELECT 'bonelink-design-doc', 'BoneLink-设计文档.md',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/docs/2026/12/BoneLink-%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3.md'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'bonelink-design-doc');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'finalshell-win-x64', 'FinalShell-win-x64-20261206.exe',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/finalshell/FinalShell-win-x64-20261206.exe'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'finalshell-win-x64');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'learn-game-7zip', '7z2606-x64.exe',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/learn-game/7z2606-x64.exe'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'learn-game-7zip');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'learn-game-kaspersky', 'kaspersky4win202121.27.6.532abczh-Hans_46411.exe',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/learn-game/kaspersky4win202121.27.6.532abczh-Hans_46411.exe'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'learn-game-kaspersky');
INSERT INTO download_resource (slug, file_name, url)
SELECT 'ghostlink-v050-full', '孤山独影-局域网联机补丁-GhostLink-v0.5.0.zip',
       'https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/ghostlink/%E5%AD%A4%E5%B1%B1%E7%8B%AC%E5%BD%B1-%E5%B1%80%E5%9F%9F%E7%BD%91%E8%81%94%E6%9C%BA%E8%A1%A5%E4%B8%81-GhostLink-v0.5.0.zip'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM download_resource WHERE slug = 'ghostlink-v050-full');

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
  avatar_url VARCHAR(512) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at DATETIME NULL,
  PRIMARY KEY (pid),
  UNIQUE KEY uk_game_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 兼容旧库：已存在的表补 avatar_url 列（重复执行会报错，由 continue-on-error 忽略）
ALTER TABLE game_user ADD COLUMN avatar_url VARCHAR(512) NULL;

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

-- ===== 徽章系统 =====
CREATE TABLE IF NOT EXISTS user_badge (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  badge_id INT NOT NULL,
  equipped TINYINT NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  earned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_badge (user_pid, badge_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS badge_event (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  event_key VARCHAR(48) NOT NULL,
  ref_value VARCHAR(160) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_badge_event_user_key (user_pid, event_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ===== 音乐模块 =====
-- 听歌记录：账号每「开始播放」一次写一条，累计得出「已听 n 遍」（全部曲目合计）
CREATE TABLE IF NOT EXISTS music_listen (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_pid VARCHAR(64) NOT NULL,
  slug VARCHAR(80) NOT NULL,
  listened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_music_listen_user (user_pid),
  KEY idx_music_listen_user_slug (user_pid, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS star_save (pid VARCHAR(100) PRIMARY KEY, revision BIGINT NOT NULL, payload TEXT NOT NULL);

-- ===== 内部聊天 Chat =====
CREATE TABLE IF NOT EXISTS chat_whitelist (
  user_pid VARCHAR(64) NOT NULL,
  added_by VARCHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_pid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS chat_conversation (
  id BIGINT NOT NULL AUTO_INCREMENT,
  type VARCHAR(10) NOT NULL,
  name VARCHAR(80) NULL,
  owner_pid VARCHAR(64) NOT NULL,
  pair_key VARCHAR(160) NULL,
  last_message VARCHAR(200) NULL,
  last_message_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_chat_pair (pair_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS chat_member (
  id BIGINT NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT NOT NULL,
  user_pid VARCHAR(64) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'member',
  last_read_message_id BIGINT NOT NULL DEFAULT 0,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_chat_member (conversation_id, user_pid),
  KEY idx_chat_member_user (user_pid, conversation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS chat_message (
  id BIGINT NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT NOT NULL,
  sender_pid VARCHAR(64) NOT NULL,
  sender_name VARCHAR(40) NOT NULL,
  sender_avatar VARCHAR(512) NULL,
  kind VARCHAR(12) NOT NULL DEFAULT 'text',
  content VARCHAR(2000) NOT NULL DEFAULT '',
  image_url VARCHAR(512) NULL,
  client_msg_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_chat_message_client (conversation_id, client_msg_id),
  KEY idx_chat_message_conv (conversation_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS chat_ws_ticket (
  ticket VARCHAR(64) NOT NULL,
  user_pid VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (ticket),
  KEY idx_chat_ticket_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
