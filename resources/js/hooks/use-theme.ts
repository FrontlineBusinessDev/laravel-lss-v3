import { useEffect } from 'react';
import { useLocalStorage } from './use-local-storage';

/** App-wide light/dark mode. Toggles the `dark` class on <html> (see `.dark` tokens in app.css). */
export function useTheme() {
    const [dark, setDark] = useLocalStorage('app:dark', false);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', dark);

        return () => document.documentElement.classList.remove('dark');
    }, [dark]);

    return { dark, toggle: () => setDark((prev) => !prev) };
}
