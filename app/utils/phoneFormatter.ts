export const formatPhoneNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');

  if (cleaned.length <= 2) {
    return cleaned;
  } else if (cleaned.length <= 7) {
    return cleaned.replace(/(\d{2})(\d+)/, '($1) $2');
  } else if (cleaned.length <= 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d+)/, '($1) $2-$3');
  } else {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  }
};

export const cleanPhoneNumber = (value: string): string => {
  return value.replace(/\D/g, '');
};

export const isValidPhoneNumber = (value: string): boolean => {
  const cleaned = cleanPhoneNumber(value);
  return cleaned.length >= 10 && cleaned.length <= 11;
};
