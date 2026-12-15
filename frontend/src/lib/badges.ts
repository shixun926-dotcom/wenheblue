// 由 manifest.json 生成；图片为带字版本，位于 public/assets/badges/

export interface BadgeMeta {
  id: number
  category: string
  name: string
  nameEn: string
  condition: string
  conditionEn: string
  hidden: boolean
  img: string
}

export const BADGES: BadgeMeta[] = [
  { id: 1, category: 'Newcomer', name: '初次相遇', nameEn: "First Meeting", condition: '注册并首次登录', conditionEn: "Register and sign in for the first time", hidden: false, img: '/assets/badges/icons/badge_01.webp' },
  { id: 2, category: 'Newcomer', name: '崭新名片', nameEn: "Fresh Calling Card", condition: '完善头像、昵称和简介', conditionEn: "Complete avatar, nickname and profile", hidden: false, img: '/assets/badges/icons/badge_02.webp' },
  { id: 3, category: 'Newcomer', name: '翻开第一页', nameEn: "Turn the First Page", condition: '首次阅读一篇文章', conditionEn: "Read an article for the first time", hidden: false, img: '/assets/badges/icons/badge_03.webp' },
  { id: 4, category: 'Newcomer', name: '留下足迹', nameEn: "Leave a Footprint", condition: '首次发表有效评论', conditionEn: "Post a valid comment for the first time", hidden: false, img: '/assets/badges/icons/badge_04.webp' },
  { id: 5, category: 'Newcomer', name: '心有所属', nameEn: "Favour Found", condition: '首次收藏一篇文章', conditionEn: "Bookmark an article for the first time", hidden: false, img: '/assets/badges/icons/badge_05.webp' },
  { id: 6, category: 'Newcomer', name: '一见倾心', nameEn: "Love at First Sight", condition: '首次点赞一篇文章', conditionEn: "Like an article for the first time", hidden: false, img: '/assets/badges/icons/badge_06.webp' },
  { id: 7, category: 'Activity', name: '偶尔来坐', nameEn: "Drop By Sometimes", condition: '累计访问 3 天', conditionEn: "Visit on 3 cumulative days", hidden: false, img: '/assets/badges/icons/badge_07.webp' },
  { id: 8, category: 'Activity', name: '常来看看', nameEn: "Come Often", condition: '累计访问 15 天', conditionEn: "Visit on 15 cumulative days", hidden: false, img: '/assets/badges/icons/badge_08.webp' },
  { id: 9, category: 'Activity', name: '熟悉的访客', nameEn: "Familiar Visitor", condition: '累计访问 50 天', conditionEn: "Visit on 50 cumulative days", hidden: false, img: '/assets/badges/icons/badge_09.webp' },
  { id: 10, category: 'Activity', name: '博客常客', nameEn: "Blog Regular", condition: '累计访问 100 天', conditionEn: "Visit on 100 cumulative days", hidden: false, img: '/assets/badges/icons/badge_10.webp' },
  { id: 11, category: 'Activity', name: '初识文字', nameEn: "First Words", condition: '累计阅读 5 篇文章', conditionEn: "Read 5 articles in total", hidden: false, img: '/assets/badges/icons/badge_11.webp' },
  { id: 12, category: 'Activity', name: '书页漫游者', nameEn: "Page Wanderer", condition: '累计阅读 20 篇文章', conditionEn: "Read 20 articles in total", hidden: false, img: '/assets/badges/icons/badge_12.webp' },
  { id: 13, category: 'Activity', name: '博览群文', nameEn: "Well-Read", condition: '累计阅读 50 篇文章', conditionEn: "Read 50 articles in total", hidden: false, img: '/assets/badges/icons/badge_13.webp' },
  { id: 14, category: 'Activity', name: '阅读收藏家', nameEn: "Avid Collector", condition: '累计阅读 100 篇文章', conditionEn: "Read 100 articles in total", hidden: false, img: '/assets/badges/icons/badge_14.webp' },
  { id: 15, category: 'Contribution', name: '拾遗者', nameEn: "Finder of Lost Things", condition: '首次提交被采纳的文章纠错', conditionEn: "First approved correction", hidden: false, img: '/assets/badges/icons/badge_15.webp' },
  { id: 16, category: 'Contribution', name: '灵感提供者', nameEn: "Inspiration Provider", condition: '首次提出被采纳的文章选题', conditionEn: "First approved topic suggestion", hidden: false, img: '/assets/badges/icons/badge_16.webp' },
  { id: 17, category: 'Contribution', name: '文字校对官', nameEn: "Proofreader", condition: '累计 5 次纠错被采纳', conditionEn: "5 approved corrections", hidden: false, img: '/assets/badges/icons/badge_17.webp' },
  { id: 18, category: 'Contribution', name: '幕后共建者', nameEn: "Behind-the-Scenes Builder", condition: '累计 10 次有效建议被采纳', conditionEn: "10 accepted suggestions", hidden: false, img: '/assets/badges/icons/badge_18.webp' },
  { id: 19, category: 'Contribution', name: '特邀作者', nameEn: "Guest Author", condition: '参与一次投稿并被发布', conditionEn: "One submission published", hidden: false, img: '/assets/badges/icons/badge_19.webp' },
  { id: 20, category: 'Contribution', name: '特别鸣谢', nameEn: "Special Thanks", condition: '由博主手动授予有突出贡献的用户', conditionEn: "Manually awarded by the author", hidden: false, img: '/assets/badges/icons/badge_20.webp' },
  { id: 21, category: 'Social', name: '有话想说', nameEn: "Something to Say", condition: '累计发表 5 条评论', conditionEn: "Post 5 comments in total", hidden: false, img: '/assets/badges/icons/badge_21.webp' },
  { id: 22, category: 'Social', name: '畅所欲言', nameEn: "Speaking Freely", condition: '累计发表 20 条评论', conditionEn: "Post 20 comments in total", hidden: false, img: '/assets/badges/icons/badge_22.webp' },
  { id: 23, category: 'Social', name: '评论区熟客', nameEn: "Comment Regular", condition: '累计发表 50 条评论', conditionEn: "Post 50 comments in total", hidden: false, img: '/assets/badges/icons/badge_23.webp' },
  { id: 24, category: 'Social', name: '思想碰撞', nameEn: "Meeting of Minds", condition: '累计发表 100 条评论', conditionEn: "Post 100 comments in total", hidden: false, img: '/assets/badges/icons/badge_24.webp' },
  { id: 25, category: 'Social', name: '知音', nameEn: "Kindred Spirit", condition: '首次获得博主回复', conditionEn: "First reply from the author", hidden: false, img: '/assets/badges/icons/badge_25.webp' },
  { id: 26, category: 'Social', name: '言之有物', nameEn: "To the Point", condition: '评论累计获得 10 个点赞', conditionEn: "10 likes on your comments", hidden: false, img: '/assets/badges/icons/badge_26.webp' },
  { id: 27, category: 'Social', name: '妙语连珠', nameEn: "Silver Tongue", condition: '评论累计获得 50 个点赞', conditionEn: "50 likes on your comments", hidden: false, img: '/assets/badges/icons/badge_27.webp' },
  { id: 28, category: 'Social', name: '深度交流', nameEn: "Deep Exchange", condition: '累计 10 条评论被博主标记为优质评论', conditionEn: "10 comments marked as quality", hidden: false, img: '/assets/badges/icons/badge_28.webp' },
  { id: 29, category: 'Milestone', name: '相识一月', nameEn: "One Month Acquaintance", condition: '注册满 30 天', conditionEn: "Registered for 30 days", hidden: false, img: '/assets/badges/icons/badge_29.webp' },
  { id: 30, category: 'Milestone', name: '四季同行', nameEn: "Four Seasons Together", condition: '注册满 1 年', conditionEn: "Registered for 1 year", hidden: false, img: '/assets/badges/icons/badge_30.webp' },
  { id: 31, category: 'Milestone', name: '岁月见证者', nameEn: "Years of Witness", condition: '注册满 2 年', conditionEn: "Registered for 2 years", hidden: false, img: '/assets/badges/icons/badge_31.webp' },
  { id: 32, category: 'Milestone', name: '一路相伴', nameEn: "All the Way Along", condition: '注册满 3 年', conditionEn: "Registered for 3 years", hidden: false, img: '/assets/badges/icons/badge_32.webp' },
  { id: 33, category: 'Milestone', name: '最初的伙伴', nameEn: "The Earliest Friend", condition: '博客搬迁至新上线前已注册的用户', conditionEn: "Registered before the site migration", hidden: false, img: '/assets/badges/icons/badge_33.webp' },
  { id: 34, category: 'Milestone', name: '百篇见证者', nameEn: "Hundredth Post Witness", condition: '博客发布第 100 篇文章时已注册的用户', conditionEn: "Registered when the 100th post was published", hidden: false, img: '/assets/badges/icons/badge_34.webp' },
  { id: 35, category: 'Milestone', name: '周年见证者', nameEn: "Anniversary Witness", condition: '参与博客周年纪念活动', conditionEn: "Joined an anniversary event", hidden: false, img: '/assets/badges/icons/badge_35.webp' },
  { id: 36, category: 'Hidden / Easter Egg', name: '相猫发现者', nameEn: "Cat Spotter", condition: '首次发现博客中的猫咪彩蛋', conditionEn: "Discover the cat easter egg", hidden: true, img: '/assets/badges/icons/badge_36.webp' },
  { id: 37, category: 'Hidden / Easter Egg', name: '摸鱼搭子', nameEn: "Slack Buddy", condition: '触发隐藏的趣味互动', conditionEn: "Trigger a hidden playful interaction", hidden: true, img: '/assets/badges/icons/badge_37.webp' },
  { id: 38, category: 'Hidden / Easter Egg', name: '时光旅人', nameEn: "Time Traveller", condition: '阅读博客发布的第一篇文章', conditionEn: "Read the very first post", hidden: true, img: '/assets/badges/icons/badge_38.webp' },
  { id: 39, category: 'Hidden / Easter Egg', name: '无所不知', nameEn: "Knows It All", condition: '探索全部主要功能页', conditionEn: "Explore all main sections", hidden: true, img: '/assets/badges/icons/badge_39.webp' },
  { id: 40, category: 'Hidden / Easter Egg', name: '色彩魔法师', nameEn: "Colour Magician", condition: '体验博客的不同主题模式', conditionEn: "Try different theme modes", hidden: true, img: '/assets/badges/icons/badge_40.webp' },
  { id: 41, category: 'Hidden / Easter Egg', name: '寻宝猎人', nameEn: "Treasure Hunter", condition: '找到博客中全部隐藏彩蛋', conditionEn: "Find all hidden easter eggs", hidden: true, img: '/assets/badges/icons/badge_41.webp' },
  { id: 42, category: 'Hidden / Easter Egg', name: '猫咪守护者', nameEn: "Cat Guardian", condition: '找齐猫咪系列隐藏成就', conditionEn: "Collect all cat-series achievements", hidden: true, img: '/assets/badges/icons/badge_42.webp' },
  { id: 43, category: 'Hidden / Easter Egg', name: '冬日来信', nameEn: "Letter from Winter", condition: '参与冬季限定活动', conditionEn: "Join the winter event", hidden: true, img: '/assets/badges/icons/badge_43.webp' },
  { id: 44, category: 'Hidden / Easter Egg', name: '新岁相逢', nameEn: "New Year Reunion", condition: '参与新年限定活动', conditionEn: "Join the new year event", hidden: true, img: '/assets/badges/icons/badge_44.webp' },
  { id: 45, category: 'Hidden / Easter Egg', name: '神秘访客', nameEn: "Mysterious Visitor", condition: '触发特殊隐藏事件', conditionEn: "Trigger a special hidden event", hidden: true, img: '/assets/badges/icons/badge_45.webp' },
]

export const BADGE_BY_ID = new Map(BADGES.map((b) => [b.id, b]))
