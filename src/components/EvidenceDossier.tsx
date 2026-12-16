import React, { useState } from 'react';
import { Check, CheckSquare, FileText, RotateCcw, Square } from 'lucide-react';
import {
  DiagnosticInput,
  EducationLevel,
  LEVEL_CONFIGS,
  getLevelEvidenceGroups,
} from '../data/tt93Data';

interface EvidenceDossierProps {
  input: DiagnosticInput;
  checkedIds: string[];
  onToggleItem: (id: string) => void;
  onClearAll: () => void;
  onChangeInput: (patch: Partial<DiagnosticInput>) => void;
  onSelectLevel: (level: EducationLevel) => void;
  onOpenReport: () => void;
}

type DossierFilter = 'all' | 'required' | 'pending' | 'done';

export const EvidenceDossier: React.FC<EvidenceDossierProps> = ({
  input,
  checkedIds,
  onToggleItem,
  onClearAll,
  onChangeInput,
  onSelectLevel,
  onOpenReport,
}) => {
  const [filter, setFilter] = useState<DossierFilter>('all');

  const cfg = LEVEL_CONFIGS[input.level];
  const groups = getLevelEvidenceGroups(input.level);
  const allItems = groups.flatMap((g) => g.items);
  const requiredItems = allItems.filter((i) => i.required);
  const completedAll = allItems.filter((i) => checkedIds.includes(i.id)).length;
  const completedRequired = requiredItems.filter((i) =>
    checkedIds.includes(i.id)
  ).length;
  const progressPct =
    allItems.length > 0 ? Math.round((completedAll / allItems.length) * 100) : 0;

  return (
    <section aria-label="Danh mục hồ sơ minh chứng Thông tư 93" className="space-y-6">
      {/* Top profile & progress summary */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#EAEFED]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#17231F]">
              Danh mục hồ sơ minh chứng ({cfg.label})
            </h2>
            <p className="text-sm text-[#52655F] mt-1.5 max-w-2xl">
              Tổng hợp theo Thông tư 93/2026/TT-BGDĐT và Công văn 8830/BGDĐT-NGCBQLGD (07/12/2026). Không cần nộp chứng chỉ bồi dưỡng chức danh nghề nghiệp. Tiến độ được lưu tự động trên trình duyệt.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg">
              {(['mam_non', 'tieu_hoc', 'thcs'] as EducationLevel[]).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onSelectLevel(lvl)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      input.level === lvl
                        ? 'bg-white text-[#0F766E] shadow-xs'
                        : 'text-[#52655F] hover:text-[#17231F]'
                    }`}
                  >
                    {LEVEL_CONFIGS[lvl].shortLabel}
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#52655F] hover:text-[#17231F] border border-[#DCE4E1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Bỏ chọn
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Xuất phiếu tự rà soát
            </button>
          </div>
        </div>

        {/* Optional teacher metadata for printed sheet */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div>
            <label
              htmlFor="teacher-name"
              className="block text-xs font-semibold text-[#52655F] mb-1.5"
            >
              Họ và tên giáo viên (để điền phiếu in)
            </label>
            <input
              id="teacher-name"
              type="text"
              value={input.teacherName}
              onChange={(e) => onChangeInput({ teacherName: e.target.value })}
              placeholder="Ví dụ: Nguyễn Văn Minh / Lê Thị Lan"
              className="w-full px-3.5 py-2 text-sm text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label
              htmlFor="school-name"
              className="block text-xs font-semibold text-[#52655F] mb-1.5"
            >
              Đơn vị công tác (Trường {cfg.shortLabel})
            </label>
            <input
              id="school-name"
              type="text"
              value={input.schoolName}
              onChange={(e) => onChangeInput({ schoolName: e.target.value })}
              placeholder={`Ví dụ: Trường ${cfg.shortLabel} Chu Văn An`}
              className="w-full px-3.5 py-2 text-sm text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between text-xs mb-2">
              <span className="font-semibold text-[#17231F]">
                Mức độ hoàn thiện hồ sơ
              </span>
              <span className="font-mono-num text-[#0F766E] font-semibold">
                {completedAll}/{allItems.length} mục ({progressPct}%) · Bắt buộc:{' '}
                {completedRequired}/{requiredItems.length}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EAEFED] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0F766E] transition-all duration-200 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#EAEFED] rounded-lg">
          {(
            [
              { id: 'all', label: `Tất cả (${allItems.length})` },
              { id: 'required', label: `Bắt buộc (${requiredItems.length})` },
              {
                id: 'pending',
                label: `Chưa xong (${allItems.length - completedAll})`,
              },
              { id: 'done', label: `Đã chuẩn bị (${completedAll})` },
            ] as { id: DossierFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#17231F] shadow-xs'
                  : 'text-[#52655F] hover:text-[#17231F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#647771]">
          Hạn nộp hồ sơ cho Hội đồng tư vấn: trước 31/12/2026
        </span>
      </div>

      {/* Groups */}
      <div className="space-y-5">
        {groups.map((group) => {
          const filteredItems = group.items.filter((item) => {
            const isDone = checkedIds.includes(item.id);
            if (filter === 'required') return item.required;
            if (filter === 'pending') return !isDone;
            if (filter === 'done') return isDone;
            return true;
          });

          if (filteredItems.length === 0) return null;

          const groupDoneCount = group.items.filter((i) =>
            checkedIds.includes(i.id)
          ).length;

          return (
            <div
              key={group.id}
              className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-[#FAFBFB] border-b border-[#EAEFED] flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#17231F]">
                    {group.number}. {group.title}
                  </h3>
                  <p className="text-xs text-[#52655F] mt-0.5">
                    {group.subtitle}
                  </p>
                </div>
                <span className="text-xs font-mono-num text-[#52655F]">
                  {groupDoneCount}/{group.items.length} mục đã chuẩn bị
                </span>
              </div>

              <ul className="divide-y divide-[#EFF3F1]">
                {filteredItems.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onToggleItem(item.id)}
                        className="w-full text-left px-6 py-4 flex items-start gap-3.5 hover:bg-[#FAFBFB] transition-colors cursor-pointer"
                      >
                        <span className="mt-0.5 shrink-0">
                          {checked ? (
                            <CheckSquare className="w-5 h-5 text-[#0F766E]" />
                          ) : (
                            <Square className="w-5 h-5 text-[#9AA9A3]" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span
                              className={`text-sm font-medium ${
                                checked
                                  ? 'line-through text-[#647771]'
                                  : 'text-[#17231F]'
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="text-xs text-[#647771]">·</span>
                            <span
                              className={`text-xs font-medium ${
                                item.required
                                  ? 'text-[#B45309]'
                                  : 'text-[#647771]'
                              }`}
                            >
                              {item.required ? 'Bắt buộc' : 'Khuyến khích bổ sung'}
                            </span>
                          </div>
                          <p className="text-xs text-[#52655F] mt-1 leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                        {checked && (
                          <span className="text-xs font-medium text-[#047857] inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                            <Check className="w-3.5 h-3.5" />
                            Đã có
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {completedAll === allItems.length && filter === 'pending' && (
          <div className="bg-white border border-[#E2E8E5] rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-[#047857]">
              Thầy/Cô đã chuẩn bị đầy đủ tất cả {allItems.length}/{allItems.length} mục hồ sơ minh chứng!
            </p>
            <p className="text-sm text-[#52655F] mt-1">
              Bấm “Xuất phiếu tự rà soát” để in hoặc lưu bản tổng hợp nộp Hội đồng tư vấn nhà trường.
            </p>
            <button
              type="button"
              onClick={onOpenReport}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Xuất phiếu tự rà soát
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
