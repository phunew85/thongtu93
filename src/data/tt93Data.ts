export type EducationLevel = 'mam_non' | 'tieu_hoc' | 'thcs';

export type TeacherRank = 'I' | 'II' | 'III' | 'IV_OLD';

export type SalaryScaleType = 'A0' | 'A1' | 'A2.2' | 'A2.1';

export type AppointmentPath =
  | 'direct_recruited_degree' // a1 (MN), a3 (TH), a5 (THCS): Tuyển dụng có bằng ĐH trở lên bổ nhiệm thẳng Hạng II
  | 'upgraded_degree_direct' // a2 (MN), a4 (TH), tương đương (THCS): Từ Hạng III/IV học lên ĐH bổ nhiệm thẳng Hạng II
  | 'passed_promotion_exam' // Đã trúng tuyển kỳ thi / xét thăng hạng
  | 'talent_policy'; // Bổ nhiệm theo chính sách thu hút nhân tài / SV xuất sắc

export type AppointmentPeriod =
  | 'in_window_2015_2021' // Từ 03/11/2015 đến 20/03/2021
  | 'before_2015' // Trước ngày 03/11/2015
  | 'after_2021'; // Sau ngày 20/03/2021

export type QualityRating = 'good_both' | 'missed_one_or_both';

export type EvidenceStatus = 'ready' | 'partial' | 'none';

export interface DiagnosticInput {
  level: EducationLevel;
  teacherName: string;
  schoolName: string;
  currentRank: TeacherRank;
  appointmentPath: AppointmentPath;
  appointmentPeriod: AppointmentPeriod;
  hasBachelorDegree: boolean;
  hasNineYearsBhxh: boolean; // Bắt buộc cho Tiểu học & THCS giữ Hạng II mới (V.07.03.28 / V.07.04.31)
  qualityTwoYears: QualityRating;
  evidenceStatus: EvidenceStatus;
  noDiscipline: boolean;
  currentSalaryScaleForRankII: 'A1' | 'A2.2'; // Tiểu học/THCS Hạng II cũ thường hưởng A1 (2,34-4,98) hoặc đã chuyển A2.2
  currentStepIndex: number; // 0-based index
  preferentialAllowancePct: number;
  seniorityPct: number;
  baseSalary: number;
}

export type EvaluationCode =
  | 'NOT_SUBJECT_OTHER_RANK'
  | 'NOT_SUBJECT_PROMOTED'
  | 'NOT_SUBJECT_TALENT'
  | 'NOT_SUBJECT_OUTSIDE_WINDOW'
  | 'SUBJECT_KEEP_RANK_II'
  | 'SUBJECT_NEEDS_EVIDENCE'
  | 'SUBJECT_CONVERT_RANK_III';

export interface EvaluationResult {
  code: EvaluationCode;
  statusTone: 'safe' | 'success' | 'warning' | 'alert';
  statusLabel: string;
  headline: string;
  summary: string;
  legalBasis: string;
  isSubjectToReview: boolean;
  targetRankCode: string;
  targetRankTitle: string;
  checklistPassed: { label: string; passed: boolean; note: string }[];
  actionSteps: string[];
}

export interface RankTable {
  rank: 'I' | 'II' | 'III';
  title: string;
  code: string;
  oldCode: string;
  scaleType: SalaryScaleType;
  groupLabel: string;
  steps: number[];
}

export interface LevelConfig {
  id: EducationLevel;
  label: string;
  shortLabel: string;
  teacherTitle: string;
  groupCodeRecruited: string;
  groupCodeUpgraded: string;
  requiresNineYearsBhxh: boolean;
  defaultAllowancePct: number;
  allowancePresets: { value: number; label: string }[];
  rankIVHint: string;
  evidenceHint: string;
  tables: Record<'I' | 'II' | 'III', RankTable>;
}

const STEPS_A0 = [2.10, 2.41, 2.72, 3.03, 3.34, 3.65, 3.96, 4.27, 4.58, 4.89];
const STEPS_A1 = [2.34, 2.67, 3.00, 3.33, 3.66, 3.99, 4.32, 4.65, 4.98];
const STEPS_A2_2 = [4.00, 4.34, 4.68, 5.02, 5.36, 5.70, 6.04, 6.38];
const STEPS_A2_1 = [4.40, 4.74, 5.08, 5.42, 5.76, 6.10, 6.44, 6.78];

export const SALARY_SCALE_STEPS: Record<SalaryScaleType, number[]> = {
  A0: STEPS_A0,
  A1: STEPS_A1,
  'A2.2': STEPS_A2_2,
  'A2.1': STEPS_A2_1,
};

export const BASE_SALARY_PRESETS = [
  {
    value: 2_530_000,
    label: '2.530.000 đ/tháng',
    note: 'Áp dụng từ 01/07/2026 (NĐ 161/2026/NĐ-CP)',
  },
  {
    value: 2_340_000,
    label: '2.340.000 đ/tháng',
    note: 'Mức cũ trước 01/07/2026 (để đối chiếu)',
  },
];

