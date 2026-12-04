package com.cyberdefense.check_before_transfer

import android.Manifest
import android.app.role.RoleManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {

    companion object {
        const val METHOD_CHANNEL = "com.cyberdefense.check_before_transfer/guardian"
        const val EVENT_CHANNEL = "com.cyberdefense.check_before_transfer/guardian_events"
        const val EXTRA_OPEN_ROUTE = "open_route"
        private const val REQ_RUNTIME_PERMS = 4001
        private const val REQ_CALL_SCREENING_ROLE = 4002
    }

    private var pendingPermResult: MethodChannel.Result? = null
    private var pendingRoleResult: MethodChannel.Result? = null

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        GuardianNotificationHelper.ensureChannel(this)

        EventChannel(flutterEngine.dartExecutor.binaryMessenger, EVENT_CHANNEL)
            .setStreamHandler(object : EventChannel.StreamHandler {
                override fun onListen(arguments: Any?, events: EventChannel.EventSink?) {
                    GuardianConfig.eventSink = events
                }

                override fun onCancel(arguments: Any?) {
                    GuardianConfig.eventSink = null
                }
            })

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, METHOD_CHANNEL)
            .setMethodCallHandler { call, result ->
                handleMethodCall(call, result)
            }
    }

    private fun handleMethodCall(call: MethodCall, result: MethodChannel.Result) {
        when (call.method) {
            "getPermissionStatus" -> result.success(buildPermissionStatus())
            "openNotificationAccessSettings" -> {
                val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                startActivity(intent)
                result.success(true)
            }
            "openOverlaySettings" -> {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName"),
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                startActivity(intent)
                result.success(true)
            }
            "requestRuntimePermissions" -> {
                val includeContacts = (call.argument<Boolean>("includeContacts") ?: false)
                requestRuntimePerms(includeContacts, result)
            }
            "requestCallScreeningRole" -> requestCallScreeningRole(result)
            "getConfig" -> result.success(GuardianConfig.toMap(this))
            "updateConfig" -> {
                val args = call.arguments as? Map<*, *> ?: emptyMap<String, Any>()
                GuardianConfig.updateFromMap(this, args)
                result.success(GuardianConfig.toMap(this))
            }
            "simulateTrigger" -> {
                val type = call.argument<String>("type") ?: "social"
                val appPackage = call.argument<String>("appPackage") ?: "jp.naver.line.android"
                val text = call.argument<String>("text") ?: ""
                val showNativeOverlay = call.argument<Boolean>("showOverlay") ?: true
                val showNativeNotification = call.argument<Boolean>("showNotification") ?: true

                val sourceLabel = if (type == "call") {
                    "จำลองสายเข้าเบอร์แปลก"
                } else {
                    "จำลอง ${GuardianConfig.appDisplayName(appPackage)}"
                }

                val sender = call.argument<String>("sender") ?: ""
                val assessment = if (type == "call") {
                    ScamPauseEngine.analyzeIncomingCall(
                        isKnownContact = false,
                        isHiddenOrPrivate = false,
                        phoneNumber = sender,
                    )
                } else {
                    ScamPauseEngine.analyzeSocialMessage(
                        sourceLabel = sourceLabel,
                        text = text,
                        isKnownContact = false,
                        strangerNudgeEnabled = true,
                        sender = sender,
                    )
                }

                val entry = GuardianConfig.recordSanitizedAlert(
                    channel = type,
                    sourceLabel = sourceLabel,
                    assessment = assessment,
                )

                if (showNativeNotification) {
                    GuardianNotificationHelper.showPauseNotification(this, assessment)
                }
                if (showNativeOverlay && Settings.canDrawOverlays(this)) {
                    PausePromptOverlayService.show(this, assessment)
                }
                result.success(entry)
            }
            "dismissOverlay" -> {
                PausePromptOverlayService.dismiss(this)
                result.success(true)
            }
            "getRecentAlerts" -> result.success(GuardianConfig.getRecentAlerts())
            "clearRecentAlerts" -> {
                GuardianConfig.clearRecentAlerts()
                result.success(true)
            }
            "getInitialRouteHint" -> {
                val route = intent?.getStringExtra(EXTRA_OPEN_ROUTE)
                intent?.removeExtra(EXTRA_OPEN_ROUTE)
                result.success(route)
            }
            else -> result.notImplemented()
        }
    }

    private fun buildPermissionStatus(): Map<String, Any> {
        val notifAccess = isNotificationListenerEnabled()
        val overlay = Settings.canDrawOverlays(this)
        val postNotif = GuardianNotificationHelper.hasNotificationPermission(this)
        val phoneState = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.READ_PHONE_STATE,
        ) == PackageManager.PERMISSION_GRANTED
        val contacts = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.READ_CONTACTS,
        ) == PackageManager.PERMISSION_GRANTED
        val callScreeningRole = isCallScreeningRoleHeld()

        return mapOf(
            "isAndroid" to true,
            "sdkInt" to Build.VERSION.SDK_INT,
            "notificationAccess" to notifAccess,
            "overlayPermission" to overlay,
            "postNotifications" to postNotif,
            "phoneState" to phoneState,
            "contacts" to contacts,
            "callScreeningRole" to callScreeningRole,
        )
    }

    private fun isNotificationListenerEnabled(): Boolean {
        val cn = ComponentName(this, SocialNotificationGuardService::class.java)
        val flat = Settings.Secure.getString(contentResolver, "enabled_notification_listeners")
            ?: return false
        return flat.split(":").any {
            ComponentName.unflattenFromString(it) == cn
        }
    }

    private fun isCallScreeningRoleHeld(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false
        val rm = getSystemService(Context.ROLE_SERVICE) as? RoleManager ?: return false
        return rm.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)
    }

    private fun requestRuntimePerms(includeContacts: Boolean, result: MethodChannel.Result) {
        val perms = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED
            ) {
                perms.add(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_PHONE_STATE)
            != PackageManager.PERMISSION_GRANTED
        ) {
            perms.add(Manifest.permission.READ_PHONE_STATE)
        }
        if (includeContacts &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS)
            != PackageManager.PERMISSION_GRANTED
        ) {
            perms.add(Manifest.permission.READ_CONTACTS)
        }

        if (perms.isEmpty()) {
            result.success(buildPermissionStatus())
            return
        }
        pendingPermResult = result
        ActivityCompat.requestPermissions(this, perms.toTypedArray(), REQ_RUNTIME_PERMS)
    }

    private fun requestCallScreeningRole(result: MethodChannel.Result) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            result.success(false)
            return
        }
        val rm = getSystemService(Context.ROLE_SERVICE) as? RoleManager
        if (rm == null || !rm.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING)) {
            result.success(false)
            return
        }
        if (rm.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)) {
            result.success(true)
            return
        }
        pendingRoleResult = result
        @Suppress("DEPRECATION")
        startActivityForResult(
            rm.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING),
            REQ_CALL_SCREENING_ROLE,
        )
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray,
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_RUNTIME_PERMS) {
            pendingPermResult?.success(buildPermissionStatus())
            pendingPermResult = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        @Suppress("DEPRECATION")
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_CALL_SCREENING_ROLE) {
            pendingRoleResult?.success(isCallScreeningRoleHeld())
            pendingRoleResult = null
        }
    }
}
