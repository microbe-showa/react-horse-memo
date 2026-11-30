export const calculateHorseAge = (birthDate: string | null | undefined): number | null => {
  if (!birthDate) return null;
  const year = Number(birthDate.slice(0, 4));
  if (Number.isNaN(year)) return null;
  return new Date().getFullYear() - year;
};

export const formatHorseSexAge = (sex: string | null | undefined, birthDate: string | null | undefined,): string => {
  const age = calculateHorseAge(birthDate);
  return `${sex ?? "-"}${age ?? "-"}`;
};