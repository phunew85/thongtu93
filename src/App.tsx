import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Calculator,
  ClipboardCheck,
  FileText,
  Scale,
} from 'lucide-react';
import heroTeachersImg from './assets/images/hero_vietnam_teachers_review_1797401334820.jpg';
import {
  BASE_SALARY_PRESETS,
  DiagnosticInput,
  EducationLevel,
  LEVEL_CONFIGS,
  evaluateEligibility,
  formatVnd,
  getDaysRemainingToDeadline,
  getLevelEvidenceGroups,
} from './data/tt93Data';
import { RankChecker } from './components/RankChecker';
import { SalarySimulator } from './components/SalarySimulator';
import { EvidenceDossier } from './components/EvidenceDossier';
import { LegalFaqSection } from './components/LegalFaqSection';
import { ReviewSheetModal } from './components/ReviewSheetModal';

type ActiveTab = 'checker' | 'salary' | 'dossier' | 'faq';

const STORAGE_INPUT_KEY = 'tlrs_tt93_input_v2';
const STORAGE_DOSSIER_KEY = 'tlrs_tt93_dossier_v2';

const DEFAULT_INPUT: DiagnosticInput = {
  level: 'mam_non',
  teacherName: '',
  schoolName: '',
  currentRank: 'II',
  appointmentPath: 'direct_recruited_degree',
  appointmentPeriod: 'in_window_2015_2021',
  hasBachelorDegree: true,
  hasNineYearsBhxh: true,
  qualityTwoYears: 'good_both',
  evidenceStatus: 'ready',
  noDiscipline: true,
  currentSalaryScaleForRankII: 'A1',
  currentStepIndex: 2,
  preferentialAllowancePct: 45,
  seniorityPct: 9,
  baseSalary: BASE_SALARY_PRESETS[0].value,
};

const DEFAULT_CHECKED_EVIDENCE = [
  'ev_qd_tuyendung',
  'ev_qd_bonhiem_h2',
  'ev_bang_dh',
  'ev_dg_2425',
];

function loadSavedInput(): DiagnosticInput {
  try {
    const raw = localStorage.getItem(STORAGE_INPUT_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw) as Partial<DiagnosticInput>;
    return { ...DEFAULT_INPUT, ...parsed };
  } catch {
    return DEFAULT_INPUT;
  }
}

