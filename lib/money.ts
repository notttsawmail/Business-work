export function parsePaisa(input: unknown): number {
  const normal = String(input ?? '').replace(/,/g, '').trim();
  if (!normal) return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(normal)) throw new Error('Enter a valid NPR amount.');
  const [whole, fraction = ''] = normal.split('.');
  const value = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Enter a valid NPR amount.');
  return value;
}

export function formatNpr(paisa: number, withLabel = false) {
  const value = Number(paisa) || 0;
  const absolute = Math.abs(value);
  const rupees = Math.floor(absolute / 100);
  const suffix = absolute % 100 ? `.${String(absolute % 100).padStart(2, '0')}` : '';
  const output = `${value < 0 ? '-' : ''}${rupees.toLocaleString('en-IN')}${suffix}`;
  return withLabel ? `NPR ${output}` : output;
}

export function paisaToInput(paisa: number) {
  if (!paisa) return '';
  const rupees = Math.floor(paisa / 100);
  const fraction = paisa % 100;
  return fraction ? `${rupees}.${String(fraction).padStart(2, '0')}` : String(rupees);
}
