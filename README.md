# AbsentKey Mobile - Source Code

This is the source code of [AbsentKey](https://absentkey.com)'s mobile app, published for transparency.

AbsentKey is a secure vault for sharing passwords, files, and private info. You control when recipients get access: instantly, on your approval, or automatically if you can't respond.

## Why this repo exists

We publish our client-side source code so you can verify:

- **No data exfiltration** — the app only communicates with `api.absentkey.com`
- **End-to-end encryption** — see `lib/crypto.ts` for the full implementation using libsodium
- **Zero-knowledge architecture** — encryption keys never leave your device
- **No tracking or analytics** — no third-party analytics SDKs

## How encryption works

All encryption happens on your device before anything is sent to the server. The server never sees plaintext content or your private key.

```mermaid
sequenceDiagram
    participant Owner
    participant Device as Owner's Device
    participant Server as AbsentKey API
    participant RDevice as Recipient's Device
    participant Recipient

    Owner->>Device: Create secret
    Device->>Device: Generate random contentKey
    Device->>Device: Encrypt content with contentKey (XSalsa20-Poly1305)
    Device->>Device: Seal contentKey with owner's publicKey (X25519)
    Device->>Server: Send encrypted blob + sealed key
    Note over Server: Server stores only ciphertext.<br/>No access to contentKey or plaintext.

    Owner->>Device: Share with recipient
    Device->>Device: Unseal contentKey with owner's privateKey
    Device->>Device: Re-encrypt contentKey for recipient's publicKey (crypto_box)
    Device->>Server: Send recipient's encrypted contentKey

    Recipient->>RDevice: Open shared secret
    RDevice->>Server: Fetch encrypted blob + recipient's encrypted key
    RDevice->>RDevice: Decrypt contentKey with recipient's privateKey
    RDevice->>RDevice: Decrypt content with contentKey
    RDevice->>Recipient: Display plaintext
```

## Data flow

Every network call the app makes goes through a single API client (`lib/api/core.ts`). There are no hidden endpoints or background requests.

```mermaid
flowchart LR
    subgraph Device
        UI[Screens & Components]
        CTX[Context Layer]
        API[API Client<br/>lib/api/core.ts]
        CRYPTO[Crypto<br/>lib/crypto.ts]
        STORE[SecureStore<br/>lib/secure-store.ts]
    end

    UI --> CTX
    CTX --> API
    CTX --> CRYPTO
    CTX --> STORE
    API -->|HTTPS only| SERVER[api.absentkey.com]
    STORE -->|Keys & tokens| KEYCHAIN[OS Keychain]
    CRYPTO -->|libsodium| CRYPTO
```

## Key files to inspect

| File | What it does |
|---|---|
| `lib/crypto.ts` | All encryption/decryption logic (libsodium) |
| `lib/api/core.ts` | Base API client — every network call goes through here |
| `lib/api/secrets.ts` | How secrets are created, shared, and retrieved |
| `lib/api/recipients.ts` | Recipient management |
| `lib/secure-store.ts` | Local secure storage (Expo SecureStore) |
| `lib/push-notifications.ts` | Push notification setup (Expo Notifications) |
| `context/auth-context.tsx` | Authentication state management |
| `context/secrets-context.tsx` | Secrets state management |

## Tech stack

- React Native (Expo)
- Expo Router (file-based routing)
- NativeWind (Tailwind CSS)
- libsodium (end-to-end encryption)
- i18next (internationalization)

## Note

This is a source-available repository for transparency purposes. It is not intended for building or running the app independently, as it requires the backend API and native build configurations not included here.
