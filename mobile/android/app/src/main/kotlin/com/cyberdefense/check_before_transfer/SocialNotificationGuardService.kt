package com.cyberdefense.check_before_transfer

import android.app.Notification
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * On-device NotificationListenerService that inspects incoming social media / messaging
 * notifications strictly in memory when the user has opted in.
 * Never persists raw message text and never sends chats to any server.
 */
class SocialNotificationGuardService : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        if (sbn == null) return
        if (sbn.packageName == packageName) return

        val notification = sbn.notification ?: return
        if ((notification.flags and Notification.FLAG_GROUP_SUMMARY) != 0) return
        if ((notification.flags and Notification.FLAG_ONGOING_EVENT) != 0) return

        if (!GuardianConfig.isEnabled(this)) return
        if (!GuardianConfig.isSocialGuardEnabled(this)) return

        val watched = GuardianConfig.getWatchedPackages(this)
        if (!watched.contains(sbn.packageName)) return

        val extras = notification.extras ?: return
        val sender = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim().orEmpty()
        val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()?.trim().orEmpty()
        val normalText = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()?.trim().orEmpty()
        val body = if (bigText.isNotEmpty()) bigText else normalText

        if (body.isEmpty()) return

        val combined = if (sender.isNotEmpty()) "$sender $body" else body
        val sourceLabel = GuardianConfig.appDisplayName(sbn.packageName)
        val isKnown = GuardianConfig.isKnownContact(this, null, sender)

        val assessment = ScamPauseEngine.analyzeSocialMessage(
            sourceLabel = sourceLabel,
            text = combined,
            isKnownContact = isKnown,
            strangerNudgeEnabled = GuardianConfig.isStrangerNudgeEnabled(this),
            sender = sender,
        )
        if (!assessment.shouldAlert) return

        val cooldownKey = "social|${sbn.packageName}|${sender.take(24)}|${assessment.scenario}"
        if (!GuardianConfig.shouldTriggerCooldown(cooldownKey)) return

        GuardianConfig.recordSanitizedAlert(
            channel = "social",
            sourceLabel = sourceLabel,
            assessment = assessment,
        )
        GuardianNotificationHelper.showPauseNotification(this, assessment)

        if (GuardianConfig.isOverlayPopupEnabled(this) && Settings.canDrawOverlays(this)) {
            PausePromptOverlayService.show(this, assessment)
        }
    }
}
