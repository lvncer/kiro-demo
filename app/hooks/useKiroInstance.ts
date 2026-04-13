'use client'

import { useState, useEffect, useCallback } from 'react'
import { computeStopPosition } from './useKiroState'

export type KiroState = 'swimming' | 'stopped' | 'gomen'

export interface KiroInstance {
  id: number
  state: KiroState
  stopPosition: number
  swimY: number
}

let nextId = 0

export function useKiroInstances() {
  const [instances, setInstances] = useState<KiroInstance[]>([])

  const addKiro = useCallback(() => {
    const id = nextId++
    const swimY = Math.floor(Math.random() * 70) + 10 // 10〜80vh
    setInstances((prev) => [
      ...prev,
      { id, state: 'swimming', stopPosition: computeStopPosition(), swimY },
    ])
  }, [])

  const updateInstance = useCallback((id: number, state: KiroState) => {
    setInstances((prev) =>
      prev.map((k) => (k.id === id ? { ...k, state } : k))
    )
  }, [])

  const removeInstance = useCallback((id: number) => {
    setInstances((prev) => prev.filter((k) => k.id !== id))
  }, [])

  return { instances, addKiro, updateInstance, removeInstance }
}
