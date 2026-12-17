import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPasswordStrength,
  isValidEmail,
  isValidEmailOrPhone,
  isValidName,
  isValidPhone,
  validateAddressForm,
  validateContactForm,
  validateForgotPasswordForm,
  validateLoginForm,
  validateProfileForm,
  validateSignUpForm,
} from '../src/utils/validation.js';

test('email, phone, and name validators handle valid and invalid inputs', () => {
  assert.equal(isValidEmail('baraa@example.com'), true);
  assert.equal(isValidEmail('bad-email@'), false);
  assert.equal(isValidEmail('no-at.com'), false);

  assert.equal(isValidPhone('+20 101 234 5678'), true);
  assert.equal(isValidPhone('12345'), false);

  assert.equal(isValidEmailOrPhone('baraa@example.com'), true);
  assert.equal(isValidEmailOrPhone('+8801611112222'), true);
  assert.equal(isValidEmailOrPhone('bad@domain'), false);

  assert.equal(isValidName('Baraa Eissa'), true);
  assert.equal(isValidName('براء عيسى'), true);
  assert.equal(isValidName('B123'), false);
  assert.equal(isValidName('A'), false);
});

test('password strength evaluates score and required checks', () => {
  assert.equal(getPasswordStrength('123').score, 0);
  const strong = getPasswordStrength('StrongPass#2026');
  assert.equal(strong.score, 4);
  assert.equal(strong.checks.minLength, true);
  assert.equal(strong.checks.hasLetter, true);
  assert.equal(strong.checks.hasNumber, true);
});

test('validateSignUpForm catches missing, mismatched, and weak fields', () => {
  const emptyErrors = validateSignUpForm(
    { name: '', email: '', password: '', confirmPassword: '' },
    'en'
  );
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.password);
  assert.ok(emptyErrors.confirmPassword);

  const mismatchErrors = validateSignUpForm(
    {
      name: 'Baraa Eissa',
      email: 'baraa@example.com',
      password: 'Password1',
      confirmPassword: 'Password2',
    },
    'ar'
  );
  assert.equal(mismatchErrors.name, undefined);
  assert.equal(mismatchErrors.email, undefined);
  assert.equal(mismatchErrors.password, undefined);
  assert.equal(mismatchErrors.confirmPassword, 'كلمتا المرور غير متطابقتين.');

  const ok = validateSignUpForm(
    {
      name: 'Baraa Eissa',
      email: 'baraa@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
    },
    'en'
  );
  assert.deepEqual(ok, {});
});

test('validateLoginForm and validateForgotPasswordForm validate credentials', () => {
  const loginErrors = validateLoginForm({ email: 'not-valid@x', password: '123' }, 'en');
  assert.ok(loginErrors.email);
  assert.ok(loginErrors.password);

  assert.deepEqual(
    validateLoginForm({ email: 'baraa@example.com', password: 'Password1' }, 'en'),
    {}
  );

  assert.ok(validateForgotPasswordForm({ email: 'wrong' }, 'en').email);
  assert.deepEqual(validateForgotPasswordForm({ email: 'baraa@example.com' }, 'en'), {});
});

test('validateProfileForm allows profile-only edits and enforces password rules when provided', () => {
  const profileOnly = validateProfileForm(
    {
      firstName: 'Baraa',
      lastName: 'Eissa',
      email: 'baraa@example.com',
      address: 'Cairo, Egypt',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    'en'
  );
  assert.deepEqual(profileOnly, {});

  const pwdErrors = validateProfileForm(
    {
      firstName: 'Baraa',
      lastName: 'Eissa',
      email: 'baraa@example.com',
      address: 'Cairo, Egypt',
      currentPassword: 'OldPass1',
      newPassword: 'OldPass1',
      confirmPassword: 'Different1',
    },
    'en'
  );
  assert.ok(pwdErrors.newPassword);
  assert.ok(pwdErrors.confirmPassword);
});

test('validateAddressForm and validateContactForm enforce required fields', () => {
  const addrErr = validateAddressForm(
    { label: '', recipient: 'A', street: '12', city: '', phone: '123' },
    'en'
  );
  assert.equal(Object.keys(addrErr).length, 5);

  const contactErr = validateContactForm(
    { name: 'Baraa', email: 'bad', phone: '12', message: 'hi' },
    'en'
  );
  assert.equal(contactErr.name, undefined);
  assert.ok(contactErr.email);
  assert.ok(contactErr.phone);
  assert.ok(contactErr.message);

  assert.deepEqual(
    validateContactForm(
      {
        name: 'Baraa Eissa',
        email: 'baraa@example.com',
        phone: '+201012345678',
        message: 'Hello team, please check my order.',
      },
      'en'
    ),
    {}
  );
});
