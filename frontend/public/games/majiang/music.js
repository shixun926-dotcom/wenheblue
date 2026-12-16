/**
 * 背景音乐模块
 * ------------------------------------------------------------------
 * 曲目清单集中在此。新增音乐只需追加一项 TRACKS，并把对应音频文件
 * 放到 ./music/ 目录即可，无需改动其它代码。
 * author 字段按授权要求，作为「哔哩哔哩名字」展示在音乐选择面板。
 *
 * 联机时由服务端持有全局播放时钟（曲目索引 + 起始时间戳）；本模块只
 * 负责本地音频的播放/暂停/跳转，是否出声由玩家各自决定（个人开关）。
 */
export const TRACKS = [
  {
    id: 'bangbang',
    name: '邦吧邦吧邦吧',
    subtitle: '诗歌剧の司凤版雨爱',
    author: '包包sama啊',
    authorUrl: 'https://space.bilibili.com/3546708610910380',
    source: 'https://www.bilibili.com/video/BV1p1kCzSETy/',
    src: './music/bangbang.m4a'
  },
  {
    id: 'doujimi',
    name: '斗基米！抢基米！不要～',
    subtitle: '哈基米音乐 · 欢乐斗地主',
    author: '账号已注销',
    authorUrl: 'https://space.bilibili.com/520182926',
    source: 'https://www.bilibili.com/video/BV1kwGGzXEtG/',
    src: './music/doujimi.m4a'
  }
]

const KEY_TRACK = 'majiang.music.track'
const KEY_VOL = 'majiang.music.volume'
const KEY_ON = 'majiang.music.on'

export function createMusic(onChange = () => {}) {
  const audio = new Audio()
  audio.loop = true
  audio.preload = 'auto'

  let failed = false
  const savedVol = Number(localStorage.getItem(KEY_VOL))
  audio.volume = Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1 ? savedVol : 0.55

  const savedId = localStorage.getItem(KEY_TRACK)
  let index = Math.max(0, TRACKS.findIndex(t => t.id === savedId))
  let on = localStorage.getItem(KEY_ON) === '1'

  audio.addEventListener('play', onChange)
  audio.addEventListener('pause', onChange)
  audio.addEventListener('ended', onChange)
  audio.addEventListener('error', () => { failed = true; onChange() })

  function load(i) {
    if (i === index && audio.src) return
    index = i
    audio.src = TRACKS[i].src
    audio.load()
    localStorage.setItem(KEY_TRACK, TRACKS[i].id)
  }

  async function play(i) {
    if (typeof i === 'number' || !audio.src) load(typeof i === 'number' ? i : index)
    failed = false
    try {
      await audio.play()
      return true
    } catch {
      return false
    }
  }

  function pause() { audio.pause() }

  function stop() {
    audio.pause()
    seek(0)
  }

  function seek(sec) {
    if (!Number.isFinite(sec) || audio.readyState < 1) return false
    try {
      audio.currentTime = sec
      return Math.abs(audio.currentTime - sec) < 0.5
    } catch {
      return false
    }
  }

  function volume(v) {
    const n = Math.min(1, Math.max(0, v))
    audio.volume = n
    localStorage.setItem(KEY_VOL, String(n))
  }

  function setOn(value) {
    on = !!value
    localStorage.setItem(KEY_ON, on ? '1' : '0')
  }

  return {
    tracks: TRACKS,
    get index() { return index },
    get playing() { return !audio.paused && !audio.ended },
    get volume() { return audio.volume },
    get failed() { return failed },
    get on() { return on },
    get currentTime() { return Number.isFinite(audio.currentTime) ? audio.currentTime : 0 },
    get duration() { return Number.isFinite(audio.duration) ? audio.duration : 0 },
    load, play, pause, stop, seek, volume, setOn
  }
}
