/**
 * useAnimation Hook
 * Manages automatic playback of execution frames
 */
import { useEffect } from 'react';
import { useVisualizerStore } from '../store/visualizerStore';

export const useAnimation = () => {
    const {
        isPlaying,
        playbackSpeed,
        nextFrame,
        pause,
    } = useVisualizerStore();

    useEffect(() => {
        if (!isPlaying) return;

        // Calculate delay based on playback speed
        const delay = 1000 / playbackSpeed;

        const interval = setInterval(() => {
            nextFrame();
        }, delay);

        return () => clearInterval(interval);
    }, [isPlaying, playbackSpeed, nextFrame]);

    return { isPlaying, pause };
};
