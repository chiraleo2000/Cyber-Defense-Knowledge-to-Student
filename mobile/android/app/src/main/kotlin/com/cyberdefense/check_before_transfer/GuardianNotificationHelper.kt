package com.cyberdefense.check_before_transfer

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

object GuardianNotificationHelper {
    private const val CHANNEL_ID = "scam_pause_alerts"
    private const val CHANNEL_NAME = "แจ้งเตือนตั้งสติ (เช็คก่อนโอน)"
    private const val CHANNEL_DESC = "เตือนภัยและแสดงคำถามกระตุ้นสติเมื่อคุยกับคนแปลกหน้าหรือพบข้อความเสี่ยง"

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    CHANNEL_NAME,
                    NotificationManager.IMPORTANCE_HIGH,
                ).apply {
                    description = CHANNEL_DESC
                    enableVibration(true)
                }
                nm.createNotificationChannel(channel)
            }
        }
    }

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            NotificationManagerCompat.from(context).areNotificationsEnabled()
        }
    }

    fun showPauseNotification(context: Context, assessment: PauseAssessment) {
        if (!assessment.shouldAlert) return
        if (!hasNotificationPermission(context)) return

        ensureChannel(context)

        val openAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(MainActivity.EXTRA_OPEN_ROUTE, "/guardian")
        }
        val openPending = PendingIntent.getActivity(
            context,
            1001,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val dial1441Intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:1441")).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        val dialPending = PendingIntent.getActivity(
            context,
            1002,
            dial1441Intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val bodyBuilder = StringBuilder()
        if (assessment.matchedWords.isNotEmpty()) {
            bodyBuilder.append("คำเสี่ยง: ").append(assessment.matchedWords.joinToString(", ")).append("\n")
        }
        assessment.questions.forEachIndexed { index, q ->
            bodyBuilder.append("${index + 1}) $q\n")
        }
        bodyBuilder.append("คำแนะนำ: ${assessment.actionTip}")

        val shortSummary = assessment.questions.firstOrNull() ?: assessment.actionTip

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle(assessment.headline)
            .setContentText(shortSummary)
            .setStyle(NotificationCompat.BigTextStyle().bigText(bodyBuilder.toString().trim()))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)
            .setContentIntent(openPending)
            .addAction(android.R.drawable.ic_menu_help, "ตั้งสติ / ตรวจเพิ่ม", openPending)
            .addAction(android.R.drawable.ic_menu_call, "โทร 1441", dialPending)
            .build()

        val notifId = ((System.currentTimeMillis() / 1000L) % 10_000L).toInt() + 2000
        try {
            NotificationManagerCompat.from(context).notify(notifId, notification)
        } catch (_: SecurityException) {
            // Permission revoked mid-flight; ignore safely.
        }
    }
}
