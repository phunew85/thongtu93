import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Info,
  ArrowRight,
  RotateCcw,
  FileText,
  Calculator,
} from 'lucide-react';
import {
  AppointmentPath,
  AppointmentPeriod,
  DiagnosticInput,
  EducationLevel,
  EvaluationResult,
  EvidenceStatus,
  LEVEL_CONFIGS,
  QualityRating,
  SALARY_SCALE_STEPS,
  TeacherRank,
  formatCoeff,
  formatVnd,
  simulateRankReviewSalary,
} from '../data/tt93Data';

interface RankCheckerProps {
  input: DiagnosticInput;
  result: EvaluationResult;
  onChange: (patch: Partial<DiagnosticInput>) => void;
  onSelectLevel: (level: EducationLevel) => void;
  onReset: () => void;
  onNavigateTab: (tab: 'checker' | 'salary' | 'dossier' | 'faq') => void;
  onOpenReport: () => void;
}

const SCENARIO_PRESETS: {
  id: string;
  label: string;
  patch: Partial<DiagnosticInput>;
}[] = [
  {
    id: 'mn_keep',
    label: 'Mầm non · Giữ Hạng II',
    patch: {
      level: 'mam_non',
      currentRank: 'II',
      appointmentPath: 'direct_recruited_degree',
      appointmentPeriod: 'in_window_2015_2021',
      hasBachelorDegree: true,
      qualityTwoYears: 'good_both',
      evidenceStatus: 'ready',
      noDiscipline: true,
      currentSalaryScaleForRankII: 'A1',
      currentStepIndex: 2,
      preferentialAllowancePct: 45,
    },
  },
  {
    id: 'th_keep',
    label: 'Tiểu học (A3/A4) · Đủ 9 năm giữ Hạng II',
    patch: {
      level: 'tieu_hoc',
      currentRank: 'II',
      appointmentPath: 'upgraded_degree_direct',
      appointmentPeriod: 'in_window_2015_2021',
      hasBachelorDegree: true,
      hasNineYearsBhxh: true,
      qualityTwoYears: 'good_both',
      evidenceStatus: 'ready',
      noDiscipline: true,
      currentSalaryScaleForRankII: 'A1',
      currentStepIndex: 3,
      preferentialAllowancePct: 45,
    },
  },
  {
    id: 'thcs_convert',
    label: 'THCS (A5) · Chưa đủ 9 năm BHXH',
    patch: {
      level: 'thcs',
      currentRank: 'II',
      appointmentPath: 'direct_recruited_degree',
      appointmentPeriod: 'in_window_2015_2021',
      hasBachelorDegree: true,
      hasNineYearsBhxh: false,
      qualityTwoYears: 'good_both',
      evidenceStatus: 'partial',
      noDiscipline: true,
      currentSalaryScaleForRankII: 'A1',
      currentStepIndex: 2,
      preferentialAllowancePct: 40,
    },
  },
  {
    id: 'mn_convert',
    label: 'Mầm non · Chuyển Hạng III bảo lưu',
    patch: {
      level: 'mam_non',
      currentRank: 'II',
      appointmentPath: 'upgraded_degree_direct',
      appointmentPeriod: 'in_window_2015_2021',
      hasBachelorDegree: true,
      qualityTwoYears: 'missed_one_or_both',
      evidenceStatus: 'none',
      noDiscipline: true,
      currentSalaryScaleForRankII: 'A1',
      currentStepIndex: 4,
      preferentialAllowancePct: 45,
    },
  },
];

