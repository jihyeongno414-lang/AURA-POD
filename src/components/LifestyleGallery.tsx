import { useEffect, useState } from 'react';
import { Headphones, X } from 'lucide-react';
import { RevealSection } from './RevealSection';

interface LifestyleScene {
  id: string;
  indexLabel: string;
  scenario: string;
  featureLink: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  aspect: '16/9' | '4/3';
}

const FEATURED_SCENE: LifestyleScene = {
  id: 'insertion',
  indexLabel: '01',
  scenario: '착용 디테일',
  featureLink: '4.5g 초경량 & 브러시드 티타늄 마감',
  title: '손끝으로 닿는 정밀한 메탈 질감과 즉각적인 밀착감',
  description:
    '무광 미드나잇 블랙 바디와 브러시드 티타늄 실버 스템, 은은한 시안 LED 링이 귀에 자연스럽게 안착됩니다. 4.5g의 가벼운 무게로 장시간 착용에도 이압감이 거의 없습니다.',
  imageSrc: `${import.meta.env.BASE_URL}src/assets/images/lifestyle_earbud_insertion_1794815738114.jpg`,
  imageAlt:
    '한 손으로 AURA 로고가 각인된 충전 케이스를 들고 다른 손으로 시안 LED 링이 빛나는 무선 이어폰을 귀에 착용하는 클로즈업 장면',
  aspect: '16/9',
};

const ENVIRONMENT_SCENES: LifestyleScene[] = [
  {
    id: 'subway',
    indexLabel: '02',
    scenario: '지하철 출근길',
    featureLink: '최대 -48dB 하이브리드 ANC',
    title: '혼잡한 출근길 객차 속에서도 흔들리지 않는 평온',
    description:
      '스쳐 지나가는 승객과 열차의 저주파 주행음을 -48dB 적응형 노이즈 캔슬링이 지워주어, 복잡한 지하철 안에서도 나만의 고요한 청음 공간을 유지합니다.',
    imageSrc: `${import.meta.env.BASE_URL}src/assets/images/lifestyle_subway_commute_1794815736092.jpg`,
    imageAlt:
      '혼잡한 지하철 객차 안에서 AURA Pods Pro를 착용한 채 평온한 표정으로 음악에 집중하고 있는 여성의 측면 프로필',
    aspect: '4/3',
  },
  {
    id: 'running',
    indexLabel: '03',
    scenario: '야간 러닝',
    featureLink: 'IP55 방수·방진 & 108° 안정 핏',
    title: '비 온 뒤 강변 러닝에서도 땀과 물방울에 강한 내구성',
    description:
      'IP55 등급 방수·방진 실링과 인체공학적 108° 노즐 설계로 격렬한 야간 러닝이나 가벼운 빗속에서도 흐트러짐 없이 귀에 단단히 고정됩니다.',
    imageSrc: `${import.meta.env.BASE_URL}src/assets/images/lifestyle_night_running_1794815736883.jpg`,
    imageAlt:
      '비 온 뒤 도심 강변을 따라 야간 러닝 중인 남성이 땀과 물방울이 맺힌 상태로 AURA Pods Pro를 안정적으로 착용한 모습',
    aspect: '4/3',
  },
  {
    id: 'cafe',
    indexLabel: '04',
    scenario: '카페 워크',
    featureLink: '블루투스 5.4 & 듀얼 멀티포인트',
    title: '노트북 작업과 통화를 끊김 없이 잇는 멀티포인트 워크플로우',
    description:
      '햇살이 들어오는 도심 카페에서도 노트북과 스마트폰에 동시 연결되어, 디자인 작업 중 걸려온 전화를 별도 페어링 전환 없이 즉시 응답할 수 있습니다.',
    imageSrc: `${import.meta.env.BASE_URL}src/assets/images/lifestyle_cafe_work_1794815736271.jpg`,
    imageAlt:
      '햇살이 드는 모던한 카페 원목 테이블에서 노트북으로 작업 중인 디자이너가 이어버드를 착용하고 있고 옆에 열린 AURA 충전 케이스가 놓인 장면',
    aspect: '4/3',
  },
  {
    id: 'airplane',
    indexLabel: '05',
    scenario: '야간 비행',
    featureLink: '최대 36시간 배터리 & 공간 음향',
    title: '장거리 야간 비행의 엔진 소음을 잠재우는 36시간 몰입',
    description:
      '어두운 기내 창가석에서 내려다보는 야경과 함께 최대 36시간 넉넉한 배터리와 시안 LED 포인트로 장거리 여정 내내 쾌적한 사운드를 즐기세요.',
    imageSrc: `${import.meta.env.BASE_URL}src/assets/images/lifestyle_airplane_travel_1794815737370.jpg`,
    imageAlt:
      '야간 비행기 창가 좌석에 기대어 도시의 불빛을 바라보는 여행자의 귀에 시안 LED 링이 은은하게 빛나는 무선 이어폰이 착용된 모습',
    aspect: '4/3',
  },
];

