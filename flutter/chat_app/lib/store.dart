import 'package:shared_preferences/shared_preferences.dart';

import 'config.dart';

class AuthStore {
  late SharedPreferences _prefs;

  Future<void> init() async {
    _prefs = await SharedPreferences.getInstance();
  }

  String get token => _prefs.getString('chat.token') ?? '';
  String get baseUrl => _prefs.getString('chat.baseUrl') ?? AppConfig.defaultBaseUrl;
  String get myPid => _prefs.getString('chat.myPid') ?? '';
  String get myName => _prefs.getString('chat.myName') ?? '';
  String get lastAccount => _prefs.getString('chat.lastAccount') ?? '';

  Future<void> saveLastAccount(String account) async {
    await _prefs.setString('chat.lastAccount', account);
  }

  Future<void> saveSession({
    required String token,
    required String pid,
    required String name,
    required String baseUrl,
  }) async {
    await _prefs.setString('chat.token', token);
    await _prefs.setString('chat.myPid', pid);
    await _prefs.setString('chat.myName', name);
    await _prefs.setString('chat.baseUrl', baseUrl);
  }

  Future<void> saveBaseUrl(String value) async {
    await _prefs.setString('chat.baseUrl', value);
  }

  Future<void> clear() async {
    await _prefs.remove('chat.token');
    await _prefs.remove('chat.myPid');
    await _prefs.remove('chat.myName');
  }
}