function loadSavedChecked(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_DOSSIER_KEY);
    if (!raw) return DEFAULT_CHECKED_EVIDENCE;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_CHECKED_EVIDENCE;
  } catch {
    return DEFAULT_CHECKED_EVIDENCE;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('checker');
  const [input, setInput] = useState<DiagnosticInput>(loadSavedInput);
  const [checkedIds, setCheckedIds] = useState<string[]>(loadSavedChecked);
  const [reportOpen, setReportOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(input));
    } catch {
      // Ignore storage quota errors
    }
  }, [input]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOSSIER_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const evaluationResult = useMemo(() => evaluateEligibility(input), [input]);
  const daysRemaining = useMemo(() => getDaysRemainingToDeadline(), []);

  const levelEvidenceItems = useMemo(
    () => getLevelEvidenceGroups(input.level).flatMap((g) => g.items),
    [input.level]
  );
  const levelDoneCount = useMemo(
    () => levelEvidenceItems.filter((i) => checkedIds.includes(i.id)).length,
    [levelEvidenceItems, checkedIds]
  );

  const handlePatchInput = (patch: Partial<DiagnosticInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectLevel = (level: EducationLevel) => {
    const nextCfg = LEVEL_CONFIGS[level];
    setInput((prev) => ({
      ...prev,
      level,
      preferentialAllowancePct: nextCfg.defaultAllowancePct,
      currentSalaryScaleForRankII:
        level === 'mam_non' ? 'A1' : prev.currentSalaryScaleForRankII,
    }));
  };

  const handleResetInput = () => {
    setInput(DEFAULT_INPUT);
  };

  const handleToggleEvidence = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNavigateTab = (tab: ActiveTab, scroll = true) => {
    setActiveTab(tab);
    if (scroll && workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'checker', label: 'Kiểm tra hạng' },
    { id: 'salary', label: 'Tính xếp lương' },
    { id: 'dossier', label: 'Hồ sơ minh chứng' },
    { id: 'faq', label: 'Hỏi đáp TT 93' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-[#17231F]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0F5D56]/95 backdrop-blur-sm border-b border-[#0B4A44] text-white no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Trợ lý rà soát thông tư 93
          </a>

          {/* Zone 2: 4 concise single-line text links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D3ECE5]"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id, true)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-white border-white font-semibold'
                      : 'border-transparent hover:text-white hover:border-white/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F5D56] bg-white hover:bg-[#EAF6F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              In phiếu rà soát
            </button>
          </div>
        </div>
      </header>

      <main id="top" className={reportOpen ? 'flex-1 no-print' : 'flex-1'}>
        {/* Hero Split Section */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Hero Text Column */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52655F]">
                  <span>Mầm non · Tiểu học · THCS</span>
                  <span aria-hidden="true">·</span>
                  <span>Thông tư 93/2026/TT-BGDĐT</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B45309] font-semibold">
                    Hạn rà soát 31/12/2026
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-[40px] font-semibold text-[#17231F] leading-[1.15] tracking-tight mt-4 max-w-2xl">
                  Rà soát bổ nhiệm lại hạng & xếp lương cho Mầm non, Tiểu học, THCS
                </h1>

                <p className="text-base text-[#4D5E58] leading-relaxed mt-4 max-w-xl">
                  Tự đối chiếu nhóm đối tượng A1–A5 bổ nhiệm Hạng II giai đoạn 03/11/2015 – 20/03/2021, kiểm tra chuẩn thâm niên 09 năm BHXH (Tiểu học & THCS), mô phỏng bảng lương 2026 không bị giảm thu nhập và lập hồ sơ minh chứng trình Hội đồng tư vấn.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-7 mt-7 border-t border-[#EAEFED]">
                <button
                  type="button"
                  onClick={() => handleNavigateTab('checker', true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Bắt đầu rà soát ngay
                  <ArrowDown className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg">
                  {(['mam_non', 'tieu_hoc', 'thcs'] as EducationLevel[]).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          handleSelectLevel(lvl);
                          handleNavigateTab('checker', true);
                        }}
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
              </div>
            </div>

            {/* Hero Editorial Photo Column */}
            <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#E2E8E5] min-h-[260px] bg-[#E8EFEA]">
              {!heroImgError ? (
                <img
                  src={heroTeachersImg}
                  alt="Giáo viên Mầm non, Tiểu học và Trung học cơ sở Việt Nam cùng rà soát hồ sơ Thông tư 93/2026"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#E6F2EE] to-[#F3F7F5]">
                  <Scale className="w-10 h-10 text-[#0F766E] mb-3" />
                  <p className="font-display text-lg font-semibold text-[#17231F]">
                    Trợ lý rà soát thông tư 93
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101C18]/85 via-[#101C18]/45 to-transparent p-5 text-white">
                <div className="text-xs font-medium text-white/85">
                  Khoản 6 Điều 15 Thông tư 31/2026 · Công văn 8830
                </div>
                <div className="text-sm font-semibold mt-0.5 leading-snug">
                  Nhóm A1–A2 (Mầm non) · A3–A4 (Tiểu học) · A5 (THCS) — Không phụ thuộc cơ cấu hạng
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Key Policy Facts Strip */}
          <div className="mt-6 bg-white border border-[#E2E8E5] rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAEFED]">
            <div className="p-5">
              <div className="text-xs text-[#647771]">Mốc rà soát 3 cấp học</div>
              <div className="text-base font-semibold font-mono-num text-[#17231F] mt-1">
                03/11/2015 – 20/03/2021
              </div>
              <div className="text-xs text-[#52655F] mt-1">
                Áp dụng nhóm A1–A2 (MN), A3–A4 (TH), A5 (THCS)
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#647771]">Hạn hoàn thành tại trường</div>
              <div className="text-base font-semibold font-mono-num text-[#B45309] mt-1">
                31/12/2026{' '}
                {daysRemaining > 0 && (
                  <span className="text-xs font-sans font-medium text-[#92400E]">
                    (còn {daysRemaining} ngày)
                  </span>
                )}
              </div>
              <div className="text-xs text-[#52655F] mt-1">
                Theo chỉ đạo Công văn 8830 (07/12/2026)
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#647771]">Chứng chỉ & Cơ cấu hạng</div>
              <div className="text-base font-semibold text-[#047857] mt-1">
                Không bắt buộc
              </div>
              <div className="text-xs text-[#52655F] mt-1">
                Miễn chứng chỉ CDNN · Không giới hạn cơ cấu
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#647771]">Lương cơ sở & Ưu đãi nghề</div>
              <div className="text-base font-semibold font-mono-num text-[#17231F] mt-1">
                {formatVnd(BASE_SALARY_PRESETS[0].value)}
              </div>
              <div className="text-xs text-[#52655F] mt-1">
                NĐ 161/2026 · Ưu đãi 45% (MN/TH), 40% (THCS)
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Workspace Area */}
        <section
          ref={workspaceRef}
          className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-4 pb-16 scroll-mt-20"
        >
          {/* Workspace Mode Segmented Bar */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Các công cụ tra cứu Thông tư 93"
              className="flex items-center gap-1 p-1 bg-[#E7EDEA] rounded-xl overflow-x-auto"
            >
              {(
                [
                  {
                    id: 'checker',
                    label: 'Kiểm tra diện xét lại',
                    icon: Scale,
                  },
                  {
                    id: 'salary',
                    label: 'Tính & bảo lưu lương',
                    icon: Calculator,
                  },
                  {
                    id: 'dossier',
                    label: `Hồ sơ minh chứng (${levelDoneCount}/${levelEvidenceItems.length})`,
                    icon: ClipboardCheck,
                  },
                  {
                    id: 'faq',
                    label: 'Hỏi đáp Thông tư 93',
                    icon: BookOpen,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#0F766E] shadow-xs'
                        : 'text-[#4D5E58] hover:text-[#17231F]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#647771] whitespace-nowrap">
              Đang chọn cấp học:{' '}
              <strong className="text-[#0F766E]">
                {LEVEL_CONFIGS[input.level].shortLabel}
              </strong>{' '}
              · Tự động lưu trên trình duyệt
            </div>
          </div>

          {/* Active Tool Panel */}
          {activeTab === 'checker' && (
            <RankChecker
              input={input}
              result={evaluationResult}
              onChange={handlePatchInput}
              onSelectLevel={handleSelectLevel}
              onReset={handleResetInput}
              onNavigateTab={(tab) => handleNavigateTab(tab, true)}
              onOpenReport={() => setReportOpen(true)}
            />
          )}

          {activeTab === 'salary' && (
            <SalarySimulator
              input={input}
              onChange={handlePatchInput}
              onSelectLevel={handleSelectLevel}
            />
          )}

          {activeTab === 'dossier' && (
            <EvidenceDossier
              input={input}
              checkedIds={checkedIds}
              onToggleItem={handleToggleEvidence}
              onClearAll={() => setCheckedIds([])}
              onChangeInput={handlePatchInput}
              onSelectLevel={handleSelectLevel}
              onOpenReport={() => setReportOpen(true)}
            />
          )}

          {activeTab === 'faq' && <LegalFaqSection />}
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#0F5D56] text-white border-t border-[#0B4A44] no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-2.5 max-w-2xl">
              <div className="font-display text-lg font-semibold text-white tracking-tight">
                Trợ lý rà soát thông tư 93
              </div>
              <p className="text-xs text-[#D3ECE5] leading-relaxed">
                Công cụ hỗ trợ giáo viên Mầm non, Tiểu học và Trung học cơ sở tự đối chiếu điều kiện theo Thông tư 93/2026/TT-BGDĐT, Thông tư 31/2026/TT-BGDĐT, Công văn 8830/BGDĐT-NGCBQLGD, Nghị định 161/2026/NĐ-CP và Nghị định 182/2026/NĐ-CP. Kết quả mang tính tham khảo; quyết định chính thức căn cứ thẩm định của Hội đồng tư vấn và cơ quan có thẩm quyền.
              </p>
            </div>

            <nav
              aria-label="Điều hướng chân trang"
              className="flex flex-wrap items-center gap-6 text-xs font-medium text-white/90 shrink-0 md:pt-1"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id, true)}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#E2F3EE]">
            <div>
              <span className="text-[#B5DDD3]">Người xây dựng hệ thống: </span>
              <span className="font-semibold text-white">
                Phan Văn Phú — Phó Hiệu trưởng Trường Tiểu học và THCS Nguyễn Khuyến
              </span>
            </div>
            <div className="text-[#B5DDD3] whitespace-nowrap">
              Hỗ trợ 3 cấp học: Mầm non · Tiểu học · THCS
            </div>
          </div>
        </div>
      </footer>

      {/* Review Sheet Modal */}
      <ReviewSheetModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        input={input}
        result={evaluationResult}
        checkedIds={checkedIds}
      />
    </div>
  );
}

export default App;
