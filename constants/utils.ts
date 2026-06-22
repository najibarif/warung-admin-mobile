export function formatPrice(price: number): string {
  return 'Rp ' + Number(price || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatDate(dateString: string, monthFormat: 'short' | 'long' = 'short'): string {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: monthFormat,
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getProductImageUrl(product: any): string {
  const name = product?.name || 'Produk';
  if (product?.image) return product.image;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=76`;
}
