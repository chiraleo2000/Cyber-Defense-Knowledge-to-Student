import 'package:flutter/material.dart';

/// 2027 Year of the Fire Goat (ปีมะแม 2570) × Cyber-Resilient Palette.
/// Deep Obsidian Teal + Burnished Goat Gold + Warm Alabaster Parchment.
/// Mirrors mobile-expo/src/core/theme.ts and docs/assets/css/style.css.
class AppTheme {
  static const Color ink = Color(0xFF0F1B2D);
  static const Color inkSoft = Color(0xFF435064);
  static const Color inkFaint = Color(0xFF6B7A90);
  static const Color surface = Color(0xFFFCFBF7);
  static const Color surface2 = Color(0xFFF4F1E8);
  static const Color line = Color(0xFFDDD5C4);
  static const Color accent = Color(0xFF0F766E);
  static const Color accentSoft = Color(0xFFE6F4F3);
  static const Color heroBg = Color(0xFF0B2229);
  static const Color heroSurface = Color(0xFF13343E);
  static const Color heroInk = Color(0xFFF4FAF9);
  static const Color heroMuted = Color(0xFFA7D0CC);
  static const Color gold = Color(0xFFD97706);
  static const Color goldSoft = Color(0xFFFEF3C7);
  static const Color goldBorder = Color(0xFFF59E0B);
  static const Color danger = Color(0xFFB91C1C);
  static const Color warn = Color(0xFFB45309);
  static const Color safe = Color(0xFF15803D);
  static const Color ribbonBg = Color(0xFFFEF2F2);
  static const Color ribbonLine = Color(0xFFFECACA);

  static ThemeData light() {
    final base = ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: ColorScheme.fromSeed(
        seedColor: accent,
        brightness: Brightness.light,
        primary: accent,
        secondary: gold,
        error: danger,
        surface: surface,
      ),
      scaffoldBackgroundColor: surface2,
      fontFamily: 'Tahoma',
      fontFamilyFallback: const [
        'Leelawadee UI',
        'Cordia New',
        'Noto Sans Thai',
        'sans-serif',
      ],
    );

    return base.copyWith(
      appBarTheme: const AppBarTheme(
        backgroundColor: heroBg,
        foregroundColor: heroInk,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontFamily: 'Tahoma',
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: heroInk,
        ),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: line),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: line),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: line),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: accent,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: ink,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          side: const BorderSide(color: line),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
      textTheme: base.textTheme.apply(
        bodyColor: ink,
        displayColor: ink,
      ),
    );
  }
}
