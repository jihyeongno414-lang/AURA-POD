import { RevealSection } from './RevealSection';

const MY_TASKS = [
  {
    title: '브랜드 및 제품 컨셉 기획',
    detail: '가상의 프리미엄 무선 이어폰 브랜드 AURA와 플래그십 모델 AURA Pods Pro의 컨셉, 가격, 핵심 셀링 포인트를 정의했습니다.',
  },
  {
    title: '웹페이지 구조 및 프롬프트 설계',
    detail: '상단 360° 3D 뷰어부터 ANC 체감, 사용장면, 스펙 비교, 실시간 결제 계산기까지 11단계 원페이지 구성과 프롬프트를 직접 작성했습니다.',
  },
  {
    title: '제품 비주얼 및 사용장면 디렉팅',
    detail: '케이스 수납 구멍·뚜껑 홈 구현, 스튜디오 실사 제품 컷, 지하철·야간 러닝·카페·비행기 등 5가지 사용장면 프롬프트를 구체화했습니다.',
  },
  {
    title: '결과물 검수 및 반복 수정',
    detail: '렌더링 결과와 UI 동작을 직접 확인하며 3D 모델 디테일, 이미지 현실감, 상단 과제 안내 및 출처·AI 이미지 표기를 보완했습니다.',
  },
];

const AI_TASKS = [
  {
    title: '프론트엔드 코드 및 인터랙션 구현',
    detail: 'React, TypeScript, Tailwind CSS 기반 반응형 레이아웃과 ANC 음파 시뮬레이터, 실시간 옵션·결제 계산기, 장바구니 모달을 구현했습니다.',
  },
  {
    title: 'Three.js 360° 3D 모델링 및 셰이딩',
    detail: '마우스 드래그 회전·줌, 케이스 개폐 애니메이션, PBR 금속·무광 질감, 이어버드 수납 홈과 뚜껑 내부 홈 지오메트리를 코드로 제작했습니다.',
  },
  {
    title: '스튜디오 제품 사진 및 사용장면 이미지 생성',
    detail: '프롬프트에 맞춰 3가지 컬러의 스튜디오 제품 이미지 5종과 실제 착용·환경별 라이프스타일 이미지 5종을 생성했습니다.',
  },
  {
    title: '제품 카피 및 가상 데이터 작성',
    detail: '히어로 카피, 하드웨어 상세 제원, 모델 비교표, 가상 실구매자 리뷰 및 FAQ 문안을 한국어 테크 제품 톤에 맞게 작성했습니다.',
  },
];

const SOURCES = [
  {
    category: '프레임워크 & 3D 엔진',
    items: 'React 19 · TypeScript · Vite · Tailwind CSS v4 · Three.js (OrbitControls, RoomEnvironment) · Motion · Lucide React',
  },
  {
    category: '타이포그래피 (Google Fonts)',
    items: 'Plus Jakarta Sans · Noto Sans KR · JetBrains Mono (SIL Open Font License)',
  },
  {
    category: 'AI 생성 이미지 (총 10종)',
    items: '스튜디오 제품 이미지 5종 (미드나잇 블랙 세트, 세라믹 화이트 세트, 티타늄 실버 세트, 이어버드 매크로, 닫힌 케이스) · 사용장면 이미지 5종 (착용 디테일, 지하철, 야간 러닝, 카페, 비행기)',
  },
  {
    category: '가상 콘텐츠 안내',
    items: '페이지 내 브랜드명, 제품 가격, 사용자 리뷰 및 고객센터 안내는 학생 과제 시연을 위해 작성된 가상의 정보이며 실제 전화번호나 주소를 포함하지 않습니다.',
  },
];

export function CreditsSection() {
  return (
    <section id="credits" className="border-t border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
              Project Credits &amp; Attribution
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Credits · 제작 기여 및 출처 안내
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              본 웹사이트는 학생 과제용으로 제작되었으며, 기획·디렉팅(본인)과 구현·이미지 생성(AI)의 역할 구분 및 모든 사용 에셋의 출처를 투명하게 명시합니다.
            </p>
          </div>

          {/* What I Did vs What AI Did */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Student / Author */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8">
              <div className="border-b border-white/10 pb-4">
                <p className="font-mono text-xs text-[#60A5FA]">01 · Human Direction</p>
                <h3 className="mt-1 text-xl font-bold text-white">내가 한 일 (기획 및 디렉팅)</h3>
              </div>

              <dl className="mt-6 space-y-5">
                {MY_TASKS.map((task) => (
                  <div key={task.title} className="space-y-1">
                    <dt className="text-sm font-semibold text-white">{task.title}</dt>
                    <dd className="text-sm leading-relaxed text-zinc-400">{task.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* AI Contribution */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8">
              <div className="border-b border-white/10 pb-4">
                <p className="font-mono text-xs text-zinc-400">02 · AI Assistance</p>
                <h3 className="mt-1 text-xl font-bold text-white">AI가 한 일 (구현 및 생성)</h3>
              </div>

              <dl className="mt-6 space-y-5">
                {AI_TASKS.map((task) => (
                  <div key={task.title} className="space-y-1">
                    <dt className="text-sm font-semibold text-white">{task.title}</dt>
                    <dd className="text-sm leading-relaxed text-zinc-400">{task.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Sources & AI-Generated Image Disclosure */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8">
            <div className="flex flex-col gap-1 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-xs text-zinc-400">03 · Sources &amp; AI Image Disclosure</p>
                <h3 className="mt-1 text-lg font-bold text-white">
                  출처 및 AI 생성 이미지 표시 안내
                </h3>
              </div>
              <p className="text-xs font-medium text-[#60A5FA]">
                페이지 내 모든 실사 사진은 AI로 생성된 이미지입니다
              </p>
            </div>

            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              {SOURCES.map((source) => (
                <div key={source.category} className="space-y-1.5">
                  <dt className="text-xs font-semibold text-zinc-300">{source.category}</dt>
                  <dd className="text-sm leading-relaxed text-zinc-400">{source.items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