export const LEVEL_CONFIGS: Record<EducationLevel, LevelConfig> = {
  mam_non: {
    id: 'mam_non',
    label: 'Giáo viên Mầm non',
    shortLabel: 'Mầm non',
    teacherTitle: 'Giáo viên mầm non',
    groupCodeRecruited: 'A1',
    groupCodeUpgraded: 'A2',
    requiresNineYearsBhxh: false,
    defaultAllowancePct: 45,
    allowancePresets: [
      { value: 45, label: '45% — Vùng bình thường (NĐ 182/2026)' },
      { value: 60, label: '60% — Xã KV I, KV II miền núi, hải đảo, biên giới' },
      { value: 80, label: '80% — Vùng kinh tế - xã hội đặc biệt khó khăn' },
    ],
    rankIVHint: 'Mã cũ V.07.02.06 · Chưa chuyển sang V.07.02.26',
    evidenceHint:
      'Dạy minh họa chuyên đề, báo cáo chuyên đề, hướng dẫn đồng nghiệp, sáng kiến, đồ dùng dạy học hoặc giấy khen cấp trường trở lên.',
    tables: {
      III: {
        rank: 'III',
        title: 'Giáo viên mầm non hạng III',
        code: 'V.07.02.26',
        oldCode: 'V.07.02.05',
        scaleType: 'A0',
        groupLabel: 'Viên chức loại A0',
        steps: STEPS_A0,
      },
      II: {
        rank: 'II',
        title: 'Giáo viên mầm non hạng II',
        code: 'V.07.02.25',
        oldCode: 'V.07.02.04',
        scaleType: 'A1',
        groupLabel: 'Viên chức loại A1',
        steps: STEPS_A1,
      },
      I: {
        rank: 'I',
        title: 'Giáo viên mầm non hạng I',
        code: 'V.07.02.24',
        oldCode: 'V.07.02.03',
        scaleType: 'A2.2',
        groupLabel: 'Viên chức loại A2 (nhóm A2.2)',
        steps: STEPS_A2_2,
      },
    },
  },
  tieu_hoc: {
    id: 'tieu_hoc',
    label: 'Giáo viên Tiểu học',
    shortLabel: 'Tiểu học',
    teacherTitle: 'Giáo viên tiểu học',
    groupCodeRecruited: 'A3',
    groupCodeUpgraded: 'A4',
    requiresNineYearsBhxh: true,
    defaultAllowancePct: 45,
    allowancePresets: [
      { value: 45, label: '45% — Vùng bình thường (NĐ 182/2026)' },
      { value: 60, label: '60% — Xã KV I, KV II miền núi, hải đảo, biên giới' },
      { value: 80, label: '80% — Vùng kinh tế - xã hội đặc biệt khó khăn' },
    ],
    rankIVHint: 'Mã cũ V.07.03.09 · Chưa chuyển sang V.07.03.29',
    evidenceHint:
      'Tham gia đánh giá/xét duyệt NCKH sư phạm ứng dụng hoặc làm BGK hội thi GVDG, GVCNG, TPT Đội giỏi từ cấp trường trở lên trong 2 năm 2024–2026.',
    tables: {
      III: {
        rank: 'III',
        title: 'Giáo viên tiểu học hạng III',
        code: 'V.07.03.29',
        oldCode: 'V.07.03.08',
        scaleType: 'A1',
        groupLabel: 'Viên chức loại A1',
        steps: STEPS_A1,
      },
      II: {
        rank: 'II',
        title: 'Giáo viên tiểu học hạng II',
        code: 'V.07.03.28',
        oldCode: 'V.07.03.07',
        scaleType: 'A2.2',
        groupLabel: 'Viên chức loại A2 (nhóm A2.2)',
        steps: STEPS_A2_2,
      },
      I: {
        rank: 'I',
        title: 'Giáo viên tiểu học hạng I',
        code: 'V.07.03.27',
        oldCode: 'V.07.03.06',
        scaleType: 'A2.1',
        groupLabel: 'Viên chức loại A2 (nhóm A2.1)',
        steps: STEPS_A2_1,
      },
    },
  },
  thcs: {
    id: 'thcs',
    label: 'Giáo viên Trung học cơ sở',
    shortLabel: 'THCS',
    teacherTitle: 'Giáo viên THCS',
    groupCodeRecruited: 'A5',
    groupCodeUpgraded: 'A5 (tương đương)',
    requiresNineYearsBhxh: true,
    defaultAllowancePct: 40,
    allowancePresets: [
      { value: 40, label: '40% — Vùng bình thường (NĐ 182/2026)' },
      { value: 45, label: '45% — Xã KV I, KV II miền núi, hải đảo, biên giới' },
      { value: 80, label: '80% — Vùng kinh tế - xã hội đặc biệt khó khăn' },
    ],
    rankIVHint: 'Mã ngạch cũ trước 2021 · Chưa chuyển sang V.07.04.32',
    evidenceHint:
      'Làm báo cáo viên, dạy minh họa lớp bồi dưỡng GV; dạy thử nghiệm mô hình/phương pháp mới; ra đề thi hoặc hướng dẫn NCKH từ cấp trường trở lên trong 2 năm 2024–2026.',
    tables: {
      III: {
        rank: 'III',
        title: 'Giáo viên THCS hạng III',
        code: 'V.07.04.32',
        oldCode: 'V.07.04.12',
        scaleType: 'A1',
        groupLabel: 'Viên chức loại A1',
        steps: STEPS_A1,
      },
      II: {
        rank: 'II',
        title: 'Giáo viên THCS hạng II',
        code: 'V.07.04.31',
        oldCode: 'V.07.04.11',
        scaleType: 'A2.2',
        groupLabel: 'Viên chức loại A2 (nhóm A2.2)',
        steps: STEPS_A2_2,
      },
      I: {
        rank: 'I',
        title: 'Giáo viên THCS hạng I',
        code: 'V.07.04.30',
        oldCode: 'V.07.04.10',
        scaleType: 'A2.1',
        groupLabel: 'Viên chức loại A2 (nhóm A2.1)',
        steps: STEPS_A2_1,
      },
    },
  },
};

export interface SalaryBreakdown {
  scaleType: SalaryScaleType;
  stepNumber: number;
  coefficient: number;
  retentionCoeff: number;
  effectiveCoeff: number;
  basePay: number;
  retentionPay: number;
  preferentialAllowance: number;
  seniorityAllowance: number;
  totalGross: number;
}

export function calculateSalaryBreakdownByScale(
  scaleType: SalaryScaleType,
  stepIndex: number,
  baseSalary: number,
  preferentialAllowancePct: number,
  seniorityPct: number,
  retentionCoeff = 0
): SalaryBreakdown {
  const steps = SALARY_SCALE_STEPS[scaleType];
  const safeIndex = Math.max(0, Math.min(stepIndex, steps.length - 1));
  const coefficient = steps[safeIndex];
  const effectiveCoeff = Number((coefficient + retentionCoeff).toFixed(2));
  const basePay = Math.round(coefficient * baseSalary);
  const retentionPay = Math.round(retentionCoeff * baseSalary);
  const salaryForAllowances = basePay + retentionPay;
  const preferentialAllowance = Math.round(
    (salaryForAllowances * preferentialAllowancePct) / 100
  );
  const seniorityAllowance = Math.round((salaryForAllowances * seniorityPct) / 100);
  const totalGross =
    basePay + retentionPay + preferentialAllowance + seniorityAllowance;

  return {
    scaleType,
    stepNumber: safeIndex + 1,
    coefficient,
    retentionCoeff: Number(retentionCoeff.toFixed(2)),
    effectiveCoeff,
    basePay,
    retentionPay,
    preferentialAllowance,
    seniorityAllowance,
    totalGross,
  };
}

export interface RankReviewSalarySimulation {
  mode: 'mam_non_retention' | 'tieu_hoc_thcs_mapping';
  currentRankII: SalaryBreakdown;
  ifKeepRankII: SalaryBreakdown; // Với MN: giữ nguyên A1; Với TH/THCS: chuyển sang A2.2 nếu đang A1 (tăng lương) hoặc giữ A2.2
  ifConvertRankIII: SalaryBreakdown; // Với MN: xếp A0 + hệ số bảo lưu; Với TH/THCS: xếp Hạng III A1 giữ nguyên hệ số
  nextStepNote: string;
  keepDiff: number;
  convertDiff: number;
}

