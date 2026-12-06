# Vingup Chat Owner-only release security

1. Create a private Supabase Storage bucket named `vingup_chat-releases`.
2. Apply migration `035_vingup_chat_owner_release_security.sql`.
3. Configure `owner-config.js` with the Supabase project URL and anon key.
4. Owner signs in with password, then completes TOTP MFA. Supabase must report AAL2.
5. The page calls `vingup_chat_is_owner`; non-owners are denied and signed out.
6. Publishing calls `vingup_chat_owner_release_authorize`, which is server-side and audited.
7. APKs are uploaded to the private bucket and a one-hour signed URL is generated.
8. The app separately verifies owner access and the server release authorization before downloading.
9. The APK SHA-256 is verified locally before Android installation.
10. Never put a Supabase service-role key in the website or APK.
11. Keep the Android applicationId and release signing key unchanged for data-preserving upgrades.
