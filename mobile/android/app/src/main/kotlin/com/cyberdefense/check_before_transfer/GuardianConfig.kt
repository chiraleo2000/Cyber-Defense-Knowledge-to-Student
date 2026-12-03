package com.cyberdefense.check_before_transfer

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.ContactsContract
import androidx.core.content.ContextCompat
import io.flutter.plugin.common.EventChannel
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList

object GuardianConfig {
    private const val PREFS_NAME = "check_before_transfer_guardian"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_SOCIAL_GUARD = "social_guard_enabled"
    private const val KEY_CALL_GUARD = "call_guard_enabled"
    private const val KEY_OVERLAY_POPUP = "overlay_popup_enabled"
    private const val KEY_STRANGER_NUDGE = "stranger_nudge_enabled"
    private const val KEY_WATCHED_PACKAGES = "watched_packages"

    private const val COOLDOWN_MS = 20_000L
    private const val MAX_RECENT_ALERTS = 20

    val defaultWatchedPackages: Set<String> = linkedSetOf(
        "jp.naver.line.android",
        "com.facebook.orca",
        "com.facebook.mlite",
        "com.facebook.katana",
        "com.whatsapp",
        "com.whatsapp.w4b",
        "org.telegram.messenger",
        "org.telegram.messenger.web",
        "com.instagram.android",
        "com.zhiliaoapp.musically",
        "com.ss.android.ugc.trill",
        "com.google.android.apps.messaging",
        "com.samsung.android.messaging",
        "com.android.mms",
        "com.miui.mms",
        "com.oneplus.mms",
        "com.oppo.mms",
    )

    val appNames: Map<String, String> = mapOf(
        "jp.naver.line.android" to "LINE",
        "com.facebook.orca" to "Messenger",
        "com.facebook.mlite" to "Messenger Lite",
        "com.facebook.katana" to "Facebook",
        "com.whatsapp" to "WhatsApp",
        "com.whatsapp.w4b" to "WhatsApp Business",
        "org.telegram.messenger" to "Telegram",
        "org.telegram.messenger.web" to "Telegram Web",
        "com.instagram.android" to "Instagram",
        "com.zhiliaoapp.musically" to "TikTok",
        "com.ss.android.ugc.trill" to "TikTok",
        "com.google.android.apps.messaging" to "SMS (Messages)",
        "com.samsung.android.messaging" to "SMS (Samsung)",
        "com.android.mms" to "SMS",
        "com.miui.mms" to "SMS (Xiaomi)",
        "com.oneplus.mms" to "SMS (OnePlus)",
        "com.oppo.mms" to "SMS (OPPO)",
    )

    private val cooldowns = ConcurrentHashMap<String, Long>()
    private val recentAlerts = CopyOnWriteArrayList<Map<String, Any>>()

