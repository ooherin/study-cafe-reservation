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
  goTo: (step: Step, nextContext?: Partial<Context>, options?: { replace?: boolean }) => void;
  goBack: () => void;
}

interface Props<Step extends string, Context> {
  initialStep: Step;
  initialContext: Context;
  funnels: Record<Step, (props: FunnelProps<Step, Context>) => ReactNode>;
}

type FunnelName = keyof Funnels
type StepOf<Name extends FunnelName> = Funnels[Name]['step']
type ContextOf<Name extends FunnelName> = Funnels[Name]['context']

const FunnelContext = createContext<{ [Name in FunnelName]?: ContextOf<Name> }>({})

export const useFunnel = <Name extends FunnelName>(
  name: Name,
  { initialStep, initialContext, funnels }: Props<StepOf<Name>, ContextOf<Name>>,
) => {
  const outerContexts = useContext(FunnelContext)
  const [state, setState] = useState({ step: initialStep, context: initialContext })

  const [visitedSteps, setVisitedSteps] = useState<string[]>([initialStep])

  useEffect(() => {
    const syncStepWithUrl = () => {
      const urlStep = new URLSearchParams(window.location.search).get(STEP_PARAM) ?? initialStep
      const step = visitedSteps.includes(urlStep) ? urlStep as StepOf<Name> : initialStep

      if (step !== urlStep) {
        window.history.replaceState(null, '', getStepUrl(step))
      }

      setState((prev) => prev.step === step ? prev : { ...prev, step })
    }

    syncStepWithUrl()
    window.addEventListener('popstate', syncStepWithUrl)
    return () => window.removeEventListener('popstate', syncStepWithUrl)
  }, [initialStep, visitedSteps])

  const goTo: FunnelProps<StepOf<Name>, ContextOf<Name>>['goTo'] = (step, nextContext, { replace = false } = {}) => {
    setVisitedSteps((prev) => prev.includes(step) ? prev : [...prev, step])

    if (replace) {
      window.history.replaceState(null, '', getStepUrl(step))
    } else {
      window.history.pushState(null, '', getStepUrl(step))
    }

    setState((prev) => ({ step, context: { ...prev.context, ...nextContext } }))
  }

  const goBack = () => window.history.back()

  return (
    <FunnelContext value={{ ...outerContexts, [name]: state.context }}>
      {funnels[state.step]({ context: state.context, goTo, goBack })}
    </FunnelContext>
  )
}

export const useFunnelContext = <Name extends FunnelName>(name: Name): ContextOf<Name> => {
  const context = useContext(FunnelContext)[name]
  if (context === undefined) throw new Error(`useFunnelContext('${name}')는 ${name} 퍼널 안에서만 쓸 수 있습니다`)
  return context
}
