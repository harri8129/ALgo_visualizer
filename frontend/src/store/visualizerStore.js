/**
 * Visualizer Store - Zustand
 * Manages execution state, frames, and playback
 */
import { create } from 'zustand';

export const useVisualizerStore = create((set, get) => ({
    // Execution state
    frames: [],
    currentFrame: 0,
    isPlaying: false,
    playbackSpeed: 1, // 0.5x, 1x, 2x, 4x
    code: '',
    error: null,
    isLoading: false,

    // Actions
    setFrames: (frames) => set({ frames, currentFrame: 0 }),

    setCurrentFrame: (frame) => set({ currentFrame: frame }),

    setCode: (code) => set({ code }),

    setError: (error) => set({ error }),

    setIsLoading: (isLoading) => set({ isLoading }),

    setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

    play: () => set({ isPlaying: true }),

    pause: () => set({ isPlaying: false }),

    reset: () => set({
        currentFrame: 0,
        isPlaying: false,
    }),

    nextFrame: () => {
        const { currentFrame, frames } = get();
        if (currentFrame < frames.length - 1) {
            set({ currentFrame: currentFrame + 1 });
        } else {
            set({ isPlaying: false });
        }
    },

    previousFrame: () => {
        const { currentFrame } = get();
        if (currentFrame > 0) {
            set({ currentFrame: currentFrame - 1 });
        }
    },

    clearAll: () => set({
        frames: [],
        currentFrame: 0,
        isPlaying: false,
        error: null,
    }),
}));
