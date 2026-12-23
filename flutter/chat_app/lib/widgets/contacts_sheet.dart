import 'dart:async';

import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import '../theme.dart';
import '../utils/format.dart';
import '../utils/ui.dart';
import 'app_avatar.dart';

/// 联系人选择弹层：单聊选一人，群聊可多选并填写群名称。
class ContactsSheet extends StatefulWidget {
  final ApiClient api;
  final bool multi;
  final String excludePid;

  const ContactsSheet({
    super.key,
    required this.api,
    required this.multi,
    this.excludePid = '',
  });

  @override
  State<ContactsSheet> createState() => _ContactsSheetState();
}

class _ContactsSheetState extends State<ContactsSheet> {
  final _search = TextEditingController();
  final _name = TextEditingController();
  final Set<String> _selected = <String>{};
  List<Contact> _contacts = [];
  bool _loading = true;
  bool _searching = false;
  Timer? _debounce;
  int _seq = 0;

  @override
  void initState() {
    super.initState();
    _search.addListener(_onQueryChanged);
    _load();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    _name.dispose();
    super.dispose();
  }

  void _onQueryChanged() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 250), _load);
  }

  Future<void> _load() async {
    final seq = ++_seq;
    if (mounted) setState(() => _searching = true);
    try {
      final items = await widget.api.contacts(_search.text.trim());
      if (!mounted || seq != _seq) return;
      setState(() {
        _contacts = items
            .where((c) => widget.excludePid.isEmpty || c.pid != widget.excludePid)
            .toList();
        _loading = false;
        _searching = false;
      });
    } on ApiException catch (e) {
      if (!mounted || seq != _seq) return;
      setState(() {
        _loading = false;
        _searching = false;
      });
      showAppSnack(context, e.message);
    }
  }

  bool get _canCreateGroup =>
      _name.text.trim().isNotEmpty && _selected.isNotEmpty;

  void _confirmGroup() {
    if (!_canCreateGroup) return;
    Navigator.of(context).pop({
      'name': _name.text.trim(),
      'pids': _selected.toList(),
    });
  }

  void _toggle(String pid) {
    setState(() {
      if (!_selected.remove(pid)) _selected.add(pid);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: AppSheet(
        heightFactor: 0.82,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 2, 20, 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                widget.multi ? '新建群聊' : '发起单聊',
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                widget.multi ? '填写群名称并选择成员，可多选' : '从网站注册用户中选择一位成员',
                style: const TextStyle(fontSize: 12, color: AppColors.slate500),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _search,
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  hintText: '搜索账号或昵称',
                  isDense: true,
                  prefixIcon: const Icon(Icons.search, size: 20),
                  suffixIcon: _searching
                      ? const Padding(
                          padding: EdgeInsets.all(12),
                          child: SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                        )
                      : null,
                ),
              ),
              if (widget.multi) ...[
                const SizedBox(height: 10),
                TextField(
                  controller: _name,
                  maxLength: 80,
                  textInputAction: TextInputAction.done,
                  decoration: const InputDecoration(
                    labelText: '群名称',
                    helperText: '为群聊起一个容易识别的名字',
                    counterText: '',
                    isDense: true,
                    prefixIcon: Icon(Icons.edit_outlined, size: 20),
                  ),
                  onChanged: (_) => setState(() {}),
                ),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  const Text(
                    '成员',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.slate600,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    '共 ${_contacts.length} 位',
                    style: const TextStyle(
                      fontSize: 11.5,
                      color: AppColors.slate500,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Expanded(child: _buildList()),
              if (widget.multi) ...[
                const SizedBox(height: 10),
                Text(
                  _selected.isEmpty
                      ? '请至少选择一位成员'
                      : '已选择 ${_selected.length} 位成员',
                  style: const TextStyle(fontSize: 12, color: AppColors.slate500),
                ),
                const SizedBox(height: 8),
                FilledButton(
                  onPressed: _canCreateGroup ? _confirmGroup : null,
                  child: Text(
                    _selected.isEmpty
                        ? '创建群聊'
                        : '创建群聊（${_selected.length}）',
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildList() {
    if (_loading) {
      return const Center(
        child: SizedBox(
          width: 22,
          height: 22,
          child: CircularProgressIndicator(strokeWidth: 2.4),
        ),
      );
    }
    if (_contacts.isEmpty) {
      return const Center(
        child: Text(
          '没有匹配的联系人',
          style: TextStyle(fontSize: 13, color: AppColors.slate500),
        ),
      );
    }
    return ListView.builder(
      padding: EdgeInsets.zero,
      itemCount: _contacts.length,
      itemBuilder: (context, index) => _buildContactTile(_contacts[index]),
    );
  }

  Widget _buildContactTile(Contact contact) {
    final selected = _selected.contains(contact.pid);
    final joinLabel = Fmt.joinDate(contact.createdAt);
    return AnimatedContainer(
      duration: const Duration(milliseconds: 140),
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: selected ? AppColors.slate50 : AppColors.card,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: selected ? AppColors.slate300 : AppColors.line,
        ),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: widget.multi
              ? () => _toggle(contact.pid)
              : () => Navigator.of(context).pop([contact]),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: Row(
              children: [
                AppAvatar(name: contact.name, size: 40),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        contact.name.isEmpty ? '未命名用户' : contact.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight:
                              selected ? FontWeight.w700 : FontWeight.w600,
                          color: AppColors.ink,
                        ),
                      ),
                      if (joinLabel.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          joinLabel,
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: AppColors.slate500,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                if (widget.multi)
                  Checkbox(
                    value: selected,
                    onChanged: (_) => _toggle(contact.pid),
                    visualDensity: VisualDensity.compact,
                  )
                else
                  const Icon(
                    Icons.chevron_right,
                    size: 20,
                    color: AppColors.slate400,
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
