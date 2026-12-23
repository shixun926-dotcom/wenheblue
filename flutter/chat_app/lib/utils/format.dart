/// 时间与日期格式化工具。
///
/// 统一在这里处理展示文案，避免各页面散落手写时间格式。
class Fmt {
  Fmt._();

  static String _two(int value) => value.toString().padLeft(2, '0');

  /// 时:分
  static String clock(DateTime dt) => '${_two(dt.hour)}:${_two(dt.minute)}';

  static bool sameDay(DateTime a, DateTime b) =>
      a.year == b.year && a.month == b.month && a.day == b.day;

  /// 聊天记录中的时间分隔条：今天 / 昨天 / 月日 / 跨年完整日期。
  static String chatDivider(DateTime dt, {DateTime? now}) {
    final n = now ?? DateTime.now();
    final today = DateTime(n.year, n.month, n.day);
    final day = DateTime(dt.year, dt.month, dt.day);
    final diff = today.difference(day).inDays;
    final time = clock(dt);
    if (diff == 0) return '今天 $time';
    if (diff == 1) return '昨天 $time';
    if (dt.year == n.year) return '${dt.month}月${dt.day}日 $time';
    return '${dt.year}年${dt.month}月${dt.day}日 $time';
  }

  /// 会话列表右上角时间：当天只显示时刻，昨天显示"昨天"，七天内显示星期。
  static String listTime(DateTime dt, {DateTime? now}) {
    final n = now ?? DateTime.now();
    final today = DateTime(n.year, n.month, n.day);
    final day = DateTime(dt.year, dt.month, dt.day);
    final diff = today.difference(day).inDays;
    if (diff <= 0) return clock(dt);
    if (diff == 1) return '昨天';
    if (diff < 7) {
      const names = ['一', '二', '三', '四', '五', '六', '日'];
      return '星期${names[dt.weekday - 1]}';
    }
    if (dt.year == n.year) return '${dt.month}月${dt.day}日';
    return '${dt.year}/${dt.month}/${dt.day}';
  }

  /// 联系人注册时间副标题。
  static String joinDate(DateTime? dt) {
    if (dt == null) return '';
    return '${dt.year}年${dt.month}月注册';
  }
}
