package com.cyberdefense.check_before_transfer

import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.CheckBox
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/**
 * Displays a non-blocking, dismissible floating pause card over other apps
 * when a risky stranger call or social message is detected (opt-in only).
 */
class PausePromptOverlayService : Service() {

    companion object {
        const val ACTION_SHOW = "com.cyberdefense.check_before_transfer.SHOW_OVERLAY"
        const val ACTION_DISMISS = "com.cyberdefense.check_before_transfer.DISMISS_OVERLAY"

        const val EXTRA_HEADLINE = "headline"
        const val EXTRA_SCORE = "score"
        const val EXTRA_TIER = "tier"
        const val EXTRA_ACTION_TIP = "action_tip"
        const val EXTRA_QUESTIONS = "questions"
        const val EXTRA_MATCHED_WORDS = "matched_words"

        fun show(context: Context, assessment: PauseAssessment) {
            if (!Settings.canDrawOverlays(context)) return
            val intent = Intent(context, PausePromptOverlayService::class.java).apply {
                action = ACTION_SHOW
                putExtra(EXTRA_HEADLINE, assessment.headline)
                putExtra(EXTRA_SCORE, assessment.score)
                putExtra(EXTRA_TIER, assessment.tier)
                putExtra(EXTRA_ACTION_TIP, assessment.actionTip)
                putStringArrayListExtra(EXTRA_QUESTIONS, ArrayList(assessment.questions))
                putStringArrayListExtra(EXTRA_MATCHED_WORDS, ArrayList(assessment.matchedWords))
            }
            context.startService(intent)
        }

        fun dismiss(context: Context) {
            val intent = Intent(context, PausePromptOverlayService::class.java).apply {
                action = ACTION_DISMISS
            }
            context.startService(intent)
        }
    }

