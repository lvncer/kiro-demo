import Image from 'next/image'
import { useEffect } from 'react'
import type { KiroState } from '../hooks/useKiroInstance'

export interface KiroCharacterProps {
  id: number
  state: KiroState
  stopPosition: number
  swimY: number
  onAnimationEnd: (id: number) => void
  onKiroTap: (id: number) => void
  onGomenEnd: (id: number) => void
}

const IMAGE_MAP: Record<KiroState, string> = {
  swimming: '/kiro-oyogu.png',
  stopped: '/kiro-hutuu.png',
  gomen: '/kiro-gomen.png',
}

export default function KiroCharacter({
  id,
  state,
  stopPosition,
  swimY,
  onAnimationEnd,
  onKiroTap,
  onGomenEnd,
}: KiroCharacterProps) {
  useEffect(() => {
    if (state !== 'gomen') return
    const timer = setTimeout(() => onGomenEnd(id), 3000)
    return () => clearTimeout(timer)
  }, [state, id, onGomenEnd])

  const src = IMAGE_MAP[state]

  if (state === 'swimming') {
    return (
      <div
        className="kiro-swimming"
        style={
          {
            top: `${swimY}vh`,
            '--stop-position': `${stopPosition}%`,
          } as React.CSSProperties
        }
        onAnimationEnd={() => onAnimationEnd(id)}
      >
        <Image src={src} alt="kiro" width={100} height={100} style={{ pointerEvents: 'none' }} />
      </div>
    )
  }

  return (
    <div
      style={{ position: 'fixed', top: `${swimY}vh`, left: `${stopPosition}%` }}
      onClick={() => onKiroTap(id)}
      onTouchEnd={() => onKiroTap(id)}
    >
      <Image src={src} alt="kiro" width={100} height={100} />
    </div>
  )
}
