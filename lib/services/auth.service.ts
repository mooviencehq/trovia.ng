import api from '../api'
import type { AccountType } from '../auth/session'

export interface SessionResponse {
  accessToken: string
  refreshToken: string
  expiresIn: string
  user: any
  redirectTo: string
}

/** Returned when the account still needs its email/phone confirmed. */
export interface VerificationChallenge {
  requiresVerification: true
  destination: string
  maskedDestination: string
  resendAvailableIn: number
  message: string
  devOtp?: string
}

export type LoginResult = SessionResponse | VerificationChallenge

export const isChallenge = (r: any): r is VerificationChallenge => Boolean(r?.requiresVerification)

export interface RegisterPayload {
  fullName: string
  email?: string
  phone?: string
  password: string
  accountType: Exclude<AccountType, 'ADMIN'>
  stateId?: string
  lgaId?: string
  wardId?: string
  communityId?: string
  latitude?: number
  longitude?: number
}

export type OtpPurpose = 'ACCOUNT_VERIFICATION' | 'PASSWORD_RESET'

export const authService = {
  register: (payload: RegisterPayload): Promise<VerificationChallenge> =>
    api.post('/auth/register', payload),

  login: (identifier: string, password: string): Promise<LoginResult> =>
    api.post('/auth/login', { identifier, password }),

  verifyAccount: (destination: string, code: string): Promise<SessionResponse & { message: string }> =>
    api.post('/auth/otp/verify', { destination, code, purpose: 'ACCOUNT_VERIFICATION' }),

  resendCode: (
    destination: string,
    purpose: OtpPurpose = 'ACCOUNT_VERIFICATION',
  ): Promise<{ message: string; resendAvailableIn: number; devOtp?: string }> =>
    api.post('/auth/otp/resend', { destination, purpose }),

  forgotPassword: (identifier: string): Promise<{ message: string; resendAvailableIn: number; devOtp?: string }> =>
    api.post('/auth/password/forgot', { identifier }),

  verifyResetCode: (identifier: string, code: string): Promise<{ resetToken: string; expiresIn: string }> =>
    api.post('/auth/password/verify-code', { identifier, code }),

  resetPassword: (resetToken: string, password: string): Promise<{ message: string }> =>
    api.post('/auth/password/reset', { resetToken, password }),

  changePassword: (
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string; accessToken: string; refreshToken: string }> =>
    api.post('/auth/password/change', { currentPassword, newPassword }),

  me: (): Promise<any> => api.get('/auth/me'),

  logout: (): Promise<{ message: string }> => api.post('/auth/logout'),
}

/** Same rule as the API: 8+ characters with at least one letter and one number. */
export function passwordIssues(password: string) {
  const issues: string[] = []
  if (password.length < 8) issues.push('At least 8 characters')
  if (!/[A-Za-z]/.test(password)) issues.push('At least one letter')
  if (!/\d/.test(password)) issues.push('At least one number')
  return issues
}

export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++
  return score as 0 | 1 | 2 | 3 | 4
}