    private var windowManager: WindowManager? = null
    private var overlayView: View? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_DISMISS || !Settings.canDrawOverlays(this)) {
            removeOverlay()
            stopSelf()
            return START_NOT_STICKY
        }

        val headline = intent?.getStringExtra(EXTRA_HEADLINE) ?: "เตือนสติก่อนทำต่อ"
        val score = intent?.getIntExtra(EXTRA_SCORE, 20) ?: 20
        val actionTip = intent?.getStringExtra(EXTRA_ACTION_TIP)
            ?: "หยุดคิด 10 วินาที ห้ามโอน ห้ามบอกรหัส แล้วโทรปรึกษา AOC 1441"
        val questions = intent?.getStringArrayListExtra(EXTRA_QUESTIONS) ?: arrayListOf(
            "คนนี้เป็นคนแปลกหน้าหรืออ้างตัวเป็นเจ้าหน้าที่ใช่ไหม?",
            "เขากำลังเร่งให้โอนเงิน ส่งรหัส หรือห้ามบอกใครใช่ไหม?",
            "ลองวางสาย/หยุดแชท แล้วเช็กกับครอบครัวหรือโทร 1441 ก่อนไหม?",
        )
        val matchedWords = intent?.getStringArrayListExtra(EXTRA_MATCHED_WORDS) ?: arrayListOf()

        showOverlayCard(headline, score, actionTip, questions, matchedWords)
        return START_NOT_STICKY
    }

    private fun dp(value: Int): Int = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP,
        value.toFloat(),
        resources.displayMetrics,
    ).toInt()

    private fun showOverlayCard(
        headline: String,
        score: Int,
        actionTip: String,
        questions: List<String>,
        matchedWords: List<String>,
    ) {
        removeOverlay()

        val wm = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        windowManager = wm

        val windowType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            windowType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT,
        ).apply {
            // Center-lower placement keeps Android's incoming Call/SMS heads-up banner
            // unobstructed at the top while displaying the full Pause Card cleanly.
            gravity = Gravity.CENTER_VERTICAL or Gravity.CENTER_HORIZONTAL
            y = dp(48)
        }

        val isHigh = score >= 60
        val accentColor = if (isHigh) Color.parseColor("#C53030") else Color.parseColor("#B7791F")
        val softBg = if (isHigh) Color.parseColor("#FFF5F5") else Color.parseColor("#FFFBEB")

        val outer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(8), dp(14), dp(8))
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(14), dp(16), dp(14))
            elevation = dp(10).toFloat()
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(16).toFloat()
                setStroke(dp(2), accentColor)
            }
        }

        // Top Header Row
        val headerRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val badge = TextView(this).apply {
            text = headline
            setTextColor(accentColor)
            textSize = 13f
            setTypeface(null, Typeface.BOLD)
            setPadding(dp(10), dp(4), dp(10), dp(4))
            background = GradientDrawable().apply {
                setColor(softBg)
                cornerRadius = dp(8).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        headerRow.addView(badge)

        val closeIcon = TextView(this).apply {
            text = "✕"
            setTextColor(Color.parseColor("#4A5568"))
            textSize = 18f
            setTypeface(null, Typeface.BOLD)
            setPadding(dp(12), dp(4), dp(4), dp(4))
            setOnClickListener {
                removeOverlay()
                stopSelf()
            }
        }
        headerRow.addView(closeIcon)
        card.addView(headerRow)

        val title = TextView(this).apply {
            text = "หยุด 10 วินาที! ตั้งคำถามกับตัวเองก่อนทำต่อ"
            setTextColor(Color.parseColor("#1A202C"))
            textSize = 16f
            setTypeface(null, Typeface.BOLD)
            setPadding(0, dp(10), 0, dp(4))
        }
        card.addView(title)

        if (matchedWords.isNotEmpty()) {
            val wordsTv = TextView(this).apply {
                text = "พบคำเข้าข่าย: ${matchedWords.joinToString(", ")}"
                setTextColor(accentColor)
                textSize = 12f
                setTypeface(null, Typeface.BOLD)
                setPadding(0, 0, 0, dp(6))
            }
            card.addView(wordsTv)
        }

        val warningBanner = TextView(this).apply {
            text = "เข้าข่ายสัญญาณหลอกลวง! หยุดโอน ห้ามบอกรหัส วางสายแล้วโทร 1441 ทันที"
            setTextColor(Color.WHITE)
            textSize = 13f
            setTypeface(null, Typeface.BOLD)
            setPadding(dp(10), dp(8), dp(10), dp(8))
            visibility = View.GONE
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#C53030"))
                cornerRadius = dp(8).toFloat()
            }
        }

        // Scrollable reflective questions
        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT,
            )
        }
        val questionsBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }

        val checkBoxes = mutableListOf<CheckBox>()
        questions.forEach { question ->
            val cb = CheckBox(this).apply {
                text = question
                setTextColor(Color.parseColor("#2D3748"))
                textSize = 13f
                setPadding(dp(4), dp(4), dp(4), dp(4))
                setOnCheckedChangeListener { _, _ ->
                    val anyChecked = checkBoxes.any { it.isChecked }
                    warningBanner.visibility = if (anyChecked) View.VISIBLE else View.GONE
                }
            }
            checkBoxes.add(cb)
            questionsBox.addView(cb)
        }
        scroll.addView(questionsBox)
        card.addView(scroll)

        val bannerParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT,
        ).apply { topMargin = dp(8) }
        card.addView(warningBanner, bannerParams)

        val tipTv = TextView(this).apply {
            text = actionTip
            setTextColor(Color.parseColor("#4A5568"))
            textSize = 12f
            setPadding(0, dp(8), 0, dp(10))
        }
        card.addView(tipTv)

        // Action buttons
        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val checkBtn = Button(this).apply {
            text = "เปิดเช็คก่อนโอน"
            setTextColor(Color.WHITE)
            textSize = 12f
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1D4ED8"))
                cornerRadius = dp(8).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f).apply {
                marginEnd = dp(6)
            }
            setOnClickListener {
                val launch = Intent(this@PausePromptOverlayService, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                    putExtra(MainActivity.EXTRA_OPEN_ROUTE, "/guardian")
                }
                startActivity(launch)
                removeOverlay()
                stopSelf()
            }
        }
        btnRow.addView(checkBtn)

        val sosBtn = Button(this).apply {
            text = "โทร 1441"
            setTextColor(Color.WHITE)
            textSize = 12f
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#C53030"))
                cornerRadius = dp(8).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 0.8f).apply {
                marginEnd = dp(6)
            }
            setOnClickListener {
                val dial = Intent(Intent.ACTION_DIAL, Uri.parse("tel:1441")).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                startActivity(dial)
                removeOverlay()
                stopSelf()
            }
        }
        btnRow.addView(sosBtn)

        val dismissBtn = Button(this).apply {
            text = "ปิด"
            setTextColor(Color.parseColor("#2D3748"))
            textSize = 12f
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#EDF2F7"))
                cornerRadius = dp(8).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(dp(64), dp(40))
            setOnClickListener {
                removeOverlay()
                stopSelf()
            }
        }
        btnRow.addView(dismissBtn)

        card.addView(btnRow)
        outer.addView(card)

        try {
            wm.addView(outer, params)
            overlayView = outer
        } catch (_: Exception) {
            overlayView = null
            stopSelf()
        }
    }

    private fun removeOverlay() {
        val view = overlayView ?: return
        try {
            windowManager?.removeView(view)
        } catch (_: Exception) {
            // View already detached.
        }
        overlayView = null
    }

    override fun onDestroy() {
        removeOverlay()
        super.onDestroy()
    }
}
