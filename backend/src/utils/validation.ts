// Validation utilities for user input

/**
 * Validates email format according to standard email specifications
 * @param email - The email address to validate
 * @returns true if email is valid, false otherwise
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Email regex pattern following RFC 5322 simplified
  // Checks for: local-part@domain
  // - local part: allows alphanumeric and common special characters
  // - @ symbol (exactly one)
  // - domain: alphanumeric with dots, must have at least one dot and valid TLD
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  
  // Additional check: must have at least one dot in domain
  const atIndex = email.indexOf('@');
  if (atIndex === -1) {
    return false;
  }
  
  const domain = email.substring(atIndex + 1);
  return emailRegex.test(email) && domain.includes('.');
}

/**
 * Validates password strength
 * Requirements:
 * - At least 8 characters
 * - Contains at least one uppercase letter
 * - Contains at least one lowercase letter
 * - Contains at least one number
 * 
 * @param password - The password to validate
 * @returns true if password meets requirements, false otherwise
 */
export function validatePassword(password: string): boolean {
  if (!password || typeof password !== 'string') {
    return false;
  }

  // Check minimum length
  if (password.length < 8) {
    return false;
  }

  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    return false;
  }

  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    return false;
  }

  // Check for at least one number
  if (!/[0-9]/.test(password)) {
    return false;
  }

  return true;
}