function ResilientSceneImage({
  scene,
  className = '',
}: {
  scene: LifestyleScene;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#18181D] to-[#0D0D10] p-6 text-center ${className}`}
      >
        <Headphones className="h-8 w-8 text-zinc-500" aria-hidden="true" />
        <p className="text-xs font-medium text-zinc-300">{scene.scenario}</p>
      </div>
    );
  }

  return (
    <img
      src={scene.imageSrc}
      alt={scene.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
    />
  );
}

export function LifestyleGallery() {
  const [activeLightbox, setActiveLightbox] = useState<LifestyleScene | null>(null);

  useEffect(() => {
    if (!activeLightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveLightbox(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightbox]);

  return (
    <section id="lifestyle" className="border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
              In Every Moment
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              일상의 모든 소음을 지우는 다섯 가지 순간
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              출퇴근길 지하철부터 비 온 뒤 야간 러닝, 카페 작업과 장거리 비행까지. AURA Pods Pro가 함께하는 실제 사용 장면을 확인해 보세요.
            </p>
          </div>

          {/* Top Featured 16:9 Editorial Shot */}
          <button
            type="button"
            onClick={() => setActiveLightbox(FEATURED_SCENE)}
            className="group relative mt-10 block w-full overflow-hidden rounded-3xl border border-white/10 bg-[#121216] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]">
              <ResilientSceneImage scene={FEATURED_SCENE} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                <span className="font-mono font-semibold text-white">{FEATURED_SCENE.indexLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-white">{FEATURED_SCENE.scenario}</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-300">{FEATURED_SCENE.featureLink}</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-300">AI로 만든 이미지</span>
              </div>
              <h3 className="mt-2 max-w-2xl text-lg font-bold text-white sm:text-2xl">
                {FEATURED_SCENE.title}
              </h3>
              <p className="mt-2 hidden max-w-2xl text-sm leading-relaxed text-zinc-300 sm:block">
                {FEATURED_SCENE.description}
              </p>
            </div>
          </button>

          {/* 2x2 Environment Lifestyle Grid (4:3) */}
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {ENVIRONMENT_SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setActiveLightbox(scene)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121216] text-left transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#09090B]">
                  <ResilientSceneImage scene={scene} />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center gap-2 text-xs text-zinc-200">
                    <span className="font-mono font-semibold text-white">{scene.indexLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-white">{scene.scenario}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-300">{scene.featureLink}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-300">AI로 만든 이미지</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-base font-bold leading-snug text-white sm:text-lg">
                      {scene.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {scene.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </RevealSection>
      </div>

      {/* Lightbox Detail Modal */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setActiveLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121216] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveLightbox(null)}
              aria-label="이미지 크게 보기 닫기"
              className="absolute top-4 right-4 z-10 rounded-lg border border-white/15 bg-black/70 p-2 text-zinc-200 hover:bg-black hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="max-h-[70vh] w-full overflow-hidden bg-[#09090B]">
              <ResilientSceneImage scene={activeLightbox} className="max-h-[70vh] object-contain" />
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="font-mono text-white">{activeLightbox.indexLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#60A5FA]">{activeLightbox.scenario}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLightbox.featureLink}</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-300">AI로 만든 이미지</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-white">{activeLightbox.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {activeLightbox.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
