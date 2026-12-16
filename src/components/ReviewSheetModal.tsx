import React, { useRef, useState } from 'react';
import { Check, Copy, FileDown, Printer, SlidersHorizontal, X } from 'lucide-react';
import {
  DiagnosticInput,
  EvaluationResult,
  LEVEL_CONFIGS,
  formatCoeff,
  formatVnd,
  getLevelEvidenceGroups,
  simulateRankReviewSalary,
} from '../data/tt93Data';

interface ReviewSheetModalProps {
  open: boolean;
  onClose: () => void;
  input: DiagnosticInput;
  result: EvaluationResult;
  checkedIds: string[];
}

type DocTemplateType = 'personal' | 'council';
type PrintFontType = 'serif' | 'roboto';

export const ReviewSheetModal: React.FC<ReviewSheetModalProps> = ({
  open,
  onClose,
  input,
  result,
  checkedIds,
}) => {
  const [copied, setCopied] = useState(false);
  const [printFeedback, setPrintFeedback] = useState<string>('');
  const [showMetaEditor, setShowMetaEditor] = useState(true);
  const [docTemplate, setDocTemplate] = useState<DocTemplateType>('personal');
  const [printFont, setPrintFont] = useState<PrintFontType>('serif');
  const articleRef = useRef<HTMLElement | null>(null);

  // Thông tin thể thức theo Nghị định 30/2020/NĐ-CP
  const [governingBody, setGoverningBody] = useState('UBND TỈNH / THÀNH PHỐ ........');
  const [localityName, setLocalityName] = useState('......');
  const [docNumber, setDocNumber] = useState('....');
  const [birthYear, setBirthYear] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [appointmentDecisionInfo, setAppointmentDecisionInfo] = useState('');

  if (!open) return null;

  const cfg = LEVEL_CONFIGS[input.level];
  const allEvidence = getLevelEvidenceGroups(input.level).flatMap((g) => g.items);
  const completedEvidence = allEvidence.filter((i) =>
    checkedIds.includes(i.id)
  );
  const salarySim = simulateRankReviewSalary(input);

  const now = new Date();
  const dayStr = String(now.getDate()).padStart(2, '0');
  const monthStr = String(now.getMonth() + 1).padStart(2, '0');
  const yearStr = String(now.getFullYear());

  const schoolDisplay = input.schoolName.trim()
    ? input.schoolName.trim().toUpperCase()
    : `TRƯỜNG ${cfg.shortLabel.toUpperCase()} ..................`;

  const teacherDisplay =
    input.teacherName.trim() || '........................................';

  const currentRankTitle =
    input.currentRank === 'IV_OLD'
      ? `${cfg.teacherTitle} (mã cũ)`
      : cfg.tables[input.currentRank].title;

  const docTitle =
    docTemplate === 'personal'
      ? 'BẢN TỰ RÀ SOÁT HỒ SƠ CHỨC DANH NGHỀ NGHIỆP'
      : 'BIÊN BẢN THẨM ĐỊNH HỒ SƠ XÉT LẠI HẠNG';

  const docSymbol = docTemplate === 'personal' ? 'BC-GV' : 'BB-HĐTV';

  const buildPlainTextSummary = () => {
    const lines = [
      governingBody.toUpperCase(),
      schoolDisplay,
      `Số: ${docNumber}/${docSymbol}`,
      '------------------------------------------------------------',
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      `${localityName}, ngày ${dayStr} tháng ${monthStr} năm ${yearStr}`,
      '',
      docTitle,
      `Về việc rà soát bổ nhiệm lại hạng và xếp lương theo Thông tư 93/2026/TT-BGDĐT (${cfg.label})`,
      '',
      `Họ và tên: ${teacherDisplay}`,
      `Đơn vị công tác: ${input.schoolName || '[Chưa nhập]'}`,
      `Tổ chuyên môn: ${departmentName || '[Chưa nhập]'}`,
      `Chức danh hiện giữ: ${currentRankTitle}`,
      `Chức danh dự kiến: ${result.targetRankTitle} (Mã ${result.targetRankCode})`,
      '',
      `I. KẾT QUẢ ĐỐI CHIẾU: ${result.statusLabel}`,
      result.headline,
      result.summary,
      '',
      `II. ĐỐI CHIẾU TIÊU CHUẨN:`,
      ...result.checklistPassed.map(
        (c, i) =>
          `${i + 1}. ${c.label}: ${c.passed ? 'Đạt' : 'Chưa đạt'} (${c.note})`
      ),
      '',
      `III. PHƯƠNG ÁN LƯƠNG (Lương cơ sở ${formatVnd(input.baseSalary)}):`,
      `- Đang hưởng (${salarySim.currentRankII.scaleType}) Bậc ${salarySim.currentRankII.stepNumber}: hệ số ${formatCoeff(salarySim.currentRankII.coefficient)} -> ${formatVnd(salarySim.currentRankII.totalGross)}/tháng`,
      `- Giữ Hạng II (${salarySim.ifKeepRankII.scaleType}) Bậc ${salarySim.ifKeepRankII.stepNumber}: hệ số ${formatCoeff(salarySim.ifKeepRankII.coefficient)} -> ${formatVnd(salarySim.ifKeepRankII.totalGross)}/tháng`,
      `- Xếp Hạng III (${salarySim.ifConvertRankIII.scaleType}) Bậc ${salarySim.ifConvertRankIII.stepNumber}: hệ số ${formatCoeff(salarySim.ifConvertRankIII.coefficient)}${salarySim.ifConvertRankIII.retentionCoeff > 0 ? ' + bảo lưu ' + formatCoeff(salarySim.ifConvertRankIII.retentionCoeff) : ''} -> ${formatVnd(salarySim.ifConvertRankIII.totalGross)}/tháng (Giảm 0 đ)`,
      '',
      `IV. HỒ SƠ MINH CHỨNG ĐÍNH KÈM (${completedEvidence.length}/${allEvidence.length} mục):`,
      ...(completedEvidence.length > 0
        ? completedEvidence.map((item, idx) => `${idx + 1}. ${item.title}`)
        : ['(Chưa đánh dấu danh mục minh chứng)']),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const buildStandaloneDocumentHtml = (innerHtml: string, forWord = false) => {
    const fontFamily =
      printFont === 'serif'
        ? '"Times New Roman", Times, Georgia, serif'
        : '"Roboto", Arial, sans-serif';

    const robotoLink =
      printFont === 'roboto' && !forWord
        ? '<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet" />'
        : '';

    const wordXml = forWord
      ? `<!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->`
      : '';

    return `<!doctype html>
<html lang="vi" ${forWord ? 'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"' : ''}>
<head>
  <meta charset="UTF-8" />
  <title>${docTitle} - ${teacherDisplay}</title>
  ${robotoLink}
  ${wordXml}
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 15mm 20mm 30mm;
    }
    @page Section1 {
      size: 595.3pt 841.9pt;
      margin: 20mm 15mm 20mm 30mm;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: ${fontFamily};
      font-size: 13pt;
      line-height: 1.42;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .nd30-doc-root {
      width: 100%;
      page: Section1;
      font-family: ${fontFamily};
      font-size: 13pt;
      color: #000000;
      line-height: 1.42;
    }
    table { width: 100%; border-collapse: collapse; }
    .w-full { width: 100%; }
    .w-1\\/2 { width: 50%; }
    .w-\\[42\\%\\] { width: 42%; }
    .w-\\[58\\%\\] { width: 58%; }
    .w-\\[7\\%\\] { width: 7%; }
    .w-\\[38\\%\\] { width: 38%; }
    .w-\\[15\\%\\] { width: 15%; }
    .w-\\[40\\%\\] { width: 40%; }
    .border-collapse { border-collapse: collapse; }
    .border { border: 1px solid #000000; }
    .border-black { border-color: #000000; }
    .align-top { vertical-align: top; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .font-bold { font-weight: 700; }
    .italic { font-style: italic; }
    .uppercase { text-transform: uppercase; }
    .mx-auto { margin-left: auto; margin-right: auto; }
    .px-2 { padding-left: 6pt; padding-right: 6pt; }
    .py-0\\.5 { padding-top: 2pt; padding-bottom: 2pt; }
    .py-1\\.5 { padding-top: 4pt; padding-bottom: 4pt; }
    .pr-2 { padding-right: 6pt; }
    .pl-2 { padding-left: 6pt; }
    .pr-3 { padding-right: 9pt; }
    .pl-3 { padding-left: 9pt; }
    .pl-6 { padding-left: 18pt; }
    .pt-2 { padding-top: 6pt; }
    .mt-0\\.5 { margin-top: 2pt; }
    .mt-1 { margin-top: 4pt; }
    .mt-1\\.5 { margin-top: 6pt; }
    .mt-4 { margin-top: 12pt; }
    .mt-5 { margin-top: 15pt; }
    .mb-1\\.5 { margin-bottom: 5pt; }
    .mb-2 { margin-bottom: 6pt; }
    .mb-3 { margin-bottom: 9pt; }
    .mb-4 { margin-bottom: 12pt; }
    .mb-6 { margin-bottom: 18pt; }
    .list-decimal { list-style-type: decimal; margin: 0; }
    .space-y-0\\.5 > * + * { margin-top: 2pt; }
    .space-y-1\\.5 > * + * { margin-top: 5pt; }
    p { margin: 0 0 4pt 0; }
    .nd30-avoid-break, tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  </style>
</head>
<body>
  <div class="nd30-doc-root">${innerHtml}</div>
</body>
</html>`;
  };

  const handlePrint = () => {
    const articleEl = articleRef.current;
    if (!articleEl) {
      window.print();
      return;
    }

    try {
      const existingFrame = document.getElementById('nd30-print-iframe');
      if (existingFrame && existingFrame.parentNode) {
        existingFrame.parentNode.removeChild(existingFrame);
      }

      const iframe = document.createElement('iframe');
      iframe.id = 'nd30-print-iframe';
      iframe.setAttribute('aria-hidden', 'true');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';

      document.body.appendChild(iframe);

      const frameWin = iframe.contentWindow;
      const frameDoc = frameWin?.document || iframe.contentDocument;

      if (!frameWin || !frameDoc) {
        window.print();
        return;
      }

      frameDoc.open();
      frameDoc.write(buildStandaloneDocumentHtml(articleEl.innerHTML, false));
      frameDoc.close();

      const triggerFramePrint = () => {
        try {
          frameWin.focus();
          frameWin.print();
          setPrintFeedback(
            'Đã mở hộp thoại in máy in chuẩn A4. Nếu trình duyệt chưa hiện hộp thoại in trong khung xem trước, hãy bấm “Tải file Word (.doc)” để mở và in ngay.'
          );
        } catch {
          window.print();
        }
      };

      setTimeout(triggerFramePrint, 220);

      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 60_000);
    } catch {
      window.print();
    }
  };

  const handleDownloadWord = () => {
    const articleEl = articleRef.current;
    if (!articleEl) return;

    const html = buildStandaloneDocumentHtml(articleEl.innerHTML, true);
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (input.teacherName.trim() || cfg.shortLabel)
      .toLowerCase()
      .replace(/[^a-z0-9\u00C0-\u1EF9]+/gi, '_');
    a.href = url;
    a.download = `phieu_ra_soat_tt93_${safeName}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setPrintFeedback('Đã tải file Word (.doc) chuẩn khổ A4 theo Nghị định 30/2020/NĐ-CP.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-sheet-title"
      className="nd30-modal-shell fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#111C18]/60 backdrop-blur-[2px]"
    >
      <div className="nd30-modal-card bg-white border border-[#DCE4E1] rounded-xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header (div:nth-of-type(1)) */}
        <div className="px-5 py-3.5 border-b border-[#EAEFED] flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h2
              id="review-sheet-title"
              className="text-base font-semibold text-[#17231F]"
            >
              In phiếu chuẩn khổ A4 · Thể thức Nghị định 30/2020/NĐ-CP
            </h2>
            <p className="text-xs text-[#647771]">
              Lề chuẩn A4 (Trên 20mm · Dưới 20mm · Trái 30mm · Phải 15mm) · Sẵn sàng in giấy hoặc xuất PDF
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMetaEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#17231F] bg-[#F3F6F5] hover:bg-[#E7EEEC] border border-[#DCE4E1] rounded-lg transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F766E]" />
              {showMetaEditor ? 'Ẩn thông tin đầu trang' : 'Điền Quốc hiệu & thông tin'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="p-2 rounded-lg text-[#52655F] hover:bg-[#F1F4F3] hover:text-[#17231F] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body / Preview (div:nth-of-type(2)) */}
        <div className="nd30-preview-scroll flex-1 overflow-y-auto bg-[#E5EAE8] p-4 sm:p-6 space-y-5">
          {/* Quick administrative metadata editor (hidden when printing) */}
          {showMetaEditor && (
            <div className="no-print bg-white border border-[#DCE4E1] rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAEFED]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#52655F]">
                    Mẫu văn bản:
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setDocTemplate('personal')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        docTemplate === 'personal'
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#52655F]'
                      }`}
                    >
                      Bản tự rà soát cá nhân
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocTemplate('council')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        docTemplate === 'council'
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#52655F]'
                      }`}
                    >
                      Biên bản Hội đồng tư vấn
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#52655F]">
                    Font bản in A4:
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPrintFont('serif')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        printFont === 'serif'
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#52655F]'
                      }`}
                    >
                      Times New Roman (Chuẩn NĐ 30)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintFont('roboto')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        printFont === 'roboto'
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#52655F]'
                      }`}
                    >
                      Roboto
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Cơ quan chủ quản cấp trên
                  </label>
                  <input
                    type="text"
                    value={governingBody}
                    onChange={(e) => setGoverningBody(e.target.value)}
                    placeholder="UBND QUẬN / HUYỆN / SỞ GD&ĐT..."
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Địa danh (tỉnh/huyện)
                  </label>
                  <input
                    type="text"
                    value={localityName}
                    onChange={(e) => setLocalityName(e.target.value)}
                    placeholder="Ví dụ: Hà Nội / TP.HCM"
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Số văn bản
                  </label>
                  <input
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="Ví dụ: 01"
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Tổ chuyên môn / Bộ môn
                  </label>
                  <input
                    type="text"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    placeholder="Ví dụ: Tổ Mẫu giáo lớn / Tổ Khoa học tự nhiên"
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Ngày tháng năm sinh
                  </label>
                  <input
                    type="text"
                    value={birthYear}
                    onChange={(e) => setBirthYear(e.target.value)}
                    placeholder="Ví dụ: 15/08/1990"
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#52655F] mb-1">
                    Số & Ngày QĐ bổ nhiệm Hạng II cũ
                  </label>
                  <input
                    type="text"
                    value={appointmentDecisionInfo}
                    onChange={(e) => setAppointmentDecisionInfo(e.target.value)}
                    placeholder="Ví dụ: QĐ số 123/QĐ-UBND ngày 10/09/2018"
                    className="w-full px-3 py-1.5 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-md focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Actual A4 Sheet Preview (Nghị định 30/2020/NĐ-CP) */}
          <div className="nd30-scroll-x overflow-x-auto pb-2">
            <article
              ref={articleRef}
              className={`nd30-paper mx-auto shadow-md border border-[#CBD5D1] ${
                printFont === 'serif' ? 'nd30-font-serif' : 'nd30-font-roboto'
              }`}
              style={{ fontSize: '13pt', color: '#000000' }}
            >
              {/* 1. Quốc hiệu, Tiêu ngữ, Cơ quan ban hành (Phụ lục I - NĐ 30/2020) */}
              <table className="w-full border-collapse mb-4">
                <tbody>
                  <tr>
                    <td className="w-[42%] align-top text-center pr-2">
                      <div style={{ fontSize: '12pt', lineHeight: 1.3 }}>
                        {governingBody.trim()
                          ? governingBody.trim().toUpperCase()
                          : 'UBND ..............................'}
                      </div>
                      <div
                        className="font-bold mt-0.5"
                        style={{ fontSize: '12pt', lineHeight: 1.3 }}
                      >
                        {schoolDisplay}
                      </div>
                      <div
                        className="mx-auto mt-1 mb-2"
                        style={{
                          width: '45%',
                          borderBottom: '1px solid #000000',
                        }}
                      />
                      <div style={{ fontSize: '12pt' }}>
                        Số: {docNumber || '....'}/{docSymbol}
                      </div>
                    </td>

                    <td className="w-[58%] align-top text-center pl-2">
                      <div
                        className="font-bold"
                        style={{ fontSize: '12pt', lineHeight: 1.3 }}
                      >
                        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                      </div>
                      <div
                        className="font-bold mt-0.5"
                        style={{ fontSize: '13pt', lineHeight: 1.3 }}
                      >
                        Độc lập - Tự do - Hạnh phúc
                      </div>
                      <div
                        className="mx-auto mt-1 mb-2"
                        style={{
                          width: '56%',
                          borderBottom: '1px solid #000000',
                        }}
                      />
                      <div className="italic" style={{ fontSize: '13pt' }}>
                        {localityName || '......'}, ngày {dayStr} tháng {monthStr}{' '}
                        năm {yearStr}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* 2. Tên loại và trích yếu nội dung văn bản */}
              <div className="text-center mt-5 mb-4">
                <div
                  className="font-bold uppercase"
                  style={{ fontSize: '14pt', lineHeight: 1.3 }}
                >
                  {docTitle}
                </div>
                <div
                  className="font-bold mt-1"
                  style={{ fontSize: '13pt', lineHeight: 1.35 }}
                >
                  Về việc đối chiếu tiêu chuẩn xét lại hạng và xếp lương theo Thông tư 93/2026/TT-BGDĐT
                </div>
                <div
                  className="mx-auto mt-1.5"
                  style={{
                    width: '32%',
                    borderBottom: '1px solid #000000',
                  }}
                />
              </div>

              {/* Kính gửi */}
              <div className="mb-3 text-center" style={{ fontSize: '13pt' }}>
                <span className="font-bold">Kính gửi:</span> Hiệu trưởng và Hội đồng tư vấn{' '}
                {input.schoolName.trim() || `Trường ${cfg.shortLabel} ..................`}
              </div>

              {/* 3. Thông tin viên chức & Căn cứ */}
              <div className="space-y-1.5 mb-3" style={{ fontSize: '13pt' }}>
                <p style={{ textIndent: '1cm' }}>
                  Căn cứ Thông tư số 31/2026/TT-BGDĐT và Thông tư số 93/2026/TT-BGDĐT ngày 30/10/2026 của Bộ Giáo dục và Đào tạo; Công văn số 8830/BGDĐT-NGCBQLGD ngày 07/12/2026 về việc hướng dẫn rà soát, bổ nhiệm lại chức danh nghề nghiệp và xếp lương nhà giáo;
                </p>
                {docTemplate === 'personal' ? (
                  <p style={{ textIndent: '1cm' }}>
                    Tôi tự rà soát, đối chiếu hồ sơ viên chức và báo cáo kết quả cụ thể như sau:
                  </p>
                ) : (
                  <p style={{ textIndent: '1cm' }}>
                    Hội đồng tư vấn nhà trường tiến hành thẩm định, đối chiếu hồ sơ viên chức theo quy định với các nội dung chi tiết dưới đây:
                  </p>
                )}
              </div>

              {/* Thông tin nhân sự 2 cột */}
              <table
                className="w-full border-collapse mb-4"
                style={{ fontSize: '12.5pt' }}
              >
                <tbody>
                  <tr>
                    <td className="py-0.5 pr-3 w-1/2">
                      Họ và tên:{' '}
                      <span className="font-bold">{teacherDisplay}</span>
                    </td>
                    <td className="py-0.5 pl-3 w-1/2">
                      Ngày sinh:{' '}
                      {birthYear.trim() || '............................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-0.5 pr-3">
                      Cấp học: <span className="font-bold">{cfg.label}</span>
                    </td>
                    <td className="py-0.5 pl-3">
                      Tổ chuyên môn:{' '}
                      {departmentName.trim() || '........................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-0.5 pr-3">
                      Chức danh hiện giữ: {currentRankTitle}
                    </td>
                    <td className="py-0.5 pl-3">
                      Bậc/Hệ số hiện hưởng: Bậc {salarySim.currentRankII.stepNumber}{' '}
                      ({salarySim.currentRankII.scaleType}) —{' '}
                      {formatCoeff(salarySim.currentRankII.coefficient)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="py-0.5">
                      Quyết định bổ nhiệm Hạng II cũ:{' '}
                      {appointmentDecisionInfo.trim() ||
                        '.......................................................................................................'}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* I. Kết quả đối chiếu */}
              <div className="mb-4">
                <div className="font-bold mb-1.5" style={{ fontSize: '13pt' }}>
                  I. KẾT QUẢ RÀ SOÁT VÀ ĐỐI CHIẾU TIÊU CHUẨN
                </div>
                <p className="mb-2" style={{ fontSize: '12.5pt' }}>
                  <span className="font-bold">Kết luận sơ bộ:</span>{' '}
                  {result.headline}.{' '}
                  <span className="italic">
                    (Chức danh dự kiến: {result.targetRankTitle} — Mã số:{' '}
                    {result.targetRankCode}).
                  </span>
                </p>

                <table
                  className="w-full border-collapse border border-black"
                  style={{ fontSize: '12pt' }}
                >
                  <thead>
                    <tr className="font-bold text-center">
                      <th className="border border-black px-2 py-1.5 w-[7%]">
                        STT
                      </th>
                      <th className="border border-black px-2 py-1.5 w-[38%]">
                        Tiêu chuẩn, điều kiện đối chiếu
                      </th>
                      <th className="border border-black px-2 py-1.5 w-[15%]">
                        Kết quả
                      </th>
                      <th className="border border-black px-2 py-1.5 w-[40%]">
                        Ghi chú / Căn cứ đối chiếu
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.checklistPassed.map((row, idx) => (
                      <tr key={idx} className="nd30-avoid-break">
                        <td className="border border-black px-2 py-1.5 text-center">
                          {idx + 1}
                        </td>
                        <td className="border border-black px-2 py-1.5">
                          {row.label}
                        </td>
                        <td className="border border-black px-2 py-1.5 text-center font-bold">
                          {row.passed ? 'Đạt' : 'Chưa đạt'}
                        </td>
                        <td className="border border-black px-2 py-1.5">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* II. Phương án chuyển xếp & bảo lưu lương */}
              <div className="mb-4 nd30-avoid-break">
                <div className="font-bold mb-1.5" style={{ fontSize: '13pt' }}>
                  II. ĐỐI CHIẾU PHƯƠNG ÁN XẾP LƯƠNG (Lương cơ sở{' '}
                  {formatVnd(input.baseSalary)}/tháng)
                </div>
                <table
                  className="w-full border-collapse border border-black"
                  style={{ fontSize: '12pt' }}
                >
                  <thead>
                    <tr className="font-bold text-center">
                      <th className="border border-black px-2 py-1.5">
                        Phương án rà soát
                      </th>
                      <th className="border border-black px-2 py-1.5">
                        Ngạch / Bậc
                      </th>
                      <th className="border border-black px-2 py-1.5">
                        Hệ số + Bảo lưu
                      </th>
                      <th className="border border-black px-2 py-1.5">
                        Tổng lương & phụ cấp
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-black px-2 py-1.5">
                        Mức đang hưởng hiện tại
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {salarySim.currentRankII.scaleType} · Bậc{' '}
                        {salarySim.currentRankII.stepNumber}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {formatCoeff(salarySim.currentRankII.coefficient)}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-right">
                        {formatVnd(salarySim.currentRankII.totalGross)}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black px-2 py-1.5">
                        Nếu đủ ĐK giữ Hạng II ({cfg.tables.II.code})
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {salarySim.ifKeepRankII.scaleType} · Bậc{' '}
                        {salarySim.ifKeepRankII.stepNumber}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {formatCoeff(salarySim.ifKeepRankII.coefficient)}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-right font-bold">
                        {formatVnd(salarySim.ifKeepRankII.totalGross)}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black px-2 py-1.5">
                        Nếu xếp Hạng III ({cfg.tables.III.code})
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {salarySim.ifConvertRankIII.scaleType} · Bậc{' '}
                        {salarySim.ifConvertRankIII.stepNumber}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">
                        {formatCoeff(salarySim.ifConvertRankIII.coefficient)}
                        {salarySim.ifConvertRankIII.retentionCoeff > 0
                          ? ` + ${formatCoeff(salarySim.ifConvertRankIII.retentionCoeff)} BL`
                          : ' (giữ nguyên)'}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-right font-bold">
                        {formatVnd(salarySim.ifConvertRankIII.totalGross)} (Giảm 0 đ)
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p className="italic mt-1" style={{ fontSize: '11.5pt' }}>
                  Ghi chú: Đã bao gồm phụ cấp ưu đãi {input.preferentialAllowancePct}% (NĐ 182/2026) và phụ cấp thâm niên {input.seniorityPct}% (chưa trừ 10,5% BHXH, BHYT, BHTN).
                </p>
              </div>

              {/* III. Danh mục hồ sơ minh chứng */}
              <div className="mb-4 nd30-avoid-break">
                <div className="font-bold mb-1.5" style={{ fontSize: '13pt' }}>
                  III. HỒ SƠ MINH CHỨNG ĐÍNH KÈM ({completedEvidence.length}/
                  {allEvidence.length} tài liệu)
                </div>
                {completedEvidence.length === 0 ? (
                  <p className="italic" style={{ fontSize: '12pt' }}>
                    Chưa đánh dấu danh mục minh chứng (chọn tại mục “Hồ sơ minh chứng” để tự động liệt kê tại đây).
                  </p>
                ) : (
                  <ol
                    className="list-decimal pl-6 space-y-0.5"
                    style={{ fontSize: '12pt' }}
                  >
                    {completedEvidence.map((item) => (
                      <li key={item.id}>{item.title}</li>
                    ))}
                  </ol>
                )}
              </div>

              {/* IV. Cam kết / Đề nghị */}
              <div className="mb-6 nd30-avoid-break" style={{ fontSize: '12.5pt' }}>
                <p style={{ textIndent: '1cm' }}>
                  {docTemplate === 'personal'
                    ? 'Tôi xin cam đoan các thông tin và bản sao hồ sơ minh chứng nộp kèm theo là đúng sự thật và chịu trách nhiệm trước Hội đồng tư vấn nhà trường. Kính đề nghị Ban Giám hiệu và Hội đồng tư vấn xem xét, tổng hợp trình cấp có thẩm quyền trước ngày 31/12/2026.'
                    : 'Biên bản được thông qua trước Hội đồng tư vấn nhà trường, công khai kết quả theo đúng quy định tại Công văn 8830/BGDĐT-NGCBQLGD và lưu hồ sơ viên chức làm căn cứ đề nghị bổ nhiệm lại hạng, xếp lương.'}
                </p>
              </div>

              {/* 4. Nơi nhận & Chữ ký theo chuẩn Nghị định 30/2020/NĐ-CP */}
              <table
                className="w-full border-collapse nd30-avoid-break"
                style={{ fontSize: '12.5pt' }}
              >
                <tbody>
                  <tr>
                    <td className="w-1/2 align-top text-center pr-3">
                      {docTemplate === 'personal' ? (
                        <>
                          <div className="font-bold uppercase">
                            XÁC NHẬN CỦA TỔ CHUYÊN MÔN
                          </div>
                          <div className="italic" style={{ fontSize: '11.5pt' }}>
                            (Ký, ghi rõ họ tên)
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-bold uppercase">THƯ KÝ HỘI ĐỒNG</div>
                          <div className="italic" style={{ fontSize: '11.5pt' }}>
                            (Ký, ghi rõ họ tên)
                          </div>
                        </>
                      )}
                      <div style={{ height: '24mm' }} />
                    </td>

                    <td className="w-1/2 align-top text-center pl-3">
                      {docTemplate === 'personal' ? (
                        <>
                          <div className="font-bold uppercase">
                            NGƯỜI TỰ RÀ SOÁT
                          </div>
                          <div className="italic" style={{ fontSize: '11.5pt' }}>
                            (Ký, ghi rõ họ tên)
                          </div>
                          <div style={{ height: '22mm' }} />
                          <div className="font-bold">
                            {input.teacherName.trim() || ''}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-bold uppercase">
                            TM. HỘI ĐỒNG TƯ VẤN
                            <br />
                            CHỦ TỊCH
                          </div>
                          <div className="italic" style={{ fontSize: '11.5pt' }}>
                            (Ký tên, đóng dấu)
                          </div>
                          <div style={{ height: '20mm' }} />
                        </>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Nơi nhận (chỉ hiển thị nhỏ ở góc dưới trái theo NĐ 30) */}
              <div
                className="mt-4 pt-2 nd30-avoid-break"
                style={{ fontSize: '11pt' }}
              >
                <div className="font-bold italic">Nơi nhận:</div>
                <div>- Như trên (để xem xét, tổng hợp);</div>
                <div>- Lưu: Hồ sơ viên chức, VT.</div>
              </div>
            </article>
          </div>
        </div>

        {/* Footer Actions (div:nth-of-type(3)) */}
        <div className="px-6 py-4 bg-[#FAFBFB] border-t border-[#EAEFED] flex flex-wrap items-center justify-end gap-3 no-print">
          <span className="text-xs text-[#647771] mr-auto">
            {printFeedback || (
              <>
                Mẹo in chuẩn A4: Chọn Khổ giấy <strong>A4</strong> · Lề <strong>Mặc định</strong> · Bỏ chọn <em>Headers and footers</em>.
              </>
            )}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#17231F] bg-white border border-[#D8E1DD] hover:border-[#0F766E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#047857]" />
                Đã sao chép văn bản
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Sao chép nội dung
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In phiếu A4 / Lưu PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadWord}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F766E] bg-[#EEF8F5] hover:bg-[#DDF1EA] border border-[#BFE4D8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Tải file Word (.doc)
          </button>
        </div>
      </div>
    </div>
  );
};
