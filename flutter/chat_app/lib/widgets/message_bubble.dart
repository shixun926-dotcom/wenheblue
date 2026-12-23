import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../models.dart';
import '../screens/image_preview_screen.dart';
import '../theme.dart';
import '../utils/format.dart';
import '../utils/ui.dart';
import 'app_avatar.dart';

/// 单条消息气泡。
///
/// 视觉规范：我的气泡用 slate-100，对方用白卡 + 阴影；语义色只落在状态圆点/图标上。
class MessageBubble extends StatelessWidget {
  final ChatMessage message;
  final bool mine;
  final bool showAvatar;
  final bool showName;
  final bool showTime;
  final bool tail;
  final VoidCallback? onRetry;

  const MessageBubble({
    super.key,
    required this.message,
    required this.mine,
    this.showAvatar = true,
    this.showName = false,
    this.showTime = true,
    this.tail = true,
    this.onRetry,
  });

  String get _imageTag =>
      'chat-image-${message.clientMsgId.isNotEmpty ? message.clientMsgId : message.id}';

  Future<void> _copyText(BuildContext context) async {
    if (message.content.isEmpty) return;
    await Clipboard.setData(ClipboardData(text: message.content));
    if (context.mounted) showAppSnack(context, '已复制消息内容');
  }

  void _openImage(BuildContext context) {
    final url = (message.imageUrl ?? '').trim();
    if (!url.startsWith('http')) return;
    Navigator.of(context).push(
      PageRouteBuilder(
        pageBuilder: (_, __, ___) =>
            ImagePreviewScreen(url: url, heroTag: _imageTag),
        transitionsBuilder: (_, animation, __, child) =>
            FadeTransition(opacity: animation, child: child),
        transitionDuration: const Duration(milliseconds: 180),
        reverseTransitionDuration: const Duration(milliseconds: 140),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final time =
        message.createdAt == null ? '' : Fmt.clock(message.createdAt!);
    final isImage = message.kind == 'image';
    final failed = message.state == MessageState.failed;
    final bubbleColor = mine ? AppColors.slate100 : AppColors.card;

    final radius = BorderRadius.only(
      topLeft: const Radius.circular(16),
      topRight: const Radius.circular(16),
      bottomLeft: Radius.circular(mine ? 16 : (tail ? 4 : 16)),
      bottomRight: Radius.circular(mine ? (tail ? 4 : 16) : 16),
    );

    final Widget content = isImage
        ? _buildImage()
        : Text(
            message.content,
            style: const TextStyle(
              fontSize: 15,
              height: 1.42,
              color: AppColors.ink,
            ),
          );

    final bubble = Container(
      constraints: BoxConstraints(
        maxWidth: MediaQuery.sizeOf(context).width * 0.72,
      ),
      padding: isImage
          ? const EdgeInsets.all(4)
          : const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
      decoration: BoxDecoration(
        color: bubbleColor,
        borderRadius: radius,
        boxShadow: mine ? null : AppColors.cardShadow,
      ),
      child: content,
    );

    return Padding(
      padding: EdgeInsets.only(
        top: showName || showAvatar ? 8 : 2,
        bottom: showTime ? 8 : 2,
        left: 12,
        right: 12,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment:
            mine ? MainAxisAlignment.end : MainAxisAlignment.start,
        children: [
          if (!mine) ...[
            SizedBox(
              width: 32,
              height: 32,
              child: showAvatar
                  ? AppAvatar(
                      name: message.senderName,
                      imageUrl: message.senderAvatar,
                      size: 32,
                    )
                  : null,
            ),
            const SizedBox(width: 8),
          ],
          Flexible(
            child: Column(
              crossAxisAlignment:
                  mine ? CrossAxisAlignment.end : CrossAxisAlignment.start,
              children: [
                if (showName && message.senderName.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(left: 2, bottom: 4),
                    child: Text(
                      message.senderName,
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                        color: AppColors.slate600,
                      ),
                    ),
                  ),
                GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: failed
                      ? onRetry
                      : (isImage ? () => _openImage(context) : null),
                  onLongPress: (!isImage && message.content.isNotEmpty)
                      ? () {
                          hapticLight();
                          _copyText(context);
                        }
                      : null,
                  child: AnimatedOpacity(
                    duration: const Duration(milliseconds: 180),
                    opacity:
                        message.state == MessageState.sending ? 0.72 : 1.0,
                    child: bubble,
                  ),
                ),
                if (showTime)
                  Padding(
                    padding: const EdgeInsets.only(top: 4, left: 2, right: 2),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          time,
                          style: const TextStyle(
                            fontSize: 10.5,
                            color: AppColors.slate500,
                          ),
                        ),
                        if (mine) ...[
                          const SizedBox(width: 6),
                          _buildMineState(),
                        ],
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMineState() {
    switch (message.state) {
      case MessageState.sending:
        return const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: 9,
              height: 9,
              child: CircularProgressIndicator(
                strokeWidth: 1.4,
                color: AppColors.slate400,
              ),
            ),
            SizedBox(width: 4),
            Text(
              '发送中',
              style: TextStyle(fontSize: 10.5, color: AppColors.slate500),
            ),
          ],
        );
      case MessageState.failed:
        return const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.error_outline, size: 12, color: AppColors.crit),
            SizedBox(width: 3),
            Text(
              '发送失败，点击重试',
              style: TextStyle(
                fontSize: 10.5,
                fontWeight: FontWeight.w500,
                color: AppColors.critText,
              ),
            ),
          ],
        );
      case MessageState.sent:
        return const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.check_rounded, size: 12, color: AppColors.slate500),
            SizedBox(width: 2),
            Text(
              '已发送',
              style: TextStyle(fontSize: 10.5, color: AppColors.slate500),
            ),
          ],
        );
    }
  }

  Widget _buildImage() {
    const width = 210.0;
    const maxHeight = 280.0;
    final url = (message.imageUrl ?? '').trim();

    Widget placeholder({bool spinner = false}) {
      return Container(
        width: width,
        height: 150,
        decoration: BoxDecoration(
          color: AppColors.slate100,
          borderRadius: BorderRadius.circular(12),
        ),
        alignment: Alignment.center,
        child: spinner
            ? const SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: AppColors.slate500,
                ),
              )
            : const Icon(
                Icons.image_outlined,
                size: 28,
                color: AppColors.slate400,
              ),
      );
    }

    Widget image;
    if (url.isEmpty) {
      image = placeholder(spinner: message.state == MessageState.sending);
    } else if (url.startsWith('http')) {
      image = Image.network(
        url,
        width: width,
        fit: BoxFit.cover,
        loadingBuilder: (context, child, progress) =>
            progress == null ? child : placeholder(spinner: true),
        errorBuilder: (_, __, ___) => placeholder(),
      );
    } else {
      // 本地待上传图片
      image = Image.file(
        File(url),
        width: width,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => placeholder(),
      );
    }

    final wrapped = ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: width, maxHeight: maxHeight),
        child: image,
      ),
    );

    if (message.state == MessageState.sent && url.startsWith('http')) {
      return Hero(tag: _imageTag, child: wrapped);
    }
    return wrapped;
  }
}
