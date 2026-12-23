import 'dart:async';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../api.dart';
import '../chat_socket.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../utils/format.dart';
import '../utils/ui.dart';
import '../widgets/app_avatar.dart';
import '../widgets/empty_state.dart';
import '../widgets/message_bubble.dart';

class ChatScreen extends StatefulWidget {
  final ApiClient api;
  final ChatSocket socket;
  final AuthStore store;
  final Conversation conversation;

  const ChatScreen({
    super.key,
    required this.api,
    required this.socket,
    required this.store,
    required this.conversation,
  });

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> with WidgetsBindingObserver {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  StreamSubscription<ChatMessage>? _messageSub;
  StreamSubscription<String>? _statusSub;

  List<ChatMessage> _messages = [];
  bool _loading = true;
  bool _loadingMore = false;
  bool _hasMore = false;
  bool _uploading = false;
  bool _atBottom = true;
  int _pendingNew = 0;
  int _tempId = 0;
  String _status = 'connecting';

  int get _convId => widget.conversation.id;
  String get _myPid => widget.store.myPid;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _status = widget.socket.lastStatus;
    _messageSub = widget.socket.messages
        .where((message) => message.conversationId == _convId)
        .listen(_onIncoming);
    _statusSub = widget.socket.status.listen((value) {
      if (mounted) setState(() => _status = value);
    });
    _scroll.addListener(_onScroll);
    _load();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _messageSub?.cancel();
    _statusSub?.cancel();
    _scroll.removeListener(_onScroll);
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      widget.socket.ensureConnected();
      if (_messages.isNotEmpty) {
        final lastId = _messages.last.id;
        if (lastId > 0) _markRead(lastId);
      }
    }
  }

  Future<void> _load() async {
    try {
      final page = await widget.api.messages(_convId);
      if (!mounted) return;
      setState(() {
        _messages = page.messages;
        _hasMore = page.hasMore;
        _loading = false;
      });
      _scrollToBottom(animate: false);
      if (page.messages.isNotEmpty) _markRead(page.messages.last.id);
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _loading = false);
      showAppSnack(context, e.message);
    }
  }

  Future<void> _loadMore() async {
    if (_loading || _loadingMore || !_hasMore) return;
    int? anchorId;
    for (final message in _messages) {
      if (message.id > 0) {
        anchorId = message.id;
        break;
      }
    }
    if (anchorId == null) return;

    final oldMax =
        _scroll.hasClients ? _scroll.position.maxScrollExtent : 0.0;
    final oldPixels = _scroll.hasClients ? _scroll.position.pixels : 0.0;
    setState(() => _loadingMore = true);
    try {
      final page =
          await widget.api.messages(_convId, beforeId: anchorId);
      if (!mounted) return;
      final existingIds = _messages.map((m) => m.id).toSet();
      final older =
          page.messages.where((m) => !existingIds.contains(m.id)).toList();
      setState(() {
        _messages = [...older, ..._messages];
        _hasMore = page.hasMore;
        _loadingMore = false;
      });
      // 插入历史消息后补偿滚动偏移，避免视口跳回顶部
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || !_scroll.hasClients) return;
        final delta = _scroll.position.maxScrollExtent - oldMax;
        final target = (oldPixels + delta)
            .clamp(0.0, _scroll.position.maxScrollExtent)
            .toDouble();
        _scroll.jumpTo(target);
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _loadingMore = false);
      showAppSnack(context, e.message);
    }
  }

  void _onScroll() {
    if (!_scroll.hasClients) return;
    final pos = _scroll.position;
    final atBottom = pos.maxScrollExtent - pos.pixels <= 80;
    if (atBottom != _atBottom || (atBottom && _pendingNew > 0)) {
      setState(() {
        _atBottom = atBottom;
        if (atBottom) _pendingNew = 0;
      });
    }
    if (pos.pixels <= 60) _loadMore();
  }

  int _indexOf(ChatMessage message) {
    if (message.clientMsgId.isNotEmpty) {
      final byClient = _messages
          .indexWhere((e) => e.clientMsgId == message.clientMsgId);
      if (byClient >= 0) return byClient;
    }
    if (message.id > 0) {
      return _messages.indexWhere((e) => e.id == message.id);
    }
    return -1;
  }

  void _onIncoming(ChatMessage message) {
    final index = _indexOf(message);
    if (index >= 0) {
      setState(() => _messages[index] = message);
      if (message.senderPid != _myPid && message.id > 0) {
        _markRead(message.id);
      }
      return;
    }
    final wasAtBottom = _atBottom;
    setState(() {
      _messages = [..._messages, message];
      if (!wasAtBottom && message.senderPid != _myPid) _pendingNew += 1;
    });
    if (wasAtBottom) _scrollToBottom();
    if (message.senderPid != _myPid && message.id > 0) {
      _markRead(message.id);
    }
  }

  Future<void> _markRead(int messageId) async {
    if (messageId <= 0) return;
    try {
      await widget.api.markRead(_convId, messageId);
    } catch (_) {
      // 已读回执失败不影响聊天主流程
    }
  }

  void _scrollToBottom({bool animate = true}) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || !_scroll.hasClients) return;
      final target = _scroll.position.maxScrollExtent;
      if (animate) {
        _scroll.animateTo(
          target,
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeOut,
        );
      } else {
        _scroll.jumpTo(target);
      }
    });
  }

  void _appendOptimistic(ChatMessage message) {
    setState(() => _messages = [..._messages, message]);
    _scrollToBottom();
  }

  void _resolveOptimistic(ChatMessage message) {
    final index = _indexOf(message);
    if (!mounted) return;
    if (index >= 0) {
      setState(() => _messages[index] = message);
    } else {
      setState(() => _messages = [..._messages, message]);
      _scrollToBottom();
    }
  }

  void _failOptimistic(String clientMsgId) {
    if (!mounted) return;
    final index =
        _messages.indexWhere((m) => m.clientMsgId == clientMsgId);
    if (index < 0) return;
    setState(() {
      _messages[index] =
          _messages[index].copyWith(state: MessageState.failed);
    });
  }

  Future<void> _sendText() async {
    final text = _input.text.trim();
    if (text.isEmpty) return;
    _input.clear();
    final clientMsgId = ApiClient.newClientMsgId();
    _appendOptimistic(ChatMessage(
      id: --_tempId,
      conversationId: _convId,
      senderPid: _myPid,
      senderName: widget.store.myName,
      kind: 'text',
      content: text,
      clientMsgId: clientMsgId,
      createdAt: DateTime.now(),
      state: MessageState.sending,
    ));
    try {
      final sent = await widget.api
          .sendText(_convId, text, clientMsgId: clientMsgId);
      _resolveOptimistic(sent);
    } on ApiException catch (e) {
      _failOptimistic(clientMsgId);
      if (mounted) showAppSnack(context, e.message);
    }
  }

  Future<void> _sendImage() async {
    if (_uploading) return;
    XFile? picked;
    try {
      picked = await ImagePicker().pickImage(
        source: ImageSource.gallery,
        imageQuality: 82,
        maxWidth: 1600,
      );
    } catch (_) {
      if (mounted) showAppSnack(context, '无法打开相册，请检查系统权限');
      return;
    }
    if (picked == null) return;

    final clientMsgId = ApiClient.newClientMsgId();
    _appendOptimistic(ChatMessage(
      id: --_tempId,
      conversationId: _convId,
      senderPid: _myPid,
      senderName: widget.store.myName,
      kind: 'image',
      content: '',
      imageUrl: picked.path,
      clientMsgId: clientMsgId,
      createdAt: DateTime.now(),
      state: MessageState.sending,
    ));
    setState(() => _uploading = true);
    try {
      final url = await widget.api.uploadImage(picked.path);
      if (url.isEmpty) throw ApiException('图片上传失败');
      final sent = await widget.api
          .sendImage(_convId, url, clientMsgId: clientMsgId);
      _resolveOptimistic(sent);
    } on ApiException catch (e) {
      _failOptimistic(clientMsgId);
      if (mounted) showAppSnack(context, e.message);
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  Future<void> _retry(ChatMessage message) async {
    if (message.state != MessageState.failed) return;
    final index = _indexOf(message);
    if (index < 0) return;
    setState(() {
      _messages[index] = message.copyWith(state: MessageState.sending);
    });
    try {
      if (message.kind == 'image') {
        final local = (message.imageUrl ?? '').trim();
        final url = local.startsWith('http')
            ? local
            : await widget.api.uploadImage(local);
        final sent = await widget.api
            .sendImage(_convId, url, clientMsgId: message.clientMsgId);
        _resolveOptimistic(sent);
      } else {
        final sent = await widget.api.sendText(_convId, message.content,
            clientMsgId: message.clientMsgId);
        _resolveOptimistic(sent);
      }
    } on ApiException catch (e) {
      _failOptimistic(message.clientMsgId);
      if (mounted) showAppSnack(context, e.message);
    }
  }

  String _subtitle(bool online) {
    final conn = online ? '在线' : '重连中';
    if (widget.conversation.type == 'group') {
      final count = widget.conversation.members.length;
      return '群聊 · $count 人 · $conn';
    }
    return '单聊 · $conn';
  }

  List<_Row> _buildRows() {
    final rows = <_Row>[];
    for (var i = 0; i < _messages.length; i++) {
      final message = _messages[i];
      final prev = i > 0 ? _messages[i - 1] : null;
      final next = i < _messages.length - 1 ? _messages[i + 1] : null;
      final mTime = message.createdAt;
      final pTime = prev?.createdAt;

      var newSection = false;
      if (i == 0) {
        newSection = true;
      } else if (mTime != null && pTime != null) {
        newSection =
            mTime.difference(pTime).inMinutes >= 5 || !Fmt.sameDay(mTime, pTime);
      }
      if (newSection && mTime != null) {
        rows.add(_DividerRow(Fmt.chatDivider(mTime)));
      }

      final mine = message.senderPid == _myPid;
      final prevSame = prev != null &&
          !newSection &&
          prev.senderPid == message.senderPid &&
          mTime != null &&
          pTime != null &&
          mTime.difference(pTime).inMinutes <= 3;
      var nextSame = false;
      if (next != null &&
          next.senderPid == message.senderPid &&
          mTime != null &&
          next.createdAt != null) {
        final gap = next.createdAt!.difference(mTime).inMinutes;
        nextSame = gap <= 3 && Fmt.sameDay(next.createdAt!, mTime);
      }

      rows.add(_MessageRow(
        message: message,
        mine: mine,
        showAvatar: !mine && !prevSame,
        showName:
            !mine && widget.conversation.type == 'group' && !prevSame,
        showTime: !nextSame,
        tail: !nextSame,
      ));
    }
    return rows;
  }

  @override
  Widget build(BuildContext context) {
    final rows = _buildRows();
    final online = _status == 'connected';
    final conversation = widget.conversation;

    return Scaffold(
      backgroundColor: AppColors.bg,
      appBar: AppBar(
        titleSpacing: 0,
        title: Row(
          children: [
            AppAvatar(
              name: conversation.displayName,
              imageUrl: conversation.avatarUrl,
              size: 36,
              isGroup: conversation.type == 'group',
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    conversation.displayName.isEmpty
                        ? '会话'
                        : conversation.displayName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: AppColors.ink,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: online ? AppColors.ok : AppColors.warn,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 5),
                      Flexible(
                        child: Text(
                          _subtitle(online),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.slate500,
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
      body: Column(
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 180),
            child: online
                ? const SizedBox(key: ValueKey('online'), width: double.infinity)
                : _buildOfflineBanner(),
          ),
          Expanded(
            child: Stack(
              children: [
                _loading
                    ? const Center(
                        child: SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(strokeWidth: 2.4),
                        ),
                      )
                    : _messages.isEmpty
                        ? const AppEmptyState(
                            icon: Icons.chat_bubble_outline,
                            title: '还没有消息',
                            description: '发一条消息，开始这段对话吧。',
                          )
                        : _buildMessageList(rows),
                if (!_loading && !_atBottom)
                  Positioned(
                    right: 14,
                    bottom: 12,
                    child: _buildJumpToBottom(),
                  ),
              ],
            ),
          ),
          _buildInputBar(),
        ],
      ),
    );
  }

  Widget _buildOfflineBanner() {
    return Container(
      key: const ValueKey('offline'),
      width: double.infinity,
      color: AppColors.warnBg,
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
      child: Row(
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: const BoxDecoration(
              color: AppColors.warn,
              shape: BoxShape.circle,
            ),
          ),
          const SizedBox(width: 7),
          const Expanded(
            child: Text(
              '连接已断开，正在自动重连…',
              style: TextStyle(fontSize: 11.5, color: AppColors.warnText),
            ),
          ),
          GestureDetector(
            onTap: () => widget.socket.ensureConnected(),
            child: const Text(
              '立即重试',
              style: TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: AppColors.warnText,
                decoration: TextDecoration.underline,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMessageList(List<_Row> rows) {
    final showHistoryHeader = _messages.isNotEmpty;
    final offset = showHistoryHeader ? 1 : 0;
    return ListView.builder(
      controller: _scroll,
      padding: const EdgeInsets.only(top: 4, bottom: 12),
      itemCount: rows.length + offset,
      itemBuilder: (context, index) {
        if (showHistoryHeader && index == 0) return _buildHistoryHeader();
        final row = rows[index - offset];
        if (row is _DividerRow) return _buildDivider(row.label);
        final r = row as _MessageRow;
        return MessageBubble(
          message: r.message,
          mine: r.mine,
          showAvatar: r.showAvatar,
          showName: r.showName,
          showTime: r.showTime,
          tail: r.tail,
          onRetry: r.message.state == MessageState.failed
              ? () => _retry(r.message)
              : null,
        );
      },
    );
  }

  Widget _buildHistoryHeader() {
    Widget child;
    if (_loadingMore) {
      child = const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: 12,
            height: 12,
            child: CircularProgressIndicator(strokeWidth: 1.6),
          ),
          SizedBox(width: 6),
          Text(
            '正在加载更早的消息…',
            style: TextStyle(fontSize: 11, color: AppColors.slate500),
          ),
        ],
      );
    } else if (_hasMore) {
      child = GestureDetector(
        onTap: _loadMore,
        child: const Text(
          '点击加载更早的消息',
          style: TextStyle(fontSize: 11, color: AppColors.slate500),
        ),
      );
    } else {
      child = const Text(
        '已显示全部消息',
        style: TextStyle(fontSize: 11, color: AppColors.slate400),
      );
    }
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Center(child: child),
    );
  }

  Widget _buildDivider(String label) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Center(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(
            color: AppColors.slate100,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            label,
            style: const TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w500,
              color: AppColors.slate500,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildJumpToBottom() {
    return Material(
      color: AppColors.slate900,
      shape: const CircleBorder(),
      elevation: 4,
      shadowColor: AppColors.shadowColor3,
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: () {
          _scrollToBottom();
          if (_pendingNew > 0) setState(() => _pendingNew = 0);
        },
        child: SizedBox(
          width: 42,
          height: 42,
          child: Stack(
            alignment: Alignment.center,
            children: [
              const Icon(
                Icons.keyboard_arrow_down_rounded,
                color: AppColors.slate50,
                size: 24,
              ),
              if (_pendingNew > 0)
                Positioned(
                  top: 3,
                  right: 3,
                  child: Container(
                    constraints: const BoxConstraints(minWidth: 16),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 4,
                      vertical: 1,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.slate50,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      _pendingNew > 99 ? '99+' : '$_pendingNew',
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 9,
                        height: 1.3,
                        fontWeight: FontWeight.w700,
                        color: AppColors.slate900,
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInputBar() {
    return Container(
      decoration: const BoxDecoration(
        color: AppColors.card,
        border: Border(
          top: BorderSide(color: AppColors.line, width: 1),
        ),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(8, 8, 10, 8),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              IconButton(
                onPressed: _uploading ? null : _sendImage,
                tooltip: '发送图片',
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.slate50,
                  foregroundColor: AppColors.slate600,
                  minimumSize: const Size(42, 42),
                  padding: EdgeInsets.zero,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: const BorderSide(color: AppColors.line),
                  ),
                ),
                icon: _uploading
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: AppColors.slate500,
                        ),
                      )
                    : const Icon(Icons.image_outlined, size: 21),
              ),
              const SizedBox(width: 6),
              Expanded(
                child: TextField(
                  controller: _input,
                  minLines: 1,
                  maxLines: 5,
                  textInputAction: TextInputAction.send,
                  decoration: InputDecoration(
                    hintText: '输入消息…',
                    isDense: true,
                    fillColor: AppColors.slate50,
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 11,
                    ),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: AppColors.line),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: AppColors.line),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(
                        color: AppColors.slate500,
                        width: 1.4,
                      ),
                    ),
                  ),
                  onSubmitted: (_) => _sendText(),
                ),
              ),
              const SizedBox(width: 8),
              ValueListenableBuilder<TextEditingValue>(
                valueListenable: _input,
                builder: (context, value, _) {
                  final canSend = value.text.trim().isNotEmpty;
                  return AnimatedContainer(
                    duration: const Duration(milliseconds: 160),
                    width: 42,
                    height: 42,
                    decoration: BoxDecoration(
                      color: canSend ? AppColors.slate900 : AppColors.slate200,
                      borderRadius: BorderRadius.circular(13),
                    ),
                    child: Material(
                      color: Colors.transparent,
                      child: InkWell(
                        borderRadius: BorderRadius.circular(13),
                        onTap: canSend ? _sendText : null,
                        child: Icon(
                          Icons.send_rounded,
                          size: 19,
                          color: canSend ? AppColors.slate50 : AppColors.slate400,
                        ),
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

sealed class _Row {
  const _Row();
}

class _DividerRow extends _Row {
  final String label;
  const _DividerRow(this.label);
}

class _MessageRow extends _Row {
  final ChatMessage message;
  final bool mine;
  final bool showAvatar;
  final bool showName;
  final bool showTime;
  final bool tail;

  const _MessageRow({
    required this.message,
    required this.mine,
    required this.showAvatar,
    required this.showName,
    required this.showTime,
    required this.tail,
  });
}
