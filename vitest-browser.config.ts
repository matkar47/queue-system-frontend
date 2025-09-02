import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

function pathResolve(dir: string) {
    return resolve(process.cwd(), '.', dir);
}

export default defineConfig({
    plugins: [react()],
    test: {
        browser: {
            enabled: true,       // Włącz tryb przeglądarki
            provider: 'playwright', // Użyj Playwright jako dostawcy
            instances: [{ browser: 'firefox' }], 
        },
        environment: 'jsdom', // Środowisko testowe
        setupFiles: ['./setup.ts'],
        globals: true, // Globalne zmienne
    },
    resolve: {
        alias: {
            '@': pathResolve('src')
        }
    }
});
