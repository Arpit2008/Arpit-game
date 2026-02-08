# Platform Architecture & Backend Logic

## Suggested stack
- Frontend: React + Vite (or Next.js) consuming REST/GraphQL APIs.
- Backend: Node.js (NestJS/Express) or Python (FastAPI).
- Database: PostgreSQL or MySQL with Redis for caching.
- Infra: Docker + CI/CD + cloud object storage for KYC docs.

## Core services
1. **Auth & Identity**
   - Secure password hashing (bcrypt/argon2).
   - JWT access + refresh tokens with rotation.
   - Optional OTP provider integration.

2. **Referral Engine**
   - Generates unique referral codes.
   - Assigns binary/unilevel placements.
   - Tracks level depth and leg balances.

3. **Commission Engine**
   - Listens for qualifying transactions.
   - Calculates direct + level + bonus commissions.
   - Writes immutable ledger entries.

4. **Wallet & Payouts**
   - Maintains wallet balances per member.
   - Enforces minimum withdrawal thresholds.
   - Admin approval workflow for payouts.

5. **Admin Control Panel**
   - User management (block/activate).
   - Commission percentage settings.
   - Fraud detection flags and audit trails.

## API surface (example)
- POST /api/auth/register
- POST /api/auth/login
- GET /api/users/me
- GET /api/referrals/tree
- GET /api/commissions/summary
- POST /api/withdrawals
- GET /api/admin/users
- POST /api/admin/payouts

## Security checklist
- Encrypt PII at rest.
- Rate limit auth endpoints.
- Add device/session management.
- Use role-based access control (RBAC).
- Keep audit logs for admin actions.
