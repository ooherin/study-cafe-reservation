import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import type { Funnels } from "@/app/hooks/funnels";

const STEP_PARAM = 'step'

const getStepUrl = (step: string) => {
  const url = new URL(window.location.href)
  url.searchParams.set(STEP_PARAM, step)
  return url
}

interface FunnelProps<Step extends string, Context> {
  context: Context;
  // 단계를 옮긴다. 두 번째 인자로 넘긴 값은 컨텍스트에 합쳐진다
  // replace면 방문 기록을 쌓지 않아서, 뒤로가기로 지금 단계에 돌아올 수 없다
  goTo: (step: Step, nextContext?: Partial<Context>, options?: { replace?: boolean }) => void;
  // 브라우저 뒤로가기와 같다
  goBack: () => void;
}

interface Props<Step extends string, Context> {
  initialStep: Step;
  initialContext: Context;
  // 일반 함수로 호출되므로 이 안에서 훅을 직접 쓰지 말고, 훅은 반환하는 컴포넌트 안에서 쓴다
  funnels: Record<Step, (props: FunnelProps<Step, Context>) => ReactNode>;
}

type FunnelName = keyof Funnels
type StepOf<Name extends FunnelName> = Funnels[Name]['step']
type ContextOf<Name extends FunnelName> = Funnels[Name]['context']

// 퍼널 이름별로 컨텍스트를 담아서, 퍼널 안에 다른 퍼널이 있어도 이름으로 구분한다
const FunnelContext = createContext<{ [Name in FunnelName]?: ContextOf<Name> }>({})

// 현재 단계의 화면을 반환한다. name은 funnels.ts에 등록한 이름
export const useFunnel = <Name extends FunnelName>(
  name: Name,
  { initialStep, initialContext, funnels }: Props<StepOf<Name>, ContextOf<Name>>,
) => {
  const outerContexts = useContext(FunnelContext)
  const [state, setState] = useState({ step: initialStep, context: initialContext })

  // 컨텍스트는 새로고침하면 사라지므로, 이번에 거쳐 온 단계만 URL로 열 수 있게 함
  const [visitedSteps, setVisitedSteps] = useState<string[]>([initialStep])

  useEffect(() => {
    const syncStepWithUrl = () => {
      const urlStep = new URLSearchParams(window.location.search).get(STEP_PARAM) ?? initialStep
      const step = visitedSteps.includes(urlStep) ? urlStep as StepOf<Name> : initialStep

      if (step !== urlStep) window.history.replaceState(null, '', getStepUrl(step))
      setState((prev) => prev.step === step ? prev : { ...prev, step })
    }

    syncStepWithUrl() // 새로고침하거나 링크로 들어온 경우
    window.addEventListener('popstate', syncStepWithUrl) // 뒤로가기, 앞으로가기
    return () => window.removeEventListener('popstate', syncStepWithUrl)
  }, [initialStep, visitedSteps])

  const goTo: FunnelProps<StepOf<Name>, ContextOf<Name>>['goTo'] = (step, nextContext, { replace = false } = {}) => {
    setVisitedSteps((prev) => prev.includes(step) ? prev : [...prev, step])
    if (replace) window.history.replaceState(null, '', getStepUrl(step))
    else window.history.pushState(null, '', getStepUrl(step))
    setState((prev) => ({ step, context: { ...prev.context, ...nextContext } }))
  }

  const goBack = () => window.history.back()

  return (
    <FunnelContext value={{ ...outerContexts, [name]: state.context }}>
      {funnels[state.step]({ context: state.context, goTo, goBack })}
    </FunnelContext>
  )
}

// 스텝 컴포넌트 안에서 이름에 맞는 퍼널의 컨텍스트를 꺼낸다
export const useFunnelContext = <Name extends FunnelName>(name: Name): ContextOf<Name> => {
  const context = useContext(FunnelContext)[name]
  if (context === undefined) throw new Error(`useFunnelContext('${name}')는 ${name} 퍼널 안에서만 쓸 수 있습니다`)
  return context
}
