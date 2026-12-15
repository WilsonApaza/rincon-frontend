import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({

    plugins: [react()],

    build: {

        rollupOptions: {

            output: {

                manualChunks(id) {

                    if (!id.includes('node_modules')) {
                        return;
                    }

                    if (
                        id.includes('/recharts/') ||
                        id.includes('/d3-')
                    ) {
                        return 'graficos';
                    }

                    if (id.includes('/@coreui/')) {
                        return 'coreui';
                    }

                    if (
                        id.includes('/react-bootstrap/') ||
                        id.includes('/@restart/')
                    ) {
                        return 'bootstrap';
                    }
                }
            }
        }
    }
});