export const RankChecker: React.FC<RankCheckerProps> = ({
  input,
  result,
  onChange,
  onSelectLevel,
  onReset,
  onNavigateTab,
  onOpenReport,
}) => {
  const cfg = LEVEL_CONFIGS[input.level];
  const showRankIIQuestions = input.currentRank === 'II';
  const showEligibilityCriteria =
    input.currentRank === 'II' &&
    (input.appointmentPath === 'direct_recruited_degree' ||
      input.appointmentPath === 'upgraded_degree_direct') &&
    input.appointmentPeriod === 'in_window_2015_2021';

  const salarySim = simulateRankReviewSalary(input);
  const currentSteps =
    input.level === 'mam_non'
      ? SALARY_SCALE_STEPS.A1
      : SALARY_SCALE_STEPS[input.currentSalaryScaleForRankII];

  const toneStyles = {
    safe: {
      surface: 'bg-[#F0F7FA] border-[#C8E1EC]',
      text: 'text-[#0C4A6E]',
      icon: <ShieldCheck className="w-5 h-5 text-[#0369A1] shrink-0" />,
    },
    success: {
      surface: 'bg-[#EEF8F5] border-[#BFE4D8]',
      text: 'text-[#065F46]',
      icon: <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />,
    },
    warning: {
      surface: 'bg-[#FDF8EE] border-[#F0D9AA]',
      text: 'text-[#92400E]',
      icon: <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0" />,
    },
    alert: {
      surface: 'bg-[#FDF2F2] border-[#F1C4C4]',
      text: 'text-[#991B1B]',
      icon: <Info className="w-5 h-5 text-[#B91C1C] shrink-0" />,
    },
  }[result.statusTone];

  return (
    <section aria-label="Công cụ kiểm tra diện xét lại hạng" className="space-y-6">
      {/* Quick scenario bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8E5]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#52655F] mr-1">
            Tình huống mẫu nhanh:
          </span>
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(preset.patch)}
              className="px-3 py-1.5 text-xs font-medium text-[#2A3D37] bg-white border border-[#D8E1DD] rounded-md hover:border-[#0F766E] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52655F] hover:text-[#17231F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại mặc định
        </button>
      </div>

      {/* Main 2-column diagnostic workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Questionnaire */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8 divide-y divide-[#EAEFED]">
          {/* Step 01: Education Level + Current Rank */}
          <div className="pb-7 space-y-6">
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-1.5">
                <h2 className="text-lg font-semibold text-[#17231F]">
                  01. Cấp học giảng dạy & Chức danh hiện hưởng
                </h2>
                <span className="text-xs text-[#647771] whitespace-nowrap">
                  Mầm non · Tiểu học · THCS
                </span>
              </div>
              <p className="text-sm text-[#52655F] mb-3.5">
                Mỗi cấp học có mã nhóm đối tượng (A1–A5), điều kiện thâm niên và bảng lương chuyển xếp riêng.
              </p>

              {/* Level Segmented Buttons */}
              <div className="grid grid-cols-3 gap-2.5">
                {(['mam_non', 'tieu_hoc', 'thcs'] as EducationLevel[]).map(
                  (lvl) => {
                    const active = input.level === lvl;
                    const item = LEVEL_CONFIGS[lvl];
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onSelectLevel(lvl)}
                        className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-[#FAFBFB] border-[#E2E8E5] text-[#17231F] hover:border-[#0F766E]/60'
                        }`}
                      >
                        <div className="text-sm font-semibold">
                          {item.shortLabel}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 font-mono-num ${
                            active ? 'text-white/85' : 'text-[#52655F]'
                          }`}
                        >
                          Nhóm {item.groupCodeRecruited}
                          {lvl !== 'thcs' ? ` · ${item.groupCodeUpgraded}` : ''}
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#17231F] mb-2.5">
                Chức danh nghề nghiệp đang ghi trên quyết định lương gần nhất
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      value: 'II',
                      title: `${cfg.teacherTitle} Hạng II`,
                      sub: `Mới ${cfg.tables.II.code} · Cũ ${cfg.tables.II.oldCode}`,
                    },
                    {
                      value: 'III',
                      title: `${cfg.teacherTitle} Hạng III`,
                      sub: `Mới ${cfg.tables.III.code} · ${cfg.tables.III.groupLabel}`,
                    },
                    {
                      value: 'I',
                      title: `${cfg.teacherTitle} Hạng I`,
                      sub: `Mới ${cfg.tables.I.code} · ${cfg.tables.I.groupLabel}`,
                    },
                    {
                      value: 'IV_OLD',
                      title: 'Vẫn giữ mã cũ chưa chuyển',
                      sub: cfg.rankIVHint,
                    },
                  ] as { value: TeacherRank; title: string; sub: string }[]
                ).map((opt) => {
                  const active = input.currentRank === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ currentRank: opt.value })}
                      className={`text-left p-4 rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EEF8F5] border-[#0F766E] ring-1 ring-[#0F766E]/20'
                          : 'bg-[#FAFBFB] border-[#E2E8E5] hover:border-[#B6C5BF]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#17231F]">
                        {opt.title}
                      </div>
                      <div className="text-xs text-[#52655F] mt-1 font-mono-num">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 02: Appointment path & period */}
          {showRankIIQuestions && (
            <div className="py-7 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-[#17231F] mb-1.5">
                  02. Hình thức và mốc thời gian bổ nhiệm Hạng II
                </h2>
                <p className="text-sm text-[#52655F] mb-4">
                  Đối chiếu theo Khoản 6 Điều 15 Thông tư 31/2026 (bổ sung bởi Thông tư 93/2026/TT-BGDĐT).
                </p>

                <div className="space-y-2.5">
                  {(
                    [
                      {
                        value: 'direct_recruited_degree',
                        title: `Trường hợp ${cfg.groupCodeRecruited}: Tuyển dụng có bằng Đại học trở lên và bổ nhiệm thẳng Hạng II (${cfg.tables.II.oldCode})`,
                        sub: 'Chưa từng trúng tuyển kỳ thi hoặc kỳ xét thăng hạng Hạng II',
                      },
                      {
                        value: 'upgraded_degree_direct',
                        title: `Trường hợp ${cfg.groupCodeUpgraded}: Từ Hạng III/IV học lên Đại học rồi bổ nhiệm thẳng Hạng II (${cfg.tables.II.oldCode})`,
                        sub: 'Được bổ nhiệm thẳng Hạng II sau khi có bằng Đại học, chưa qua thi/xét thăng hạng',
                      },
                      {
                        value: 'passed_promotion_exam',
                        title:
                          'Đã trúng tuyển kỳ thi hoặc kỳ xét thăng hạng Hạng II',
                        sub: 'Có quyết định công nhận trúng tuyển thăng hạng của cấp có thẩm quyền',
                      },
                      {
                        value: 'talent_policy',
                        title:
                          'Bổ nhiệm theo chính sách thu hút nhân tài / sinh viên xuất sắc',
                        sub: 'Theo nghị định hoặc chính sách thu hút riêng của Trung ương, địa phương',
                      },
                    ] as { value: AppointmentPath; title: string; sub: string }[]
                  ).map((opt) => {
                    const active = input.appointmentPath === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange({ appointmentPath: opt.value })}
                        className={`w-full text-left px-4 py-3.5 rounded-lg border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#EEF8F5] border-[#0F766E] ring-1 ring-[#0F766E]/20'
                            : 'bg-[#FAFBFB] border-[#E2E8E5] hover:border-[#B6C5BF]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#17231F]">
                          {opt.title}
                        </div>
                        <div className="text-xs text-[#52655F] mt-0.5">
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(input.appointmentPath === 'direct_recruited_degree' ||
                input.appointmentPath === 'upgraded_degree_direct') && (
                <div className="pt-2">
                  <label className="block text-sm font-semibold text-[#17231F] mb-2.5">
                    Thời điểm ký quyết định bổ nhiệm Hạng II (hoặc ngày công nhận hết tập sự)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          value: 'in_window_2015_2021',
                          title: '03/11/2015 – 20/03/2021',
                          sub: 'Gồm tuyển trước nhưng hết tập sự sau 03/11/2015',
                        },
                        {
                          value: 'before_2015',
                          title: 'Trước 03/11/2015',
                          sub: 'Hết tập sự và bổ nhiệm trước 03/11/2015',
                        },
                        {
                          value: 'after_2021',
                          title: 'Sau 20/03/2021',
                          sub: 'Sau khi Thông tư 01–03/2021 có hiệu lực',
                        },
                      ] as { value: AppointmentPeriod; title: string; sub: string }[]
                    ).map((opt) => {
                      const active = input.appointmentPeriod === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onChange({ appointmentPeriod: opt.value })}
                          className={`text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#EEF8F5] border-[#0F766E] ring-1 ring-[#0F766E]/20'
                              : 'bg-[#FAFBFB] border-[#E2E8E5] hover:border-[#B6C5BF]'
                          }`}
                        >
                          <div className="text-sm font-semibold text-[#17231F] font-mono-num">
                            {opt.title}
                          </div>
                          <div className="text-xs text-[#52655F] mt-1 leading-relaxed">
                            {opt.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 03: Criteria to Keep Rank II */}
          {showEligibilityCriteria && (
            <div className="pt-7 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-[#17231F] mb-1.5">
                  03. Kiểm tra điều kiện giữ Hạng II ({cfg.tables.II.code})
                </h2>
                <p className="text-sm text-[#52655F]">
                  Không yêu cầu chứng chỉ bồi dưỡng chuẩn nghề nghiệp · Không phụ thuộc tỷ lệ cơ cấu hạng tại trường.
                </p>
              </div>

              {/* Criterion 1: Degree */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#F0F3F2]">
                <div>
                  <div className="text-sm font-medium text-[#17231F]">
                    1. Bằng Cử nhân (Đại học) trở lên đúng chuẩn {cfg.shortLabel}
                  </div>
                  <div className="text-xs text-[#52655F] mt-0.5">
                    Hoặc bằng Đại học chuyên ngành phù hợp kèm chứng chỉ nghiệp vụ sư phạm
                  </div>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => onChange({ hasBachelorDegree: true })}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      input.hasBachelorDegree
                        ? 'bg-white text-[#0F766E] shadow-xs'
                        : 'text-[#52655F] hover:text-[#17231F]'
                    }`}
                  >
                    Đã có bằng ĐH
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ hasBachelorDegree: false })}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      !input.hasBachelorDegree
                        ? 'bg-white text-[#B91C1C] shadow-xs'
                        : 'text-[#52655F] hover:text-[#17231F]'
                    }`}
                  >
                    Chưa có
                  </button>
                </div>
              </div>

              {/* Criterion 1b: 9-year BHXH (Tiểu học & THCS only) */}
              {cfg.requiresNineYearsBhxh && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#F0F3F2]">
                  <div>
                    <div className="text-sm font-medium text-[#17231F]">
                      2. Đủ từ 09 năm giảng dạy có đóng BHXH bắt buộc trở lên
                    </div>
                    <div className="text-xs text-[#52655F] mt-0.5">
                      Tính cả thời gian hợp đồng đóng BHXH cùng chuyên môn (không tính thời gian tập sự/thử việc)
                    </div>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => onChange({ hasNineYearsBhxh: true })}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        input.hasNineYearsBhxh
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-[#52655F] hover:text-[#17231F]'
                      }`}
                    >
                      Đủ 09 năm+
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ hasNineYearsBhxh: false })}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        !input.hasNineYearsBhxh
                          ? 'bg-white text-[#B91C1C] shadow-xs'
                          : 'text-[#52655F] hover:text-[#17231F]'
                      }`}
                    >
                      Chưa đủ 09 năm
                    </button>
                  </div>
                </div>
              )}

              {/* Criterion 2: Quality rating */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#F0F3F2]">
                <div>
                  <div className="text-sm font-medium text-[#17231F]">
                    {cfg.requiresNineYearsBhxh ? '3.' : '2.'} Xếp loại chất lượng 02 năm học liền kề (2024–2025 & 2025–2026)
                  </div>
                  <div className="text-xs text-[#52655F] mt-0.5">
                    Cả 2 năm học đều phải đạt mức Hoàn thành tốt nhiệm vụ (HTTNV) trở lên
                  </div>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg shrink-0 self-start sm:self-center">
                  {(
                    [
                      { value: 'good_both', label: 'Đạt HTTNV cả 2 năm' },
                      { value: 'missed_one_or_both', label: 'Chưa đủ 2 năm' },
                    ] as { value: QualityRating; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ qualityTwoYears: opt.value })}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        input.qualityTwoYears === opt.value
                          ? opt.value === 'good_both'
                            ? 'bg-white text-[#0F766E] shadow-xs'
                            : 'bg-white text-[#B91C1C] shadow-xs'
                          : 'text-[#52655F] hover:text-[#17231F]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Criterion 3: Evidence */}
              <div className="py-3 border-b border-[#F0F3F2] space-y-2.5">
                <div>
                  <div className="text-sm font-medium text-[#17231F]">
                    {cfg.requiresNineYearsBhxh ? '4.' : '3.'} Minh chứng nhiệm vụ chuyên môn {cfg.shortLabel} Hạng II (2024–2026)
                  </div>
                  <div className="text-xs text-[#52655F] mt-0.5">
                    {cfg.evidenceHint}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { value: 'ready', label: 'Đã tập hợp đủ minh chứng' },
                      { value: 'partial', label: 'Có làm nhưng thiếu giấy tờ' },
                      { value: 'none', label: 'Chưa có minh chứng' },
                    ] as { value: EvidenceStatus; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ evidenceStatus: opt.value })}
                      className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors text-center cursor-pointer ${
                        input.evidenceStatus === opt.value
                          ? 'bg-[#EEF8F5] border-[#0F766E] text-[#0F766E]'
                          : 'bg-[#FAFBFB] border-[#E2E8E5] text-[#4D5E58] hover:border-[#B6C5BF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Criterion 4: Discipline */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#F0F3F2]">
                <div>
                  <div className="text-sm font-medium text-[#17231F]">
                    {cfg.requiresNineYearsBhxh ? '5.' : '4.'} Phẩm chất đạo đức nhà giáo & Kỷ luật
                  </div>
                  <div className="text-xs text-[#52655F] mt-0.5">
                    Không đang trong thời hạn xử lý kỷ luật viên chức
                  </div>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => onChange({ noDiscipline: true })}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      input.noDiscipline
                        ? 'bg-white text-[#0F766E] shadow-xs'
                        : 'text-[#52655F] hover:text-[#17231F]'
                    }`}
                  >
                    Không bị kỷ luật
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ noDiscipline: false })}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      !input.noDiscipline
                        ? 'bg-white text-[#B91C1C] shadow-xs'
                        : 'text-[#52655F] hover:text-[#17231F]'
                    }`}
                  >
                    Đang bị kỷ luật
                  </button>
                </div>
              </div>

              {/* Salary scale + Current step selector */}
              <div className="pt-2 space-y-3">
                {input.level !== 'mam_non' && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#52655F]">
                      Bảng lương đang hưởng hiện tại:
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg self-start">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            currentSalaryScaleForRankII: 'A1',
                            currentStepIndex: Math.min(input.currentStepIndex, 8),
                          })
                        }
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          input.currentSalaryScaleForRankII === 'A1'
                            ? 'bg-white text-[#0F766E] shadow-xs'
                            : 'text-[#52655F]'
                        }`}
                      >
                        Loại A1 (2,34 – 4,98)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            currentSalaryScaleForRankII: 'A2.2',
                            currentStepIndex: Math.min(input.currentStepIndex, 7),
                          })
                        }
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          input.currentSalaryScaleForRankII === 'A2.2'
                            ? 'bg-white text-[#0F766E] shadow-xs'
                            : 'text-[#52655F]'
                        }`}
                      >
                        Loại A2.2 (4,00 – 6,38)
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-2">
                  <label className="text-sm font-medium text-[#17231F]">
                    Bậc lương hiện hưởng (
                    {input.level === 'mam_non'
                      ? 'Loại A1'
                      : `Loại ${input.currentSalaryScaleForRankII}`}
                    )
                  </label>
                  <span className="text-xs text-[#52655F] font-mono-num">
                    Lương cơ sở: {formatVnd(input.baseSalary)}
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {currentSteps.map((coeff, idx) => {
                    const active =
                      Math.min(input.currentStepIndex, currentSteps.length - 1) ===
                      idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onChange({ currentStepIndex: idx })}
                        className={`px-2.5 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-[#FAFBFB] border-[#E2E8E5] text-[#17231F] hover:border-[#0F766E]/50'
                        }`}
                      >
                        <div className="text-[11px] opacity-80">Bậc {idx + 1}</div>
                        <div className="text-sm font-semibold font-mono-num">
                          {formatCoeff(coeff)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Sticky Live Evaluation Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
            {/* Result Status Header */}
            <div className={`px-6 py-4 border-b ${toneStyles.surface}`}>
              <div className="flex items-center gap-2.5">
                {toneStyles.icon}
                <span className={`text-xs font-semibold ${toneStyles.text}`}>
                  {result.statusLabel}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#17231F] leading-snug">
                  {result.headline}
                </h3>
                <p className="text-sm text-[#4D5E58] mt-2.5 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              {/* Target Rank Strip */}
              <div className="py-3.5 px-4 bg-[#F6F8F7] border border-[#E5EAE8] rounded-lg flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-[#647771]">Chức danh dự kiến</div>
                  <div className="text-sm font-semibold text-[#17231F] mt-0.5">
                    {result.targetRankTitle}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-[#647771]">Mã số mới</div>
                  <div className="text-sm font-semibold font-mono-num text-[#0F766E] mt-0.5">
                    {result.targetRankCode}
                  </div>
                </div>
              </div>

              {/* Checklist summary */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#52655F]">
                  Đối chiếu chi tiết tiêu chí
                </div>
                <ul className="divide-y divide-[#EFF3F1] border-t border-b border-[#EFF3F1]">
                  {result.checklistPassed.map((item, idx) => (
                    <li key={idx} className="py-2.5 flex items-start gap-2.5">
                      {item.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-semibold text-[#17231F]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#52655F] mt-0.5 leading-relaxed">
                          {item.note}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Live salary mapping when subject to review */}
              {result.isSubjectToReview && (
                <div className="pt-1 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#52655F]">
                      Quyền lợi tiền lương (Bậc {salarySim.currentRankII.stepNumber} ·{' '}
                      {salarySim.currentRankII.scaleType})
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('salary')}
                      className="text-xs font-medium text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      Xem bảng chi tiết
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#FAFBFB] border border-[#E5EAE8]">
                      <div className="text-[#647771]">
                        Nếu giữ Hạng II ({salarySim.ifKeepRankII.scaleType})
                      </div>
                      <div className="text-sm font-semibold font-mono-num text-[#17231F] mt-1">
                        Hệ số {formatCoeff(salarySim.ifKeepRankII.coefficient)}
                      </div>
                      <div className="text-[#0F766E] font-mono-num mt-0.5">
                        {formatVnd(salarySim.ifKeepRankII.totalGross)}/tháng
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#FAFBFB] border border-[#E5EAE8]">
                      <div className="text-[#647771]">
                        Nếu xếp Hạng III ({salarySim.ifConvertRankIII.scaleType})
                      </div>
                      <div className="text-sm font-semibold font-mono-num text-[#047857] mt-1">
                        {formatCoeff(salarySim.ifConvertRankIII.coefficient)}
                        {salarySim.ifConvertRankIII.retentionCoeff > 0
                          ? ` + ${formatCoeff(salarySim.ifConvertRankIII.retentionCoeff)} bảo lưu`
                          : ' (giữ nguyên)'}
                      </div>
                      <div className="text-[#047857] font-mono-num mt-0.5">
                        {formatVnd(salarySim.ifConvertRankIII.totalGross)} (Giảm 0 đ)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action steps */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#52655F]">
                  Việc cần làm ngay
                </div>
                <ol className="space-y-2">
                  {result.actionSteps.map((step, i) => (
                    <li
                      key={i}
                      className="text-xs text-[#2A3D37] leading-relaxed flex items-start gap-2"
                    >
                      <span className="font-mono-num font-semibold text-[#0F766E] shrink-0">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-[#EAEFED] text-[11px] text-[#647771] leading-relaxed">
                Căn cứ pháp lý: {result.legalBasis}
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  Tạo phiếu tự rà soát
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab(
                      result.code === 'SUBJECT_CONVERT_RANK_III'
                        ? 'salary'
                        : 'dossier'
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#17231F] bg-[#F3F6F5] hover:bg-[#E7EEEC] border border-[#DCE4E1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {result.code === 'SUBJECT_CONVERT_RANK_III' ? (
                    <>
                      <Calculator className="w-4 h-4 text-[#0F766E]" />
                      Mô phỏng bảo lưu lương
                    </>
                  ) : (
                    <>
                      Chuẩn bị hồ sơ minh chứng
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
