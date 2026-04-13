import { useState, useEffect, useCallback } from 'react'

export type KiroState = 'idle' | 'swimming' | 'stopped' | 'gomen'

export interface KiroStateResult {
  state: KiroState
  stopPosition: number
  swimY: number
  onScreenTap: () => void
  onKiroTap: (e: React.MouseEvent | React.TouchEvent) => void
  onAnimationEnd: () => void
}

export function computeStopPosition(): number {
  return Math.floor(Math.random() * 61) + 20
}

export function useKiroState(): KiroStateResult {
  const [state, setState] = useState<KiroState>('idle')
  const [stopPosition, setStopPosition] = useState<number>(50)
  const swimY = 50

  // Task 3.2: onScreenTap — idle のときのみ swimming へ遷移
  const onScreenTap = useCallback(() => {
    if (state !== 'idle') return
    setStopPosition(computeStopPosition())
    setState('swimming')
  }, [state])

  // Task 3.3: onKiroTap — stopped のときのみ gomen へ遷移
  const onKiroTap = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    if (state !== 'stopped') return
    setState('gomen')
  }, [state])

  // swimming → stopped
  const onAnimationEnd = useCallback(() => {
    if (state !== 'swimming') return
    setState('stopped')
  }, [state])

  // Task 3.4: gomen → idle after 3000ms
  useEffect(() => {
    if (state !== 'gomen') return
    const timer = setTimeout(() => {
      setState('idle')
    }, 3000)
    return () => clearTimeout(timer)
  }, [state])

  return { state, stopPosition, swimY, onScreenTap, onKiroTap, onAnimationEnd }
}
