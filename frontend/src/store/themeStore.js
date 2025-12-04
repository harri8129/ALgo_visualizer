/**
 * Theme Store - Zustand
 * Manages dark/light theme state
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
    persist(
        (set) => ({
            theme: 'dark',
            toggleTheme: () =>
                set((state) => {
                    const newTheme = state.theme === 'light' ? 'dark' : 'light';
                    document.documentElement.setAttribute('data-theme', newTheme);
                    return { theme: newTheme };
                }),
            setTheme: (theme) => {
                document.documentElement.setAttribute('data-theme', theme);
                set({ theme });
            },
        }),
        {
            name: 'theme-storage',
        }
    )
);

// Initialize theme on load
const theme = useThemeStore.getState().theme;
document.documentElement.setAttribute('data-theme', theme);
