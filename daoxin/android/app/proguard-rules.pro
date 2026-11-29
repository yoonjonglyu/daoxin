# Preserve source file & line numbers for deobfuscated crash stack traces in Play Console
-keepattributes SourceFile,LineNumberTable,*Annotation*,Signature,InnerClasses,EnclosingMethod
-renamesourcefileattribute SourceFile

# WebView JavaScript interfaces (Capacitor MessageHandler, SystemBars, Cookies, Http)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.MessageHandler { *; }

# Capacitor Core & dynamic reflection plugin loading (capacitor.plugins.json)
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    *;
}
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep class com.getcapacitor.BridgeActivity { *; }
-keep class com.getcapacitor.JSObject { *; }
-keep class com.getcapacitor.JSArray { *; }
-keep class com.getcapacitor.PluginCall { *; }
-keep class com.getcapacitor.PluginResult { *; }

# App Activity entry point
-keep class com.yoonjongryu.daoxin.MainActivity { *; }

# Installed Capacitor plugins
-keep class com.getcapacitor.community.admob.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class io.capawesome.capacitorjs.plugins.googlesignin.** { *; }
