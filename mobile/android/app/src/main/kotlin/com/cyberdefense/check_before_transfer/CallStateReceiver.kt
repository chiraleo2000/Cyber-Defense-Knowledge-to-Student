package com.cyberdefense.check_before_transfer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.telephony.TelephonyManager

/**
 * Fallback receiver for incoming phone calls on devices where the user has not
 * assigned the CallScreeningService role or runs Android < 10.
 * Shares the "call|incoming" cooldown key with UnknownCallGuardService to prevent duplicates.
 */
class CallStateReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != TelephonyManager.ACTION_PHONE_STATE_CHANGED) return
        val state = intent.getStringExtra(TelephonyManager.EXTRA_STATE) ?: return
        if (state != TelephonyManager.EXTRA_STATE_RINGING) return

        if (!GuardianConfig.isEnabled(context)) return
        if (!GuardianConfig.isCallGuardEnabled(context)) return
        if (!GuardianConfig.shouldTriggerCooldown("call|incoming")) return

        @Suppress("DEPRECATION")
        val incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER)
        val isKnown = if (incomingNumber.isNullOrBlank()) {
            null
        } else {
            GuardianConfig.isKnownContact(context, incomingNumber, null)
        }

        val assessment = ScamPauseEngine.analyzeIncomingCall(
            isKnownContact = isKnown,
            isHiddenOrPrivate = false,
            phoneNumber = incomingNumber,
        )
        if (!assessment.shouldAlert) return

        GuardianConfig.recordSanitizedAlert(
            channel = "call",
            sourceLabel = "สายเรียกเข้า (ตรวจสอบเบอร์แปลก)",
            assessment = assessment,
        )
        GuardianNotificationHelper.showPauseNotification(context, assessment)

        if (GuardianConfig.isOverlayPopupEnabled(context) && Settings.canDrawOverlays(context)) {
            PausePromptOverlayService.show(context, assessment)
        }
    }
}
