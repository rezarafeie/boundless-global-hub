export interface CheckoutDraft { firstName: string; lastName: string; email: string; phone: string; countryCode: string }

const KEY = 'academy_checkout_draft';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

/** Keeps the form on this device only, so returning from a gateway does not mean typing it again. */
export function saveCheckoutDraft(form: CheckoutDraft, storage: Storage = localStorage) {
  try { storage.setItem(KEY, JSON.stringify({ form, savedAt: Date.now() })); } catch { /* storage unavailable */ }
}

export function readCheckoutDraft(storage: Storage = localStorage, now = Date.now()): CheckoutDraft | null {
  try {
    const saved = JSON.parse(storage.getItem(KEY) || 'null');
    if (!saved?.form) return null;
    if (now - saved.savedAt > MAX_AGE) { storage.removeItem(KEY); return null; }
    const text = (value: unknown) => (typeof value === 'string' ? value : '');
    const { firstName, lastName, email, phone, countryCode } = saved.form;
    return { firstName: text(firstName), lastName: text(lastName), email: text(email), phone: text(phone), countryCode: text(countryCode) || '+98' };
  } catch { return null; }
}
