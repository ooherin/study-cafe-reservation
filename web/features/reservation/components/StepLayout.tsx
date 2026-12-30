import { ReactNode, SubmitEvent } from "react";

const STEP_COUNT = 3

interface Props {
  stepNumber?: number;
  title: string;
  description?: string;
  onBack?: () => void;
  isBackDisabled?: boolean;
  hint?: string;
  submitLabel: string;
  isSubmitDisabled?: boolean;
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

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
