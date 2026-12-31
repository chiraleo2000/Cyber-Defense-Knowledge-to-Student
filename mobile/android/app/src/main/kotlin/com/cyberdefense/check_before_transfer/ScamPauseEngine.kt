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
 * Pure on-device 3-Factor Rule-Based Engine:
 *   1) Phone number & sender rules (+697/+698 VoIP, foreign prefix, personal mobile, Fake Base Station)
 *   2) Link & cyberattack payload rules (shorteners, risky TLDs, .apk, raw IP, punycode, lookalike brands)
 *   3) Wording & social-engineering taxonomy (12 synced categories from shared/scam-rules.json)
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
                "กสทช.", "ศาลอาญา", "เจ้าหน้าที่ธนาคาร", "กรมสรรพากร", "กรมพัฒนาธุรกิจการค้า",
                "นิติกรศาล", "นิติกร", "ศาลแขวง", "ศาลจังหวัด", "เจ้าหน้าที่ศาล",
                "หมายนัดศาล", "ไม่มาตามนัดศาล", "ส่งสายตรวจ", "ตรวจสอบสำนวน", "เคลียร์คดี",
            ),
        ),
        LexiconGroup(
            key = "threat",
            weight = 20,
            words = listOf(
                "คดีฟอกเงิน", "ฟอกเงิน", "ยาเสพติด", "เว็บพนัน", "บัญชีม้า",
                "อายัดบัญชี", "ความลับที่สุด", "ดำเนินคดี", "จับกุม", "ค่าไถ่", "คราบเลือด",
                "แบล็กเมล์", "คลิปลับ", "ประจาน", "ถูกดำเนินคดีทันที",
                "ตัดนิ้ว", "ขายต่างประเทศ", "จับตัวประกัน", "ไถ่ตัว",
                "ติดหนี้พนัน", "ไม่รับรองความปลอดภัย",
            ),
        ),
        LexiconGroup(
            key = "control",
            weight = 20,
            words = listOf(
                "ห้ามวางสาย", "ห้ามตัดสาย", "ห้ามบอก", "ห้ามปิดกล้อง", "ห้ามแคปหน้าจอ",
                "ห้ามคุยกับใคร", "ห้ามปรึกษา", "เปลี่ยนเบอร์", "เช่าห้องรายวัน",
                "อพาร์ตเมนต์รายวัน", "ย้ายออกจากที่พัก", "วิดีโอคอลค้าง", "เปิดกล้องค้าง", "รหัสยืนยัน",
                "เปิดห้องพัก", "จ่ายค่าห้อง", "ตัดขาดการติดต่อ", "ห้ามติดต่อใคร",
            ),
        ),
        LexiconGroup(
            key = "money",
            weight = 25,
            words = listOf(
                "บัญชีกลาง", "โอนเงินตรวจสอบ", "เงินประกันตัว", "ทุนการศึกษา",
                "ทุนเรียนต่อ", "โอนยืนยัน", "พิสูจน์ความบริสุทธิ์",
                "ค่าไถ่รถ", "ไถ่รถคืน", "ค่าไถ่ของ", "ค่าตามของคืน", "โอนค่ามัดจำรับของ",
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
                "ทหารแพทย์", "ทหารอเมริกัน", "แพทย์ทหาร", "หมอทหาร", "ทหารต่างชาติ",
                "หมอทหาร UN", "ทหารเยเมน", "จดหมายลาพักร้อน",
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
        LexiconGroup(
            key = "smishing",
            weight = 22,
            words = listOf(
                "ค้างชำระค่าไฟ", "ค้างค่าไฟ", "ค้างค่าน้ำ", "ค่าทางด่วน", "M-Flow",
                "พัสดุตีกลับ", "พัสดุตกค้าง", "รับสิทธิ์เงินคืน", "เงินช่วยเหลือ",
                "บัญชีถูกระงับ", "ยืนยันตัวตนด่วน", "อัปเดตข้อมูล", "คะแนนกำลังหมดอายุ",
                "สินเชื่ออนุมัติ", "วงเงินอนุมัติ", "คลิกลิงก์", "กดลิงก์",
                "ดาวน์โหลดแอป", "ติดตั้งแอป", ".apk",
                "กฟน.", "กฟภ.", "คืนภาษี", "เงินดิจิทัล", "แลกพอยต์", "รับรางวัล",
                "แอดไลน์", "ลงทะเบียนรับสิทธิ์",
                "แจกของขวัญปีใหม่", "คูปองส่วนลดปีใหม่", "รับเงินฟรีส่งท้ายปี",
                "รหัสเปิดไฟล์", "แตกไฟล์",
            ),
        ),
        LexiconGroup(
            key = "cyberattack",
            weight = 22,
            words = listOf(
                "อนุญาตการเข้าถึง", "Accessibility", "แชร์หน้าจอ", "รีโมท",
                "TeamViewer", "AnyDesk", "RustDesk", "PIN 6 หลัก", "เลขหลังบัตร",
                "CVV", "รหัสผ่านธนาคาร", "รหัส OTP", "กรอกข้อมูลบัตร",
                "ยกเลิกบริการ", "บัญชีถูกล็อก",
                "ขอยืมโทรศัพท์", "ยืมโทรศัพท์", "ขอยืมมือถือ", "แอบเข้าแอปธนาคาร", "ปลดล็อกแอปธนาคาร",
            ),
        ),
        LexiconGroup(
            key = "bec_phishing",
            weight = 18,
            words = listOf(
                "ผู้บริหารสั่งโอนด่วน", "โอนด่วนเป็นความลับ", "เปลี่ยนเลขบัญชีคู่ค้า",
                "คุณได้รับรางวัล", "สแกน QR รับเงิน", "กู้คืนบัญชี",
                "ปลดล็อกถอนเงิน", "จ่ายภาษีก่อนถอน",
                "สแกน QR ยืนยันตัวตน", "สแกน QR ติดต่อเจ้าหน้าที่",
            ),
        ),
    )

    // Factor 1: Phone / Sender rules
    private val nbtcVoipPrefixRegex = Regex("""^(\+?697|\+?698|\+?699)""")
    private val foreignPrefixRegex = Regex("""^\+(?!66)\d{5,15}$""")
    private val thaiMobileRegex = Regex("""^(0[689]\d{8}|\+66[689]\d{8})$""")
    private val embeddedVoipRegex = Regex("""\+?69[789][\d\s-]{4,12}""")

    // Factor 2: Link & Cyberattack Payload rules
    private val urlRegex = Regex(
        """(?i)(?:https?|hxxps?)://\S+|www\.\S+|\b[a-z0-9-]+(?:\[\.\]|\.)(?:xyz|top|vip|cc|icu|site|online|click|shop|info|buzz|cfd|sbs|tk|ml|ga|cf|gq|pw|monster|loan|work|ly|gd|to|me)/\S*""",
    )
    private val shortenerRegex = Regex(
        """(?i)\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|shorturl\.at|is\.gd|rebrand\.ly|lin\.ee|line\.me/ti|s\.id|gg\.gg|ow\.ly|tiny\.cc|wa\.me|t\.me)\b""",
    )
    private val riskyTldRegex = Regex(
        """(?i)\.(?:xyz|top|vip|cc|icu|click|loan|work|site|online|shop|buzz|cfd|sbs|tk|ml|ga|cf|gq|pw|monster)(?:/|\b|\?|$)""",
    )
    private val malwareExtRegex = Regex("""(?i)\.(?:apk|exe|msi|scr|bat|vbs|zip|rar|7z)(?:\?|$|\s|\b)""")
    private val doubleExtRegex = Regex("""(?i)\.(?:pdf|doc|docx|xls|xlsx|jpg|jpeg|png|txt)\.(?:zip|rar|7z|exe|apk|scr|bat|vbs|js|ps1|docm|xlsm|html|htm|iso)(?:\?|$|\s|\b)""")
    private val passwordArchiveLureRegex = Regex("""(?i)(?:รหัสเปิดไฟล์|รหัสผ่านไฟล์|รหัสแตกไฟล์|แตกไฟล์|ใส่รหัส|password\s*[:=]|pass\s*[:=]|pw\s*[:=]|unzip|extract)""")
    private val archiveExtRegex = Regex("""(?i)\.(?:zip|rar|7z|tar|gz)(?:\?|$|\s|\b)""")
    private val ipUrlRegex = Regex("""(?i)(?:https?|hxxps?)://\d{1,3}(?:\.\d{1,3}){3}""")
    private val punycodeOrAtRegex = Regex("""(xn--|[a-zA-Z0-9]@[a-zA-Z0-9.-]+)""")
    private val brandLookalikeRegex = Regex(
        """(?i)\b(kbank|kasikorn|scb|ktb|krungthai|bbl|bangkokbank|ttb|gsb|baac|truemoney|thaipost|kerry|flash|jnt|mflow|m-flow|mea|pea|rd|dsi|police|coj|court)\b""",
    )
    private val officialDomainRegex = Regex(
        """(?i)(?:go\.th|or\.th|ac\.th|kasikornbank\.com|scb\.co\.th|krungthai\.com|bangkokbank\.com|ttbbank\.com|gsb\.or\.th|truemoney\.com|thailandpost\.co\.th|ais\.th|true\.th)\b""",
    )

    fun tierFor(score: Int): String = when {
        score < 30 -> "ปลอดภัย / เตือนสติ"
        score < 60 -> "เฝ้าระวัง"
        score < 80 -> "เสี่ยงสูง"
        else -> "อันตรายเฉียบพลัน"
    }

    private fun normalizePhone(raw: String): String {
        val cleaned = raw.trim().replace(Regex("""[\s\-()]"""), "")
        return if (cleaned.startsWith("00")) "+${cleaned.drop(2)}" else cleaned
    }

    private fun isPhoneInBlacklist(compact: String, blacklist: Set<String>): Boolean {
        if (blacklist.isEmpty() || compact.isEmpty()) return false
        val candidates = mutableSetOf(compact)
        if (compact.startsWith("+66") && compact.length >= 11) {
            candidates.add("0${compact.drop(3)}")
        } else if (Regex("""^0\d{8,9}$""").matches(compact)) {
            candidates.add("+66${compact.drop(1)}")
        }
        return blacklist.any { entry ->
            val norm = normalizePhone(entry)
            norm.isNotEmpty() && candidates.contains(norm)
        }
    }

    fun analyzeSocialMessage(
        sourceLabel: String,
        text: String,
        isKnownContact: Boolean?,
        strangerNudgeEnabled: Boolean = false,
        sender: String = "",
        policeBlacklistNumbers: Set<String> = emptySet(),
    ): PauseAssessment {
        val trimmed = text.trim()
        val compactSender = normalizePhone(sender)
        if (trimmed.isEmpty() && compactSender.isEmpty()) {
            return emptyAssessment()
        }

        val lower = trimmed.lowercase()
        val categoriesHit = mutableListOf<String>()
        val wordsHit = mutableListOf<String>()
        val hasUrl = urlRegex.containsMatchIn(trimmed)
        val hasDoubleExt = doubleExtRegex.containsMatchIn(trimmed)
        val hasArchive = archiveExtRegex.containsMatchIn(trimmed)
        val hasPwdLure = passwordArchiveLureRegex.containsMatchIn(trimmed)
        val isDangerousArchive = hasArchive && (hasPwdLure || sourceLabel.startsWith("SMS", ignoreCase = true))

        // Factor 1: Police Blacklist / Sender rules (low false-positive)
        var phoneScore = 0
        var isBlacklistedSender = false
        if (compactSender.isNotEmpty()) {
            when {
                nbtcVoipPrefixRegex.containsMatchIn(compactSender) -> {
                    phoneScore += 35
                    isBlacklistedSender = true
                    wordsHit.add("เบอร์ VoIP +697/+698/+699")
                    categoriesHit.add("smishing")
                }
                isPhoneInBlacklist(compactSender, policeBlacklistNumbers) -> {
                    phoneScore += 35
                    isBlacklistedSender = true
                    wordsHit.add("เบอร์ใน Blacklist ตำรวจ")
                    categoriesHit.add("smishing")
                }
                foreignPrefixRegex.matches(compactSender) && (hasUrl || hasDoubleExt || isDangerousArchive) -> {
                    phoneScore += 25
                    wordsHit.add("เบอร์ต่างประเทศแนบลิงก์/ไฟล์เสี่ยง")
                }
                thaiMobileRegex.matches(compactSender) && (hasUrl || hasDoubleExt || isDangerousArchive) -> {
                    phoneScore += 20
                    wordsHit.add("เบอร์มือถือแนบลิงก์/ไฟล์เสี่ยง")
                }
            }
        }
        if (embeddedVoipRegex.containsMatchIn(trimmed)) {
            phoneScore += 25
            isBlacklistedSender = true
            if (!wordsHit.contains("เบอร์ VoIP +697/+698/+699")) {
                wordsHit.add("เบอร์ VoIP +697/+698/+699")
            }
        }
        if (phoneScore > 35) phoneScore = 35

        // Factor 2: Link & Attachment (.zip / double-extension) rules
        var linkScore = 0
        if (hasUrl) {
            linkScore += 20
            if (shortenerRegex.containsMatchIn(trimmed)) {
                linkScore += 15
                wordsHit.add("ลิงก์ย่อซ่อนปลายทาง")
            }
            if (riskyTldRegex.containsMatchIn(trimmed)) {
                linkScore += 20
                wordsHit.add("โดเมนเสี่ยง (.xyz/.top/.vip)")
            }
            if (malwareExtRegex.containsMatchIn(trimmed)) {
                linkScore += 35
                wordsHit.add("ไฟล์อันตราย .apk/.exe")
                if (!categoriesHit.contains("cyberattack")) categoriesHit.add("cyberattack")
            }
            if (ipUrlRegex.containsMatchIn(trimmed)) {
                linkScore += 25
                wordsHit.add("ลิงก์ IP โดยตรง")
            }
            if (punycodeOrAtRegex.containsMatchIn(trimmed)) {
                linkScore += 20
                wordsHit.add("ปลอมโดเมน Punycode/@")
            }
            if (brandLookalikeRegex.containsMatchIn(trimmed) && !officialDomainRegex.containsMatchIn(trimmed)) {
                linkScore += 20
                wordsHit.add("โดเมนเลียนแบบองค์กรไทย")
            }
            if (sourceLabel.startsWith("SMS", ignoreCase = true) || categoriesHit.contains("smishing")) {
                linkScore += 15
                wordsHit.add("SMS แนบลิงก์")
            }
            if (!categoriesHit.contains("smishing")) {
                categoriesHit.add("smishing")
            }
        }
        if (hasDoubleExt) {
            linkScore = 45
            wordsHit.add("ไฟล์นามสกุลซ้อนอันตราย (.pdf.zip/.exe)")
            if (!categoriesHit.contains("cyberattack")) categoriesHit.add("cyberattack")
        } else if (isDangerousArchive) {
            linkScore = linkScore.coerceAtLeast(40)
            wordsHit.add("ไฟล์บีบอัด .zip/.rar เสี่ยงสูง")
            if (!categoriesHit.contains("cyberattack")) categoriesHit.add("cyberattack")
        }
        if (linkScore > 45) linkScore = 45

        // Factor 3: Wording & 12-category social engineering taxonomy
        var wordScore = 0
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
                wordScore += group.weight
                if (!categoriesHit.contains(group.key)) {
                    categoriesHit.add(group.key)
                }
            }
        }
        if (wordScore > 45 && (phoneScore > 0 || linkScore > 0)) {
            wordScore = 45
        }

        val rawScore = phoneScore + linkScore + wordScore
        val score = (if (hasDoubleExt || isDangerousArchive || isBlacklistedSender) rawScore.coerceAtLeast(60) else rawScore).coerceAtMost(100)

        if (score >= 15) {
            val scenario = pickScenario(categoriesHit, wordsHit)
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

        return emptyAssessment()
    }

    /**
     * Alerts ONLY on numbers confirmed in the Thai Police / AOC 1441 / DE-fence blacklist
     * or NBTC scam VoIP prefixes (+697/+698/+699). Ordinary unknown callers do NOT alert.
     */
    fun analyzeIncomingCall(
        isKnownContact: Boolean?,
        isHiddenOrPrivate: Boolean,
        phoneNumber: String? = null,
        policeBlacklistNumbers: Set<String> = emptySet(),
    ): PauseAssessment {
        if (isKnownContact == true && !isHiddenOrPrivate) {
            return emptyAssessment()
        }

        val compact = normalizePhone(phoneNumber.orEmpty())
        val isVoipPrefix = compact.isNotEmpty() && nbtcVoipPrefixRegex.containsMatchIn(compact)
        val isBlacklisted = compact.isNotEmpty() && isPhoneInBlacklist(compact, policeBlacklistNumbers)

        if (!isVoipPrefix && !isBlacklisted) {
            return emptyAssessment()
        }

        val (questions, tip) = questionsForScenario("voip_scam_call")
        val headline = if (isVoipPrefix) {
            "สายต่างประเทศเสี่ยงสูง (+697/+698/+699) — วางสายทันที"
        } else {
            "เบอร์ใน Blacklist ตำรวจ / AOC 1441 — ห้ามหลงเชื่อ"
        }
        return PauseAssessment(
            shouldAlert = true,
            score = 85,
            tier = tierFor(85),
            scenario = "police_blacklisted_call",
            headline = headline,
            matchedCategories = listOf(if (isVoipPrefix) "voip_scam_prefix" else "police_blacklist"),
            matchedWords = listOf(if (isVoipPrefix) "รหัส +697/+698/+699 (กสทช. เตือน)" else "Blacklist ตำรวจ / AOC 1441"),
            questions = questions,
            actionTip = tip,
        )
    }

    private fun emptyAssessment() = PauseAssessment(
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

    private val courtImpersonationWords = setOf(
        "นิติกรศาล", "นิติกร", "ศาลแขวง", "ศาลจังหวัด", "เจ้าหน้าที่ศาล",
        "หมายนัดศาล", "ไม่มาตามนัดศาล", "ส่งสายตรวจ", "เคลียร์คดี", "ตรวจสอบสำนวน",
    )

    private val recoveryScamWords = setOf(
        "ค่าไถ่รถ", "ไถ่รถคืน", "ค่าไถ่ของ", "ค่าตามของคืน", "โอนค่ามัดจำรับของ",
    )

    private val phoneBorrowWords = setOf(
        "ขอยืมโทรศัพท์", "ยืมโทรศัพท์", "ขอยืมมือถือ", "แอบเข้าแอปธนาคาร", "ปลดล็อกแอปธนาคาร",
    )

    private val virtualKidnappingWords = setOf(
        "ตัดนิ้ว", "ขายต่างประเทศ", "จับตัวประกัน", "ไถ่ตัว", "ติดหนี้พนัน",
        "ไม่รับรองความปลอดภัย", "เปิดห้องพัก", "จ่ายค่าห้อง", "ตัดขาดการติดต่อ", "ห้ามติดต่อใคร",
    )

    private fun pickScenario(categories: List<String>, matchedWords: List<String>): String {
        if (matchedWords.any { phoneBorrowWords.contains(it) }) return "phone_borrow_scam"
        if (matchedWords.any { recoveryScamWords.contains(it) }) return "recovery_scam"
        if (matchedWords.any { virtualKidnappingWords.contains(it) }) return "virtual_kidnapping"
        if (categories.contains("cyberattack")) return "cyberattack_remote"
        if (categories.contains("smishing")) return "sms_phishing"
        if (categories.contains("romance")) return "romance_ai"
        if (categories.contains("merchant") || categories.contains("job")) return "merchant_or_job"
        if (categories.contains("crypto")) return "crypto_invest"
        if (matchedWords.any { courtImpersonationWords.contains(it) }) return "court_officer"
        return "authority_safe"
    }

    private fun questionsForScenario(scenario: String): Pair<List<String>, String> = when (scenario) {
        "virtual_kidnapping" -> Pair(
            listOf(
                "คนโทรมาอ้างว่าจับตัวลูกหลานไว้หรือสั่งให้เปิดห้องพักโรงแรมแยกตัวออกจากครอบครัวใช่ไหม?",
                "เช็กด้วย \"รหัสลับครอบครัว\" หรือโทรหาเพื่อนสนิท/หอพัก/อาจารย์ผ่านเบอร์เดิมที่บันทึกไว้แล้วหรือยัง?",
                "อย่าโอนเงินให้เบอร์ที่โทรกลับไม่ได้! รีบโทร 191 ช่วยตรวจโรงแรมใกล้มหาวิทยาลัย และโทร 1441 ทันที",
            ),
            "ระวังมุกกักขังทิพย์! ห้ามโอนเงินค่าไถ่ โทร 191 ช่วยตามหาลูกหลานและ 1441 (หากเครียด/ตกใจโทรสายด่วนสุขภาพจิต 1323 ได้ 24 ชม.)",
        )
        "phone_borrow_scam" -> Pair(
            listOf(
                "มีคนเพิ่งรู้จักหรือตีสนิทขอยืมโทรศัพท์ของคุณไปกดเองใช่ไหม?",
                "อย่าปล่อยมือถือที่ปลดล็อกแล้วให้คนอื่นถือลับสายตา เพราะอาจถูกแอบเข้าแอปธนาคารโอนเงินออกได้",
                "รีบตรวจสอบแอปธนาคาร เปลี่ยน PIN ทันที และหากพบเงินออกผิดปกติให้โทรอายัดกับธนาคารและ AOC 1441 ทันที",
            ),
            "ห้ามให้คนแปลกหน้ายืมมือถือที่ปลดล็อกแล้วเด็ดขาด! แยก PIN หน้าจอกับแอปธนาคาร หากสงสัยเงินออกรีบโทรธนาคารและ 1441",
        )
        "recovery_scam" -> Pair(
            listOf(
                "คุณเพิ่งโพสต์ตามหารถหาย/ของหาย หรือตามหาเงินที่ถูกโกงทางโซเชียลใช่ไหม?",
                "มีคนอ้างเป็นตำรวจหรือผู้ช่วยตามของ โทรเร่งให้โอนค่าไถ่หรือค่ามัดจำก่อนเห็นของจริงใช่ไหม?",
                "หยุดโอนก่อน! ไปติดต่อโรงพักใกล้บ้านด้วยตัวเองหรือโทร AOC 1441 เพื่อเช็กให้ชัวร์ก่อนดีไหม?",
            ),
            "ระวังโดนหลอกซ้ำซ้อน! ห้ามโอนค่าไถ่รถ/ค่ามัดจำให้คนที่โทรมาหลังโพสต์ของหาย ติดต่อสถานีตำรวจใกล้บ้านหรือโทร 1441 ทันที",
        )
        "court_officer" -> Pair(
            listOf(
                "มีคนโทรหรือทักมาอ้างว่าเป็นนิติกรศาล เจ้าหน้าที่ศาล หรือขู่ว่าจะให้คนมาตามถึงบ้านใช่ไหม?",
                "เขาเร่งให้รีบคุยต่อทางแชทส่วนตัว ขอให้โอนเงินเคลียร์เรื่อง หรือสั่งห้ามบอกคนใกล้ตัวใช่ไหม?",
                "ถ้าวางสายตอนนี้แล้วถามคนใกล้ตัว หรือโทรเช็กกับสายด่วน 1441 ก่อน จะปลอดภัยกว่าไหม?",
            ),
            "อย่าเพิ่งตกใจ! หน่วยงานรัฐหรือศาลจะไม่โทรหรือทักแชทส่วนตัวมาเร่งให้โอนเงิน วางสายแล้วโทร 1441 หรือปรึกษาคนใกล้ตัวทันที",
        )
        "cyberattack_remote" -> Pair(
            listOf(
                "มีคนสั่งให้โหลดแอป AnyDesk / TeamViewer หรือเปิดสิทธิ์ Accessibility (การช่วยเหลือพิเศษ) ใช่ไหม?",
                "มีคนขอให้แชร์หน้าจอ บอก PIN 6 หลัก เลขหลังบัตร CVV หรือรหัส OTP ใช่ไหม?",
                "ธนาคารจริงไม่มีทางสั่งให้โหลดแอปรีโมท! ปิดเน็ต/วางสายแล้วโทรเบอร์หลังบัตรหรือ 1441 ทันที",
            ),
            "ภัยโจมตีไซเบอร์ควบคุมเครื่อง! ห้ามติดตั้งแอปรีโมทหรือไฟล์ .apk เด็ดขาด โทร 1441 ทันที",
        )
        "sms_phishing" -> Pair(
            listOf(
                "ห้ามกดลิงก์! ธนาคาร หน่วยงานรัฐ การไฟฟ้า และขนส่งจริงไม่มีนโยบายส่ง SMS แนบลิงก์ให้กด",
                "ข้อความนี้เร่งให้ยืนยันตัวตน จ่ายบิลค้าง รับเงินคืน หรือโหลดไฟล์ .apk ใช่ไหม?",
                "ลองเปิดแอปทางการของธนาคาร/หน่วยงานนั้นเอง แทนการกดลิงก์ใน SMS นี้ได้ไหม?",
            ),
            "ห้ามคลิกลิงก์ใน SMS เด็ดขาด! แจ้งบล็อกผ่านค่ายมือถือ (*1185#), แอป DE-fence หรือโทร AOC 1441",
        )
        "voip_scam_call" -> Pair(
            listOf(
                "เบอร์ขึ้นต้น +697/+698/+699 เป็นสายจากต่างประเทศผ่านอินเทอร์เน็ต — หน่วยงานราชการ/ตำรวจไทยไม่โทรจากเบอร์นี้",
                "เขากำลังอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร และห้ามวางสายใช่ไหม?",
                "วางสายทันที! แล้วเช็กเบอร์ทางการเองหรือโทร AOC 1441 (ตั้งค่าบล็อก +697 กด *138*1#)",
            ),
            "สาย VoIP +697/+698 เสี่ยงมิจฉาชีพสูงมาก! วางสายทันทีและโทร AOC 1441",
        )
        "romance_ai" -> Pair(
            listOf(
                "คุณเคยเจอตัวจริงหรือวิดีโอคอลแบบเป็นธรรมชาติกับคนนี้หรือยัง? (รูปโปรไฟล์อาจสร้างจาก AI หรืออ้างเป็นทหารแพทย์อเมริกัน/ต่างชาติ)",
                "ทำไมคนที่บอกว่ารักคุณ จึงขอให้โอนเงินค่าด่าน ตม. ค่าภาษีพัสดุ หรือค่าเดินทาง?",
                "แม้เคยมีธนาคารหรือตำรวจช่วยเบรกไว้แล้ว ห้ามแอบกลับไปโอนซ้ำในวันถัดไปเด็ดขาด ลองให้คนใกล้ตัวช่วยดูแชทนี้ก่อนไหม?",
            ),
            "รักออนไลน์ที่ไม่เคยเจอตัวจริง (เช่น อ้างทหารแพทย์ต่างชาติ) ห้ามโอนเงินเด็ดขาด และห้ามแอบโอนซ้ำวันถัดไป โทร AOC 1441",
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
