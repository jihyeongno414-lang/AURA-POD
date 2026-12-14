import { useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { AncExperience } from './components/AncExperience';
import { AuraPods3DViewer } from './components/AuraPods3DViewer';
import { CreditsSection } from './components/CreditsSection';
import { EarbudVisual } from './components/EarbudVisual';
import { LifestyleGallery } from './components/LifestyleGallery';
import { Navbar } from './components/Navbar';
import { CartItem, OrderModal } from './components/OrderModal';
import { PurchaseConfigurator } from './components/PurchaseConfigurator';
import { RevealSection } from './components/RevealSection';
import { SpecsAndBoxSection } from './components/SpecsAndBoxSection';
import { TouchAndFitSection } from './components/TouchAndFitSection';
import {
  BASE_PRICE,
  COLOR_VARIANTS,
  COMPARISON_ROWS,
  ColorId,
  FAQS,
  REVIEWS,
  formatKrw,
} from './types/product';

const SATISFACTION_METRICS = [
  { label: '음질', score: 98 },
  { label: '노이즈 캔슬링', score: 96 },
  { label: '통화 품질', score: 92 },
  { label: '착용감', score: 95 },
];

export default function App() {
  // Interactive Color & Design Viewer state
  const [designColor, setDesignColor] = useState<ColorId>('midnight');
  const [designView, setDesignView] = useState<'hero' | 'earbuds' | 'case'>('hero');

  // Purchase Configurator state
  const [purchaseColor, setPurchaseColor] = useState<ColorId>('midnight');
  const [engraving, setEngraving] = useState<string>('');
  const [includeCare, setIncludeCare] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);

  // Cart & Order Modal state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'cart' | 'checkout'>('cart');

  // FAQ Accordion state
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const addCurrentConfigToCart = () => {
    const normalizedEngraving = engraving.trim();
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.colorId === purchaseColor &&
          item.engraving === normalizedEngraving &&
          item.includeCare === includeCare
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `${purchaseColor}-${includeCare ? 'care' : 'std'}-${Date.now()}`,
          colorId: purchaseColor,
          engraving: normalizedEngraving,
          includeCare,
          quantity,
        },
      ];
    });
  };

  const handleAddToCart = () => {
    addCurrentConfigToCart();
    setModalMode('cart');
    setModalOpen(true);
  };

  const handleBuyNow = () => {
    addCurrentConfigToCart();
    setModalMode('checkout');
    setModalOpen(true);
  };

  const handleUpdateCartQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, Math.min(10, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApplyColorToPurchase = (colorId: ColorId) => {
    setPurchaseColor(colorId);
    scrollToSection('purchase');
  };

  const activeDesignVariant = COLOR_VARIANTS[designColor];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <div className="border-b border-white/10 bg-[#121216] px-4 py-2 text-center text-xs font-medium text-zinc-200">
        이 사이트는 AI를 활용해 학생 과제용으로 만든 사이트입니다
      </div>

      {/* 1. Sticky Navigation Bar */}
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => {
          setModalMode('cart');
          setModalOpen(true);
        }}
      />

      <main>
        {/* 2. Hero Section */}
        <section id="overview" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wider text-zinc-400">
                AURA Pods Pro · 차세대 플래그십 무선 이어폰
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-[1.14] tracking-tight text-white sm:text-5xl [text-wrap:balance]">
                소음은 지우고, 오직 사운드만 남기다
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
                최대 -48dB 적응형 하이브리드 노이즈 캔슬링과 11mm 티타늄 진동판이 완성한 스튜디오급 정숙함. 단 4.5g의 가벼움 속에 최대 36시간의 압도적 몰입을 담았습니다.
              </p>

              <div className="mt-7 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold tabular-nums text-white sm:text-3xl">
                  {formatKrw(BASE_PRICE)}
                </span>
                <span className="text-xs text-zinc-400">무료 배송 · 무료 레이저 각인 포함</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('purchase')}
                  className="rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-zinc-200 active:scale-[0.98]"
                >
                  지금 구매하기
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('anc-experience')}
                  className="rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10"
                >
                  사운드 체험하기
                </button>
              </div>
            </div>

            {/* Hero Interactive Three.js 360° 3D Product Viewer */}
            <div className="lg:col-span-7">
              <AuraPods3DViewer colorId={designColor} onChangeColor={setDesignColor} />
            </div>
          </div>
        </section>

        {/* 3. Key Specs Summary (Bento Grid Layout) */}
        <section id="features" className="border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                  Core Architecture
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  사운드의 밀도를 결정짓는 다섯 가지 엔지니어링
                </h2>
              </div>

              <div className="mt-10 grid gap-5 md:grid-cols-12">
                {/* Tile 1: Battery (Span 7) */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 md:col-span-7">
                  <div>
                    <p className="font-mono text-xs text-zinc-400">01 · Endurance</p>
                    <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                      최대 36시간 배터리
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
                      유닛 단독 9시간, 마그네틱 무선 충전 케이스 병행 시 최대 36시간 연속 재생됩니다. 10분 급속 충전만으로 3시간 음악 감상이 가능합니다.
                    </p>
                  </div>
                  {/* Clean SVG Battery Capacity Visualization */}
                  <div className="mt-8 space-y-2.5">
                    <div className="flex justify-between font-mono text-xs tabular-nums text-zinc-300">
                      <span>케이스 합산 36h</span>
                      <span>유닛 단독 9h</span>
                    </div>
                    <div className="grid grid-cols-12 gap-1.5" aria-hidden="true">
                      <div className="col-span-3 h-2.5 rounded-sm bg-[#3B82F6]" />
                      <div className="col-span-3 h-2.5 rounded-sm bg-[#3B82F6]/65" />
                      <div className="col-span-3 h-2.5 rounded-sm bg-[#3B82F6]/40" />
                      <div className="col-span-3 h-2.5 rounded-sm bg-[#3B82F6]/20" />
                    </div>
                  </div>
                </div>

                {/* Tile 2: ANC -48dB (Span 5) */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 md:col-span-5">
                  <div>
                    <p className="font-mono text-xs text-zinc-400">02 · Acoustic Isolation</p>
                    <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                      최대 -48dB 액티브 노이즈 캔슬링
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      피드포워드·피드백 듀얼 마이크와 실시간 역위상 연산이 저주파 소음을 정밀 차단합니다.
                    </p>
                  </div>
                  <div className="mt-8 flex items-end justify-between border-t border-white/10 pt-5">
                    <span className="font-mono text-3xl font-bold tabular-nums text-white">-48 dB</span>
                    <span className="text-xs text-zinc-400">20Hz–2.4kHz 광대역 감쇄</span>
                  </div>
                </div>

                {/* Tile 3: IP55 (Span 4) */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-7 md:col-span-4">
                  <div>
                    <p className="font-mono text-xs text-zinc-400">03 · Durability</p>
                    <h3 className="mt-2 text-lg font-bold text-white">IP55 방수·방진</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      고밀도 소수성 메쉬 씰링 처리로 비 오는 날 야외 러닝이나 강도 높은 트레이닝 중 땀과 먼지로부터 유닛을 보호합니다.
                    </p>
                  </div>
                  <p className="mt-6 font-mono text-xs text-zinc-300">IEC 60529 인증 규격</p>
                </div>

                {/* Tile 4: 4.5g Weight (Span 4) */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-7 md:col-span-4">
                  <div>
                    <p className="font-mono text-xs text-zinc-400">04 · Featherweight</p>
                    <h3 className="mt-2 text-lg font-bold text-white">4.5g 초경량 무게</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      중공 구조 인체공학 하우징 설계로 이어버드 한쪽 무게를 4.5g까지 줄여 장시간 착용 시에도 귀에 부담을 주지 않습니다.
                    </p>
                  </div>
                  <p className="mt-6 font-mono text-xs tabular-nums text-zinc-300">유닛당 4.5g · 케이스 42g</p>
                </div>

                {/* Tile 5: Bluetooth 5.4 & Multipoint (Span 4) */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-7 md:col-span-4">
                  <div>
                    <p className="font-mono text-xs text-zinc-400">05 · Connectivity</p>
                    <h3 className="mt-2 text-lg font-bold text-white">블루투스 5.4 &amp; 멀티포인트</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      48ms 초저지연 무선 전송과 듀얼 기기 멀티포인트로 노트북과 스마트폰을 별도 재연결 없이 즉시 오갑니다.
                    </p>
                  </div>
                  <p className="mt-6 font-mono text-xs tabular-nums text-zinc-300">LDAC · LHDC 5.0 · BT 5.4</p>
                </div>
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 4. ANC & Soundwave Interactive Section */}
        <AncExperience />

        {/* Real-World Lifestyle Usage Gallery */}
        <LifestyleGallery />

        {/* 5. Interactive Color & Design Viewer */}
        <section id="design" className="border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                {/* Left Visual Stage */}
                <div className="lg:col-span-7">
                  <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#16161B] to-[#0B0B0E] p-6 sm:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <span className="font-mono text-xs text-zinc-400">
                        {activeDesignVariant.nameEn}
                      </span>
                      {/* Angle Switcher */}
                      <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#09090B] p-1">
                        {(
                          [
                            { id: 'earbuds', label: '유닛 뷰' },
                            { id: 'hero', label: '전체 세트' },
                            { id: 'case', label: '케이스' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setDesignView(mode.id)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                              designView === mode.id
                                ? 'bg-white text-zinc-950'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0A0A0C]">
                      <EarbudVisual
                        colorId={designColor}
                        view={designView}
                        className="h-full w-full transition-opacity duration-300"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Color Selector & Finish Details */}
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                    Industrial Design &amp; Finishes
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                    절제된 아노다이징 메탈릭 마감
                  </h2>

                  <div className="mt-6 rounded-2xl border border-white/10 bg-[#121216] p-6">
                    <p className="text-xs font-medium text-zinc-400">현재 선택된 컬러</p>
                    <h3 className="mt-1 text-2xl font-bold text-white">
                      {activeDesignVariant.nameKo}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {activeDesignVariant.finishDesc}
                    </p>

                    <div className="mt-6 space-y-2.5">
                      {(Object.keys(COLOR_VARIANTS) as ColorId[]).map((cId) => {
                        const variant = COLOR_VARIANTS[cId];
                        const isSelected = designColor === cId;
                        return (
                          <button
                            key={cId}
                            type="button"
                            onClick={() => setDesignColor(cId)}
                            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-all duration-150 ${
                              isSelected
                                ? 'border-white bg-white/[0.08]'
                                : 'border-white/10 bg-[#09090B] hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className="h-5 w-5 rounded-full border border-white/30"
                                style={{ backgroundColor: variant.swatchHex }}
                                aria-hidden="true"
                              />
                              <div>
                                <p className="text-sm font-semibold text-white">{variant.nameKo}</p>
                                <p className="font-mono text-[11px] text-zinc-400">{variant.nameEn}</p>
                              </div>
                            </div>
                            <span className="text-xs font-medium text-zinc-300">
                              {isSelected ? '선택됨' : '보기'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplyColorToPurchase(designColor)}
                      className="mt-6 w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                    >
                      {activeDesignVariant.nameKo} 컬러로 구매 구성하기
                    </button>
                  </div>
                </div>
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 6. Touch Controls & Ergonomic Fit Guide */}
        <TouchAndFitSection />

        {/* 7. Model Comparison Table */}
        <section id="compare" className="border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                  Lineup Comparison
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  AURA 라인업 상세 스펙 비교
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  기본형 AURA Pods와 플래그십 AURA Pods Pro의 핵심 음향 및 하드웨어 차이를 한눈에 비교해 보세요.
                </p>
              </div>

              <div className="mt-10 overflow-x-auto rounded-2xl border border-white/10 bg-[#121216]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0C0C0F]">
                      <th scope="col" className="px-6 py-5 text-xs font-medium text-zinc-400">
                        비교 항목
                      </th>
                      <th scope="col" className="px-6 py-5 text-base font-semibold text-zinc-300">
                        AURA Pods (기본형)
                      </th>
                      <th scope="col" className="bg-[#3B82F6]/10 px-6 py-5 text-base font-bold text-white">
                        AURA Pods Pro (프로형)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.label} className="transition-colors hover:bg-white/[0.02]">
                        <th scope="row" className="px-6 py-4 font-medium text-zinc-300">
                          {row.label}
                        </th>
                        <td className="px-6 py-4 tabular-nums text-zinc-400">{row.base}</td>
                        <td className="bg-[#3B82F6]/[0.05] px-6 py-4 font-semibold tabular-nums text-white">
                          {row.pro}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 8. In the Box & Expandable Detailed Specs */}
        <SpecsAndBoxSection />

        {/* 9. Verified Customer Reviews & Ratings */}
        <section id="reviews" className="border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="grid gap-10 rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
                {/* Overall Rating Summary */}
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                    Verified Buyer Ratings
                  </p>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-mono text-5xl font-bold tracking-tight tabular-nums text-white">
                      4.9
                    </span>
                    <span className="font-mono text-xl text-zinc-400">/ 5.0</span>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-amber-400" aria-label="별점 5점 만점 중 4.9점">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                    <span className="ml-2 text-xs text-zinc-400 tabular-nums">
                      실구매자 리뷰 1,428건 기준
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                    음향 전문가부터 매일 대중교통으로 통근하는 직장인까지, 실제 구매 고객이 평가한 항목별 만족도입니다.
                  </p>
                </div>

                {/* 4 Satisfaction Gauge Bars */}
                <div className="space-y-4 lg:col-span-7">
                  {SATISFACTION_METRICS.map((metric) => (
                    <div key={metric.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-zinc-200">{metric.label}</span>
                        <span className="font-mono font-semibold tabular-nums text-white">
                          {metric.score}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#09090B]">
                        <div
                          className="h-full rounded-full bg-[#3B82F6]"
                          style={{ width: `${metric.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Best Review Cards */}
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {REVIEWS.map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>{review.colorBought}</span>
                        <span className="font-mono tabular-nums">{review.date}</span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold leading-snug text-white">
                        {review.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{review.body}</p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                      <div>
                        <p className="font-semibold text-white">{review.author}</p>
                        <p className="text-zinc-500">{review.role}</p>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400" aria-label={`평점 ${review.rating}점`}>
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 10. Interactive Option Selector & Real-Time Checkout Calculator */}
        <PurchaseConfigurator
          selectedColor={purchaseColor}
          onSelectColor={setPurchaseColor}
          engraving={engraving}
          onChangeEngraving={setEngraving}
          includeCare={includeCare}
          onToggleCare={() => setIncludeCare((prev) => !prev)}
          quantity={quantity}
          onChangeQuantity={setQuantity}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
        />

        {/* 11. FAQ Accordion */}
        <section id="faq" className="border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="text-center">
                <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                  Frequently Asked Questions
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  자주 묻는 질문
                </h2>
              </div>

              <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#121216]">
                {FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6]"
                      >
                        <span className="text-sm font-semibold text-white sm:text-base">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-white' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div className="border-t border-white/5 bg-[#0C0C0F] px-6 py-5 text-sm leading-relaxed text-zinc-300">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 12. Project Credits & Attribution */}
        <CreditsSection />
      </main>

      {/* Quiet Brand & Customer Support Footer */}
      <footer className="border-t border-white/10 bg-[#09090B] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <p className="text-base font-bold tracking-[0.22em] text-white">AURA</p>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-400">
                (주)아우라어쿠스틱스 · 학생 과제용 가상 브랜드 데모 (실제 주소 및 사업자등록번호 미운영)
              </p>
              <p className="mt-4 text-xs text-zinc-500">
                Copyright © 2026 AURA Acoustics (Student Project Demo).
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-200">고객센터 안내 (가상 데모)</h3>
              <ul className="mt-3 space-y-1.5 text-xs text-zinc-400">
                <li className="text-zinc-200">전화번호 미운영 (학생 과제용)</li>
                <li>평일 09:30 – 18:00 (가상 운영 시간)</li>
                <li>실제 연락처 및 개인정보를 수집하지 않습니다</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-200">바로가기</h3>
              <ul className="mt-3 space-y-1.5 text-xs text-zinc-400">
                <li>
                  <a href="#features" className="hover:text-white">
                    주요 기능
                  </a>
                </li>
                <li>
                  <a href="#compare" className="hover:text-white">
                    스펙 비교
                  </a>
                </li>
                <li>
                  <a href="#purchase" className="hover:text-white">
                    맞춤 구매하기
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white">
                    자주 묻는 질문
                  </a>
                </li>
                <li>
                  <a href="#credits" className="hover:text-white">
                    Credits 및 출처
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart & Checkout Summary Modal */}
      <OrderModal
        isOpen={modalOpen}
        mode={modalMode}
        items={cartItems}
        onClose={() => setModalOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onSwitchToCheckout={() => setModalMode('checkout')}
      />
    </div>
  );
}
