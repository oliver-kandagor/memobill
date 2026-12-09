import 'package:flutter/material.dart';
import '../../widgets/brand_logo.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const BrandLockup(logoSize: 24),
      ),
      body: const Center(
        child: Text('Home Overview'),
      ),
    );
  }
}
