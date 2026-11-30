package com.cyberdefense.check_before_transfer

data class LexiconGroup(
    val key: String,
    val weight: Int,
    val words: List<String>,
)

data class PauseAssessment(
    val shouldAlert: Boolean,
    val score: Int,
    val tier: String,
    val scenario: String,
    val headline: String,
    val matchedCategories: List<String>,
    val matchedWords: List<String>,
    val questions: List<String>,
    val actionTip: String,
)

/**
 * Pure on-device scam rule & Socratic reflection engine.
 * Synchronized with shared/scam-rules.json and mobile/lib/core/lexicon.dart.
 */
object ScamPauseEngine {
    private val lexicon: List<LexiconGroup> = listOf(
        LexiconGroup(
            key = "authority",
            weight = 15,
            words = listOf(
                "ปปง.", "ดีเอสไอ", "DSI", "สภ.เมืองเลย", "สภ.พิจิตร", "สภ.เมืองพิจิตร",
                "บก.สอท", "หมายจับ", "หมายศาล", "เจ้าหน้าที่ AIS", "สำนักงานใหญ่",
                "ตำรวจไซเบอร์", "กรมสอบสวนคดีพิเศษ", "ห้องสอบสวน", "Telegram", "เทเลแกรม",
            ),
        ),
        LexiconGroup(
            key = "threat",
            weight = 20,
            words = listOf(
                "คดีฟอกเงิน", "ฟอกเงิน", "ยาเสพติด", "เว็บพนัน", "บัญชีม้า",
                "อายัดบัญชี", "ความลับที่สุด", "ดำเนินคดี", "จับกุม", "ค่าไถ่", "คราบเลือด",
            ),
        ),
        LexiconGroup(
            key = "control",
            weight = 20,
            words = listOf(
                "ห้ามวางสาย", "ห้ามตัดสาย", "ห้ามบอก", "ห้ามปิดกล้อง", "ห้ามแคปหน้าจอ",
                "ห้ามคุยกับใคร", "ห้ามปรึกษา", "เปลี่ยนเบอร์", "เช่าห้องรายวัน",
                "อพาร์ตเมนต์รายวัน", "ย้ายออกจากที่พัก", "วิดีโอคอลค้าง", "เปิดกล้องค้าง", "รหัสยืนยัน",
            ),
        ),
        LexiconGroup(
            key = "money",
            weight = 25,
            words = listOf(
                "บัญชีกลาง", "โอนเงินตรวจสอบ", "เงินประกันตัว", "ทุนการศึกษา",
                "ทุนเรียนต่อ", "โอนยืนยัน", "พิสูจน์ความบริสุทธิ์",
            ),
        ),
        LexiconGroup(
            key = "handoff",
            weight = 20,
            words = listOf(
                "ถอนเงินสด", "รับที่คอนโด", "รับที่โรงแรม", "รหัสลับ", "ม้าเร็ว",
                "ส่งเงินสด", "งัดตู้เซฟ", "ทุบตู้เซฟ", "ตู้เซฟ", "จำนำทอง", "ขนทอง",
            ),
        ),
        LexiconGroup(
            key = "job",
            weight = 18,
            words = listOf(
                "งานเสริม", "กดไลก์", "ปลดล็อกระบบ", "ปลดล็อก", "เปิดระบบ",
                "ค่าภารกิจ", "เงินสำรอง", "โอนก่อนทำงาน", "ทำภารกิจ",
            ),
        ),
        LexiconGroup(
            key = "crypto",
            weight = 18,
            words = listOf(
                "คริปโต", "คริปโตเคอร์เรนซี", "สินทรัพย์ดิจิทัล",
                "กำไรการันตี", "การันตีกำไร", "ผลตอบแทนการันตี", "กำไรแน่นอน",
            ),
        ),
        LexiconGroup(
            key = "romance",
            weight = 18,
            words = listOf(
                "ด่านตรวจคนเข้าเมือง", "ติด ตม.", "ติดตม.", "ติดด่าน",
                "ค่าดำเนินการสนามบิน", "ค่าภาษีพัสดุ", "ค่าส่งพัสดุ",
                "ส่งของขวัญมาให้", "บินมาหา", "มาใช้ชีวิตด้วยกัน", "โอนค่าเดินทาง",
            ),
        ),
        LexiconGroup(
            key = "merchant",
            weight = 18,
            words = listOf(
                "บัตรร้านค้า", "เปิดบัญชีร้านค้า", "สร้างเครดิต",
                "OpenChat", "โอเพนแชท", "ค่าปลดล็อกบัญชี",
            ),
        ),
    )

