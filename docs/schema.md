# MLM Database Schema (Relational)

## Core tables

### users
- id (PK)
- full_name
- email (unique)
- mobile (unique)
- password_hash
- role (member, admin)
- referral_code (unique)
- referred_by_user_id (FK -> users.id)
- status (active, blocked, pending)
- kyc_status (pending, verified, rejected)
- created_at

### wallets
- id (PK)
- user_id (FK -> users.id)
- balance
- available_balance
- currency
- updated_at

### wallet_ledger
- id (PK)
- wallet_id (FK -> wallets.id)
- transaction_type (credit, debit)
- source (direct_referral, level_income, bonus, withdrawal)
- amount
- reference_id (FK -> transactions.id)
- created_at

### referral_tree
- id (PK)
- user_id (FK -> users.id)
- parent_user_id (FK -> users.id)
- plan_type (binary, unilevel)
- position (left, right, center)
- level
- created_at

### commissions
- id (PK)
- source_user_id (FK -> users.id)
- beneficiary_user_id (FK -> users.id)
- level
- percentage
- amount
- status (pending, approved, reversed)
- created_at

### transactions
- id (PK)
- user_id (FK -> users.id)
- type (signup, upgrade, product_sale)
- amount
- payment_method (upi, bank_transfer, wallet)
- status (pending, success, failed)
- created_at

### withdrawals
- id (PK)
- user_id (FK -> users.id)
- method (upi, bank_transfer)
- amount
- status (pending, approved, rejected, paid)
- requested_at
- processed_at

### admin_audit_logs
- id (PK)
- admin_user_id (FK -> users.id)
- action
- resource_type
- resource_id
- notes
- created_at

## Notes
- Use unique indexes on email, mobile, and referral_code.
- Use encrypted fields for sensitive payment details.
- Keep wallet_ledger immutable; use reversal entries for corrections.
