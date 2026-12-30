import { readFileSync } from 'node:fs';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [
        vue(),
        {
            name: 'voidx-client-styles',
            apply: 'build',
            /**
             * Include the client stylesheet in the published adapter.
             * @returns {void}
             */
            generateBundle() {
                const url = new URL(import.meta.resolve('@voidx.at/client/style.css'));

                this.emitFile({
                    type: 'asset',
                    fileName: 'style.css',
                    source: readFileSync(url),
                });
            },
        },
    ],
    test: {
        environment: 'jsdom',
    },
    environments: {
        client: {
            build: {
                lib: {
                    entry: 'src/index.ts',
                    formats: ['es', 'cjs'],
                    /**
                     * Select the module extension.
                     * @param format Output format.
                     * @returns {string} The entry file name.
                     */
                    fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
                },
                rolldownOptions: { external: ['vue', '@voidx.at/client'] },
            },
        },
        browser: {
            consumer: 'client',
            build: {
                emptyOutDir: false,
                lib: {
                    entry: 'src/index.ts',
                    formats: ['es'],
                    /**
                     * Name the browser module that includes the VOIDX client.
                     * @returns {string} The browser entry file.
                     */
                    fileName: () => 'voidx-vue.js',
                },
                rolldownOptions: { external: ['vue'] },
            },
        },
    },
    builder: {
        /**
         * Build package exports before adding the browser module to the same directory.
         * @param builder Vite environment builder.
         * @returns {Promise<void>}
         */
        async buildApp(builder) {
            await builder.build(builder.environments.client);
            await builder.build(builder.environments.browser);
        },
    },
});
