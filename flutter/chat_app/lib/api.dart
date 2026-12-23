import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:http/http.dart' as http;

import 'models.dart';
import 'store.dart';

class ApiException implements Exception {
  final String message;
  ApiException(this.message);

  @override
  String toString() => message;
}

class ApiClient {
  final String baseUrl;
  final AuthStore store;

  ApiClient({required this.baseUrl, required this.store});

  String get wsBaseUrl {
    final trimmed = baseUrl.replaceAll(RegExp(r'/+$'), '');
    return trimmed
        .replaceFirst(RegExp(r'^https'), 'wss')
        .replaceFirst(RegExp(r'^http'), 'ws');
  }

  Uri _uri(String path, [Map<String, dynamic>? query]) {
    final base = baseUrl.replaceAll(RegExp(r'/+$'), '');
    final queryParams =
        query?.map((key, value) => MapEntry(key, value.toString()));
    return Uri.parse('$base$path').replace(queryParameters: queryParams);
  }

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Object? body,
    Map<String, dynamic>? query,
    bool auth = true,
  }) async {
    final headers = <String, String>{'Content-Type': 'application/json'};
    if (auth) headers['Authorization'] = store.token;
    late http.Response response;
    try {
      final request = http.Request(method, _uri(path, query))
        ..headers.addAll(headers)
        ..body = body == null ? '' : jsonEncode(body);
      final streamed =
          await request.send().timeout(const Duration(seconds: 15));
      response = await http.Response.fromStream(streamed);
    } on ApiException {
      rethrow;
    } on TimeoutException {
      throw ApiException('请求超时，请检查网络后重试');
    } catch (_) {
      throw ApiException('无法连接服务器，请检查网络或服务器地址');
    }
    return _decode(response);
  }

  Map<String, dynamic> _decode(http.Response response) {
    if (response.statusCode == 401) {
      throw ApiException('登录已失效，请重新登录');
    }
    Map<String, dynamic> json;
    try {
      json = jsonDecode(response.body) as Map<String, dynamic>;
    } catch (_) {
      throw ApiException('服务器返回格式错误');
    }
    final code = (json['code'] as num?)?.toInt() ?? -1;
    if (code != 0) {
      throw ApiException(json['message'] as String? ?? '请求失败');
    }
    final data = json['data'];
    if (data is Map<String, dynamic>) return data;
    return <String, dynamic>{'value': data};
  }

  Future<void> login(String account, String password) async {
    final data = await _request(
      'POST',
      '/api/auth/login',
      body: {'account': account, 'password': password},
      auth: false,
    );
    final token = data['token'] as String? ?? '';
    final user = (data['user'] as Map<String, dynamic>?) ?? <String, dynamic>{};
    if (token.isEmpty) throw ApiException('登录响应缺少 token');
    await store.saveSession(
      token: token,
      pid: user['pid'] as String? ?? '',
      name: user['nickname'] as String? ?? '',
      baseUrl: baseUrl,
    );
    await store.saveLastAccount(account);
  }

  Future<bool> chatEnabled() async {
    final data = await _request('GET', '/api/chat/access');
    return data['enabled'] as bool? ?? false;
  }

  Future<List<Contact>> contacts(String query) async {
    final data = await _request('GET', '/api/chat/contacts', query: {'q': query});
    final value = data['value'] as List<dynamic>? ?? [];
    return value
        .map((e) => Contact.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<String> issueTicket() async {
    final data = await _request('POST', '/api/chat/ws-ticket');
    return data['ticket'] as String? ?? '';
  }

  Future<List<Conversation>> conversations() async {
    final data = await _request('GET', '/api/chat/conversations');
    final value = data['value'] as List<dynamic>? ?? [];
    return value
        .map((e) => Conversation.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<Conversation> createSingle(String pid) async {
    final data = await _request('POST', '/api/chat/conversations', body: {
      'type': 'single',
      'memberPids': [pid],
    });
    return Conversation.fromJson(data);
  }

  Future<Conversation> createGroup(String name, List<String> pids) async {
    final data = await _request('POST', '/api/chat/conversations', body: {
      'type': 'group',
      'name': name,
      'memberPids': pids,
    });
    return Conversation.fromJson(data);
  }

  Future<MessagePage> messages(int conversationId,
      {int? beforeId, int size = 50}) async {
    final query = <String, dynamic>{
      'conversationId': conversationId,
      'size': size,
    };
    if (beforeId != null) query['beforeId'] = beforeId;
    final data = await _request('GET', '/api/chat/messages', query: query);
    return MessagePage.fromJson(data);
  }

  Future<ChatMessage> sendText(int conversationId, String content,
      {String? clientMsgId}) async {
    final data = await _request('POST', '/api/chat/messages', body: {
      'conversationId': conversationId,
      'kind': 'text',
      'content': content,
      'clientMsgId': clientMsgId ?? newClientMsgId(),
    });
    return ChatMessage.fromJson(data);
  }

  Future<ChatMessage> sendImage(int conversationId, String imageUrl,
      {String? clientMsgId}) async {
    final data = await _request('POST', '/api/chat/messages', body: {
      'conversationId': conversationId,
      'kind': 'image',
      'imageUrl': imageUrl,
      'clientMsgId': clientMsgId ?? newClientMsgId(),
    });
    return ChatMessage.fromJson(data);
  }

  Future<void> markRead(int conversationId, int messageId) async {
    await _request('POST', '/api/chat/read', body: {
      'conversationId': conversationId,
      'messageId': messageId,
    });
  }

  Future<String> uploadImage(String filePath) async {
    try {
      final request = http.MultipartRequest('POST', _uri('/api/chat/image'))
        ..headers['Authorization'] = store.token
        ..files.add(await http.MultipartFile.fromPath('file', filePath));
      final streamed = await request.send().timeout(const Duration(seconds: 40));
      return _decode(await http.Response.fromStream(streamed))['url'] as String? ?? '';
    } on ApiException {
      rethrow;
    } on TimeoutException {
      throw ApiException('图片上传超时，请稍后重试');
    } catch (_) {
      throw ApiException('图片上传失败，请检查网络');
    }
  }

  static String newClientMsgId() {
    final random = Random().nextInt(100000).toString().padLeft(5, '0');
    return '${DateTime.now().microsecondsSinceEpoch}-$random';
  }
}
