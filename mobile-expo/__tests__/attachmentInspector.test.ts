import {
  extractFileNamesFromText,
  hasPasswordArchiveLure,
  inspectAllAttachments,
  inspectAttachment,
} from '@/core/attachmentInspector';

describe('attachmentInspector (.zip / double extension / phishing files)', () => {
  test.each<[string, 'danger' | 'suspicious' | 'safe', boolean]>([
    ['ใบแจ้งหนี้_2569.pdf.zip', 'danger', true],
    ['court_order.pdf.exe', 'danger', true],
    ['slip.jpg.apk', 'danger', true],
    ['tax_refund.doc.vbs', 'danger', true],
    ['security-update.apk', 'danger', false],
    ['invoice_macro.docm', 'danger', false],
    ['ตารางสอบปลายภาค_2569.pdf', 'safe', false],
    ['receipt_dec69.png', 'safe', false],
  ])(
    'inspectAttachment(%s) -> %s (doubleExt=%s)',
    (fileName, expectedVerdict, expectedDouble) => {
      const res = inspectAttachment(fileName, { channel: 'email' });
      expect(res.verdict).toBe(expectedVerdict);
      expect(res.hasDoubleExtension).toBe(expectedDouble);
    }
  );

  test('flags password-protected .zip archive lure as danger', () => {
    const body =
      'กรุณาแตกไฟล์เอกสารที่แนบมา รหัสเปิดไฟล์: 2569 เพื่อตรวจสอบยอดค้างชำระ';
    expect(hasPasswordArchiveLure(body)).toBe(true);
    const res = inspectAttachment('statement_dec.zip', {
      channel: 'email',
      bodyText: body,
    });
    expect(res.verdict).toBe('danger');
    expect(res.isPasswordProtectedLure).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(80);
  });

  test('treats plain email .zip without scam wording as suspicious (not hard danger)', () => {
    const res = inspectAttachment('project_slides.zip', {
      channel: 'email',
      bodyText: 'ส่งไฟล์สไลด์พรีเซนเทชันกลุ่มให้ตรวจทานครับ',
      hasScamWording: false,
    });
    expect(res.verdict).toBe('suspicious');
    expect(res.score).toBe(20);
  });

  test('flags .zip arriving over SMS as danger', () => {
    const res = inspectAttachment('parcel_info.zip', {
      channel: 'sms',
      bodyText: 'รายละเอียดพัสดุ',
    });
    expect(res.verdict).toBe('danger');
  });

  test('flags phishing login .html attachment as danger, plain .html as suspicious', () => {
    const phish = inspectAttachment('kbank-login.html', {
      channel: 'email',
      bodyText: 'กรุณาเปิดไฟล์เพื่อยืนยันตัวตน',
    });
    expect(phish.verdict).toBe('danger');

    const benign = inspectAttachment('newsletter.html', {
      channel: 'email',
      bodyText: 'สรุปข่าวประจำเดือนของชมรม',
    });
    expect(benign.verdict).toBe('suspicious');
  });

  test('extracts filenames from body text without catching URL paths', () => {
    const body =
      'แนบไฟล์ ใบแจ้งหนี้.pdf.zip และ report_2569.pdf ไม่ใช่ลิงก์ http://evil.xyz/app.apk';
    const names = extractFileNamesFromText(body);
    expect(names).toContain('ใบแจ้งหนี้.pdf.zip');
    expect(names).toContain('report_2569.pdf');
    expect(names).not.toContain('app.apk');
  });

  test('deduplicates explicit and inline attachments and sorts highest risk first', () => {
    const list = inspectAllAttachments({
      explicitAttachments: ['guide.pdf', 'invoice.pdf.zip'],
      bodyText: 'ดูไฟล์ guide.pdf หรือเปิด invoice.pdf.zip',
      channel: 'email',
    });
    expect(list).toHaveLength(2);
    expect(list[0].fileName).toBe('invoice.pdf.zip');
    expect(list[0].verdict).toBe('danger');
    expect(list[1].verdict).toBe('safe');
  });
});
