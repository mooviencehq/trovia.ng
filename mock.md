# Mock Accounts — Trovia

Use these mock credentials to sign in and explore each dashboard. The login page also provides quick-login buttons for each role.

## Platform administrator (admin dashboard)
- Email: `admin@trovia.com`
- Password: `admin123`
- Dashboard: `/admin/overview`
- Nav pages: Overview, Users & pros, Job listings, Transactions, Disputes, Reports

## Client / hiring business (client dashboard)
- Email: `client@trovia.com`
- Password: `client123`
- Dashboard: `/client/overview`
- Nav pages: Overview, My jobs, Find a pro, Messages, Payments, Company profile

## Artisan / skilled professional (artisan dashboard)
- Email: `artisan@trovia.com`
- Password: `artisan123`
- Dashboard: `/dashboard/overview`
- Nav pages: Overview, Find work, My jobs, Messages, Earnings, My profile

## Notes
- Mock data is for development/demo only.
- Auth is not wired to a backend; selecting a mock account navigates directly to the matching dashboard.
- Each dashboard section is isolated by route prefix (`/admin`, `/client`, `/dashboard`) and role.
