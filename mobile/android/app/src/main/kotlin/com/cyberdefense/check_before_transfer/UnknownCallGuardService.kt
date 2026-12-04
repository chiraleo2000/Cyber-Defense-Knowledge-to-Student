package com.cyberdefense.check_before_transfer

import android.os.Build
import android.provider.Settings
import android.telecom.Call
import android.telecom.CallScreeningService
import androidx.annotation.RequiresApi

/**
 * Android 10+ CallScreeningService that alerts users with reflective pause prompts
 * when an unknown/non-contact incoming call arrives.
 * Privacy & safety guarantee: NEVER blocks, rejects, or auto-hangs up any call.
 */
@RequiresApi(Build.VERSION_CODES.Q)
class UnknownCallGuardService : CallScreeningService() {

    override fun onScreenCall(callDetails: Call.Details) {
        // Always allow the call through — user remains in full control.
        val allowResponse = CallResponse.Builder()
            .setDisallowCall(false)
            .setRejectCall(false)
            .setSilenceCall(false)
            .setSkipCallLog(false)
            .setSkipNotification(false)
            .build()
        respondToCall(callDetails, allowResponse)

        if (callDetails.callDirection != Call.Details.DIRECTION_INCOMING) return
        if (!GuardianConfig.isEnabled(this)) return
        if (!GuardianConfig.isCallGuardEnabled(this)) return

        // Mark cooldown early so CallStateReceiver fallback does not double-fire.
        if (!GuardianConfig.shouldTriggerCooldown("call|incoming")) return

        val phoneNumber = callDetails.handle?.schemeSpecificPart
        val isHidden = phoneNumber.isNullOrBlank()
        val isKnown = if (isHidden) false else GuardianConfig.isKnownContact(this, phoneNumber, null)

        val assessment = ScamPauseEngine.analyzeIncomingCall(
            isKnownContact = isKnown,
            isHiddenOrPrivate = isHidden,
            phoneNumber = phoneNumber,
        )
        if (!assessment.shouldAlert) return

        val sourceLabel = if (isHidden) "สายไม่แสดงเบอร์" else "สายเข้าเบอร์แปลก"
        GuardianConfig.recordSanitizedAlert(
            channel = "call",
            sourceLabel = sourceLabel,
            assessment = assessment,
        )
        GuardianNotificationHelper.showPauseNotification(this, assessment)

        if (GuardianConfig.isOverlayPopupEnabled(this) && Settings.canDrawOverlays(this)) {
            PausePromptOverlayService.show(this, assessment)
        }
    }
}
