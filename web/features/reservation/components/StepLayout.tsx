import { ReactNode, SubmitEvent } from "react";

const STEP_COUNT = 3 // 완료 화면은 세지 않음

interface Props {
  stepNumber?: number;
  title: string;
  description?: string;
  onBack?: () => void;
  isBackDisabled?: boolean;
  hint?: string; // 하단 버튼 바로 위에 보이는 한 줄
  submitLabel: string;
  isSubmitDisabled?: boolean;
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

// 모든 단계가 같이 쓰는 틀. 상단 바와 하단 버튼의 위치가 단계마다 같다
export default function StepLayout({
  stepNumber, title, description, onBack, isBackDisabled, hint, submitLabel, isSubmitDisabled, onSubmit, children,
}: Props) {
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit(e)
  }

  return (
    <form className="step" onSubmit={handleSubmit}>
      <header className="step-bar">
        {onBack ? (
          <button type="button" className="icon-button" aria-label="이전 단계" onClick={onBack} disabled={isBackDisabled}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        ) : <span />}
        <span>스터디카페 예약</span>
        {stepNumber && (
          <span className="step-count" role="img" aria-label={`${STEP_COUNT}단계 중 ${stepNumber}단계`}>
            {stepNumber}/{STEP_COUNT}
          </span>
        )}
      </header>

      <div className="step-body">
        <div className="step-heading">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </div>

      <footer className="step-footer">
        {hint && <p className="step-hint" aria-live="polite">{hint}</p>}
        <button type="submit" className="button" disabled={isSubmitDisabled}>{submitLabel}</button>
      </footer>
    </form>
  );
}
