# Hijabi Talks - Core Project Rules & Standards

All development in this repository must strictly adhere to the following architecture, standards, and phased execution plan:

## Permanent Reference Documents:
- **Project Concept & Specifications:** [`docs/01-PROJECT_SPECIFICATION.md`](file:///d:/hijabi-talks/docs/01-PROJECT_SPECIFICATION.md)
- **Engineering Constitution & Standards:** [`docs/02-ENGINEERING_CONSTITUTION.md`](file:///d:/hijabi-talks/docs/02-ENGINEERING_CONSTITUTION.md)
- **Implementation Roadmap (15 Phases):** [`docs/03-ROADMAP.md`](file:///d:/hijabi-talks/docs/03-ROADMAP.md)

---

## 🛑 Fundamental Golden Rules:
1. **Vertical Slice Phase Completion:** Every development phase must be fully completed end-to-end (Backend + Frontend + Real Integration & Testing) before moving to the next. No mock or dummy placeholders left behind.
2. **Architecture & Standards:** Clean Architecture, SOLID, DRY, KISS, Modular Architecture, Separation of Concerns. No overengineering.
3. **Bilingual & Localization (RTL / LTR):** Full support for Arabic & English from day one. Central translation keys, CSS logical properties (`margin-inline-start`, `padding-inline-end`), dynamic language toggle, formatted dates/currencies. No hardcoded strings.
4. **UI/UX & Motion Design:** Custom, world-class visual identity with Design Tokens. No generic dashboard templates or clichéd AI UI. Framer Motion for purposeful micro-interactions, page transitions, and skeleton loaders. True mobile-first responsiveness and accessibility.
5. **Backend (Laravel):**
   - RESTful API with Versioning (`/api/v1/...`).
   - Single Responsibility in Controllers; Form Requests for validation; API Resources for output.
   - Eager loading (`with`) to prevent N+1 queries.
   - Database Transactions for financial and multi-table operations.
   - Queues for async tasks (emails, tickets, QR generation).
6. **Frontend (React + TypeScript):**
   - Strict TypeScript Type Safety.
   - Component-Based Architecture; clean separation between API services, hooks, and UI presentation.
   - Explicit Loading, Empty, Error, and Success states for every screen.
7. **Security & Protection (Zero Compromise):**
   - RBAC & Policies/Gates; backend validation for all permissions and inputs.
   - Protection against SQLi, XSS, CSRF, and strict Rate Limiting.
   - File upload validation (MIME, size, sanitization).
   - Stripe Webhook Signature Verification & Idempotency keys. Never rely solely on client redirects.
   - Database locking & transactions to prevent overselling tickets.
   - Single-use QR ticket validation & Check-in guards.
   - Audit logging for sensitive/admin operations and Least Privilege principle.
   - No sensitive data in API responses or logs.
8. **Non-Negotiable Quality:** Test suite (Unit, Feature, Integration), verified against real database operations before phase sign-off.
