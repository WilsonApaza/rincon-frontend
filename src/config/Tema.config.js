import { colors } from './Colores.config.js';
export function applyTheme() {
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => root.style.setProperty(`--color-${key}`, value));
    for (const prefix of ['bs', 'cui']) {
        for (const [key, value] of Object.entries({ primary: colors.primary, secondary: colors.secondary, 'body-bg': colors.background, 'body-color': colors.text, 'border-color': colors.border, success: colors.success, danger: colors.danger, warning: colors.warning })) {
            root.style.setProperty(`--${prefix}-${key}`, value);
            if (/^#[0-9a-f]{6}$/i.test(value))
                root.style.setProperty(`--${prefix}-${key}-rgb`, [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)).join(','));
        }
    }
}
