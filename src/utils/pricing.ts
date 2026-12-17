import type { DiscountConfig, Publisher, Report } from '../types/domain';

export interface EffectiveLicensePricing {
  single: number;
  multi: number;
  enterprise: number;
  baseSingle: number;
  baseMulti: number;
  baseEnterprise: number;
  activeDiscount?: DiscountConfig;
  discountSource: 'report' | 'publisher' | 'none';
}

function applyDiscount(price: number, discount?: DiscountConfig): number {
  if (!discount || !discount.enabled || discount.value <= 0) return price;
  if (discount.type === 'percent') {
    return Math.max(0, Math.round(price * (1 - discount.value / 100)));
  }
  return Math.max(0, Math.round(price - discount.value));
}

export function getEffectiveReportPricing(report: Report, publisher?: Publisher): EffectiveLicensePricing {
  const baseSingle = report.pricing.single || publisher?.defaultPricing?.single || 3800;
  const baseMulti = report.pricing.multi || publisher?.defaultPricing?.multi || 5800;
  const baseEnterprise = report.pricing.enterprise || publisher?.defaultPricing?.enterprise || 8600;

  let activeDiscount: DiscountConfig | undefined;
  let discountSource: 'report' | 'publisher' | 'none' = 'none';

  if (report.discount?.enabled && report.discount.value > 0) {
    activeDiscount = report.discount;
    discountSource = 'report';
  } else if (publisher?.discount?.enabled && publisher.discount.value > 0) {
    activeDiscount = publisher.discount;
    discountSource = 'publisher';
  }

  return {
    single: applyDiscount(baseSingle, activeDiscount),
    multi: applyDiscount(baseMulti, activeDiscount),
    enterprise: applyDiscount(baseEnterprise, activeDiscount),
    baseSingle,
    baseMulti,
    baseEnterprise,
    activeDiscount,
    discountSource,
  };
}
