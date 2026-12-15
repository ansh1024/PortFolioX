// Validate the fields consumed by the UI without requiring optional legacy data.
export const recordObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
export const recordId = value => typeof value === 'string' && !!value.trim();
export const optionalText = value => value == null || typeof value === 'string';
export const optionalNumber = value => value == null || ((typeof value === 'number' || typeof value === 'string') && String(value).trim() !== '' && Number.isFinite(Number(value)));
export const uniqueRecords = (records, valid, key) => Array.isArray(records) && records.every(valid) && new Set(records.map(item => item[key])).size === records.length;
