import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../widgets/sheet_parts.dart';
import '../theme.dart';

/// 轻提示统一入口：先收起尚未消失的旧提示，避免连续操作时排队。
void showAppSnack(BuildContext context, String message) {
  final messenger = ScaffoldMessenger.maybeOf(context);
  if (messenger == null) return;
  messenger
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        content: Text(message),
        duration: const Duration(seconds: 2),
      ),
    );
}

void hapticLight() {
  HapticFeedback.lightImpact();
}

/// 深色头图页（登录页）需要浅色状态栏图标，其余页面保持默认深色图标。
const SystemUiOverlayStyle lightStatusBarStyle = SystemUiOverlayStyle(
  statusBarColor: Colors.transparent,
  statusBarIconBrightness: Brightness.light,
  statusBarBrightness: Brightness.dark,
);

/// 标准底部弹层容器：白色表面 + 顶部圆角 + 拖拽指示条。
class AppSheet extends StatelessWidget {
  final Widget child;
  final double? heightFactor;

  const AppSheet({super.key, required this.child, this.heightFactor});

  @override
  Widget build(BuildContext context) {
    final height = heightFactor == null
        ? null
        : MediaQuery.sizeOf(context).height * heightFactor!;
    return Container(
      height: height,
      decoration: const BoxDecoration(
        color: AppColors.card,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        boxShadow: [
          BoxShadow(
            color: AppColors.shadowColor3,
            blurRadius: 48,
            offset: Offset(0, -8),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: Column(
          mainAxisSize: height == null ? MainAxisSize.min : MainAxisSize.max,
          children: [
            const Padding(
              padding: EdgeInsets.only(top: 10, bottom: 4),
              child: SheetHandle(),
            ),
            Flexible(child: child),
          ],
        ),
      ),
    );
  }
}