export function simulateRankReviewSalary(
  input: DiagnosticInput
): RankReviewSalarySimulation {
  const {
    level,
    currentSalaryScaleForRankII,
    currentStepIndex,
    baseSalary,
    preferentialAllowancePct,
    seniorityPct,
  } = input;

  if (level === 'mam_non') {
    const safeIdx = Math.max(0, Math.min(currentStepIndex, STEPS_A1.length - 1));
    const currentRankII = calculateSalaryBreakdownByScale(
      'A1',
      safeIdx,
      baseSalary,
      preferentialAllowancePct,
      seniorityPct,
      0
    );

    let targetA0Index = 0;
    for (let i = 0; i < STEPS_A0.length; i++) {
      if (STEPS_A0[i] <= currentRankII.coefficient + 0.0001) {
        targetA0Index = i;
      }
    }
    const retentionCoeff = Math.max(
      0,
      Number((currentRankII.coefficient - STEPS_A0[targetA0Index]).toFixed(2))
    );
    const ifConvertRankIII = calculateSalaryBreakdownByScale(
      'A0',
      targetA0Index,
      baseSalary,
      preferentialAllowancePct,
      seniorityPct,
      retentionCoeff
    );

    const nextA0 =
      targetA0Index + 1 < STEPS_A0.length
        ? `Kỳ nâng bậc lần sau ở Hạng III (A0) lên Bậc ${targetA0Index + 2} (hệ số ${formatCoeff(STEPS_A0[targetA0Index + 1])}), hệ số bảo lưu giảm tương ứng khi vượt mức đang hưởng.`
        : 'Đã ở bậc cuối bảng lương A0; tiếp tục xét phụ cấp thâm niên vượt khung theo quy định.';

    return {
      mode: 'mam_non_retention',
      currentRankII,
      ifKeepRankII: currentRankII,
      ifConvertRankIII,
      nextStepNote: nextA0,
      keepDiff: 0,
      convertDiff: ifConvertRankIII.totalGross - currentRankII.totalGross,
    };
  }

  // Tiểu học & THCS
  const currentScale: SalaryScaleType =
    currentSalaryScaleForRankII === 'A2.2' ? 'A2.2' : 'A1';
  const currentSteps = SALARY_SCALE_STEPS[currentScale];
  const safeIdx = Math.max(0, Math.min(currentStepIndex, currentSteps.length - 1));

  const currentRankII = calculateSalaryBreakdownByScale(
    currentScale,
    safeIdx,
    baseSalary,
    preferentialAllowancePct,
    seniorityPct,
    0
  );

  // Phương án giữ / bổ nhiệm Hạng II mới (V.07.03.28 / V.07.04.31 -> Loại A2.2: 4,00 - 6,38)
  let targetA22Idx = 0;
  for (let i = 0; i < STEPS_A2_2.length; i++) {
    if (STEPS_A2_2[i] >= currentRankII.coefficient - 0.0001) {
      targetA22Idx = i;
      break;
    }
    targetA22Idx = STEPS_A2_2.length - 1;
  }
  const ifKeepRankII = calculateSalaryBreakdownByScale(
    'A2.2',
    currentScale === 'A2.2' ? safeIdx : targetA22Idx,
    baseSalary,
    preferentialAllowancePct,
    seniorityPct,
    0
  );

  // Phương án xếp xuống Hạng III mới (V.07.03.29 / V.07.04.32 -> Loại A1: 2,34 - 4,98)
  let ifConvertRankIII: SalaryBreakdown;
  if (currentScale === 'A1') {
    ifConvertRankIII = calculateSalaryBreakdownByScale(
      'A1',
      safeIdx,
      baseSalary,
      preferentialAllowancePct,
      seniorityPct,
      0
    );
  } else {
    // Trường hợp hiếm đang ở A2.2 mà phải về A1 -> xếp bậc gần nhất + bảo lưu
    let targetA1Idx = 0;
    for (let i = 0; i < STEPS_A1.length; i++) {
      if (STEPS_A1[i] <= currentRankII.coefficient + 0.0001) {
        targetA1Idx = i;
      }
    }
    const retention = Math.max(
      0,
      Number((currentRankII.coefficient - STEPS_A1[targetA1Idx]).toFixed(2))
    );
    ifConvertRankIII = calculateSalaryBreakdownByScale(
      'A1',
      targetA1Idx,
      baseSalary,
      preferentialAllowancePct,
      seniorityPct,
      retention
    );
  }

  const nextStepNote =
    currentScale === 'A1'
      ? `Nếu giữ Hạng II mới (A2.2), thầy/cô được chuyển từ hệ số ${formatCoeff(currentRankII.coefficient)} (A1) lên Bậc ${ifKeepRankII.stepNumber} A2.2 (${formatCoeff(ifKeepRankII.coefficient)}). Nếu xếp Hạng III mới (A1), giữ nguyên 100% bậc ${currentRankII.stepNumber} (${formatCoeff(currentRankII.coefficient)}) và bảo lưu thời gian nâng bậc lần sau.`
      : 'Đang hưởng bảng A2.2; nếu chuyển Hạng III (A1) vẫn bảo lưu phần hệ số chênh lệch để tổng lương không giảm.';

  return {
    mode: 'tieu_hoc_thcs_mapping',
    currentRankII,
    ifKeepRankII,
    ifConvertRankIII,
    nextStepNote,
    keepDiff: ifKeepRankII.totalGross - currentRankII.totalGross,
    convertDiff: ifConvertRankIII.totalGross - currentRankII.totalGross,
  };
}

