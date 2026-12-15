export const money = value => `Bs ${Number(value || 0).toFixed(2)}`;
export const date = value => new Date(value).toLocaleString('es-BO');
export const uid = () => crypto.randomUUID();
export const strength = password => password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password) ? 'Fuerte' : password.length >= 8 && /[a-z]/i.test(password) && /[0-9]/.test(password) ? 'Intermedio' : 'Débil';
export async function hash(password, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 310000, hash: 'SHA-256' }, key, 256);
    return Array.from(new Uint8Array(result), x => x.toString(16).padStart(2, '0')).join('');
}
export function readFile(file, max = 700000) {
    if (!file || file.size > max || !['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type))
        return Promise.reject(new Error('Archivo no válido o demasiado grande (máx. 700 KB).'));
    return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
}
