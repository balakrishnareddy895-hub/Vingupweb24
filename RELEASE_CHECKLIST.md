# Vingup Chat 4.10.3 Production Release Checklist

- [ ] Configure Supabase URL + anon key in owner-config.js.
- [ ] Create the single owner account and assign `super_admin`.
- [ ] Enroll and verify owner TOTP MFA (AAL2).
- [ ] Apply migrations 035 and 036.
- [ ] Create private `vingup_chat-releases` bucket and owner-only storage policies.
- [ ] Build a signed production APK/AAB with the SAME package ID and SAME release key as the previous production build.
- [ ] Calculate SHA-256 of the exact APK.
- [ ] Owner signs in + completes MFA in Release Manager.
- [ ] Upload APK, publish release metadata, and deploy the manifest/edge function.
- [ ] Test owner can see/update; ordinary user cannot see or authorize update controls.
- [ ] Test update over the existing installation and verify account/local data remains.