export function evaluateEligibility(input: DiagnosticInput): EvaluationResult {
  const cfg = LEVEL_CONFIGS[input.level];
  const tIII = cfg.tables.III;
  const tII = cfg.tables.II;
  const tI = cfg.tables.I;

  if (input.currentRank === 'III') {
    return {
      code: 'NOT_SUBJECT_OTHER_RANK',
      statusTone: 'safe',
      statusLabel: `Không thuộc diện xét lại hạng · ${cfg.shortLabel}`,
      headline: `Thầy/Cô đang giữ ${tIII.title} — không thuộc diện phải xét lại hạng`,
      summary: `Khoản 6 Điều 15 Thông tư 31/2026/TT-BGDĐT (bổ sung bởi Thông tư 93/2026/TT-BGDĐT) chỉ áp dụng rà soát với giáo viên từng được bổ nhiệm thẳng vào hạng cao (Hạng II cũ ${tII.oldCode}) giai đoạn 03/11/2015 – 20/03/2021 mà chưa qua thi/xét thăng hạng.`,
      legalBasis:
        'Khoản 6 Điều 15 Thông tư 31/2026 (sửa đổi bởi Thông tư 93/2026/TT-BGDĐT) · Thông tư 13/2024/TT-BGDĐT',
      isSubjectToReview: false,
      targetRankCode: tIII.code,
      targetRankTitle: `${tIII.title} (giữ ổn định)`,
      checklistPassed: [
        {
          label: 'Đối tượng rà soát theo Thông tư 93/2026',
          passed: true,
          note: `${cfg.teacherTitle} Hạng III giữ nguyên chức danh hiện tại, không bị xem xét hạ hạng.`,
        },
        {
          label: 'Lộ trình thăng Hạng II (nếu có nhu cầu)',
          passed: true,
          note: `Tham gia xét thăng hạng của địa phương theo Thông tư 13/2024/TT-BGDĐT (đủ 09 năm giữ Hạng III, 02 năm liền kề HTTNV+, đạt chuẩn trình độ).`,
        },
      ],
      actionSteps: [
        'Không cần nộp hồ sơ rà soát xét lại hạng theo Thông tư 93/2026 trước 31/12/2026.',
        `Kiểm tra quyết định lương gần nhất đã cập nhật mã số mới ${tIII.code} (${tIII.groupLabel}) hay chưa.`,
        'Nếu đủ 09 năm giữ Hạng III và đáp ứng tiêu chuẩn Thông tư 13/2024, theo dõi thông báo xét thăng hạng Hạng II của Sở/Phòng GD&ĐT.',
      ],
    };
  }

  if (input.currentRank === 'I') {
    return {
      code: 'NOT_SUBJECT_OTHER_RANK',
      statusTone: 'safe',
      statusLabel: `Không thuộc diện xét lại hạng · ${cfg.shortLabel}`,
      headline: `Thầy/Cô đang giữ ${tI.title} — giữ ổn định mã số ${tI.code}`,
      summary: `Giáo viên đã được bổ nhiệm hợp lệ vào chức danh ${tI.title} (${tI.code}) không thuộc nhóm bổ nhiệm thẳng Hạng II giai đoạn 2015–2021 phải rà soát theo Khoản 6 Điều 15.`,
      legalBasis: 'Thông tư 31/2026/TT-BGDĐT · Thông tư 93/2026/TT-BGDĐT',
      isSubjectToReview: false,
      targetRankCode: tI.code,
      targetRankTitle: `${tI.title} (giữ ổn định)`,
      checklistPassed: [
        {
          label: 'Trạng thái chức danh nghề nghiệp',
          passed: true,
          note: `Hạng I (${tI.code}), hưởng bảng lương ${tI.groupLabel}.`,
        },
      ],
      actionSteps: [
        'Đối chiếu quyết định bổ nhiệm gần nhất với bộ phận Tổ chức nhà trường để xác nhận đúng mã số.',
        'Có thể tham gia Hội đồng tư vấn tại trường hỗ trợ rà soát hồ sơ cho đồng nghiệp thuộc diện Thông tư 93.',
      ],
    };
  }

  if (input.currentRank === 'IV_OLD') {
    return {
      code: 'NOT_SUBJECT_OTHER_RANK',
      statusTone: 'warning',
      statusLabel: `Cần rà soát chuẩn hóa mã cũ · ${cfg.shortLabel}`,
      headline: `Hồ sơ vẫn ghi mã cũ (${cfg.rankIVHint.split('·')[0].trim()}) — cần chuyển xếp sang mã mới ${tIII.code}`,
      summary: `Hệ thống chức danh nghề nghiệp hiện hành chỉ còn 3 hạng (III, II, I). Thầy/Cô không thuộc diện xét lại Hạng II theo Thông tư 93 nhưng cần phối hợp với nhà trường rà soát chuyển xếp sang ${tIII.title} (${tIII.code}) khi đạt chuẩn trình độ đào tạo.`,
      legalBasis: 'Thông tư 08/2023/TT-BGDĐT · Thông tư 31/2026/TT-BGDĐT',
      isSubjectToReview: false,
      targetRankCode: tIII.code,
      targetRankTitle: `Chuẩn hóa sang ${tIII.title}`,
      checklistPassed: [
        {
          label: 'Diện rà soát Hạng II Thông tư 93',
          passed: true,
          note: 'Không thuộc nhóm bổ nhiệm thẳng Hạng II giai đoạn 03/11/2015 – 20/03/2021.',
        },
        {
          label: 'Chuẩn hóa mã số chức danh',
          passed: input.hasBachelorDegree,
          note: input.hasBachelorDegree
            ? `Đã có bằng Đại học — liên hệ Phòng Văn hóa - Xã hội phường Buôn Hồ / BGH để chuyển xếp sang mã ${tIII.code}.`
            : 'Tiếp tục hưởng lương hiện hành theo lộ trình nâng chuẩn đào tạo.',
        },
      ],
      actionSteps: [
        `Kiểm tra lại quyết định lương mới nhất đã chuyển sang mã ${tIII.code} chưa.`,
        'Nộp bản sao bằng Đại học (nếu đã hoàn thành nâng chuẩn) cho bộ phận Tổ chức nhà trường.',
      ],
    };
  }

  // currentRank === 'II'
  if (input.appointmentPath === 'passed_promotion_exam') {
    return {
      code: 'NOT_SUBJECT_PROMOTED',
      statusTone: 'safe',
      statusLabel: `Không thuộc diện xét lại · ${cfg.shortLabel}`,
      headline: `Đã trúng tuyển kỳ thi / xét thăng hạng — giữ nguyên ${tII.title}`,
      summary: `Vì thầy/cô lên Hạng II thông qua kỳ thi hoặc kỳ xét thăng hạng chính thức do cấp có thẩm quyền tổ chức, hồ sơ không thuộc diện phải xét lại theo Khoản 6 Điều 15 Thông tư 93/2026/TT-BGDĐT.`,
      legalBasis:
        'Khoản 6 Điều 15 Thông tư 31/2026 (bổ sung bởi Thông tư 93/2026/TT-BGDĐT)',
      isSubjectToReview: false,
      targetRankCode: tII.code,
      targetRankTitle: `${tII.title} (giữ nguyên)`,
      checklistPassed: [
        {
          label: 'Hình thức bổ nhiệm Hạng II',
          passed: true,
          note: 'Đã trúng tuyển kỳ thi hoặc xét thăng hạng hợp lệ.',
        },
      ],
      actionSteps: [
        'Chuẩn bị bản sao Quyết định công nhận trúng tuyển thi/xét thăng hạng Hạng II để Ban Giám hiệu ghi chú phân loại khi rà soát chung.',
        `Tiếp tục hưởng nguyên mã số ${tII.code} và bậc lương hiện hành.`,
      ],
    };
  }

  if (input.appointmentPath === 'talent_policy') {
    return {
      code: 'NOT_SUBJECT_TALENT',
      statusTone: 'safe',
      statusLabel: `Diện loại trừ · Không xét lại (${cfg.shortLabel})`,
      headline: `Bổ nhiệm theo chính sách thu hút nhân tài — được loại trừ khỏi diện xét lại`,
      summary: `Thông tư 93/2026/TT-BGDĐT quy định không áp dụng cơ chế xét lại hạng đối với trường hợp được bổ nhiệm hạng cao khi tuyển dụng/tiếp nhận theo chính sách thu hút nhân tài, sinh viên tốt nghiệp xuất sắc hoặc cán bộ khoa học trẻ.`,
      legalBasis:
        'Khoản 6 Điều 15 Thông tư 31/2026 (bổ sung bởi Thông tư 93/2026/TT-BGDĐT)',
      isSubjectToReview: false,
      targetRankCode: tII.code,
      targetRankTitle: `${tII.title} (diện loại trừ)`,
      checklistPassed: [
        {
          label: 'Diện chính sách thu hút / SV xuất sắc',
          passed: true,
          note: 'Không thuộc đối tượng phải rà soát bổ nhiệm lại hạng theo Thông tư 93.',
        },
      ],
      actionSteps: [
        'Nộp bản sao quyết định tuyển dụng theo chính sách thu hút cho Ban Giám hiệu để ghi nhận vào biên bản rà soát của đơn vị.',
        `Tiếp tục giữ nguyên chức danh ${tII.title} (${tII.code}).`,
      ],
    };
  }

  if (input.appointmentPeriod !== 'in_window_2015_2021') {
    const isBefore = input.appointmentPeriod === 'before_2015';
    return {
      code: 'NOT_SUBJECT_OUTSIDE_WINDOW',
      statusTone: 'safe',
      statusLabel: `Ngoài mốc 03/11/2015 – 20/03/2021 · ${cfg.shortLabel}`,
      headline: isBefore
        ? 'Quyết định bổ nhiệm trước ngày 03/11/2015 — ngoài khung rà soát TT 93'
        : 'Quyết định bổ nhiệm sau ngày 20/03/2021 — ngoài khung rà soát TT 93',
      summary: isBefore
        ? 'Khoản 6 Điều 15 chỉ áp dụng với các quyết định bổ nhiệm vào hạng cao phát sinh từ 03/11/2015 đến 20/03/2021. Lưu ý: nếu tuyển dụng trước 03/11/2015 nhưng quyết định hết tập sự và bổ nhiệm chính thức rơi vào giai đoạn 03/11/2015 – 20/03/2021 thì vẫn thuộc diện rà soát.'
        : 'Khung thời gian rà soát chuyển tiếp của Thông tư 93/2026 tính từ 03/11/2015 đến 20/03/2021. Hãy đối chiếu lại ngày hiệu lực trên quyết định bổ nhiệm Hạng II đầu tiên của thầy/cô.',
      legalBasis:
        'Khoản 6 Điều 15 Thông tư 31/2026 (bổ sung bởi Thông tư 93/2026/TT-BGDĐT)',
      isSubjectToReview: false,
      targetRankCode: tII.code,
      targetRankTitle: `${tII.title} (đối chiếu ngày hết tập sự)`,
      checklistPassed: [
        {
          label: 'Mốc thời gian bổ nhiệm Hạng II',
          passed: true,
          note: isBefore
            ? 'Trước 03/11/2015 (kiểm tra lại ngày quyết định hết tập sự).'
            : 'Sau 20/03/2021 (ngoài khung 03/11/2015 – 20/03/2021).',
        },
      ],
      actionSteps: [
        'Mở lại Quyết định tuyển dụng và Quyết định công nhận hết tập sự đầu tiên.',
        'Nếu ngày hết tập sự nằm từ 03/11/2015 đến 20/03/2021, chọn lại đúng mốc thời gian ở Bước 2 để kiểm tra điều kiện giữ Hạng II.',
      ],
    };
  }

  // Thuộc diện rà soát Khoản 6 Điều 15 (a1, a2, a3, a4, a5)
  const groupCode =
    input.appointmentPath === 'direct_recruited_degree'
      ? cfg.groupCodeRecruited
      : cfg.groupCodeUpgraded;
  const caseLabel =
    input.appointmentPath === 'direct_recruited_degree'
      ? `Trường hợp ${groupCode} (tuyển dụng bằng ĐH, bổ nhiệm thẳng Hạng II mã cũ ${tII.oldCode})`
      : `Trường hợp ${groupCode} (nâng bằng ĐH từ Hạng III/IV, bổ nhiệm thẳng Hạng II mã cũ ${tII.oldCode})`;

  const checklist: { label: string; passed: boolean; note: string }[] = [
    {
      label: `Chuẩn trình độ đào tạo (Bằng Cử nhân / ĐH ngành ${cfg.shortLabel} trở lên)`,
      passed: input.hasBachelorDegree,
      note: input.hasBachelorDegree
        ? `Đạt chuẩn bằng Cử nhân chuyên ngành sư phạm ${cfg.shortLabel} (hoặc chuyên ngành phù hợp + NVSP).`
        : `Chưa đáp ứng bằng Đại học trở lên theo chuẩn ${tII.title}.`,
    },
  ];

  if (cfg.requiresNineYearsBhxh) {
    checklist.push({
      label: 'Thâm niên từ đủ 09 năm giảng dạy có đóng BHXH bắt buộc',
      passed: input.hasNineYearsBhxh,
      note: input.hasNineYearsBhxh
        ? 'Đã đủ từ 09 năm giảng dạy đóng BHXH bắt buộc (không tính thời gian tập sự/thử việc; gồm cả thời gian hợp đồng đóng BHXH cùng chuyên môn).'
        : `Chưa đủ 09 năm giảng dạy có đóng BHXH bắt buộc — chưa đủ điều kiện bổ nhiệm sang Hạng II mới (${tII.code} · A2.2).`,
    });
  }

  checklist.push(
    {
      label: 'Xếp loại chất lượng 02 năm học liền kề (2024–2025 & 2025–2026)',
      passed: input.qualityTwoYears === 'good_both',
      note:
        input.qualityTwoYears === 'good_both'
          ? 'Đạt mức Hoàn thành tốt nhiệm vụ trở lên ở cả 02 năm học liền kề.'
          : 'Có ít nhất 01 năm trong 02 năm học 2024–2025, 2025–2026 dưới mức Hoàn thành tốt nhiệm vụ.',
    },
    {
      label: `Minh chứng thực hiện nhiệm vụ chuyên môn ${cfg.shortLabel} Hạng II`,
      passed: input.evidenceStatus === 'ready',
      note:
        input.evidenceStatus === 'ready'
          ? `Đã có minh chứng hợp lệ theo Công văn 8830 (${cfg.evidenceHint})`
          : input.evidenceStatus === 'partial'
            ? `Đã có hoạt động chuyên môn nhưng cần bổ sung văn bản xác nhận / quyết định phân công (${cfg.evidenceHint})`
            : `Chưa tập hợp minh chứng nhiệm vụ Hạng II (${cfg.evidenceHint})`,
    },
    {
      label: 'Phẩm chất đạo đức & kỷ luật viên chức',
      passed: input.noDiscipline,
      note: input.noDiscipline
        ? 'Không đang trong thời hạn xử lý kỷ luật.'
        : 'Đang trong thời hạn thi hành quyết định kỷ luật.',
    }
  );

  const coreRequirementsMet =
    input.hasBachelorDegree &&
    (!cfg.requiresNineYearsBhxh || input.hasNineYearsBhxh) &&
    input.qualityTwoYears === 'good_both' &&
    input.noDiscipline;

  if (coreRequirementsMet && input.evidenceStatus === 'ready') {
    const salaryNote =
      input.level === 'mam_non'
        ? `Giữ nguyên bậc lương loại A1 hiện hưởng và bảo lưu mốc nâng bậc lần sau.`
        : input.currentSalaryScaleForRankII === 'A1'
          ? `Khi bổ nhiệm vào ${tII.title} (${tII.code}), thầy/cô được chuyển xếp từ bảng A1 sang bảng lương loại A2.2 (4,00 – 6,38) và truy lĩnh chênh lệch nếu trước đây bị vướng cơ cấu.`
          : `Tiếp tục giữ ổn định bảng lương loại A2.2 (${tII.code}).`;

    return {
      code: 'SUBJECT_KEEP_RANK_II',
      statusTone: 'success',
      statusLabel: `Thuộc diện rà soát (${groupCode}) · Đủ điều kiện giữ Hạng II`,
      headline: `Thầy/Cô đủ điều kiện bổ nhiệm lại và giữ ${tII.title} (${tII.code})`,
      summary: `Hồ sơ thuộc ${caseLabel}, đáp ứng đầy đủ các tiêu chuẩn giữ hạng theo Thông tư 93/2026/TT-BGDĐT và Công văn 8830. Việc bổ nhiệm lại KHÔNG phụ thuộc vào tỷ lệ cơ cấu hạng tại trường và KHÔNG yêu cầu chứng chỉ bồi dưỡng chuẩn nghề nghiệp.`,
      legalBasis: `Khoản 6 Điều 15 Thông tư 31/2026 (TT 93/2026/TT-BGDĐT) · Công văn 8830/BGDĐT-NGCBQLGD`,
      isSubjectToReview: true,
      targetRankCode: tII.code,
      targetRankTitle: `${tII.title} (${tII.groupLabel})`,
      checklistPassed: checklist,
      actionSteps: [
        'Tập hợp bộ hồ sơ 04 nhóm minh chứng (xem tab Hồ sơ minh chứng) nộp Hội đồng tư vấn nhà trường trước 31/12/2026.',
        'Không cần nộp chứng chỉ bồi dưỡng chức danh nghề nghiệp vì Công văn 8830 đã miễn yêu cầu này.',
        salaryNote,
      ],
    };
  }

  if (coreRequirementsMet && input.evidenceStatus !== 'ready') {
    return {
      code: 'SUBJECT_NEEDS_EVIDENCE',
      statusTone: 'warning',
      statusLabel: `Thuộc diện rà soát (${groupCode}) · Cần bổ sung minh chứng`,
      headline: `Đạt các tiêu chí nền tảng — cần bổ sung minh chứng nhiệm vụ Hạng II trước 31/12/2026`,
      summary: `Hồ sơ thuộc ${caseLabel}. Thầy/Cô đã đạt chuẩn bằng Đại học${cfg.requiresNineYearsBhxh ? ', đủ 09 năm giảng dạy đóng BHXH bắt buộc' : ''}, 2 năm 2024–2026 đạt HTTNV+ và không kỷ luật. Khâu quyết định để giữ ${tII.title} (${tII.code}) là hoàn thiện minh chứng nhiệm vụ chuyên môn nộp Hội đồng tư vấn.`,
      legalBasis:
        'Thông tư 93/2026/TT-BGDĐT · Công văn 8830/BGDĐT-NGCBQLGD (07/12/2026)',
      isSubjectToReview: true,
      targetRankCode: tII.code,
      targetRankTitle: `${tII.title} (khi đủ minh chứng kịp hạn)`,
      checklistPassed: checklist,
      actionSteps: [
        `Tập hợp minh chứng đúng trọng tâm cấp ${cfg.shortLabel}: ${cfg.evidenceHint}`,
        'Xin xác nhận của Hiệu trưởng / Tổ chuyên môn về các nhiệm vụ đã thực hiện trong 2 năm học 2024–2025 và 2025–2026.',
        `Nộp Hội đồng tư vấn nhà trường trước 31/12/2026 để giữ Hạng II (${tII.code}).`,
      ],
    };
  }

  const convertSalarySummary =
    input.level === 'mam_non'
      ? `Chuyển sang ${tIII.title} (${tIII.code} · Loại A0), thầy/cô được xếp vào bậc A0 gần nhất và hưởng thêm hệ số chênh lệch bảo lưu để tổng lương giữ nguyên 100%, không bị giảm lương và không truy thu.`
      : `Chuyển sang ${tIII.title} (${tIII.code} · Loại A1), thầy/cô giữ nguyên 100% bậc và hệ số lương loại A1 đang hưởng và được bảo lưu thời gian xét nâng bậc lương lần sau — hoàn toàn không bị giảm lương.`;

  return {
    code: 'SUBJECT_CONVERT_RANK_III',
    statusTone: 'alert',
    statusLabel: `Thuộc diện rà soát (${groupCode}) · Dự kiến xếp ${tIII.title}`,
    headline: `Chưa đủ điều kiện giữ Hạng II — xếp ${tIII.title} (${tIII.code}) và BẢO LƯU nguyên lương`,
    summary: `Hồ sơ thuộc ${caseLabel}, hiện có điều kiện nền tảng chưa đáp ứng (ví dụ ${cfg.requiresNineYearsBhxh && !input.hasNineYearsBhxh ? 'chưa đủ 09 năm đóng BHXH bắt buộc không kể tập sự, ' : ''}xếp loại 2 năm học hoặc văn bằng). ${convertSalarySummary}`,
    legalBasis:
      'Khoản 6 Điều 15 Thông tư 31/2026 (TT 93/2026/TT-BGDĐT) · Nguyên tắc bảo lưu lương viên chức',
    isSubjectToReview: true,
    targetRankCode: tIII.code,
    targetRankTitle: `${tIII.title} (${tIII.groupLabel} · Không giảm lương)`,
    checklistPassed: checklist,
    actionSteps: [
      'Mở tab “Tính & bảo lưu lương” để đối chiếu chính xác bậc lương, hệ số bảo lưu và mốc nâng bậc lần sau.',
      cfg.requiresNineYearsBhxh && !input.hasNineYearsBhxh
        ? 'Kiểm tra lại sổ BHXH (gồm cả thời gian hợp đồng lao động có đóng BHXH bắt buộc ở cấp học/môn học tương đương, không tính tập sự) để tránh tính thiếu thâm niên.'
        : 'Kiểm tra lại phiếu đánh giá viên chức 2 năm 2024–2025, 2025–2026 tại bộ phận Tổ chức nhà trường.',
      'Hoàn tất thủ tục trước 31/12/2026; khi đủ điều kiện trong các năm tới vẫn có thể xét thăng hạng lên Hạng II theo Thông tư 13/2024/TT-BGDĐT.',
    ],
  };
}

