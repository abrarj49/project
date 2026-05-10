import crypto from 'crypto';

/**
 * Utility to validate HMAC signature on incoming requests
 * This ensures request integrity if clients send signed requests
 * 
 * Usage:
 * 1. Client creates HMAC signature: sha256(requestBody) with shared secret
 * 2. Client sends signature in X-Signature header
 * 3. Server validates the signature matches
 */
export const validateHMAC = (payload, signature, secret) => {
  if (!signature || !secret) {
    return false;
  }

  // Create HMAC from payload
  const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payloadString)
    .digest('hex');

  // Compare with provided signature (timing-safe)
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature));
};

/**
 * Utility to generate HMAC signature
 * Used for client-side request signing
 */
export const generateHMAC = (payload, secret) => {
  const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
};

/**
 * Generate a secure API key
 */
export const generateApiKey = () => {
  return crypto.randomBytes(32).toString('hex');
};
