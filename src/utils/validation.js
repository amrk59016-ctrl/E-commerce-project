const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[\d\s()-]{8,20}$/;
const NAME_REGEX = /^[\p{L}\s'.-]{2,100}$/u;

const pick = (lang, en, ar) => (lang === 'ar' ? ar : en);

export function isValidEmail(value) {
  const trimmed = String(value || '').trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function isValidPhone(value) {
  const trimmed = String(value || '').trim();
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function isValidEmailOrPhone(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (trimmed.includes('@')) return isValidEmail(trimmed);
  return isValidEmail(trimmed) || isValidPhone(trimmed);
}

export function isValidName(value) {
  const trimmed = String(value || '').trim();
  return NAME_REGEX.test(trimmed) && /\p{L}/u.test(trimmed);
}

export function getPasswordStrength(password = '') {
  const value = String(password);
  const checks = {
    minLength: value.length >= 8,
    hasLetter: /[a-zA-Z\p{L}]/u.test(value),
    hasNumber: /\d/.test(value),
    hasUpper: /[A-Z]/.test(value),
    hasSpecial: /[^a-zA-Z0-9\s]/.test(value),
  };

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasLetter && checks.hasNumber) score += 1;
  if (checks.hasUpper && /[a-z]/.test(value)) score += 1;
  if (value.length >= 12 || checks.hasSpecial) score += 1;

  const levels = [
    { key: 'weak', en: 'Weak', ar: 'ضعيفة', color: 'bg-red-500' },
    { key: 'weak', en: 'Weak', ar: 'ضعيفة', color: 'bg-red-500' },
    { key: 'fair', en: 'Fair', ar: 'متوسطة', color: 'bg-amber-500' },
    { key: 'good', en: 'Good', ar: 'جيدة', color: 'bg-blue-500' },
    { key: 'strong', en: 'Strong', ar: 'قوية', color: 'bg-emerald-600' },
  ];

  return {
    score,
    checks,
    ...levels[Math.min(score, 4)],
  };
}

function validatePasswordRules(password, lang) {
  const value = String(password || '');
  if (!value) {
    return pick(lang, 'Password is required.', 'كلمة المرور مطلوبة.');
  }
  if (value.length < 8 || value.length > 128) {
    return pick(
      lang,
      'Password must be between 8 and 128 characters.',
      'يجب أن تكون كلمة المرور بين 8 و128 حرفاً.'
    );
  }
  if (!/[a-zA-Z\p{L}]/u.test(value) || !/\d/.test(value)) {
    return pick(
      lang,
      'Password must include at least one letter and one number.',
      'يجب أن تحتوي كلمة المرور على حرف واحد ورقم واحد على الأقل.'
    );
  }
  return '';
}

export function validateSignUpForm(values, lang = 'en') {
  const errors = {};
  const name = String(values.name || '').trim();
  const email = String(values.email || '').trim();
  const password = String(values.password || '');
  const confirmPassword = String(values.confirmPassword || '');

  if (!name) {
    errors.name = pick(lang, 'Full name is required.', 'الاسم الكامل مطلوب.');
  } else if (!isValidName(name)) {
    errors.name = pick(
      lang,
      'Enter a valid name (2–100 letters, no numbers).',
      'أدخل اسماً صحيحاً (من 2 إلى 100 حرف بدون أرقام).'
    );
  }

  if (!email) {
    errors.email = pick(
      lang,
      'Email or phone number is required.',
      'البريد الإلكتروني أو رقم الهاتف مطلوب.'
    );
  } else if (!isValidEmailOrPhone(email)) {
    errors.email = pick(
      lang,
      'Enter a valid email address or 8–15 digit phone number.',
      'أدخل بريداً إلكترونياً صحيحاً أو رقم هاتف من 8 إلى 15 رقماً.'
    );
  }

  const passwordError = validatePasswordRules(password, lang);
  if (passwordError) errors.password = passwordError;

  if (!confirmPassword) {
    errors.confirmPassword = pick(
      lang,
      'Please confirm your password.',
      'يرجى تأكيد كلمة المرور.'
    );
  } else if (confirmPassword !== password) {
    errors.confirmPassword = pick(
      lang,
      'Passwords do not match.',
      'كلمتا المرور غير متطابقتين.'
    );
  }

  return errors;
}

export function validateLoginForm(values, lang = 'en') {
  const errors = {};
  const email = String(values.email || '').trim();
  const password = String(values.password || '');

  if (!email) {
    errors.email = pick(
      lang,
      'Email or phone number is required.',
      'البريد الإلكتروني أو رقم الهاتف مطلوب.'
    );
  } else if (!isValidEmailOrPhone(email)) {
    errors.email = pick(
      lang,
      'Enter a valid email address or phone number.',
      'أدخل بريداً إلكترونياً أو رقم هاتف صحيحاً.'
    );
  }

  if (!password) {
    errors.password = pick(lang, 'Password is required.', 'كلمة المرور مطلوبة.');
  } else if (password.length < 8 || password.length > 128) {
    errors.password = pick(
      lang,
      'Password must be at least 8 characters.',
      'يجب أن تكون كلمة المرور 8 أحرف على الأقل.'
    );
  }

  return errors;
}

export function validateForgotPasswordForm(values, lang = 'en') {
  const errors = {};
  const email = String(values.email || '').trim();
  if (!email) {
    errors.email = pick(lang, 'Email address is required.', 'البريد الإلكتروني مطلوب.');
  } else if (!isValidEmail(email)) {
    errors.email = pick(lang, 'Enter a valid email address.', 'أدخل بريداً إلكترونياً صحيحاً.');
  }
  return errors;
}

export function validateProfileForm(values, lang = 'en') {
  const errors = {};
  const firstName = String(values.firstName || '').trim();
  const lastName = String(values.lastName || '').trim();
  const email = String(values.email || '').trim();
  const address = String(values.address || '').trim();
  const currentPassword = String(values.currentPassword || '');
  const newPassword = String(values.newPassword || '');
  const confirmPassword = String(values.confirmPassword || '');

  if (!firstName) {
    errors.firstName = pick(lang, 'First name is required.', 'الاسم الأول مطلوب.');
  } else if (!isValidName(firstName)) {
    errors.firstName = pick(
      lang,
      'Enter a valid first name (at least 2 letters).',
      'أدخل اسماً أولاً صحيحاً (حرفان على الأقل).'
    );
  }

  if (!lastName) {
    errors.lastName = pick(lang, 'Last name is required.', 'الاسم الأخير مطلوب.');
  } else if (!isValidName(lastName)) {
    errors.lastName = pick(
      lang,
      'Enter a valid last name (at least 2 letters).',
      'أدخل اسماً أخيراً صحيحاً (حرفان على الأقل).'
    );
  }

  if (!email) {
    errors.email = pick(lang, 'Email is required.', 'البريد الإلكتروني مطلوب.');
  } else if (!isValidEmail(email)) {
    errors.email = pick(lang, 'Enter a valid email address.', 'أدخل بريداً إلكترونياً صحيحاً.');
  }

  if (!address) {
    errors.address = pick(lang, 'Address is required.', 'العنوان مطلوب.');
  } else if (address.length < 5 || address.length > 300) {
    errors.address = pick(
      lang,
      'Address must be between 5 and 300 characters.',
      'يجب أن يكون العنوان بين 5 و300 حرف.'
    );
  }

  const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword);
  if (wantsPasswordChange) {
    if (!currentPassword) {
      errors.currentPassword = pick(
        lang,
        'Enter your current password.',
        'أدخل كلمة المرور الحالية.'
      );
    }

    const newPwdError = validatePasswordRules(newPassword, lang);
    if (newPwdError) {
      errors.newPassword = newPwdError;
    } else if (currentPassword && newPassword === currentPassword) {
      errors.newPassword = pick(
        lang,
        'New password must be different from current password.',
        'يجب أن تختلف كلمة المرور الجديدة عن الحالية.'
      );
    }

    if (!confirmPassword) {
      errors.confirmPassword = pick(
        lang,
        'Confirm your new password.',
        'يرجى تأكيد كلمة المرور الجديدة.'
      );
    } else if (confirmPassword !== newPassword) {
      errors.confirmPassword = pick(
        lang,
        'New passwords do not match.',
        'كلمتا المرور الجديدتان غير متطابقتين.'
      );
    }
  }

  return errors;
}

export function validateAddressForm(values, lang = 'en') {
  const errors = {};
  const label = String(values.label || '').trim();
  const recipient = String(values.recipient || '').trim();
  const street = String(values.street || '').trim();
  const city = String(values.city || '').trim();
  const phone = String(values.phone || '').trim();

  if (!label || label.length < 2) {
    errors.label = pick(lang, 'Address label is required (e.g. Home).', 'تسمية العنوان مطلوبة (مثل: المنزل).');
  }
  if (!recipient || !isValidName(recipient)) {
    errors.recipient = pick(lang, 'Enter a valid recipient name.', 'أدخل اسم مستلم صحيحاً.');
  }
  if (!street || street.length < 5) {
    errors.street = pick(lang, 'Street address must be at least 5 characters.', 'يجب أن يكون العنوان 5 أحرف على الأقل.');
  }
  if (!city || city.length < 2) {
    errors.city = pick(lang, 'City is required.', 'المدينة مطلوبة.');
  }
  if (!phone || !isValidPhone(phone)) {
    errors.phone = pick(lang, 'Enter a valid 8–15 digit phone number.', 'أدخل رقم هاتف صحيحاً (8 إلى 15 رقماً).');
  }

  return errors;
}

export function validateContactForm(values, lang = 'en') {
  const errors = {};
  const name = String(values.name || '').trim();
  const email = String(values.email || '').trim();
  const phone = String(values.phone || '').trim();
  const message = String(values.message || '').trim();

  if (!name) {
    errors.name = pick(lang, 'Your name is required.', 'الاسم مطلوب.');
  } else if (!isValidName(name)) {
    errors.name = pick(
      lang,
      'Enter a valid name (2–100 letters).',
      'أدخل اسماً صحيحاً (من 2 إلى 100 حرف).'
    );
  }

  if (!email) {
    errors.email = pick(lang, 'Your email is required.', 'البريد الإلكتروني مطلوب.');
  } else if (!isValidEmail(email)) {
    errors.email = pick(lang, 'Enter a valid email address.', 'أدخل بريداً إلكترونياً صحيحاً.');
  }

  if (!phone) {
    errors.phone = pick(lang, 'Your phone number is required.', 'رقم الهاتف مطلوب.');
  } else if (!isValidPhone(phone)) {
    errors.phone = pick(
      lang,
      'Enter a valid 8–15 digit phone number.',
      'أدخل رقم هاتف صحيحاً (8 إلى 15 رقماً).'
    );
  }

  if (!message) {
    errors.message = pick(lang, 'Please write your message.', 'يرجى كتابة رسالتك.');
  } else if (message.length < 10 || message.length > 2000) {
    errors.message = pick(
      lang,
      'Message must be between 10 and 2000 characters.',
      'يجب أن تكون الرسالة بين 10 و2000 حرف.'
    );
  }

  return errors;
}
