import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { FAQ_ITEMS, FaqItem } from '../data/tt93Data';

type CategoryFilter = 'all' | FaqItem['category'];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Giáo viên tự rà soát & nộp hồ sơ',
    desc: 'Đối chiếu quyết định bổ nhiệm giai đoạn 03/11/2015 – 20/03/2021 (nhóm A1–A5), sổ BHXH (với TH/THCS), phiếu đánh giá 2024–2026 và minh chứng.',
  },
  {
    step: '02',
    title: 'Hội đồng tư vấn nhà trường thẩm định',
    desc: 'Nhà trường thành lập Hội đồng tư vấn đánh giá khách quan dựa trên minh chứng định lượng và kết quả hoạt động nghề nghiệp thực tế.',
  },
  {
    step: '03',
    title: 'Lập biên bản & công khai kết quả',
    desc: 'Kết quả rà soát được lập biên bản, công khai minh bạch trong nhà trường và lưu trực tiếp vào hồ sơ viên chức.',
  },
  {
    step: '04',
    title: 'Trình cấp thẩm quyền trước 31/12/2026',
    desc: 'Ban hành quyết định bổ nhiệm lại hạng và xếp lại lương (giữ Hạng II hoặc xếp Hạng III bảo lưu 100% lương) hoàn thành trước 31/12/2026.',
  },
];

export const LegalFaqSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.citation.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <section aria-label="Hỏi đáp pháp lý Thông tư 93/2026" className="space-y-8">
      {/* 4-Step implementation timeline */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8">
        <div className="pb-5 border-b border-[#EAEFED]">
          <h2 className="font-display text-xl font-semibold text-[#17231F]">
            Quy trình 4 bước rà soát tại cơ sở giáo dục theo Công văn 8830
          </h2>
          <p className="text-sm text-[#52655F] mt-1">
            Áp dụng đồng bộ cho Mầm non, Tiểu học và THCS · Hiệu lực Thông tư 93/2026 từ 30/10/2026 · Hạn hoàn thành 31/12/2026.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          {PROCESS_STEPS.map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="text-xs font-mono-num font-semibold text-[#0F766E]">
                Bước {item.step}
              </div>
              <h3 className="text-sm font-semibold text-[#17231F]">
                {item.title}
              </h3>
              <p className="text-xs text-[#52655F] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Category filter + FAQ Accordion */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="p-6 border-b border-[#EAEFED] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#17231F]">
                Giải đáp 8 thắc mắc trọng tâm về Thông tư 93/2026 (3 cấp học)
              </h2>
              <p className="text-xs text-[#52655F] mt-1">
                Căn cứ Thông tư 93/2026/TT-BGDĐT, Thông tư 31/2026, Công văn 8830, Nghị định 161/2026 và Nghị định 182/2026.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#647771] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm từ khóa (A3, A5, 9 năm, bảo lưu...)"
                className="w-full pl-9 pr-3 py-2 text-xs text-[#17231F] bg-[#FAFBFB] border border-[#D8E1DD] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F4F3] rounded-lg w-fit">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'doi-tuong', label: 'Đối tượng 3 cấp học' },
                { id: 'luong-quyen-loi', label: 'Tiền lương & Bảo lưu' },
                { id: 'minh-chung', label: 'Minh chứng & Chứng chỉ' },
                { id: 'thoi-han', label: 'Thời hạn & Quy trình' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat.id
                    ? 'bg-white text-[#17231F] shadow-xs'
                    : 'text-[#52655F] hover:text-[#17231F]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#52655F]">
            Không tìm thấy câu hỏi phù hợp với từ khóa “{query}”.
          </div>
        ) : (
          <div className="divide-y divide-[#EFF3F1]">
            {filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-6 py-4 flex items-start justify-between gap-4 hover:bg-[#FAFBFB] transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs text-[#647771] mb-1">
                        {faq.categoryLabel} · {faq.citation}
                      </div>
                      <div className="text-sm font-semibold text-[#17231F] leading-snug">
                        {faq.question}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#52655F] shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0F766E]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#394B45] leading-relaxed max-w-4xl">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
