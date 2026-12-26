export const SHIPPING_FEE = 17.9;

export function isDigitalProduct(product: { is_digital?: boolean }) {
  return product.is_digital === true;
}

export function productsOfType<T extends { is_digital?: boolean }>(products: T[], digital: boolean) {
  return products.filter((product) => isDigitalProduct(product) === digital);
}

export function purchaseRules(product: { is_digital?: boolean; price: number }) {
  const digital = isDigitalProduct(product);
  const shipping = digital ? 0 : SHIPPING_FEE;
  return { digital, shipping, total: product.price + shipping, requiresDelivery: !digital, requiresCpf: !digital };
}

export function directPaymentUrl(product: { payment_link: string }) {
  try {
    const url = new URL(product.payment_link);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
