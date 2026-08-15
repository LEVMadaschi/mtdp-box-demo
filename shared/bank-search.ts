export function normalizeBankSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function filterBankNames(names: string[], query: string) {
  const normalizedQuery = normalizeBankSearch(query);
  return names.filter((name) => normalizeBankSearch(name).includes(normalizedQuery));
}