    @Volatile
    var eventSink: EventChannel.EventSink? = null

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun isEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_ENABLED, false)

    fun isSocialGuardEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_SOCIAL_GUARD, true)

    fun isCallGuardEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_CALL_GUARD, true)

    fun isOverlayPopupEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_OVERLAY_POPUP, true)

    fun isStrangerNudgeEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_STRANGER_NUDGE, true)

    fun getWatchedPackages(context: Context): Set<String> {
        val stored = prefs(context).getStringSet(KEY_WATCHED_PACKAGES, null)
        return if (stored == null) defaultWatchedPackages else HashSet(stored)
    }

    fun toMap(context: Context): Map<String, Any> = mapOf(
        "enabled" to isEnabled(context),
        "socialGuardEnabled" to isSocialGuardEnabled(context),
        "callGuardEnabled" to isCallGuardEnabled(context),
        "overlayPopupEnabled" to isOverlayPopupEnabled(context),
        "strangerNudgeEnabled" to isStrangerNudgeEnabled(context),
        "watchedPackages" to getWatchedPackages(context).toList(),
    )

    fun updateFromMap(context: Context, args: Map<*, *>) {
        val editor = prefs(context).edit()
        (args["enabled"] as? Boolean)?.let { editor.putBoolean(KEY_ENABLED, it) }
        (args["socialGuardEnabled"] as? Boolean)?.let { editor.putBoolean(KEY_SOCIAL_GUARD, it) }
        (args["callGuardEnabled"] as? Boolean)?.let { editor.putBoolean(KEY_CALL_GUARD, it) }
        (args["overlayPopupEnabled"] as? Boolean)?.let { editor.putBoolean(KEY_OVERLAY_POPUP, it) }
        (args["strangerNudgeEnabled"] as? Boolean)?.let { editor.putBoolean(KEY_STRANGER_NUDGE, it) }
        (args["watchedPackages"] as? List<*>)?.let { list ->
            val set = list.filterIsInstance<String>().toSet()
            editor.putStringSet(KEY_WATCHED_PACKAGES, set)
        }
        editor.apply()
    }

    fun appDisplayName(packageName: String): String =
        appNames[packageName] ?: packageName

    fun shouldTriggerCooldown(key: String, nowMs: Long = System.currentTimeMillis()): Boolean {
        val prev = cooldowns[key]
        if (prev != null && (nowMs - prev) < COOLDOWN_MS) {
            return false
        }
        cooldowns[key] = nowMs
        return true
    }

    /**
     * Checks whether a phone number or sender display name exists in Android Contacts
     * strictly on-device. Returns null when READ_CONTACTS is not granted.
     */
    fun isKnownContact(context: Context, phoneNumber: String?, displayName: String?): Boolean? {
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CONTACTS,
        ) == PackageManager.PERMISSION_GRANTED
        if (!granted) return null

        val cleanPhone = phoneNumber?.trim().orEmpty()
        if (cleanPhone.isNotEmpty()) {
            try {
                val uri = Uri.withAppendedPath(
                    ContactsContract.PhoneLookup.CONTENT_FILTER_URI,
                    Uri.encode(cleanPhone),
                )
                context.contentResolver.query(
                    uri,
                    arrayOf(ContactsContract.PhoneLookup._ID),
                    null,
                    null,
                    null,
                )?.use { cursor ->
                    if (cursor.moveToFirst()) return true
                }
            } catch (_: Exception) {
                // Ignore query error and fall through cleanly.
            }
        }

        val cleanName = displayName?.trim().orEmpty()
        if (cleanName.length >= 2) {
            try {
                context.contentResolver.query(
                    ContactsContract.Contacts.CONTENT_URI,
                    arrayOf(ContactsContract.Contacts._ID),
                    "${ContactsContract.Contacts.DISPLAY_NAME_PRIMARY} = ?",
                    arrayOf(cleanName),
                    null,
                )?.use { cursor ->
                    if (cursor.moveToFirst()) return true
                }
            } catch (_: Exception) {
                // Ignore query error.
            }
        }
        return false
    }

    /**
     * Stores only sanitized alert metadata in memory (no raw message text, no phone numbers).
     */
    fun recordSanitizedAlert(
        channel: String,
        sourceLabel: String,
        assessment: PauseAssessment,
    ): Map<String, Any> {
        val entry: Map<String, Any> = mapOf(
            "timestampMs" to System.currentTimeMillis(),
            "channel" to channel,
            "sourceLabel" to sourceLabel,
            "score" to assessment.score,
            "tier" to assessment.tier,
            "scenario" to assessment.scenario,
            "headline" to assessment.headline,
            "matchedCategories" to assessment.matchedCategories,
            "matchedWords" to assessment.matchedWords,
            "questions" to assessment.questions,
            "actionTip" to assessment.actionTip,
        )
        recentAlerts.add(0, entry)
        while (recentAlerts.size > MAX_RECENT_ALERTS) {
            recentAlerts.removeAt(recentAlerts.size - 1)
        }
        try {
            eventSink?.success(entry)
        } catch (_: Exception) {
            // Event sink may detach while backgrounded; ignore safely.
        }
        return entry
    }

    fun getRecentAlerts(): List<Map<String, Any>> = recentAlerts.toList()

    fun clearRecentAlerts() {
        recentAlerts.clear()
    }
}
