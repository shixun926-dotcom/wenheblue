import 'package:flutter/material.dart';

import '../theme.dart';

/// 图片全屏预览：支持双指缩放、拖动查看，深色背景减少干扰。
class ImagePreviewScreen extends StatelessWidget {
  final String url;
  final String heroTag;

  const ImagePreviewScreen({
    super.key,
    required this.url,
    required this.heroTag,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.slate950,
      body: Stack(
        children: [
          Positioned.fill(
            child: Center(
              child: Hero(
                tag: heroTag,
                child: InteractiveViewer(
                  minScale: 1,
                  maxScale: 4,
                  clipBehavior: Clip.none,
                  child: Image.network(
                    url,
                    fit: BoxFit.contain,
                    loadingBuilder: (context, child, progress) {
                      if (progress == null) return child;
                      return const SizedBox(
                        width: 36,
                        height: 36,
                        child: CircularProgressIndicator(
                          strokeWidth: 2.5,
                          color: AppColors.slate300,
                        ),
                      );
                    },
                    errorBuilder: (_, __, ___) => Column(
                      mainAxisSize: MainAxisSize.min,
                      children: const [
                        Icon(
                          Icons.broken_image_outlined,
                          size: 40,
                          color: AppColors.slate500,
                        ),
                        SizedBox(height: 10),
                        Text(
                          '图片加载失败',
                          style: TextStyle(
                            fontSize: 13,
                            color: AppColors.slate400,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: Align(
                alignment: Alignment.topLeft,
                child: IconButton(
                  tooltip: '关闭',
                  onPressed: () => Navigator.of(context).pop(),
                  style: IconButton.styleFrom(
                    backgroundColor: const Color(0x661E293B),
                    foregroundColor: AppColors.slate50,
                  ),
                  icon: const Icon(Icons.close, size: 22),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