export interface EvidenceItem {
  id: string;
  title: string;
  detail: string;
  required: boolean;
  levels?: EducationLevel[]; // undefined = áp dụng cho cả 3 cấp
}

export interface EvidenceGroup {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  items: EvidenceItem[];
}

export const EVIDENCE_GROUPS: EvidenceGroup[] = [
  {
    id: 'legal_core',
    number: '01',
    title: 'Hồ sơ pháp lý gốc, Văn bằng & Sổ BHXH',
    subtitle:
      'Xác nhận mốc bổ nhiệm 03/11/2015 – 20/03/2021, chuẩn đào tạo và thâm niên BHXH bắt buộc',
    items: [
      {
        id: 'ev_qd_tuyendung',
        title: 'Quyết định tuyển dụng & Quyết định công nhận hết tập sự',
        detail:
          'Bản sao đối chiếu mốc thời gian bổ nhiệm vào hạng cao (gồm trường hợp tuyển trước 03/11/2015 nhưng hết tập sự sau mốc này).',
        required: true,
      },
      {
        id: 'ev_qd_bonhiem_h2',
        title: 'Quyết định bổ nhiệm chức danh Hạng II cũ hoặc tương đương',
        detail:
          'Mầm non: V.07.02.04 · Tiểu học: V.07.03.07 · THCS: V.07.04.11 (bổ nhiệm thẳng sau tuyển dụng hoặc sau khi có bằng ĐH).',
        required: true,
      },
      {
        id: 'ev_bang_dh',
        title: 'Bằng tốt nghiệp Đại học (Cử nhân) trở lên đúng chuẩn cấp học',
        detail:
          'Hoặc bằng Cử nhân chuyên ngành phù hợp kèm chứng chỉ nghiệp vụ sư phạm theo cấp học.',
        required: true,
      },
      {
        id: 'ev_so_bhxh',
        title: 'Sổ BHXH / Quá trình đóng BHXH bắt buộc (đối với Tiểu học & THCS)',
        detail:
          'Chứng minh đủ 09 năm giảng dạy có đóng BHXH bắt buộc trở lên (tính cả thời gian hợp đồng đóng BHXH cùng chuyên môn; không tính tập sự).',
        required: true,
        levels: ['tieu_hoc', 'thcs'],
      },
      {
        id: 'ev_qd_luong',
        title: 'Quyết định nâng bậc lương gần nhất',
        detail:
          'Làm căn cứ giữ nguyên bậc lương, chuyển xếp sang A2.2 hoặc tính hệ số chênh lệch bảo lưu.',
        required: true,
      },
    ],
  },
  {
    id: 'evaluation_years',
    number: '02',
    title: 'Phiếu đánh giá chất lượng 02 năm học liền kề',
    subtitle:
      'Bắt buộc đạt mức Hoàn thành tốt nhiệm vụ trở lên trong 2 năm học 2024–2025 và 2025–2026',
    items: [
      {
        id: 'ev_dg_2425',
        title: 'Phiếu đánh giá, xếp loại chất lượng viên chức năm học 2024–2025',
        detail: 'Đạt mức "Hoàn thành tốt nhiệm vụ" hoặc "Hoàn thành xuất sắc nhiệm vụ".',
        required: true,
      },
      {
        id: 'ev_dg_2526',
        title: 'Phiếu đánh giá, xếp loại chất lượng viên chức năm học 2025–2026',
        detail: 'Đạt mức "Hoàn thành tốt nhiệm vụ" hoặc "Hoàn thành xuất sắc nhiệm vụ".',
        required: true,
      },
    ],
  },
  {
    id: 'assignments_awards',
    number: '03',
    title: 'Nhóm văn bản phân công & Công nhận nhiệm vụ (Công văn 8830)',
    subtitle:
      'Minh chứng thực hiện nhóm nhiệm vụ chuyên môn Hạng II trong 2 năm học 2024–2025 và 2025–2026',
    items: [
      {
        id: 'ev_phancong_mn',
        title: 'Quyết định phân công dạy minh họa, báo cáo chuyên đề, hướng dẫn đồng nghiệp',
        detail:
          'Hoặc giấy mời, quyết định cử làm giáo viên cốt cán, thành viên hội đồng chuyên môn mầm non.',
        required: true,
        levels: ['mam_non'],
      },
      {
        id: 'ev_phancong_th',
        title: 'Quyết định tham gia xét duyệt NCKH sư phạm ứng dụng hoặc BGK hội thi cấp Tiểu học',
        detail:
          'Làm giám khảo hội thi Giáo viên dạy giỏi, Giáo viên chủ nhiệm lớp giỏi, Tổng phụ trách Đội giỏi từ cấp trường trở lên.',
        required: true,
        levels: ['tieu_hoc'],
      },
      {
        id: 'ev_phancong_thcs',
        title: 'Quyết định làm báo cáo viên, dạy minh họa, dạy thử nghiệm hoặc ra đề/hướng dẫn NCKH THCS',
        detail:
          'Bao gồm bồi dưỡng giáo viên, áp dụng mô hình/phương pháp mới, ra đề thi hoặc hướng dẫn học sinh NCKH từ cấp trường trở lên.',
        required: true,
        levels: ['thcs'],
      },
      {
        id: 'ev_khenthuong',
        title: 'Giấy khen, Bằng khen, Giấy chứng nhận hoặc văn bản công nhận kết quả',
        detail:
          'Giáo viên dạy giỏi, sáng kiến kinh nghiệm, Chiến sĩ thi đua hoặc công nhận hoàn thành nhiệm vụ cấp trường/huyện/tỉnh.',
        required: false,
      },
      {
        id: 'ev_xacnhan_bgh',
        title: 'Văn bản nghiệm thu, nhận xét hoặc xác nhận hoàn thành nhiệm vụ của Hiệu trưởng',
        detail:
          'Xác nhận quá trình thực hiện nhiệm vụ chuyên môn thực tế của thầy/cô tại đơn vị.',
        required: true,
      },
    ],
  },
  {
    id: 'professional_products',
    number: '04',
    title: 'Nhóm sản phẩm chuyên môn đã được phê duyệt',
    subtitle: 'Tài liệu do giáo viên trực tiếp xây dựng, được duyệt và sử dụng thực tế',
    items: [
      {
        id: 'ev_sanpham_chuyenmon',
        title: 'Báo cáo chuyên đề, kế hoạch bài dạy mẫu hoặc tài liệu bồi dưỡng đã phê duyệt',
        detail:
          'Có ký duyệt của Ban Giám hiệu / Tổ chuyên môn và đã triển khai trong sinh hoạt chuyên môn hoặc giảng dạy.',
        required: false,
      },
      {
        id: 'ev_sang_kien_dodung',
        title: 'Hồ sơ sáng kiến, đề tài NCKH sư phạm ứng dụng hoặc sản phẩm dạy học số',
        detail:
          'Kèm biên bản nghiệm thu, đánh giá hiệu quả áp dụng trong phạm vi nhà trường hoặc địa phương.',
        required: false,
      },
    ],
  },
];

