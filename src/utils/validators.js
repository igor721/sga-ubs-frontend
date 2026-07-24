export function onlyDigits(value = '') {
  return value.replace(/\D/g, '');
}

export function validateCPF(cpf) {
  return onlyDigits(cpf).length === 11;
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function required(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}
