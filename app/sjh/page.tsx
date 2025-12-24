'use client';

import { useState, useEffect, useMemo, useCallback, memo, useRef } from 'react';
import { phoneCountries, PhoneCountry } from '@/lib/phoneCountries';
import { generatePhoneNumbers, exportPhoneNumbers, downloadFile } from '@/lib/phoneGenerator';
import { NavigationMenu, MenuButton } from '@/components/NavigationMenu';

// 图标组件
const ICON_PATHS: Record<string, React.ReactElement> = {
  search: <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>,
  close: <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>,
  chevronRight: <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>,
  download: <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>,
  refresh: <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>,
  copy: <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>,
  check: <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>,
  phone: <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
};

const Icon = memo(({ name, className = "w-6 h-6" }: { name: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">{ICON_PATHS[name]}</svg>
));
Icon.displayName = 'Icon';

const haptic = (duration: number = 15) => {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(duration);
  }
};

// 国家列表项
interface CountryItemProps {
  country: PhoneCountry;
  isSelected: boolean;
  onClick: () => void;
}

const CountryItem = memo(({ country, isSelected, onClick }: CountryItemProps) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] touch-manipulation border ${
      isSelected
        ? 'bg-white/10 border-white/10 shadow-lg text-[#409CFF] font-semibold'
        : 'bg-transparent border-transparent text-white/80 active:bg-white/10'
    }`}
  >
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <div className={`px-2 py-1 rounded-lg text-[13px] font-mono font-semibold ${
        isSelected ? 'bg-[#007AFF]/20 text-[#409CFF]' : 'bg-white/10 text-white/60'
      }`}>
        {country.dialCode}
      </div>
      <span className="text-[15px] tracking-tight text-left truncate">{country.name}</span>
    </div>
    {isSelected && <Icon name="check" className="w-5 h-5 text-[#409CFF] shrink-0" />}
  </button>
));
CountryItem.displayName = 'CountryItem';

// 国家选择模态框
interface CountrySelectModalProps {
  isOpen: boolean;
  selectedCountry: PhoneCountry | null;
  onSelect: (country: PhoneCountry) => void;
  onClose: () => void;
}

const CountrySelectModal = memo(({ isOpen, selectedCountry, onSelect, onClose }: CountrySelectModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSearchQuery('');
      setCurrentPage(1);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery) return phoneCountries;
    const query = searchQuery.toLowerCase();
    return phoneCountries.filter(country =>
      country.name.toLowerCase().includes(query) ||
      country.dialCode.includes(query) ||
      country.code.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const paginatedCountries = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCountries.slice(start, start + itemsPerPage);
  }, [filteredCountries, currentPage]);

  const handleSelect = useCallback((country: PhoneCountry) => {
    haptic(20);
    onSelect(country);
    onClose();
  }, [onSelect, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#312e81]">
      {/* 头部 */}
      <div className="sticky top-0 z-20 bg-black/40 backdrop-blur-xl border-b border-white/10">
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[20px] font-bold text-white tracking-tight drop-shadow-md">
              选择国家
            </h2>
            <button
              onClick={() => { haptic(20); onClose(); }}
              className="p-2 rounded-full bg-white/10 active:bg-white/20 transition-all active:scale-95 touch-manipulation"
            >
              <Icon name="close" className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* 搜索框 */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Icon name="search" className="w-4 h-4 text-white/40" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="搜索国家或区号..."
              className="w-full pl-10 pr-10 py-2.5 bg-black/30 border border-white/20 rounded-[14px] text-[15px] text-white placeholder-white/40 focus:ring-2 focus:ring-white/30 focus:bg-black/40 transition-colors caret-[#007AFF] outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => { haptic(20); setSearchQuery(''); setCurrentPage(1); }}
                className="absolute inset-y-0 right-0 pr-3 flex items-center touch-manipulation active:scale-90 transition-transform"
              >
                <div className="bg-white/20 rounded-full p-1">
                  <Icon name="close" className="w-3 h-3 text-white" />
                </div>
              </button>
            )}
          </div>

          {/* 统计信息 */}
          <div className="mt-2 text-[13px] text-white/60 text-center">
            共 {filteredCountries.length} 个国家
          </div>
        </div>
      </div>

      {/* 国家列表 */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="space-y-2 pb-20">
          {paginatedCountries.map((country) => (
            <CountryItem
              key={country.code}
              country={country}
              isSelected={selectedCountry?.code === country.code}
              onClick={() => handleSelect(country)}
            />
          ))}

          {filteredCountries.length === 0 && (
            <div className="text-center py-20 text-white/50 text-[15px]">
              未找到匹配的国家
            </div>
          )}
        </div>
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="sticky bottom-0 bg-black/40 backdrop-blur-xl border-t border-white/10 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => { haptic(20); setCurrentPage(p => Math.max(1, p - 1)); }}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-[12px] bg-white/10 text-white font-semibold text-[14px] disabled:opacity-30 active:scale-95 transition-all touch-manipulation"
            >
              上一页
            </button>
            <span className="text-[14px] text-white/80 font-mono">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => { haptic(20); setCurrentPage(p => Math.min(totalPages, p + 1)); }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-[12px] bg-white/10 text-white font-semibold text-[14px] disabled:opacity-30 active:scale-95 transition-all touch-manipulation"
            >
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
CountrySelectModal.displayName = 'CountrySelectModal';

// 手机号项
interface PhoneItemProps {
  phone: string;
  index: number;
  onCopy: (phone: string) => void;
  isCopied: boolean;
}

const PhoneItem = memo(({ phone, index, onCopy, isCopied }: PhoneItemProps) => (
  <div
    onClick={() => onCopy(phone)}
    className="flex items-center justify-between px-4 py-3 bg-black/30 rounded-[14px] border border-white/20 active:bg-white/10 transition-all active:scale-[0.98] touch-manipulation cursor-pointer"
  >
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <span className="text-[13px] font-mono text-white/40 shrink-0 w-12 text-right">
        #{index + 1}
      </span>
      <span className="text-[15px] font-mono text-white tracking-tight truncate">
        {phone}
      </span>
    </div>
    <div className="shrink-0 ml-2">
      {isCopied ? (
        <Icon name="check" className="w-4 h-4 text-[#34C759]" />
      ) : (
        <Icon name="copy" className="w-4 h-4 text-white/40" />
      )}
    </div>
  </div>
));
PhoneItem.displayName = 'PhoneItem';

// 主页面
export default function PhoneGeneratorPage() {
  const [selectedCountry, setSelectedCountry] = useState<PhoneCountry>(phoneCountries[0]);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [count, setCount] = useState(10);
  const [generatedPhones, setGeneratedPhones] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const itemsPerPage = 50;

  const copyTimerRef = useRef<NodeJS.Timeout | null>(null);

  const totalPages = Math.ceil(generatedPhones.length / itemsPerPage);
  const paginatedPhones = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return generatedPhones.slice(start, start + itemsPerPage);
  }, [generatedPhones, currentPage]);

  const handleGenerate = useCallback(() => {
    haptic(50);
    setIsGenerating(true);

    // 使用 setTimeout 让 UI 有时间更新
    setTimeout(() => {
      const phones = generatePhoneNumbers(selectedCountry, count);
      setGeneratedPhones(phones);
      setCurrentPage(1);
      setIsGenerating(false);
    }, 100);
  }, [selectedCountry, count]);

  const handleCopy = useCallback(async (phone: string) => {
    haptic(20);
    try {
      await navigator.clipboard.writeText(phone);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedPhone(phone);
      copyTimerRef.current = setTimeout(() => setCopiedPhone(null), 1500);
    } catch (error) {
      console.error('Copy failed:', error);
      haptic(50);
    }
  }, []);

  const handleDownload = useCallback(() => {
    haptic(30);
    if (generatedPhones.length === 0) return;

    const content = exportPhoneNumbers(generatedPhones, selectedCountry);
    const filename = `${selectedCountry.name}_手机号_${new Date().getTime()}.txt`;
    downloadFile(content, filename);
  }, [generatedPhones, selectedCountry]);

  const handleCountChange = useCallback((value: string) => {
    const num = parseInt(value) || 10;
    setCount(Math.max(1, Math.min(10000, num)));
  }, []);

  return (
    <div className="min-h-screen relative font-sans text-white pb-10 selection:bg-blue-400/30 overflow-x-hidden">
      <div className="relative z-10">
        {/* 头部 */}
        <header className="fixed top-0 left-0 right-0 h-[52px] z-40 flex items-center justify-between px-4 pt-2 bg-black/20 backdrop-blur-md border-b border-white/10">
          <h1 className="text-[17px] font-semibold text-white tracking-tight drop-shadow-md flex items-center gap-2">
            <Icon name="phone" className="w-5 h-5" />
            随机手机号生成器
          </h1>
          <MenuButton onClick={() => { haptic(20); setShowMenu(true); }} />
        </header>

        <main className="max-w-[480px] mx-auto px-4 pt-20 pb-10 space-y-5">
          {/* 国家选择 */}
          <section className="bg-black/30 rounded-[18px] border border-white/20 shadow-xl p-4">
            <label className="block text-[13px] font-medium text-white/80 mb-2 tracking-tight">
              选择国家
            </label>
            <button
              onClick={() => { haptic(20); setShowCountryModal(true); }}
              className="w-full flex items-center justify-between py-3 px-4 bg-black/40 rounded-[14px] border border-white/10 active:bg-white/10 transition-all active:scale-[0.98] touch-manipulation"
            >
              <div className="flex items-center gap-3">
                <span className="px-2 py-1 rounded-lg text-[13px] font-mono font-semibold bg-[#007AFF]/20 text-[#409CFF]">
                  {selectedCountry.dialCode}
                </span>
                <span className="text-[15px] text-white font-medium">{selectedCountry.name}</span>
              </div>
              <Icon name="chevronRight" className="w-4 h-4 text-white/60" />
            </button>
            <p className="mt-2 text-[12px] text-white/50">
              示例: {selectedCountry.example}
            </p>
          </section>

          {/* 数量选择 */}
          <section className="bg-black/30 rounded-[18px] border border-white/20 shadow-xl p-4">
            <label className="block text-[13px] font-medium text-white/80 mb-2 tracking-tight">
              生成数量
            </label>
            <input
              type="number"
              value={count}
              onChange={(e) => handleCountChange(e.target.value)}
              min="1"
              max="10000"
              className="w-full py-3 px-4 bg-black/40 rounded-[14px] border border-white/10 text-[15px] text-white focus:ring-2 focus:ring-white/30 focus:bg-black/40 transition-colors caret-[#007AFF] outline-none"
            />
            <p className="mt-2 text-[12px] text-white/50">
              范围: 1-10000
            </p>
          </section>

          {/* 生成按钮 */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-4 rounded-[18px] bg-gradient-to-r from-[#007AFF]/90 to-[#0055b3]/90 text-white font-semibold text-[16px] shadow-lg active:scale-[0.97] transition-all touch-manipulation disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Icon name="refresh" className="w-5 h-5" />
                生成手机号
              </>
            )}
          </button>

          {/* 结果区域 */}
          {generatedPhones.length > 0 && (
            <>
              {/* 统计和操作 */}
              <section className="bg-black/30 rounded-[18px] border border-white/20 shadow-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[15px] text-white font-medium">
                    已生成 <span className="text-[#409CFF] font-mono">{generatedPhones.length}</span> 个号码
                  </div>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-[#34C759]/20 rounded-[12px] text-[#34C759] font-semibold text-[14px] active:scale-95 transition-all touch-manipulation"
                  >
                    <Icon name="download" className="w-4 h-4" />
                    下载
                  </button>
                </div>
                <p className="text-[12px] text-white/50">
                  点击号码可快速复制
                </p>
              </section>

              {/* 手机号列表 */}
              <section className="space-y-2">
                {paginatedPhones.map((phone, index) => {
                  const globalIndex = (currentPage - 1) * itemsPerPage + index;
                  return (
                    <PhoneItem
                      key={`${phone}-${globalIndex}`}
                      phone={phone}
                      index={globalIndex}
                      onCopy={handleCopy}
                      isCopied={copiedPhone === phone}
                    />
                  );
                })}
              </section>

              {/* 分页 */}
              {totalPages > 1 && (
                <section className="bg-black/30 rounded-[18px] border border-white/20 shadow-xl p-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => { haptic(20); setCurrentPage(p => Math.max(1, p - 1)); }}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-[12px] bg-white/10 text-white font-semibold text-[14px] disabled:opacity-30 active:scale-95 transition-all touch-manipulation"
                    >
                      上一页
                    </button>
                    <span className="text-[14px] text-white/80 font-mono">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => { haptic(20); setCurrentPage(p => Math.min(totalPages, p + 1)); }}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-[12px] bg-white/10 text-white font-semibold text-[14px] disabled:opacity-30 active:scale-95 transition-all touch-manipulation"
                    >
                      下一页
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* 国家选择模态框 */}
      <CountrySelectModal
        isOpen={showCountryModal}
        selectedCountry={selectedCountry}
        onSelect={setSelectedCountry}
        onClose={() => setShowCountryModal(false)}
      />

      {/* 导航菜单 */}
      <NavigationMenu isOpen={showMenu} onClose={() => setShowMenu(false)} />
    </div>
  );
}
