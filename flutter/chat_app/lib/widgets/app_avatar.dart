import 'package:flutter/material.dart';

import '../theme.dart';

/// 统一的头像组件：优先展示网络头像，加载失败或缺失时回退为中性色首字母。
class AppAvatar extends StatelessWidget {
  final String name;
  final String? imageUrl;
  final double size;
  final bool isGroup;

  const AppAvatar({
    super.key,
    required this.name,
    this.imageUrl,
    this.size = 44,
    this.isGroup = false,
  });

  @override
  Widget build(BuildContext context) {
    final radius = BorderRadius.circular(size * (isGroup ? 0.32 : 0.5));
    final letter = name.trim().isEmpty ? '?' : name.trim().substring(0, 1);
    final fallback = Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: AppColors.slate100,
        borderRadius: radius,
        border: Border.all(color: AppColors.line2),
      ),
      alignment: Alignment.center,
      child: isGroup
          ? Icon(
              Icons.groups_2_outlined,
              size: size * 0.48,
              color: AppColors.slate600,
            )
          : Text(
              letter,
              style: TextStyle(
                fontSize: size * 0.34,
                fontWeight: FontWeight.w600,
                color: AppColors.slate700,
              ),
            ),
    );

    final url = imageUrl?.trim() ?? '';
    if (url.isEmpty) return fallback;

    return ClipRRect(
      borderRadius: radius,
      child: SizedBox(
        width: size,
        height: size,
        child: Stack(
          fit: StackFit.expand,
          children: [
            fallback,
            Image.network(
              url,
              fit: BoxFit.cover,
              frameBuilder: (context, child, frame, wasSynchronouslyLoaded) {
                if (wasSynchronouslyLoaded) return child;
                return AnimatedOpacity(
                  opacity: frame == null ? 0 : 1,
                  duration: const Duration(milliseconds: 200),
                  curve: Curves.easeOut,
                  child: child,
                );
              },
              errorBuilder: (_, __, ___) => const SizedBox.shrink(),
            ),
          ],
        ),
      ),
    );
  }
}