export interface FaqItem {
  id: string;
  category: 'doi-tuong' | 'luong-quyen-loi' | 'minh-chung' | 'thoi-han';
  categoryLabel: string;
  question: string;
  answer: string;
  citation: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'doi-tuong',
    categoryLabel: 'Đối tượng 3 cấp học',
    question:
      'Các mã nhóm A1, A2, A3, A4, A5 trong Thông tư 93/2026/TT-BGDĐT áp dụng cho những cấp học nào?',
    answer:
      'Khoản 6 Điều 15 bổ sung bởi Thông tư 93/2026 phân nhóm cụ thể: A1, A2 dành cho giáo viên Mầm non; A3, A4 dành cho giáo viên Tiểu học (từng bổ nhiệm thẳng V.07.03.07); A5 dành cho giáo viên THCS (từng bổ nhiệm thẳng V.07.04.11) trong giai đoạn 03/11/2015 – 20/03/2021 khi chưa qua kỳ thi/xét thăng hạng.',
    citation: 'Khoản 6 Điều 15 Thông tư 31/2026 (TT 93/2026/TT-BGDĐT)',
  },
  {
    id: 'faq-2',
    category: 'doi-tuong',
    categoryLabel: 'Đối tượng 3 cấp học',
    question:
      'Điều kiện giữ Hạng II của giáo viên Tiểu học và THCS khác gì so với giáo viên Mầm non?',
    answer:
      'Giáo viên Tiểu học (giữ Hạng II mới V.07.03.28 - A2.2) và giáo viên THCS (giữ Hạng II mới V.07.04.31 - A2.2) ngoài bằng ĐH và 2 năm 2024–2026 đạt HTTNV+ còn cần đủ từ 09 năm giảng dạy có đóng BHXH bắt buộc trở lên (không tính tập sự) và thực hiện đúng nhóm nhiệm vụ chuyên môn của cấp học đó. Giáo viên Mầm non Hạng II (V.07.02.25 - A1) không vướng trần 09 năm BHXH này khi xét giữ A1.',
    citation: 'Thông tư 93/2026/TT-BGDĐT · Công văn 8830',
  },
  {
    id: 'faq-3',
    category: 'luong-quyen-loi',
    categoryLabel: 'Tiền lương & Bảo lưu',
    question:
      'Nếu không đủ điều kiện giữ Hạng II và phải chuyển xuống Hạng III thì lương của Mầm non, Tiểu học, THCS tính thế nào?',
    answer:
      'Cả 3 cấp học đều KHÔNG bị giảm lương. Với Mầm non (từ A1 sang A0), giáo viên được xếp bậc A0 gần nhất cộng hệ số chênh lệch bảo lưu để tổng lương giữ nguyên 100%. Với Tiểu học và THCS (từ Hạng II cũ đang hưởng A1 chuyển sang Hạng III mới V.07.03.29 / V.07.04.32 cũng thuộc loại A1), giáo viên giữ nguyên 100% bậc và hệ số lương đang hưởng cùng thời gian nâng bậc lần sau.',
    citation: 'Thông tư 93/2026/TT-BGDĐT · Nguyên tắc xếp lương viên chức',
  },
  {
    id: 'faq-4',
    category: 'luong-quyen-loi',
    categoryLabel: 'Tiền lương & Bảo lưu',
    question:
      'Trường hợp giáo viên Tiểu học/THCS trước đây bị xếp nhầm xuống hạng thấp do vướng cơ cấu, nay đủ điều kiện thì có được truy lĩnh không?',
    answer:
      'CÓ. Thông tư 93/2026 nhấn mạnh việc bổ nhiệm lại hạng không phụ thuộc vào tỷ lệ cơ cấu hạng chức danh tại địa phương. Các trường hợp trước đây do vướng cơ cấu mà bị bổ nhiệm ở hạng thấp hơn, nay đủ điều kiện theo quy định mới sẽ được xem xét trả lại đúng hạng và truy lĩnh tiền lương, phụ cấp chênh lệch tương ứng.',
    citation: 'Thông tư 93/2026/TT-BGDĐT · Công văn 8830',
  },
  {
    id: 'faq-5',
    category: 'minh-chung',
    categoryLabel: 'Minh chứng & Chứng chỉ',
    question:
      'Có bắt buộc phải nộp Chứng chỉ bồi dưỡng chuẩn nghề nghiệp khi xét lại hạng theo Thông tư 93 không?',
    answer:
      'KHÔNG bắt buộc. Công văn 8830/BGDĐT-NGCBQLGD ngày 07/12/2026 khẳng định rõ: Thông tư 93/2026/TT-BGDĐT không yêu cầu giáo viên các cấp phải có chứng chỉ bồi dưỡng tiêu chuẩn chức danh nghề nghiệp theo hạng khi xét bổ nhiệm lại hạng.',
    citation: 'Công văn 8830/BGDĐT-NGCBQLGD (07/12/2026)',
  },
  {
    id: 'faq-6',
    category: 'minh-chung',
    categoryLabel: 'Minh chứng & Chứng chỉ',
    question:
      'Thời gian hợp đồng lao động trước khi vào biên chế có được cộng vào 09 năm giảng dạy đóng BHXH bắt buộc cho Tiểu học và THCS không?',
    answer:
      'CÓ, nếu thời gian hợp đồng lao động đó có đóng BHXH bắt buộc ở cấp học/môn học có cùng yêu cầu chuyên môn nghiệp vụ và chưa nhận trợ cấp BHXH một lần. Lưu ý thời gian tập sự, thử việc không được tính vào mốc 09 năm này.',
    citation: 'Thông tư 93/2026/TT-BGDĐT',
  },
  {
    id: 'faq-7',
    category: 'luong-quyen-loi',
    categoryLabel: 'Tiền lương & Bảo lưu',
    question:
      'Mức lương cơ sở và phụ cấp ưu đãi nghề áp dụng cho Mầm non, Tiểu học, THCS năm 2026 là bao nhiêu?',
    answer:
      'Theo Nghị định 161/2026/NĐ-CP (từ 01/07/2026), mức lương cơ sở là 2.530.000 đ/tháng. Theo Nghị định 182/2026/NĐ-CP (hưởng từ 01/01/2026), phụ cấp ưu đãi nghề vùng bình thường đối với Mầm non và Tiểu học là 45%, đối với THCS là 40% (các vùng KV I/II/biên giới/hải đảo và vùng ĐBKK hưởng mức 45%–80% theo cấp học).',
    citation: 'Nghị định 161/2026/NĐ-CP · Nghị định 182/2026/NĐ-CP',
  },
  {
    id: 'faq-8',
    category: 'thoi-han',
    categoryLabel: 'Thời hạn & Quy trình',
    question:
      'Hạn chót hoàn thành rà soát là khi nào và quy trình tại nhà trường gồm mấy bước?',
    answer:
      'Các cơ sở giáo dục và cơ quan quản lý địa phương phải hoàn thành rà soát, bổ nhiệm lại hạng và xếp lại lương trước ngày 31/12/2026 theo quy trình 4 bước: (1) Giáo viên tự rà soát, nộp hồ sơ; (2) Hội đồng tư vấn nhà trường thẩm định; (3) Lập biên bản, công khai kết quả; (4) Trình cấp có thẩm quyền ra quyết định.',
    citation: 'Công văn 8830/BGDĐT-NGCBQLGD · Thông tư 93/2026',
  },
];

export function getLevelEvidenceGroups(level: EducationLevel): EvidenceGroup[] {
  return EVIDENCE_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.levels || item.levels.includes(level)
    ),
  })).filter((g) => g.items.length > 0);
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + ' đ';
}

export function formatCoeff(coeff: number): string {
  return coeff.toFixed(2).replace('.', ',');
}

export function getDaysRemainingToDeadline(now = new Date()): number {
  const deadline = new Date(2026, 11, 31, 23, 59, 59);
  const diffMs = deadline.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
