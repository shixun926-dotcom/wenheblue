class Contact {
  final String pid;
  final String name;
  final DateTime? createdAt;

  Contact({required this.pid, required this.name, this.createdAt});

  factory Contact.fromJson(Map<String, dynamic> json) {
    return Contact(
      pid: json['pid'] as String? ?? '',
      name: json['name'] as String? ?? '',
      createdAt: DateTime.tryParse(json['createdAt'] as String? ?? ''),
    );
  }
}

class Member {
  final String pid;
  final String name;
  final String? avatarUrl;
  final String role;

  Member({required this.pid, required this.name, this.avatarUrl, required this.role});

  factory Member.fromJson(Map<String, dynamic> json) {
    return Member(
      pid: json['pid'] as String? ?? '',
      name: json['name'] as String? ?? '',
      avatarUrl: json['avatarUrl'] as String?,
      role: json['role'] as String? ?? 'member',
    );
  }
}

class Conversation {
  final int id;
  final String type;
  final String? name;
  final String displayName;
  final String? avatarUrl;
  final String? lastMessage;
  final DateTime? lastMessageAt;
  final int unread;
  final List<Member> members;

  Conversation({
    required this.id,
    required this.type,
    this.name,
    required this.displayName,
    this.avatarUrl,
    this.lastMessage,
    this.lastMessageAt,
    required this.unread,
    required this.members,
  });

  factory Conversation.fromJson(Map<String, dynamic> json) {
    return Conversation(
      id: (json['id'] as num?)?.toInt() ?? 0,
      type: json['type'] as String? ?? 'single',
      name: json['name'] as String?,
      displayName: json['displayName'] as String? ?? '',
      avatarUrl: json['avatarUrl'] as String?,
      lastMessage: json['lastMessage'] as String?,
      lastMessageAt: DateTime.tryParse(json['lastMessageAt'] as String? ?? ''),
      unread: (json['unread'] as num?)?.toInt() ?? 0,
      members: (json['members'] as List<dynamic>? ?? [])
          .map((e) => Member.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}

/// 消息本地发送状态：服务端返回的一律视为已发送。
enum MessageState { sending, sent, failed }

class ChatMessage {
  final int id;
  final int conversationId;
  final String senderPid;
  final String senderName;
  final String? senderAvatar;
  final String kind;
  final String content;
  final String? imageUrl;
  final String clientMsgId;
  final DateTime? createdAt;
  final MessageState state;

  ChatMessage({
    required this.id,
    required this.conversationId,
    required this.senderPid,
    required this.senderName,
    this.senderAvatar,
    required this.kind,
    required this.content,
    this.imageUrl,
    required this.clientMsgId,
    this.createdAt,
    this.state = MessageState.sent,
  });

  ChatMessage copyWith({
    int? id,
    String? senderName,
    String? imageUrl,
    DateTime? createdAt,
    MessageState? state,
  }) {
    return ChatMessage(
      id: id ?? this.id,
      conversationId: conversationId,
      senderPid: senderPid,
      senderName: senderName ?? this.senderName,
      senderAvatar: senderAvatar,
      kind: kind,
      content: content,
      imageUrl: imageUrl ?? this.imageUrl,
      clientMsgId: clientMsgId,
      createdAt: createdAt ?? this.createdAt,
      state: state ?? this.state,
    );
  }

  factory ChatMessage.fromJson(Map<String, dynamic> json) {
    return ChatMessage(
      id: (json['id'] as num?)?.toInt() ?? 0,
      conversationId: (json['conversationId'] as num?)?.toInt() ?? 0,
      senderPid: json['senderPid'] as String? ?? '',
      senderName: json['senderName'] as String? ?? '',
      senderAvatar: json['senderAvatar'] as String?,
      kind: json['kind'] as String? ?? 'text',
      content: json['content'] as String? ?? '',
      imageUrl: json['imageUrl'] as String?,
      clientMsgId: json['clientMsgId'] as String? ?? '',
      createdAt: DateTime.tryParse(json['createdAt'] as String? ?? ''),
    );
  }
}

class MessagePage {
  final List<ChatMessage> messages;
  final bool hasMore;

  MessagePage({required this.messages, required this.hasMore});

  factory MessagePage.fromJson(Map<String, dynamic> json) {
    return MessagePage(
      messages: (json['messages'] as List<dynamic>? ?? [])
          .map((e) => ChatMessage.fromJson(e as Map<String, dynamic>))
          .toList(),
      hasMore: json['hasMore'] as bool? ?? false,
    );
  }
}
