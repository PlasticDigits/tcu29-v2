import { create } from 'zustand'

interface SessionState {
  slippageBps: number
  setSlippageBps: (value: number) => void
}

export const useSessionStore = create<SessionState>((set) => ({
  slippageBps: 30,
  setSlippageBps: (value) => set({ slippageBps: value }),
}))

