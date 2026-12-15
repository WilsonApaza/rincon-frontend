export function isVisible(data, product) {
    return Boolean(product?.activo && data.categorias.some(c => c.activo && c.nombre === product.categoria) && data.marcas.some(m => m.activo && m.nombre === product.marca));
}