    fun tierFor(score: Int): String = when {
        score < 30 -> "ปลอดภัย / เตือนสติ"
        score < 60 -> "เฝ้าระวัง"
        score < 80 -> "เสี่ยงสูง"
        else -> "อันตรายเฉียบพลัน"
    }

    fun analyzeSocialMessage(
        sourceLabel: String,
        text: String,
        isKnownContact: Boolean?,
        strangerNudgeEnabled: Boolean,
    ): PauseAssessment {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) {
            return PauseAssessment(
                shouldAlert = false,
                score = 0,
                tier = tierFor(0),
                scenario = "none",
                headline = "",
                matchedCategories = emptyList(),
                matchedWords = emptyList(),
                questions = emptyList(),
                actionTip = "",
            )
        }

        val lower = trimmed.lowercase()
        var score = 0
        val categoriesHit = mutableListOf<String>()
        val wordsHit = mutableListOf<String>()

        for (group in lexicon) {
            var groupMatched = false
            for (word in group.words) {
                if (lower.contains(word.lowercase())) {
                    groupMatched = true
                    if (!wordsHit.contains(word)) {
                        wordsHit.add(word)
                    }
                }
            }
            if (groupMatched) {
                score += group.weight
                categoriesHit.add(group.key)
            }
        }
        if (score > 100) score = 100

        if (score >= 15) {
            val scenario = pickScenario(categoriesHit)
            val (questions, tip) = questionsForScenario(scenario)
            val tier = tierFor(score)
            return PauseAssessment(
                shouldAlert = true,
                score = score,
                tier = tier,
                scenario = scenario,
                headline = "$sourceLabel • พบสัญญาณเสี่ยง ($score/100: $tier)",
                matchedCategories = categoriesHit,
                matchedWords = wordsHit.take(5),
                questions = questions,
                actionTip = tip,
            )
        }

        // Gentle reflective nudge for unverified/non-contact stranger chats when enabled.
        val isStranger = isKnownContact == false || isKnownContact == null
        val looksSubstantial = trimmed.length >= 10
        if (strangerNudgeEnabled && isStranger && looksSubstantial) {
            val (questions, tip) = questionsForScenario("stranger_social")
            return PauseAssessment(
                shouldAlert = true,
                score = 20,
                tier = "เตือนสติคนแปลกหน้า",
                scenario = "stranger_social",
                headline = "$sourceLabel • ข้อความจากคนแปลกหน้า",
                matchedCategories = listOf("stranger_nudge"),
                matchedWords = emptyList(),
                questions = questions,
                actionTip = tip,
            )
        }

