'use client'

import { useCallback, type ReactElement } from 'react'
import { useKiroInstances } from '../hooks/useKiroInstance'
import KiroCharacter from './KiroCharacter'

export default function KiroSwimmer(): ReactElement {
  const { instances, addKiro, updateInstance, removeInstance } = useKiroInstances()

  const handleAnimationEnd = useCallback((id: number) => {
    updateInstance(id, 'stopped')
  }, [updateInstance])

  const handleKiroTap = useCallback((id: number) => {
    updateInstance(id, 'gomen')
  }, [updateInstance])

  const handleGomenEnd = useCallback((id: number) => {
    removeInstance(id)
  }, [removeInstance])

  return (
    <>
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 0, cursor: 'pointer' }}
        onClick={addKiro}
      />
      {instances.map((kiro) => (
        <div key={kiro.id} style={{ position: 'relative', zIndex: 1 }}>
          <KiroCharacter
            id={kiro.id}
            state={kiro.state}
            stopPosition={kiro.stopPosition}
            swimY={kiro.swimY}
            onAnimationEnd={handleAnimationEnd}
            onKiroTap={handleKiroTap}
            onGomenEnd={handleGomenEnd}
          />
        </div>
      ))}
    </>
  )
}
