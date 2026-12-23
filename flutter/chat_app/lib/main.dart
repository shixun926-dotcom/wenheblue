import 'package:flutter/material.dart';

import 'screens/conversations_screen.dart';
import 'screens/login_screen.dart';
import 'store.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final store = AuthStore();
  await store.init();
  runApp(ChatApp(store: store));
}

class ChatApp extends StatelessWidget {
  final AuthStore store;

  const ChatApp({super.key, required this.store});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '内部聊天',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      builder: (context, child) {
        // 限制系统字体缩放上限，避免超大字号撑破气泡与导航栏
        final media = MediaQuery.of(context);
        final scaled = media.copyWith(
          textScaler: media.textScaler.clamp(
            minScaleFactor: 0.9,
            maxScaleFactor: 1.3,
          ),
        );
        return MediaQuery(data: scaled, child: child ?? const SizedBox.shrink());
      },
      home: store.token.isEmpty
          ? LoginScreen(store: store)
          : ConversationsScreen(store: store),
    );
  }
}
