/**
 * Secures a passcode by hashing it with SHA-256 using the browser's SubtleCrypto API.
 * Since this is client-side, we hash the password before saving/checking it in localStorage
 * so that it is never stored in plain text.
 *
 * @param {string} password The plain text passcode
 * @returns {Promise<string>} The hex-encoded SHA-256 hash
 */
export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);

  // Convert buffer to hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}

/**
 * Initializes the master password if not set.
 * Returns true if password was successfully set.
 */
export async function setupMasterPassword(password) {
  const hash = await hashPassword(password);
  localStorage.setItem("task_tracker_auth_hash", hash);
  localStorage.setItem("task_tracker_auth_enabled", "true");
  return true;
}

/**
 * Validates a passcode against the stored hash.
 */
export async function verifyPassword(password) {
  const isEnabled =
    localStorage.getItem("task_tracker_auth_enabled") === "true";
  if (!isEnabled) return true; // No auth set up yet

  const storedHash = localStorage.getItem("task_tracker_auth_hash");
  const inputHash = await hashPassword(password);
  return storedHash === inputHash;
}

/**
 * Checks if a master password has already been established.
 */
export function isPasswordSetup() {
  return localStorage.getItem("task_tracker_auth_enabled") === "true";
}

/**
 * Reset passcode configuration (clears all data and sets new password)
 * @param {string} newPassword - The new password to set after reset
 * @returns {Promise<boolean>} - Returns true if reset was successful
 */
export async function resetPassword(newPassword) {
  // Clear all encrypted data and app data
  const keysToRemove = [
    "task_tracker_auth_hash",
    "task_tracker_auth_enabled",
    "encrypted_master_key",
    "tasks",
    "credentials",
    "user_data",
    "password_reset_request", // Clear any pending reset requests
  ];

  keysToRemove.forEach((key) => localStorage.removeItem(key));

  // Setup new password
  await setupMasterPassword(newPassword);

  return true;
}

/**
 * Optional: Function to completely clear all app data without setting new password
 * @returns {Promise<boolean>} - Returns true if clear was successful
 */
export async function clearAllData() {
  const keysToRemove = [
    "task_tracker_auth_hash",
    "task_tracker_auth_enabled",
    "encrypted_master_key",
    "tasks",
    "credentials",
    "user_data",
    "password_reset_request",
  ];

  keysToRemove.forEach((key) => localStorage.removeItem(key));

  return true;
}
