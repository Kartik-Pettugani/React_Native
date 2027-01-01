export type AccountMode = 'signup' | 'signin';

export type AccountFields = {
  name: string;
  email: string;
  password: string;
  confirmation: string;
};

export type FieldErrors = Partial<Record<keyof AccountFields, string>>;

export function validateAccount(mode: AccountMode, fields: AccountFields): FieldErrors {
  const { name, email, password, confirmation } = fields;
  const errors: FieldErrors = {};

  if (mode === 'signup' && !name.trim()) errors.name = 'Enter your full name.';

  if (!email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim())) {
    errors.email = 'Enter an email like name@example.com.';
  }

  if (!password) {
    errors.password = 'Enter your password.';
  } else if (mode === 'signup' && password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }

  if (mode === 'signup') {
    if (!confirmation) errors.confirmation = 'Confirm your password.';
    else if (password !== confirmation) errors.confirmation = 'Passwords do not match.';
  }

  return errors;
}
