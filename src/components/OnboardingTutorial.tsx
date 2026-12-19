import React, { useEffect, useState } from 'react';
import { Sparkles, ChevronRight, X } from 'lucide-react';
import { soundEffects } from '../utils/SoundEffects';

export interface TutorialStep {
  id: string;
  target: string;
  title: string;
  description: string;
  hint: string;
}

export const ONBOARDING_STEPS: TutorialStep[] = [
  {
    id: 'move',
    target: 'combat-move',
    title: 'Bước 1/5: Di Chuyển',
    description: 'Dùng cần điều khiển trên màn hình hoặc phím A / D, mũi tên Trái / Phải để tiến lùi.',
    hint: 'Giữ khoảng cách hợp lý giúp né đòn chí mạng của yêu thú.',
  },
  {
    id: 'attack',
    target: 'combat-attack',
    title: 'Bước 2/5: Tấn Công',
    description: 'Nhấn nút Đánh (hoặc phím J / Space) để tung liên kích kiếm pháp cơ bản.',
    hint: 'Đòn đánh thường không tốn Chân Nguyên (MP) và tích lũy nộ khí.',
  },
  {
    id: 'skill1',
    target: 'combat-skill-1',
    title: 'Bước 3/5: Tung Chiêu Ngũ Hành',
    description: 'Nhấn Chiêu 1 (hoặc phím K) khi đủ MP để thi triển tuyệt kỹ hệ Linh Căn.',
    hint: 'Các chiêu thức có thời gian hồi chiêu ngắn và sát thương vượt trội.',
  },
  {
    id: 'pill',
    target: 'combat-hp-pill',
    title: 'Bước 4/5: Dùng Đan Hồi Phục',
    description: 'Nhấn nút Đan HP (hoặc phím 1) khi sinh lực xuống thấp để hồi phục ngay.',
    hint: 'Bạn có thể luyện thêm Linh Đan trong mục Túi & Rèn hoặc Linh Điền.',
  },
  {
    id: 'bag',
    target: 'nav-forge',
    title: 'Bước 5/5: Mở Túi & Rèn',
    description: 'Mở tab Túi & Rèn ở thanh dưới cùng để mặc trang bị mới nhặt và cường hóa sức mạnh.',
    hint: 'Hoàn thành! Chúc đạo hữu thuận lợi bước vào con đường Tu Tiên.',
  },
];

interface OnboardingTutorialProps {
  isOpen: boolean;
  onComplete: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ isOpen, onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const currentStep = ONBOARDING_STEPS[stepIndex] || ONBOARDING_STEPS[0];

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      return;
    }

    const updateRect = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-tutorial-target="${currentStep.target}"]`
      );
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setRect(null);
        return;
      }
      setRect({
        top: Math.max(4, r.top - 6),
        left: Math.max(4, r.left - 6),
        width: r.width + 12,
        height: r.height + 12,
      });
    };

    updateRect();
    const timer = window.setInterval(updateRect, 250);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [isOpen, currentStep.target, stepIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  const isLast = stepIndex >= ONBOARDING_STEPS.length - 1;

  const handleNext = () => {
    soundEffects.playClick();
    if (isLast) {
      onComplete();
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentStep.title}
      className="fixed inset-0 z-[85] pointer-events-auto"
    >
      {/* Backdrop */}
      {!rect ? (
        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px]" />
      ) : (
        <div
          className="absolute rounded-2xl border-2 border-amber-400 pointer-events-none transition-all duration-200"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.78), 0 0 24px rgba(251, 191, 36, 0.55)',
          }}
        />
      )}

      {/* Tutorial Card */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 w-[calc(100vw-24px)] max-w-md rounded-2xl bg-slate-900 border border-amber-500/50 p-4 sm:p-5 shadow-2xl ${
          rect && rect.top > window.innerHeight * 0.52 ? 'top-6 sm:top-10' : 'bottom-24 sm:bottom-24'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-300 font-serif font-bold text-title">
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>{currentStep.title}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onComplete();
            }}
            aria-label="Bỏ qua hướng dẫn"
            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-body text-slate-200 mt-2 leading-relaxed">{currentStep.description}</p>
        <p className="text-caption text-amber-300/90 mt-1.5">{currentStep.hint}</p>

        {/* Step dots */}
        <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {ONBOARDING_STEPS.map((s, idx) => (
              <span
                key={s.id}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-5 bg-amber-400'
                    : idx < stepIndex
                    ? 'w-2 bg-emerald-400'
                    : 'w-2 bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                onComplete();
              }}
              className="px-3 py-2 min-h-[40px] rounded-xl text-caption font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Bỏ qua
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-caption sm:text-body font-bold flex items-center gap-1 transition cursor-pointer"
            >
              <span>{isLast ? 'Bắt đầu tu luyện' : 'Tiếp theo'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTutorial;
