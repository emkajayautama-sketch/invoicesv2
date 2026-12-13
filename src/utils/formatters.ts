const SATUAN = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
];

function terbilangChunk(n: number): string {
  if (n < 12) return SATUAN[n];
  if (n < 20) return `${SATUAN[n - 10]} Belas`;
  if (n < 100) {
    const puluh = Math.floor(n / 10);
    const sisa = n % 10;
    return `${SATUAN[puluh]} Puluh${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
  }
  if (n < 200) {
    return `Seratus${n - 100 ? ' ' + terbilangChunk(n - 100) : ''}`;
  }
  if (n < 1000) {
    const ratus = Math.floor(n / 100);
    const sisa = n % 100;
    return `${SATUAN[ratus]} Ratus${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
  }
  if (n < 2000) {
    return `Seribu${n - 1000 ? ' ' + terbilangChunk(n - 1000) : ''}`;
  }
  if (n < 1000000) {
    const ribu = Math.floor(n / 1000);
    const sisa = n % 1000;
    return `${terbilangChunk(ribu)} Ribu${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
  }
  if (n < 1000000000) {
    const juta = Math.floor(n / 1000000);
    const sisa = n % 1000000;
    return `${terbilangChunk(juta)} Juta${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
  }
  if (n < 1000000000000) {
    const miliar = Math.floor(n / 1000000000);
    const sisa = n % 1000000000;
    return `${terbilangChunk(miliar)} Miliar${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
  }
  const triliun = Math.floor(n / 1000000000000);
  const sisa = n % 1000000000000;
  return `${terbilangChunk(triliun)} Triliun${sisa ? ' ' + terbilangChunk(sisa) : ''}`;
}

export function toTerbilangRupiah(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  if (!Number.isFinite(rounded) || rounded === 0) return 'Nol Rupiah';
  return `${terbilangChunk(rounded).replace(/\s+/g, ' ').trim()} Rupiah`;
}

export function formatIdNumber(amount: number, withDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(safe);
}

export function formatCurrency(
  amount: number,
  prefix = 'Rp. ',
  withDecimals = false
): string {
  const formatted = formatIdNumber(amount, withDecimals);
  return prefix ? `${prefix}${formatted}` : formatted;
}

export function calculateInvoiceTotals(
  items: { qty: number; unitPrice: number; taxed: boolean }[],
  taxRate: number,
  otherFee: number
) {
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const taxableBase = items.reduce(
    (sum, item) =>
      item.taxed ? sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0) : sum,
    0
  );
  const safeTaxRate = Number(taxRate) || 0;
  const taxDue = Math.round((taxableBase * safeTaxRate) / 100);
  const safeOther = Number(otherFee) || 0;
  const totalDue = subtotal + taxDue + safeOther;

  return {
    subtotal,
    taxableBase,
    taxDue,
    otherFee: safeOther,
    totalDue,
  };
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
