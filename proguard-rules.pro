# ─────────────────────────────────────────────────────────────────────────────
# Tappay ProGuard Rules
# Place at: android/app/proguard-rules.pro
# ─────────────────────────────────────────────────────────────────────────────

# ── Capacitor Core ───────────────────────────────────────────────────────────
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }

# ── Keep plugin bridge methods (called via reflection) ───────────────────────
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.annotation.PluginMethod <methods>;
}

# ── Keep JavaScript interface ─────────────────────────────────────────────────
-keepclassmembers class com.getcapacitor.Bridge {
    @android.webkit.JavascriptInterface <methods>;
}

# ── Gson (if used for JSON serialisation) ────────────────────────────────────
-keepattributes Signature
-keepattributes *Annotation*
-dontwarn sun.misc.**

# ── OkHttp / Retrofit (if used for networking) ───────────────────────────────
-dontwarn okhttp3.**
-dontwarn okio.**
-keep class okhttp3.** { *; }

# ── WebView JS Bridge ─────────────────────────────────────────────────────────
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ── Prevent stripping security-critical classes ───────────────────────────────
-keep class com.tappay.** { *; }

# ── General Android rules ─────────────────────────────────────────────────────
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ── Aggressive optimisation (safe for Capacitor) ─────────────────────────────
-optimizationpasses 5
-dontusemixedcaseclassnames
-dontskipnonpubliclibraryclasses
-verbose
