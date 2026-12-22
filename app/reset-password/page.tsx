import { redirect } from 'next/navigation'

// Reset happens inside the forgot-password flow (code → new password).
export default function ResetPasswordRoute() {
  redirect('/forgot-password')
}
