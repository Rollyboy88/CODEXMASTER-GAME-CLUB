import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  runApp(const CodexmasterApp());
}

class CodexmasterApp extends StatelessWidget {
  const CodexmasterApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      title: 'Codexmaster Arcade',
      debugShowCheckedModeBanner: false,
      home: ArcadeScreen(),
    );
  }
}

class ArcadeScreen extends StatefulWidget {
  const ArcadeScreen({super.key});

  @override
  State<ArcadeScreen> createState() => _ArcadeScreenState();
}

class _ArcadeScreenState extends State<ArcadeScreen> {
  static const _channel = MethodChannel('codexmaster/arcade');
  bool _handlingBack = false;

  Future<void> _handleBack() async {
    if (_handlingBack) return;
    _handlingBack = true;
    try {
      final closed = await _channel.invokeMethod<bool>('closeGame') ?? false;
      if (mounted && !closed) await SystemNavigator.pop();
    } finally {
      _handlingBack = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _handleBack();
      },
      child: const Scaffold(
        backgroundColor: Color(0xff130821),
        body: SafeArea(
          top: false,
          bottom: false,
          child: AndroidView(viewType: 'codexmaster/arcade-view'),
        ),
      ),
    );
  }
}