        return PauseAssessment(
            shouldAlert = false,
            score = score,
            tier = tierFor(score),
            scenario = "none",
            headline = "",
            matchedCategories = emptyList(),
            matchedWords = emptyList(),
            questions = emptyList(),
            actionTip = "",
        )
    }

    fun analyzeIncomingCall(isKnownContact: Boolean?, isHiddenOrPrivate: Boolean): PauseAssessment {
        if (isKnownContact == true && !isHiddenOrPrivate) {
            return PauseAssessment(
                shouldAlert = false,
                score = 0,
                tier = tierFor(0),
                scenario = "none",
                headline = "",
                matchedCategories = emptyList(),
                matchedWords = emptyList(),
                questions = emptyList(),
                actionTip = "",
            )
        }

        val (questions, tip) = questionsForScenario("unknown_call")
        val label = if (isHiddenOrPrivate) "สายไม่แสดงเบอร์ / VoIP" else "สายเข้าจากเบอร์แปลกหน้า"
        return PauseAssessment(
            shouldAlert = true,
            score = 35,
            tier = "เฝ้าระวัง",
            scenario = "unknown_call",
            headline = "$label — หยุดคิดก่อนเชื่อ",
            matchedCategories = listOf("unknown_caller"),
            matchedWords = emptyList(),
            questions = questions,
            actionTip = tip,
        )
    }

    private fun pickScenario(categories: List<String>): String {
        if (categories.contains("romance")) return "romance_ai"
        if (categories.contains("merchant") || categories.contains("job")) return "merchant_or_job"
        if (categories.contains("crypto")) return "crypto_invest"
        return "authority_safe"
    }

    private fun questionsForScenario(scenario: String): Pair<List<String>, String> = when (scenario) {
        "romance_ai" -> Pair(
            listOf(
                "คุณเคยเจอตัวจริงหรือวิดีโอคอลแบบเป็นธรรมชาติกับคนนี้หรือยัง? (รูปโปรไฟล์อาจสร้างจาก AI)",
                "ทำไมคนที่บอกว่ารักคุณ จึงขอให้โอนเงินค่าด่าน ตม. ค่าภาษีพัสดุ หรือค่าเดินทาง?",
                "ลองให้คนในครอบครัวหรือเพื่อนสนิทช่วยดูแชทนี้ก่อนโอนได้ไหม?",
            ),
            "รักออนไลน์ที่ไม่เคยเจอตัวจริง ห้ามโอนเงินเด็ดขาด หากสงสัยโทรปรึกษา AOC 1441",
        )
        "merchant_or_job" -> Pair(
            listOf(
                "งานสุจริตหรือการขายของจริง ทำไมต้องโอนเงินสำรอง เปิดบัตรร้านค้า หรือปลดล็อกระบบก่อน?",
                "ถ้าต้องจ่ายเงินก่อนถึงจะได้เงินคืนหรือถอนได้ — นี่คือกลโกงที่ ACSC เตือน 100% ใช่ไหม?",
                "ลองหยุดพัก 10 นาทีแล้วถามคนไว้ใจก่อนโอนเพิ่มได้ไหม?",
            ),
            "งานสบาย รายได้สูง หรือขายของแล้วต้องโอนก่อน = สแกม 100% หยุดโอนทันที",
        )
        "crypto_invest" -> Pair(
            listOf(
                "มีการันตีกำไรสูงคงที่หรือเร่งให้โอนเพิ่มก่อนถอนได้ใช่ไหม?",
                "คุณตรวจสอบชื่อแพลตฟอร์มนี้ในแอป SEC Check First ของ ก.ล.ต. แล้วหรือยัง?",
                "ถ้าต้องกู้ยืมหรือใช้เงินเก็บทั้งหมด — ลองหยุดคิดและปรึกษาครอบครัวก่อนไหม?",
            ),
            "การันตีกำไรคริปโตคือสัญญาณแดง หยุดโอนเพิ่มและตรวจใบอนุญาต ก.ล.ต.",
        )
        "unknown_call" -> Pair(
            listOf(
                "เบอร์นี้ไม่อยู่ในรายชื่อ — ถ้าเขาอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร ให้สงสัยไว้ก่อน",
                "เขากำลังขู่คดี ห้ามวางสาย ห้ามบอกใคร หรือชวนย้ายไปคุย LINE / Telegram ใช่ไหม?",
                "กฎเหล็ก: วางสายก่อน แล้วโทรกลับเบอร์ทางการที่หาเอง หรือโทร 1441",
            ),
            "อย่ารีบเชื่อสายแปลกหน้า ตั้งสติแล้วเช็กผ่านเบอร์ทางการหรือ AOC 1441",
        )
        "stranger_social" -> Pair(
            listOf(
                "นี่คือข้อความจากคนแปลกหน้า — อย่ารีบเชื่อรูปโปรไฟล์หรือเรื่องด่วนที่เขาเล่า",
                "เขากำลังขอเงิน ขอ OTP ชวนทำงานโอนก่อน หรือชวนย้ายไปแอปอื่นใช่ไหม?",
                "หยุดหายใจ 5 วินาที แล้วถามคนใกล้ตัวก่อนตอบตกลงหรือโอนเงิน",
            ),
            "คนแปลกหน้าทักแชท: ไม่เชื่อ ไม่รีบ ไม่โอน ไม่บอกรหัส",
        )
        else -> Pair(
            listOf(
                "เขาห้ามคุณวางสาย ห้ามบอกพ่อแม่/เพื่อน หรือสั่งเปิดวิดีโอคอลค้างไว้ใช่ไหม?",
                "หน่วยงานรัฐจริงไม่เคยสั่งให้โอนตรวจสอบ หรือแตะต้องตู้เซฟ/ทองคำที่บ้าน — ทำไมเขาถึงเร่ง?",
                "ถ้าวางสายตอนนี้แล้วโทรเช็กเบอร์ทางการเอง หรือโทร 1441 จะปลอดภัยกว่าไหม?",
            ),
            "วางสายทันที! ห้ามโอน ห้ามเปิดตู้เซฟ ห้ามบอกรหัส OTP แล้วโทร AOC 1441 หรือ 191",
        )
    }
}
