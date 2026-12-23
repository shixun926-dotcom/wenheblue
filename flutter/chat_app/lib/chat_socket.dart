import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:web_socket_channel/web_socket_channel.dart';

import 'api.dart';
import 'models.dart';

/// 聊天 WebSocket 连接：票据换连接、心跳应答、指数退避重连。
class ChatSocket {
  final ApiClient api;

  WebSocketChannel? _channel;
  StreamSubscription? _subscription;
  Timer? _retryTimer;
  int _attempt = 0;
  bool _disposed = false;
  bool _connecting = false;
  String _lastStatus = 'connecting';

  final StreamController<ChatMessage> _messages =
      StreamController<ChatMessage>.broadcast();
  final StreamController<String> _status = StreamController<String>.broadcast();

  ChatSocket({required this.api});

  Stream<ChatMessage> get messages => _messages.stream;
  Stream<String> get status => _status.stream;
  String get lastStatus => _lastStatus;
  bool get isConnected => _lastStatus == 'connected';

  void _emitStatus(String value) {
    if (_lastStatus == value) return;
    _lastStatus = value;
    if (!_status.isClosed) _status.add(value);
  }

  Future<void> connect() async {
    if (_disposed || _connecting) return;
    _connecting = true;
    _retryTimer?.cancel();
    WebSocketChannel? channel;
    try {
      await _subscription?.cancel();
      _subscription = null;
      await _channel?.sink.close();
      _channel = null;

      final ticket = await api.issueTicket();
      if (ticket.isEmpty) throw ApiException('未取得 WebSocket 票据');
      final uri = Uri.parse('${api.wsBaseUrl}/ws/chat?ticket=$ticket');
      channel = WebSocketChannel.connect(uri);
      _channel = channel;
      await channel.ready.timeout(const Duration(seconds: 12));
      if (_disposed || _channel != channel) {
        await channel.sink.close();
        return;
      }
      _attempt = 0;
      _emitStatus('connected');
      _subscription = channel.stream.listen(
        _onData,
        onError: _onError,
        onDone: _onDone,
        cancelOnError: true,
      );
    } catch (_) {
      if (_channel == channel) _channel = null;
      _emitStatus('reconnecting');
      _scheduleRetry();
    } finally {
      _connecting = false;
    }
  }

  /// App 回到前台或手动触发重连时调用；已连接则不做任何事。
  Future<void> ensureConnected() async {
    if (_disposed || _connecting || _lastStatus == 'connected') return;
    _attempt = 0;
    _retryTimer?.cancel();
    await connect();
  }

  void _onData(dynamic raw) {
    Map<String, dynamic> frame;
    try {
      frame = jsonDecode(raw as String) as Map<String, dynamic>;
    } catch (_) {
      return;
    }
    final type = frame['type'] as String? ?? '';
    if (type == 'ping') {
      _channel?.sink.add(jsonEncode({'type': 'pong', 'ts': frame['ts']}));
      return;
    }
    if (type == 'message') {
      final payload = frame['message'];
      if (payload is Map<String, dynamic> && !_messages.isClosed) {
        _messages.add(ChatMessage.fromJson(payload));
      }
    }
  }

  void _onError(Object error) {
    if (_disposed) return;
    _emitStatus('reconnecting');
    _scheduleRetry();
  }

  void _onDone() {
    if (_disposed) return;
    _emitStatus('reconnecting');
    _scheduleRetry();
  }

  void _scheduleRetry() {
    if (_disposed) return;
    _attempt += 1;
    // 前几次快速重试，之后退避到 15 秒，避免弱网下频繁请求票据。
    final delays = [1, 2, 4, 8, 15];
    final seconds = delays[min(_attempt - 1, delays.length - 1)];
    _retryTimer?.cancel();
    _retryTimer = Timer(Duration(seconds: seconds), connect);
  }

  void dispose() {
    _disposed = true;
    _retryTimer?.cancel();
    _subscription?.cancel();
    _channel?.sink.close();
    _messages.close();
    _status.close();
  }
}
