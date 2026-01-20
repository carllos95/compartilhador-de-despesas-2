const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const loginSchema = {
  email: {
    required: true,
    validate: (value) => emailRegex.test(value || ''),
    message: 'Email invalido',
  },
  password: {
    required: true,
    minLength: 6,
    message: 'Senha deve ter 6+ caracteres',
  },
};

export function validateLogin(values) {
  const errors = {};

  if (!values.email) {
    errors.email = 'Email obrigatorio';
  } else if (!loginSchema.email.validate(values.email)) {
    errors.email = loginSchema.email.message;
  }

  if (!values.password) {
    errors.password = 'Senha obrigatoria';
  } else if (values.password.length < loginSchema.password.minLength) {
    errors.password = loginSchema.password.message;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isValidEmail(value) {
  return emailRegex.test(value || '');
}
