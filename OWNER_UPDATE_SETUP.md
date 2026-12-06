# Vingup Chat Website 2.3 — Owner-only release setup

The Release Manager is fail-closed until your real Supabase public URL + anon key are configured.

Required:
- One `super_admin` owner account.
- TOTP MFA enrolled and verified (AAL2).
- Private `vingup_chat-releases` Storage bucket.
- Owner-only Storage upload/replace policy.
- Supabase migration `036_vingup_chat_owner_release_manifest_security.sql`.
- A server/Edge Function to publish the public release manifest if you do not want to expose release-management logic to the browser.

Do not place service-role keys in `owner-config.js`, the APK, or any client-side JavaScript.
