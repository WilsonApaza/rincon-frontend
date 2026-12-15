import test from 'node:test';
import assert from 'node:assert/strict';
const storage = new Map();
globalThis.localStorage = { getItem: k => storage.get(k) || null, setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k) };
const { initialize, getData, saveRecord, deactivateRecord } = await import('../src/services/Repositorio.service.js');
const { login, logout, register, requestReset, resetPassword } = await import('../src/modules/auth/Auth.service.js');
const { createOrder, decideOrder, advanceOrder, sale } = await import('../src/modules/pedidos/Pedidos.service.js');
const { strength } = await import('../src/shared/utils/Formato.js');
await initialize();
const admin = getData().usuarios.find(u => u.rol === 'admin');
const seller = getData().usuarios.find(u => u.rol === 'vendedor');
const customer = getData().usuarios.find(u => u.rol === 'cliente');
const stock = () => getData().productos.find(p => p.id === 'p1').variantes[0].stock;
const cart = [{ productId: 'p1', variantId: 'p1-0-0', quantity: 1 }];
const delivery = { tipo: 'envio', departamento: 'Santa Cruz', nombre: 'Valeria', telefono: '70000001', municipio: 'Santa Cruz', direccion: 'Agencia de prueba' };
const receipt = 'data:image/png;base64,DEMO';
test('Tres roles iniciales, hash y evaluación de contraseña', () => { assert.equal(getData().usuarios.length, 3); assert.equal(strength('123'), 'Débil'); assert.equal(strength('abc12345'), 'Intermedio'); assert.equal(strength('RinconAdmin2026!'), 'Fuerte'); assert.notEqual(admin.clave, 'RinconAdmin2026!'); });
test('Login correcto y log de salida', async () => { assert.equal(await login(admin.correo, 'RinconAdmin2026!', true), admin.id); logout(admin); assert.equal(getData().logs[0].evento, 'Salida'); assert.equal(getData().logs[1].evento, 'Ingreso'); });
test('Tres fallos bloquean la cuenta', async () => {
    for (let i = 0; i < 3; i++)
        await assert.rejects(login(seller.correo, 'bad', true));
    await assert.rejects(login(seller.correo, 'RinconVentas2026!', true), /bloqueada/);
});
test('Registro de cliente y recuperación demo', async () => { const email = 'prueba@example.com'; const id = await register({ nombre: 'Prueba', correo: email, telefono: '70000000', password: 'PruebaCliente2026!' }); const code = requestReset(email); await resetPassword(email, code, 'NuevaClave2026!'); assert.equal(await login(email, 'NuevaClave2026!', false), id); await assert.rejects(resetPassword(email, code, 'OtraClave2026!')); });
test('Pedido reserva stock, vendedor no puede confirmar, administrador confirma una vez y vendedor despacha', () => { const before = stock(); const o = createOrder(customer, cart, delivery, receipt, 'REF-001'); assert.equal(stock(), before - 1); assert.equal(o.total, 119); assert.equal(getData().ventas.length, 0); assert.throws(() => decideOrder(o.id, true, seller), /Solo administrador/); decideOrder(o.id, true, admin); assert.equal(stock(), before - 1); assert.equal(getData().ventas.length, 1); assert.throws(() => decideOrder(o.id, true, admin)); assert.ok(getData().notificaciones.some(n => n.role === 'vendedor')); advanceOrder(o.id, seller); assert.throws(() => advanceOrder(o.id, seller)); advanceOrder(o.id, seller, { empresa: 'Demo', guia: 'G1' }); advanceOrder(o.id, seller); assert.equal(getData().pedidos.find(x => x.id === o.id).estado, 'Entregado'); });
test('Rechazo libera stock y no genera venta; referencia no se reutiliza', () => { const before = stock(); const o = createOrder(customer, cart, delivery, receipt, 'REF-002'); decideOrder(o.id, false, admin, 'No recibido'); assert.equal(stock(), before); assert.throws(() => createOrder(customer, cart, delivery, receipt, 'REF-002'), /Referencia/); assert.equal(getData().ventas.length, 1); });
test('Venta presencial descuenta stock, rechaza cantidades superiores', () => { const before = stock(); sale(seller, cart, 'general'); assert.equal(stock(), before - 1); assert.throws(() => sale(seller, [{ ...cart[0], quantity: 999 }], 'general'), /Stock insuficiente/); assert.equal(stock(), before - 1); });
test('Eliminación lógica conserva registros y bloquea ventas del producto', () => { deactivateRecord('productos', 'p1'); assert.equal(getData().productos.find(p => p.id === 'p1').activo, false); assert.throws(() => sale(seller, cart, 'general')); assert.ok(getData().ventas[0].lines.length); });
test('Renombrar categoría mantiene relación con productos', () => { saveRecord('categorias', { id: 'Poleras', nombre: 'Camisetas', activo: true }); assert.equal(getData().productos.find(p => p.id === 'p1').categoria, 'Camisetas'); });
