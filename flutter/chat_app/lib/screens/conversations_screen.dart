import 'dart:async';

import 'package:flutter/material.dart';

import '../api.dart';
import '../chat_socket.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../utils/format.dart';
import '../utils/ui.dart';
import '../widgets/app_avatar.dart';
import '../widgets/contacts_sheet.dart';
import '../widgets/empty_state.dart';
import '../widgets/sheet_parts.dart';
import 'chat_screen.dart';
import 'login_screen.dart';

class ConversationsScreen extends StatefulWidget {
  final AuthStore store;

  const ConversationsScreen({super.key, required this.store});

  @override
  State<ConversationsScreen> createState() => _ConversationsScreenState();
}

class _ConversationsScreenState extends State<ConversationsScreen>
    with WidgetsBindingObserver {
  late final ApiClient api;
  late final ChatSocket socket;
  final _searchController = TextEditingController();

  StreamSubscription<ChatMessage>? _messageSub;
  StreamSubscription<String>? _statusSub;
  Timer? _reloadTimer;
  Timer? _searchDebounce;

  List<Conversation> _items = [];
  bool _loading = true;
  bool _fetching = false;
  bool _searchOpen = false;
  String _query = '';
  String _status = 'connecting';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    api = ApiClient(baseUrl: widget.store.baseUrl, store: widget.store);
    socket = ChatSocket(api: api);
    _status = socket.lastStatus;
    _messageSub = socket.messages.listen((_) => _scheduleReload());
    _statusSub = socket.status.listen((value) {
      if (!mounted) return;
      setState(() => _status = value);
      if (value == 'connected') _load();
    });
    _searchController.addListener(_onSearchChanged);
    _load();
    socket.connect();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _reloadTimer?.cancel();
    _searchDebounce?.cancel();
    _messageSub?.cancel();
    _statusSub?.cancel();
    _searchController.dispose();
    socket.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      socket.ensureConnected();
      _load();
    }
  }

  void _onSearchChanged() {
    _searchDebounce?.cancel();
    _searchDebounce = Timer(const Duration(milliseconds: 120), () {
      if (!mounted) return;
      setState(() => _query = _searchController.text.trim());
    });
  }

  void _scheduleReload() {
    _reloadTimer?.cancel();
    _reloadTimer = Timer(const Duration(milliseconds: 250), _load);
  }

  Future<void> _load() async {
    if (_fetching) return;
    _fetching = true;
    try {
      final items = await api.conversations();
      if (!mounted) return;
      setState(() {
        _items = items;
        _loading = false;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _loading = false);
      if (e.message.contains('登录')) {
        await _logout();
      } else {
        showAppSnack(context, e.message);
      }
    } finally {
      _fetching = false;
    }
  }

  Future<void> _logout() async {
    await widget.store.clear();
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => LoginScreen(store: widget.store)),
    );
  }

  Future<void> _confirmLogout() async {
    final confirmed = await showModalBottomSheet<bool>(
      context: context,
      builder: (ctx) => SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Padding(
                padding: EdgeInsets.only(top: 10, bottom: 4),
                child: SheetHandle(),
              ),
              const SizedBox(height: 22),
              const Text(
                '退出登录',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                '退出后需要重新输入账号密码，聊天记录不会丢失。',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12.5, height: 1.5, color: AppColors.slate500),
              ),
              const SizedBox(height: 20),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => Navigator.of(ctx).pop(false),
                      child: const Text('取消'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => Navigator.of(ctx).pop(true),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: AppColors.critText,
                        backgroundColor: AppColors.card,
                        side: BorderSide(
                          color: AppColors.crit.withValues(alpha: 0.35),
                        ),
                      ),
                      child: const Text('退出登录'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
    if (confirmed == true) await _logout();
  }

  Future<void> _open(Conversation conversation) async {
    await Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ChatScreen(
          api: api,
          socket: socket,
          store: widget.store,
          conversation: conversation,
        ),
      ),
    );
    _load();
  }

  Future<void> _showNewChatSheet() async {
    final action = await showModalBottomSheet<String>(
      context: context,
      builder: (ctx) => SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Padding(
                padding: EdgeInsets.only(top: 10, bottom: 4),
                child: SheetHandle(),
              ),
              const SizedBox(height: 14),
              const Text(
                '开始新对话',
                style: TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 4),
              const Text(
                '选择一种方式与同事沟通',
                style: TextStyle(fontSize: 12, color: AppColors.slate500),
              ),
              const SizedBox(height: 16),
              ActionTile(
                icon: Icons.person_outline,
                title: '发起单聊',
                subtitle: '与一位成员开始一对一聊天',
                onTap: () => Navigator.of(ctx).pop('single'),
              ),
              const SizedBox(height: 10),
              ActionTile(
                icon: Icons.groups_outlined,
                title: '新建群聊',
                subtitle: '邀请多位成员建立群组',
                onTap: () => Navigator.of(ctx).pop('group'),
              ),
            ],
          ),
        ),
      ),
    );
    if (action == 'single') await _startSingle();
    if (action == 'group') await _startGroup();
  }

  Future<void> _startSingle() async {
    try {
      final result = await showModalBottomSheet<List<Contact>>(
        context: context,
        isScrollControlled: true,
        builder: (_) => ContactsSheet(
          api: api,
          multi: false,
          excludePid: widget.store.myPid,
        ),
      );
      if (result == null || result.isEmpty) return;
      final conversation = await api.createSingle(result.first.pid);
      _open(conversation);
    } on ApiException catch (e) {
      if (mounted) showAppSnack(context, e.message);
    }
  }

  Future<void> _startGroup() async {
    try {
      final result = await showModalBottomSheet<Map<String, dynamic>>(
        context: context,
        isScrollControlled: true,
        builder: (_) => ContactsSheet(
          api: api,
          multi: true,
          excludePid: widget.store.myPid,
        ),
      );
      if (result == null) return;
      final pids = (result['pids'] as List<dynamic>? ?? []).cast<String>();
      if (pids.isEmpty) return;
      final conversation =
          await api.createGroup(result['name'] as String? ?? '', pids);
      _open(conversation);
    } on ApiException catch (e) {
      if (mounted) showAppSnack(context, e.message);
    }
  }

  List<Conversation> get _filtered {
    final q = _query.toLowerCase();
    if (q.isEmpty) return _items;
    return _items.where((c) {
      if (c.displayName.toLowerCase().contains(q)) return true;
      if ((c.lastMessage ?? '').toLowerCase().contains(q)) return true;
      return c.members.any((m) => m.name.toLowerCase().contains(q));
    }).toList();
  }

  bool get _online => _status == 'connected';

  void _toggleSearch() {
    setState(() {
      _searchOpen = !_searchOpen;
      if (!_searchOpen) {
        _searchController.clear();
        _query = '';
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final items = _filtered;
    return Scaffold(
      appBar: AppBar(
        title: const Text('内部聊天'),
        actions: [
          _buildStatusPill(),
          IconButton(
            icon: Icon(_searchOpen ? Icons.search_off : Icons.search),
            onPressed: _toggleSearch,
            tooltip: _searchOpen ? '关闭搜索' : '搜索会话',
          ),
          IconButton(
            icon: const Icon(Icons.logout_outlined),
            onPressed: _confirmLogout,
            tooltip: '退出登录',
          ),
          const SizedBox(width: 4),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showNewChatSheet,
        tooltip: '开始新对话',
        child: const Icon(Icons.edit_outlined, size: 22),
      ),
      body: Column(
        children: [
          if (_searchOpen) _buildSearchBar(),
          Expanded(
            child: _loading
                ? const _ConversationSkeleton()
                : RefreshIndicator(
                    onRefresh: _load,
                    color: AppColors.slate600,
                    backgroundColor: AppColors.card,
                    child: items.isEmpty
                        ? _buildEmptyArea()
                        : ListView.separated(
                            physics: const AlwaysScrollableScrollPhysics(),
                            padding: const EdgeInsets.fromLTRB(12, 12, 12, 96),
                            itemCount: items.length,
                            separatorBuilder: (_, __) =>
                                const SizedBox(height: 8),
                            itemBuilder: (context, index) =>
                                _buildConversationCard(items[index]),
                          ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildSearchBar() {
    return Container(
      color: AppColors.card,
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 10),
      child: TextField(
        controller: _searchController,
        autofocus: true,
        textInputAction: TextInputAction.search,
        decoration: InputDecoration(
          hintText: '搜索会话名称、成员或消息',
          isDense: true,
          fillColor: AppColors.slate50,
          prefixIcon: const Icon(Icons.search, size: 20),
          suffixIcon: _searchController.text.isEmpty
              ? null
              : IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  tooltip: '清空',
                  onPressed: () => _searchController.clear(),
                ),
        ),
      ),
    );
  }

  Widget _buildStatusPill() {
    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: _online ? null : () => socket.ensureConnected(),
      child: Container(
        margin: const EdgeInsets.only(right: 2),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: AppColors.slate100,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              width: 7,
              height: 7,
              decoration: BoxDecoration(
                color: _online ? AppColors.ok : AppColors.warn,
                shape: BoxShape.circle,
              ),
            ),
            const SizedBox(width: 6),
            Text(
              _online ? '在线' : '重连中',
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w500,
                color: AppColors.slate700,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyArea() {
    if (_items.isNotEmpty) {
      // 有会话但被搜索条件过滤掉了
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: const [
          SizedBox(height: 140),
          AppEmptyState(
            icon: Icons.search_off,
            title: '没有匹配的会话',
            description: '换个关键词试试，或关闭搜索查看全部会话。',
          ),
        ],
      );
    }
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      children: [
        SizedBox(height: MediaQuery.sizeOf(context).height * 0.14),
        AppEmptyState(
          icon: Icons.chat_bubble_outline,
          title: '还没有会话',
          description: '发起单聊或新建群聊，和同事开始沟通。',
          action: Column(
            children: [
              SizedBox(
                width: 200,
                child: FilledButton.icon(
                  onPressed: _startSingle,
                  icon: const Icon(Icons.person_add_outlined, size: 18),
                  label: const Text('发起单聊'),
                  style: FilledButton.styleFrom(
                    minimumSize: const Size.fromHeight(44),
                  ),
                ),
              ),
              const SizedBox(height: 10),
              SizedBox(
                width: 200,
                child: OutlinedButton.icon(
                  onPressed: _startGroup,
                  icon: const Icon(Icons.groups_outlined, size: 18),
                  label: const Text('新建群聊'),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size.fromHeight(44),
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildConversationCard(Conversation item) {
    final hasUnread = item.unread > 0;
    final time =
        item.lastMessageAt == null ? '' : Fmt.listTime(item.lastMessageAt!);
    final rawPreview = (item.lastMessage ?? '').trim();
    final preview = rawPreview.isEmpty ? '暂无消息' : rawPreview;

    return Container(
      decoration: BoxDecoration(
        color: AppColors.card,
        borderRadius: BorderRadius.circular(14),
        boxShadow: AppColors.cardShadow,
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: () => _open(item),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                AppAvatar(
                  name: item.displayName,
                  imageUrl: item.avatarUrl,
                  size: 48,
                  isGroup: item.type == 'group',
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              item.displayName.isEmpty
                                  ? '未命名会话'
                                  : item.displayName,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 14.5,
                                fontWeight:
                                    hasUnread ? FontWeight.w700 : FontWeight.w600,
                                color: AppColors.ink,
                              ),
                            ),
                          ),
                          if (time.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(left: 8),
                              child: Text(
                                time,
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: AppColors.slate500,
                                ),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 5),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              preview,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 12.5,
                                color: hasUnread
                                    ? AppColors.slate700
                                    : AppColors.slate500,
                                fontWeight:
                                    hasUnread ? FontWeight.w500 : FontWeight.w400,
                              ),
                            ),
                          ),
                          if (hasUnread)
                            Padding(
                              padding: const EdgeInsets.only(left: 8),
                              child: Container(
                                constraints: const BoxConstraints(minWidth: 20),
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.slate100,
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(color: AppColors.slate200),
                                ),
                                child: Text(
                                  item.unread > 99 ? '99+' : '${item.unread}',
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: AppColors.slate900,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 列表加载骨架：呼吸动画避免空白闪烁。
class _ConversationSkeleton extends StatefulWidget {
  const _ConversationSkeleton();

  @override
  State<_ConversationSkeleton> createState() => _ConversationSkeletonState();
}

class _ConversationSkeletonState extends State<_ConversationSkeleton>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1100),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        final opacity =
            0.45 + 0.45 * Curves.easeInOut.transform(_controller.value);
        return Opacity(
          opacity: opacity,
          child: ListView.separated(
            physics: const NeverScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(12, 12, 12, 96),
            itemCount: 6,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (_, __) => Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.card,
                borderRadius: BorderRadius.circular(14),
                boxShadow: AppColors.cardShadow,
              ),
              child: Row(
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    decoration: const BoxDecoration(
                      color: AppColors.slate200,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 110,
                              height: 12,
                              decoration: BoxDecoration(
                                color: AppColors.slate200,
                                borderRadius: BorderRadius.circular(6),
                              ),
                            ),
                            const Spacer(),
                            Container(
                              width: 32,
                              height: 10,
                              decoration: BoxDecoration(
                                color: AppColors.slate100,
                                borderRadius: BorderRadius.circular(5),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Container(
                          width: double.infinity,
                          height: 10,
                          decoration: BoxDecoration(
                            color: AppColors.slate100,
                            borderRadius: BorderRadius.circular(5),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
