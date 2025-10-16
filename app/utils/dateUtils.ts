export function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

export function getMaxBirthDate(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export function getMinBirthDate(): string {
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 150);
  return minDate.toISOString().split('T')[0];
}

export function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}
