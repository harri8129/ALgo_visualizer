/**
 * useKeyboard Hook
 * Handles keyboard shortcuts for visualizer controls
 */
import { useEffect } from 'react';
import { useVisualizerStore } from '../store/visualizerStore';

export const useKeyboard = () => {
    const {
        isPlaying,
        play,
        pause,
        nextFrame,
        previousFrame,
        reset,
    } = useVisualizerStore();

    useEffect(() => {
        const handleKeyPress = (e) => {
            // Ignore if typing in input/textarea
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            // Ignore if typing in Monaco editor (check for contenteditable or Monaco-specific classes)
            if (e.target.contentEditable === 'true' ||
                e.target.closest('.monaco-editor') ||
                e.target.closest('[contenteditable="true"]')) {
                return;
            }

            switch (e.key) {
                case ' ': // Space - play/pause
                    e.preventDefault();
                    isPlaying ? pause() : play();
                    break;
                case 'ArrowRight': // Right arrow - next frame
                    e.preventDefault();
                    pause();
                    nextFrame();
                    break;
                case 'ArrowLeft': // Left arrow - previous frame
                    e.preventDefault();
                    pause();
                    previousFrame();
                    break;
                case 'r': // R - reset (only if not in editor)
                case 'R':
                    e.preventDefault();
                    reset();
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [isPlaying, play, pause, nextFrame, previousFrame, reset]);
};
