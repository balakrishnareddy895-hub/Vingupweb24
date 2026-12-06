# Vingup Chat Website 2.0

Upgraded Vingup Chat web shell with the premium visual system integrated directly into the main experience.

## Included
- Responsive Home / Explore / Reels / Creators / Premium / Support
- V-shaped Vingup Chat branding and purple/cyan lighting system
- Integrated premium feature presentation (not a separate premium interface)
- Responsive navigation and mobile menu
- Accessible modal login/signup UI with validation
- PWA manifest + service worker shell caching
- Custom icon, 404 page, robots.txt and sitemap.xml
- Privacy, Terms and Support placeholder pages
- Basic security headers for Netlify/Vercel
- No external JS framework or remote runtime dependency

## What still must be supplied before a real public social network launch
The website shell itself is complete, but real services cannot be honestly preconfigured without your project credentials. Connect:
1. Production authentication (Firebase Auth or another provider)
2. Firestore/SQL backend and security rules
3. Cloud media storage + CDN + image/video processing
4. Push notifications (Firebase project + google-services.json for Android)
5. Realtime messaging/video infrastructure
6. Moderation/reporting and abuse workflows
7. Subscription/payment provider and verified pricing/refund policy
8. Final legally reviewed Privacy Policy, Terms and age/safety requirements
9. Real support contact, domain and email delivery
10. Real Android APK/Play Store URL

The included login form intentionally does not create real accounts until a backend is connected.


## App update channel
- `update.json` is the public release manifest read by Vingup Chat 4.10.2+.
- `release-manager.html` generates a new manifest for the owner.
- Upload the signed APK to the HTTPS URL placed in `apkUrl`, then replace `update.json`.
- Every APK must keep the same package ID (`com.vingup_chat.social.app`) and release signing key while increasing `versionCode`.
- Do not remove or rename backend records/storage paths during updates.


## Google Play + APK download options
- The public Updates section now supports both **Get it on Google Play** and **Download APK**.
- `update.json` contains `playStoreUrl` for the official Play Store listing and `apkUrl` for the owner-controlled direct APK release.
- The Play Store button stays hidden until `playStoreUrl` is set to the real published Google Play URL.
- The direct APK button stays hidden until `apkUrl` is available.
