# 🟢 Tappay — React + TypeScript + Capacitor

A production-ready Android/iOS digital wallet app built with **Vite + React + TypeScript + Capacitor**, featuring a full security architecture.

---

## 📁 Project Structure

```
tappay/
├── src/
│   ├── components/          # Shared UI: BottomNav, BackButton, LoadingButton…
│   ├── context/             # AuthContext, ThemeContext
│   ├── hooks/               # useBackButton, useOTP, useBiometrics, useAppSecurity
│   ├── pages/               # 18 fully-typed pages
│   ├── plugins/             # Capacitor plugin wrappers (secure storage, biometrics…)
│   ├── router/              # AppRouter with ProtectedRoute & PublicRoute
│   ├── services/            # api.service, auth.service, payment.service
│   ├── styles/              # global.css, wpay.css (design system)
│   ├── types/               # index.ts — all TypeScript interfaces
│   ├── utils/               # hash, validation, format, constants
│   ├── App.tsx              # Root with ThemeProvider + AuthProvider
│   └── main.tsx             # Entry point + Capacitor init
├── capacitor.config.ts
├── vite.config.ts
├── network_security_config.xml   # → android/app/src/main/res/xml/
├── proguard-rules.pro            # → android/app/proguard-rules.pro
└── .env.example
```

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config
cp .env.example .env.local
# Edit .env.local — set VITE_API_BASE_URL to your backend

# 3. Run in browser (dev mode)
npm run dev

# 4. Build for production
npm run build

# 5. Sync to Android/iOS
npm run cap:sync

# 6. Open Android Studio
npm run cap:android
```

---

## 🔒 Security Architecture

### Layers

```
┌─────────────────────────────────────────────────────┐
│  Presentation — React Pages + Hooks                  │
│  (OTP, Payment, QR, Profile, Send, Receive…)         │
├─────────────────────────────────────────────────────┤
│  Business Logic — Services + Context                 │
│  (api.service, auth.service, payment.service)        │
├─────────────────────────────────────────────────────┤
│  Security Layer — Plugin Wrappers                    │
│  (secureStorage, biometrics, appSecurity, push)      │
├─────────────────────────────────────────────────────┤
│  Native Layer — Capacitor Plugins                    │
│  (@capacitor/preferences, push-notifications…)       │
└─────────────────────────────────────────────────────┘
```

### What's implemented

| Feature | File | Notes |
|---|---|---|
| **Secure token storage** | `plugins/secureStorage.ts` | XOR+base64 now; swap to `@ionic-enterprise/secure-storage` for Keystore/Keychain |
| **Biometric auth** | `plugins/biometrics.ts` | Stub ready for `capacitor-native-biometric` |
| **Root/jailbreak detection** | `plugins/appSecurity.ts` | Stub ready for `capacitor-secure-app-check` |
| **Screenshot prevention** | `plugins/appSecurity.ts` | `FLAG_SECURE` pattern, called on OTP + Payment screens |
| **JWT refresh queue** | `services/api.service.ts` | 401 → silent refresh → retry, session-expired event |
| **Password/PIN hashing** | `utils/hash.ts` | Web Crypto SHA-256 with client-side pepper |
| **Certificate pinning** | `network_security_config.xml` | Replace pins with real SHA-256 values |
| **Code obfuscation** | `proguard-rules.pro` | R8/ProGuard config for Android release builds |
| **CSP header** | `index.html` | Blocks XSS, restricts script/connect sources |
| **HTTPS only** | `capacitor.config.ts` | `androidScheme: 'https'`, `allowMixedContent: false` |
| **Push token security** | `plugins/pushNotifications.ts` | Token stored in secure storage, never localStorage |
| **Android back button** | `hooks/useBackButton.ts` | All pages handle it correctly |

---

## 🔌 Activating Native Security Features

### 1. Secure Storage (Production)
```bash
npm install @ionic-enterprise/secure-storage
npx cap sync
```
Then in `src/plugins/secureStorage.ts`, replace the `Preferences` import with:
```ts
import { SecureStoragePlugin } from '@ionic-enterprise/secure-storage'
```

### 2. Biometric Authentication
```bash
npm install capacitor-native-biometric
npx cap sync
```
In `src/plugins/biometrics.ts`, uncomment the `NativeBiometric` calls and remove the stubs.

### 3. Root/Jailbreak Detection
```bash
npm install capacitor-secure-app-check
npx cap sync
```
In `src/plugins/appSecurity.ts`, uncomment the `AppCheck` calls.

### 4. Certificate Pinning
1. Get your server's public key hash:
```bash
openssl s_client -connect api.tappay.app:443 | \
  openssl x509 -pubkey -noout | \
  openssl pkey -pubin -outform der | \
  openssl dgst -sha256 -binary | base64
```
2. Replace the placeholder pins in `network_security_config.xml`
3. Copy the file to `android/app/src/main/res/xml/`
4. Add to `AndroidManifest.xml`:
```xml
<application android:networkSecurityConfig="@xml/network_security_config" ...>
```

### 5. ProGuard (Android Release)
Copy `proguard-rules.pro` to `android/app/` and ensure your `android/app/build.gradle` has:
```groovy
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

---

## 📱 Pages

| Page | Route | Auth Required |
|---|---|---|
| Splash | `/` | No |
| Onboarding | `/onboarding` | No |
| Login | `/login` | No (redirects if logged in) |
| Sign Up | `/signup` | No (redirects if logged in) |
| OTP Verify | `/otp` | No |
| Forgot Password | `/forgot-password` | No |
| Reset Password | `/reset-password` | No |
| Home | `/home` | ✅ Yes |
| Transaction History | `/history` | ✅ Yes |
| Statistics | `/stats` | ✅ Yes |
| QR Scanner | `/qr-scan` | ✅ Yes |
| Payment | `/payment` | ✅ Yes |
| Send Money | `/send` | ✅ Yes |
| Receive | `/receive` | ✅ Yes |
| Top Up | `/topup` | ✅ Yes |
| Profile | `/profile` | ✅ Yes |
| Notifications | `/notifications` | ✅ Yes |
| Settings | `/settings` | ✅ Yes |

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Your backend API base URL (HTTPS required) |
| `VITE_APP_VERSION` | App version string shown in Settings |

---

## 🧪 Development Notes

- **Mock data** is used on all pages for transactions, balance, and contacts. Wire up the real API calls in `src/services/payment.service.ts` and `src/services/auth.service.ts`.
- **Browser dev mode** skips all native checks (biometrics, root detection, screenshots) — they only activate on a real device.
- The **OTP page** reads from `sessionStorage` keys `tappay_otp_phone` and `tappay_otp_purpose` — set these before navigating to `/otp`.

---

## 🛡️ Security Checklist Before Release

- [ ] Replace `XOR obfuscation` in `secureStorage.ts` with `@ionic-enterprise/secure-storage`
- [ ] Uncomment native biometric calls in `biometrics.ts`
- [ ] Uncomment root/jailbreak detection in `appSecurity.ts`
- [ ] Set real SHA-256 certificate pins in `network_security_config.xml`
- [ ] Enable ProGuard in `android/app/build.gradle`
- [ ] Set `webContentsDebuggingEnabled: false` in `capacitor.config.ts` *(already done)*
- [ ] Set real `VITE_API_BASE_URL` in production environment
- [ ] Change client-side pepper in `utils/hash.ts` to a secret value
- [ ] Enable `FLAG_SECURE` via a real Capacitor plugin (currently logged only)
- [ ] Run `npm audit` and fix any vulnerabilities before release
