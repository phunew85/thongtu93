import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  BASE_SALARY_PRESETS,
  DiagnosticInput,
  EducationLevel,
  LEVEL_CONFIGS,
  SALARY_SCALE_STEPS,
  calculateSalaryBreakdownByScale,
  formatCoeff,
  formatVnd,
  simulateRankReviewSalary,
} from '../data/tt93Data';

interface SalarySimulatorProps {
  input: DiagnosticInput;
  onChange: (patch: Partial<DiagnosticInput>) => void;
  onSelectLevel: (level: EducationLevel) => void;
}

export const SalarySimulator: React.FC<SalarySimulatorProps> = ({
  input,
  onChange,
  onSelectLevel,
}) => {
  const [activeTableRank, setActiveTableRank] = useState<'III' | 'II' | 'I'>(
    input.currentRank === 'I'
      ? 'I'
      : input.currentRank === 'III'
        ? 'III'
        : 'II'
  );

  const cfg = LEVEL_CONFIGS[input.level];
  const table = cfg.tables[activeTableRank];
  const safeStepIdx = Math.min(input.currentStepIndex, table.steps.length - 1);

  const currentBreakdown = calculateSalaryBreakdownByScale(
    table.scaleType,
    safeStepIdx,
    input.baseSalary,
    input.preferentialAllowancePct,
    input.seniorityPct
  );

  const sim = simulateRankReviewSalary(input);
  const simSteps =
    input.level === 'mam_non'
      ? SALARY_SCALE_STEPS.A1
      : SALARY_SCALE_STEPS[input.currentSalaryScaleForRankII];

  return (
    <section aria-label="Bảng tính lương và bảo lưu hệ số" className="space-y-8">
      {/* Level switcher + Controls bar */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EAEFED]">
          <div>
            <div className="text-xs font-semibold text-[#52655F]">
              Cấp học đang tính bảng lương
            </div>
            <div className="text-base font-semibold text-[#17231F] mt-0.5">
              {cfg.label} · Phụ cấp ưu đãi theo Nghị định 182/2026/NĐ-CP
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg self-start">
            {(['mam_non', 'tieu_hoc', 'thcs'] as EducationLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onSelectLevel(lvl)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  input.level === lvl
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-[#52655F] hover:text-[#17231F]'
                }`}
              >
                {LEVEL_CONFIGS[lvl].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Base salary selector */}
          <div>
            <label className="block text-xs font-semibold text-[#52655F] mb-2">
              Mức lương cơ sở áp dụng
            </label>
            <div className="space-y-2">
              {BASE_SALARY_PRESETS.map((preset) => {
                const active = input.baseSalary === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onChange({ baseSalary: preset.value })}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF8F5] border-[#0F766E]'
                        : 'bg-[#FAFBFB] border-[#E2E8E5] hover:border-[#B6C5BF]'
                    }`}
                  >
                    <div className="text-sm font-semibold font-mono-num text-[#17231F]">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-[#52655F] mt-0.5">
                      {preset.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferential allowance */}
          <div>
            <label
              htmlFor="allowance-select"
              className="block text-xs font-semibold text-[#52655F] mb-2"
            >
              Phụ cấp ưu đãi nghề ({cfg.shortLabel})
            </label>
            <select
              id="allowance-select"
              value={input.preferentialAllowancePct}
              onChange={(e) =>
                onChange({ preferentialAllowancePct: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-lg focus:outline-none focus:border-[#0F766E]"
            >
              {cfg.allowancePresets.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#647771] mt-2 leading-relaxed">
              Nghị định 182/2026: Mầm non & Tiểu học vùng thường hưởng 45%, THCS vùng thường hưởng 40% (tính từ 01/01/2026).
            </p>
          </div>

          {/* Seniority slider */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="seniority-range"
                className="text-xs font-semibold text-[#52655F]"
              >
                Phụ cấp thâm niên nhà giáo
              </label>
              <span className="text-sm font-semibold font-mono-num text-[#0F766E]">
                {input.seniorityPct}%
              </span>
            </div>
            <input
              id="seniority-range"
              type="range"
              min={0}
              max={35}
              step={1}
              value={input.seniorityPct}
              onChange={(e) =>
                onChange({ seniorityPct: Number(e.target.value) })
              }
              className="w-full accent-[#0F766E] cursor-pointer mt-2"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-[#647771] mt-1">
              <span>0% (dưới 5 năm)</span>
              <span>15%</span>
              <span>35%</span>
            </div>
            <p className="text-xs text-[#647771] mt-2">
              Đủ 5 năm giảng dạy hưởng 5%, mỗi năm sau cộng thêm 1%.
            </p>
          </div>
        </div>
      </div>

      {/* Simulation Block */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EAEFED]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#17231F]">
              {input.level === 'mam_non'
                ? 'Mô phỏng chuyển Hạng II (A1) sang Hạng III (A0) — Bảo lưu hệ số'
                : `Mô phỏng xếp lương ${cfg.shortLabel}: Giữ Hạng II (${cfg.tables.II.code} · A2.2) hoặc xếp Hạng III (${cfg.tables.III.code} · A1)`}
            </h2>
            <p className="text-sm text-[#52655F] mt-1">
              {input.level === 'mam_non'
                ? 'Xếp bậc A0 thấp hơn gần nhất cộng hệ số chênh lệch bảo lưu để tổng thu nhập không giảm.'
                : 'Nếu đủ điều kiện giữ Hạng II sẽ chuyển từ A1 sang bảng lương A2.2 (4,00–6,38). Nếu chưa đủ điều kiện sẽ xếp Hạng III (A1) và giữ nguyên 100% bậc lương đang hưởng.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#047857] shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span>Cam kết không giảm lương · Chênh lệch tối thiểu 0 đ</span>
          </div>
        </div>

        {/* Step selector */}
        <div className="py-5 border-b border-[#EAEFED] space-y-3">
          {input.level !== 'mam_non' && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#52655F]">
                Bảng lương hiện hưởng:
              </span>
              <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg">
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

          <div className="text-xs font-semibold text-[#52655F]">
            Chọn bậc lương hiện hưởng (Loại {sim.currentRankII.scaleType}):
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
            {simSteps.map((coeff, idx) => {
              const active =
                Math.min(input.currentStepIndex, simSteps.length - 1) === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChange({ currentStepIndex: idx })}
                  className={`py-2 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : 'bg-[#FAFBFB] border-[#E2E8E5] text-[#17231F] hover:border-[#0F766E]/60'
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

        {/* Comparison columns */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-stretch pt-6">
          {/* Before: Current */}
          <div className="md:col-span-5 p-5 rounded-lg bg-[#FAFBFB] border border-[#E5EAE8] flex flex-col justify-between">
            <div>
              <div className="text-xs text-[#647771]">
                Hiện hưởng · Hạng II cũ ({cfg.tables.II.oldCode}) · Loại{' '}
                {sim.currentRankII.scaleType}
              </div>
              <div className="text-base font-semibold text-[#17231F] mt-1">
                Bậc {sim.currentRankII.stepNumber} — Hệ số{' '}
                <span className="font-mono-num">
                  {formatCoeff(sim.currentRankII.coefficient)}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#52655F]">Lương theo hệ số</span>
                  <span className="font-mono-num text-[#17231F]">
                    {formatVnd(sim.currentRankII.basePay)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52655F]">
                    Phụ cấp ưu đãi ({input.preferentialAllowancePct}%)
                  </span>
                  <span className="font-mono-num text-[#17231F]">
                    {formatVnd(sim.currentRankII.preferentialAllowance)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52655F]">
                    Phụ cấp thâm niên ({input.seniorityPct}%)
                  </span>
                  <span className="font-mono-num text-[#17231F]">
                    {formatVnd(sim.currentRankII.seniorityAllowance)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-[#E2E8E5] flex justify-between items-baseline">
              <span className="text-xs font-semibold text-[#52655F]">
                Tổng lương + phụ cấp
              </span>
              <span className="text-lg font-bold font-mono-num text-[#17231F]">
                {formatVnd(sim.currentRankII.totalGross)}
              </span>
            </div>
          </div>

          {/* Arrow */}
          <div className="md:col-span-1 flex items-center justify-center">
            <div className="w-9 h-9 rounded-full bg-[#EEF8F5] border border-[#C6E4DA] flex items-center justify-center text-[#0F766E]">
              <ArrowRight className="w-4 h-4 rotate-90 md:rotate-0" />
            </div>
          </div>

          {/* After: Either Rank II (TH/THCS promotion to A2.2) or Rank III (Retention) */}
          {input.level === 'mam_non' ? (
            <div className="md:col-span-5 p-5 rounded-lg bg-[#EEF8F5]/60 border border-[#C6E4DA] flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#047857]">
                  Nếu xếp Hạng III · {cfg.tables.III.code} · Loại A0
                </div>
                <div className="text-base font-semibold text-[#17231F] mt-1">
                  Hạng III — Bậc {sim.ifConvertRankIII.stepNumber} + Bảo lưu{' '}
                  <span className="font-mono-num text-[#047857]">
                    {formatCoeff(sim.ifConvertRankIII.retentionCoeff)}
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#52655F]">Hệ số Hạng III (A0)</span>
                    <span className="font-mono-num font-semibold text-[#17231F]">
                      {formatCoeff(sim.ifConvertRankIII.coefficient)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#047857] font-medium">
                      Hệ số chênh lệch bảo lưu
                    </span>
                    <span className="font-mono-num font-semibold text-[#047857]">
                      +{formatCoeff(sim.ifConvertRankIII.retentionCoeff)} (
                      {formatVnd(sim.ifConvertRankIII.retentionPay)})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52655F]">
                      Tổng phụ cấp ({input.preferentialAllowancePct + input.seniorityPct}%)
                    </span>
                    <span className="font-mono-num text-[#17231F]">
                      {formatVnd(
                        sim.ifConvertRankIII.preferentialAllowance +
                          sim.ifConvertRankIII.seniorityAllowance
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#C6E4DA] flex justify-between items-baseline">
                <span className="text-xs font-semibold text-[#047857]">
                  Tổng thực hưởng (Giảm 0 đ)
                </span>
                <span className="text-lg font-bold font-mono-num text-[#047857]">
                  {formatVnd(sim.ifConvertRankIII.totalGross)}
                </span>
              </div>
            </div>
          ) : (
            <div className="md:col-span-5 space-y-3">
              {/* Option A: Keep Rank II -> A2.2 */}
              <div className="p-4 rounded-lg bg-[#EEF8F5]/70 border border-[#C6E4DA]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#047857]">
                    Đủ điều kiện giữ Hạng II ({cfg.tables.II.code} · A2.2)
                  </span>
                  <span className="text-xs font-mono-num font-semibold text-[#047857]">
                    Bậc {sim.ifKeepRankII.stepNumber} · Hệ số{' '}
                    {formatCoeff(sim.ifKeepRankII.coefficient)}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xs text-[#52655F]">
                    Tổng lương + phụ cấp mới
                  </span>
                  <span className="text-base font-bold font-mono-num text-[#047857]">
                    {formatVnd(sim.ifKeepRankII.totalGross)}
                    {sim.keepDiff > 0 && (
                      <span className="text-xs font-medium ml-1.5">
                        (+{formatVnd(sim.keepDiff)})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Option B: Convert to Rank III -> A1 kept */}
              <div className="p-4 rounded-lg bg-[#FAFBFB] border border-[#E5EAE8]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#17231F]">
                    Chưa đủ ĐK · Xếp Hạng III ({cfg.tables.III.code} · A1)
                  </span>
                  <span className="text-xs font-mono-num font-semibold text-[#17231F]">
                    Bậc {sim.ifConvertRankIII.stepNumber} ·{' '}
                    {formatCoeff(sim.ifConvertRankIII.coefficient)}
                    {sim.ifConvertRankIII.retentionCoeff > 0
                      ? ` + ${formatCoeff(sim.ifConvertRankIII.retentionCoeff)} BL`
                      : ''}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xs text-[#52655F]">
                    Tổng thực hưởng (Giảm 0 đ)
                  </span>
                  <span className="text-base font-bold font-mono-num text-[#17231F]">
                    {formatVnd(sim.ifConvertRankIII.totalGross)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-[#52655F] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
          <span>{sim.nextStepNote}</span>
        </div>
      </div>

      {/* Full Salary Schedule Table */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="p-6 border-b border-[#EAEFED] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#17231F]">
              Bảng lương chi tiết {cfg.label} (2026)
            </h2>
            <p className="text-xs text-[#52655F] mt-1">
              {table.title} · Mã số {table.code} · {table.groupLabel} · Bấm vào từng bậc để đối chiếu
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg self-start sm:self-center">
            {(['III', 'II', 'I'] as const).map((rank) => (
              <button
                key={rank}
                type="button"
                onClick={() => setActiveTableRank(rank)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTableRank === rank
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-[#52655F] hover:text-[#17231F]'
                }`}
              >
                Hạng {rank} ({cfg.tables[rank].scaleType})
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBFB] border-b border-[#E5EAE8] text-xs font-semibold text-[#52655F]">
                <th className="py-3 px-6">Bậc lương</th>
                <th className="py-3 px-4 text-right">Hệ số</th>
                <th className="py-3 px-4 text-right">Lương cơ bản</th>
                <th className="py-3 px-4 text-right">
                  PC ưu đãi ({input.preferentialAllowancePct}%)
                </th>
                <th className="py-3 px-4 text-right">
                  PC thâm niên ({input.seniorityPct}%)
                </th>
                <th className="py-3 px-6 text-right">Tổng tháng (chưa trừ BH)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F1] text-sm">
              {table.steps.map((coeff, idx) => {
                const row = calculateSalaryBreakdownByScale(
                  table.scaleType,
                  idx,
                  input.baseSalary,
                  input.preferentialAllowancePct,
                  input.seniorityPct
                );
                const selected = safeStepIdx === idx;
                return (
                  <tr
                    key={idx}
                    onClick={() => onChange({ currentStepIndex: idx })}
                    className={`transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF8F5] font-medium'
                        : 'hover:bg-[#FAFBFB]'
                    }`}
                  >
                    <td className="py-3 px-6 text-[#17231F]">
                      Bậc {idx + 1}
                      {selected && (
                        <span className="ml-2 text-xs text-[#0F766E] font-medium">
                          · Đang chọn
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#0F766E]">
                      {formatCoeff(coeff)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#17231F]">
                      {formatVnd(row.basePay)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#52655F]">
                      {formatVnd(row.preferentialAllowance)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#52655F]">
                      {formatVnd(row.seniorityAllowance)}
                    </td>
                    <td className="py-3 px-6 text-right font-mono-num font-semibold text-[#17231F]">
                      {formatVnd(row.totalGross)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-[#FAFBFB] border-t border-[#E5EAE8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#52655F]">
          <span>
            Đang xem:{' '}
            <strong className="text-[#17231F]">
              {table.title} — Bậc {currentBreakdown.stepNumber}
            </strong>{' '}
            (Tổng gộp{' '}
            <strong className="font-mono-num text-[#0F766E]">
              {formatVnd(currentBreakdown.totalGross)}
            </strong>
            /tháng)
          </span>
          <span>
            Lưu ý: Chưa trừ 10,5% bảo hiểm bắt buộc (BHXH, BHYT, BHTN) và chưa gồm phụ cấp chức vụ/vượt khung.
          </span>
        </div>
      </div>
    </section>
  );
};
