import type { Translations } from '../types';

const tr: Translations = {
    common: {
        /** App name "AbsentKey" - brand name, do NOT translate */
        appName: "AbsentKey",
        /** "Back" - navigation back button label */
        back: "Geri",
        /** "Loading..." - shown during async operations */
        loading: "Yükleniyor...",
        /** "Something went wrong" - generic error flash message */
        error: "Bir hata oluştu",
        /** "Success" - generic success flash message (currently unused in UI) */
        success: "Başarılı",
        /** "Continue" - button label to proceed to the next step */
        continue: "Devam Et",
        /** "Go back and view words again" - recovery key confirmation retry (currently unused) */
        goBackAndRetry: "Geri dön ve kelimeleri tekrar gör",
        /** "Create one" - link text on login screen to create an account */
        createOne: "Oluştur",
        /** "Welcome back" - greeting shown on login screen */
        welcomeBack: "Tekrar hoş geldiniz",
        /** "Your Password" - password field label on login/welcome-back screens */
        yourPassword: "Şifreniz",
        /** "Yesterday" - relative date label for secrets list and detail view */
        yesterday: "Dün",
        /** "Cancel" - cancel button in modals and dialogs */
        cancel: "İptal",
        /** "OK" - acknowledgment button in success modals */
        ok: "Tamam",
        /** "Close" - close button in modals */
        close: "Kapat",
        /** "Go Back" - go back button in various screens */
        goBack: "Geri Dön",
        /** "day" - singular unit label for timeout display */
        day: "gün",
        /** "days" - plural unit label for timeout display */
        days: "gün",
        /** "hour" - singular unit label for time remaining display */
        hour: "saat",
        /** "hours" - plural unit label for time remaining display */
        hours: "saat",
        /** "minute" - singular unit label for time remaining display */
        minute: "dakika",
        /** "minutes" - plural unit label for time remaining display */
        minutes: "dakika",
        /** "Saving" - shown during save operations */
        saving: "Kaydediliyor",
        /** "Expired" - status label for expired requests/shares */
        expired: "Süresi doldu",
        /** "Retry" - retry button on error states */
        retry: "Tekrar dene"
    },
    welcome: {
        /** "AbsentKey" - app title on the welcome/landing screen */
        title: "AbsentKey",
        /** "Your secrets, delivered even when you can't." - main tagline on welcome screen */
        tagline: "Sırlarınız, hep sevdiklerinizde.",
        /** "Create Account" - CTA button on welcome screen */
        createAccount: "Hesap Oluştur",
        /** "Sign In" - sign in button on welcome screen, auth layout, and register page */
        signIn: "Giriş Yap"
    },
    auth: {
        /** "Email Address" - email input label on login, register, forgot-password screens */
        email: "E-posta Adresi",
        /** "Password" - password input label on login, register, welcome-back screens */
        password: "Şifre",
        /** "Confirm Password" - confirm password input label on register and reset-password screens */
        confirmPassword: "Şifreyi Onayla",
        /** "Account Creation" - header title for the registration screen */
        registerTitle: "Hesap Oluşturma",
        /** "Register" - submit button on registration form */
        register: "Kayıt ol",
        /** "Sign In" - submit button on login form */
        login: "Giriş Yap",
        /** "Forgot Password?" - link text on login and welcome-back screens */
        forgotPassword: "Şifremi Unuttum?",
        /** "Already has an account?" - link text on register screen to go to login */
        alreadyHaveAccount: "Hesabınız var mı?",
        /** "Don't have an account?" - link text on login screen to go to register */
        dontHaveAccount: "Hesabınız yok mu?",
        /** "Passwords do not match." - validation error when passwords don't match */
        passwordMismatch: "Şifreler eşleşmiyor.",
        /** "I agree to the " - prefix text before legal links in registration terms checkbox */
        termsPrefix: "",
        /** "Terms of Service" - clickable legal link text */
        termsOfService: "Hizmet Şartları",
        /** ", " - comma separator between legal links */
        termsComma: ", ",
        /** "Privacy Policy" - clickable legal link text */
        privacyPolicy: "Gizlilik Politikası",
        /** " and " - conjunction between legal links */
        termsAnd: " ve ",
        /** "Cookie Policy" - clickable legal link text */
        cookiePolicy: "Çerez Politikası",
        /** "." - period after legal links */
        termsSuffix: "'nı kabul ediyorum.",
        /** "Back to Sign In" - link on forgot-password screen to return to login */
        backToLogin: "Giriş Yap'a Dön",
        /** "Create Your Secure Vault" - heading on registration screen */
        createYourVault: "Güvenli Kasanı Oluştur",
        /** "Your secrets are encrypted on your device. Only you hold the keys." - subtitle on registration screen */
        createYourVaultSubtitle: "Sırların cihazında şifrelenir. Anahtarlar sadece sende.",
        /** "Sign in to access your secure vault." - subtitle on login screen */
        loginSubtitle: "Güvenli kasanıza erişmek için giriş yapın.",
        /** "Continue" - email continue button on auth screen */
        continueWithEmail: "Devam Et",
        /** "Continue with Google" - Google sign in button label */
        continueWithGoogle: "Google ile Devam Et",
        /** "Continue with Apple" - Apple sign in button label */
        continueWithApple: "Apple ile Devam Et",
        /** "or" - divider text between social and email auth options */
        orDivider: "veya",
        /** "Enter your password" - password input placeholder on login screen */
        enterYourPassword: "Şifrenizi girin",
        /** "Email" - short email label for auth input */
        emailLabel: "E-posta"
    },
    verify: {
        /** "Verify Email" - screen title and header for email verification */
        title: "E-postayı Doğrula",
        /** "We sent a 6-digit code to {{email}}." - subtitle with user's email interpolated */
        subtitle: "{{email}} adresine 6 haneli bir kod gönderdik.",
        /** "Verify Device" - screen title for login OTP verification */
        loginTitle: "Cihazı Doğrula",
        /** "We sent a verification code to {{email}} to confirm this device." - login OTP subtitle */
        loginSubtitle: "Bu cihazı doğrulamak için {{email}} adresine bir kod gönderdik.",
        /** "000000" - input placeholder for the 6-digit verification code */
        placeholder: "000000",
        /** "Verify Email" - submit button on verification screen (currently unused) */
        verify: "E-postayı Doğrula",
        /** "Resend Code" - button to resend verification code */
        resend: "Kodu Tekrar Gönder",
        /** "Resend in {{seconds}}s" - countdown text before resend is available */
        resendIn: "{{seconds}}sn içinde tekrar gönder",
        /** "Email verified successfully." - success message after verification (currently unused) */
        success: "E-posta başarıyla doğrulandı.",
        /** "Wrong email?" - link button to go back and correct the email address */
        wrongEmail: "E-postayı yanlış mı girdin?"
    },
    recovery: {
        /** "Your Recovery Key" - screen title when showing the 12-word recovery key */
        title: "Kurtarma Anahtarınız",
        /** "This is the ONLY way to recover your account..." - explanation subtitle (currently unused) */
        subtitle: "Şifrenizi kaybederseniz hesabınızı kurtarmanın TEK yolu budur. Biz saklamıyoruz.",
        /** "Write these 12 words down and store them safely." - instruction on key creation screen */
        saveWarning: "Bu 12 kelimeyi bir yere not edin ve güvenli bir şekilde saklayın.",
        /** "I have saved these words safely." - checkbox/button label to confirm saving words */
        iHaveSaved: "Bu kelimeleri güvenli bir şekilde kaydettim.",
        /** "Important" - title of the important notice modal */
        importantTitle: "Önemli",
        /** "Store these words safely. If you lose them..." - important notice modal message */
        importantMessage: "Bu kelimeleri güvenli bir yerde saklayın. Kaybederseniz sırlarınızı kurtaramazsınız.",
        /** "Confirm Recovery Key" - screen title for word confirmation step */
        confirmTitle: "Kurtarma Anahtarını Onayla",
        /** "Enter word #{{number}} from your recovery key." - subtitle for single-word confirmation (currently unused) */
        confirmSubtitle: "Kurtarma anahtarınızdaki {{number}}. kelimeyi girin.",
        /** "Enter the following words from your recovery key:" - subtitle for multi-word confirmation */
        confirmSubtitleCreate: "Kurtarma anahtarınızdaki şu kelimeleri girin:",
        /** "Word #{{number}}" - label for a specific word input field */
        wordNumber: "{{number}}. Kelime",
        /** "Enter word #{{number}}" - placeholder for word input field */
        enterWordPlaceholder: "{{number}}. kelimeyi girin",
        /** "Confirm & Continue" - submit button after entering confirmation words */
        confirm: "Onayla & Devam Et",
        /** "Incorrect word. Please try again." - validation error when wrong word is entered */
        invalidWord: "Hatalı kelime. Lütfen tekrar deneyin.",
        /** "Recovery Key Required" - banner title when user needs to enter recovery key */
        bannerTitle: "Kurtarma Anahtarı Gerekli",
        /** "Enter your 12-word recovery key to access your secrets." - banner message */
        bannerMessage: "Sırlarınıza erişmek için 12 kelimelik kurtarma anahtarınızı girin.",
        /** "Recover Now" - banner button and locked-secret modal button to start recovery */
        bannerButton: "Şimdi Kurtar",
        /** "Setup Required" - banner title when user needs to create encryption key */
        createKeyBannerTitle: "Kurulum Gerekli",
        /** "Create your encryption key to access shared secrets." - key creation banner message */
        createKeyBannerMessage: "Paylaşılan sırlara erişmek için şifreleme anahtarınızı oluşturun.",
        /** "Create Key" - button to start key creation (currently unused) */
        createKeyButton: "Anahtar Oluştur",
        /** "Recover Your Key" - screen title for the key recovery flow */
        recoverTitle: "Anahtarınızı Kurtarın",
        /** "Enter your 12-word recovery key to restore access..." - description on recovery screen */
        description: "Şifreli sırlarınıza erişimi geri kazanmak için 12 kelimelik kurtarma anahtarınızı girin.",
        /** "Your recovery key is the 12 words you saved..." - informational text on recovery screen */
        infoText: "Kurtarma anahtarınız, ilk sırrınızı oluştururken kaydettiğiniz 12 kelimedir. Bu olmadan sırlarınız çözülemez.",
        /** "Enter your 12 words" - label for the recovery key input field */
        inputLabel: "12 kelimenizi girin",
        /** "word1 word2 word3 ..." - placeholder for recovery key input (currently unused) */
        inputPlaceholder: "kelime1 kelime2 kelime3 ...",
        /** "Please enter exactly 12 words." - validation error for wrong word count */
        invalidWordCount: "Lütfen tam olarak 12 kelime girin.",
        /** "Invalid recovery key. Please check and try again." - validation error for invalid mnemonic */
        invalidMnemonic: "Geçersiz kurtarma anahtarı. Lütfen kontrol edip tekrar deneyin.",
        /** "Recover Access" - submit button on recovery screen */
        recoverButton: "Erişimi Kurtar",
        /** "Recovery Successful" - success modal title after recovery */
        successTitle: "Kurtarma Başarılı",
        /** "Your encryption key has been restored..." - success modal message */
        successMessage: "Şifreleme anahtarınız geri yüklendi. Artık sırlarınıza erişebilirsiniz.",
        /** "Please sign in first." - error when trying to recover without authentication */
        notAuthenticated: "Lütfen önce giriş yapın.",
        /** "Forgot your recovery key?" - message shown before create-new-key option (currently unused) */
        forgotKeyMessage: "Kurtarma anahtarınızı mı unuttunuz?",
        /** "Forgot your key?" - shorter link text to trigger new key creation flow */
        forgotKeyQuestion: "Anahtarını mı unuttun?",
        /** "Create New Key" - button to start new key creation */
        createNewKey: "Yeni Anahtar Oluştur",
        /** "Old secrets will not be opened by the new key" - warning about new key (currently unused) */
        createNewKeyWarning: "Eski sırlar yeni anahtarla açılamayacak.",
        /** "Create New Key?" - confirmation modal title for creating a new key */
        newKeyModalTitle: "Yeni Anahtar Oluştur?",
        /** "Creating a new key means you won't be able to decrypt..." - confirmation modal explanation */
        newKeyModalMessage: "Yeni anahtar oluşturmak, mevcut sırlarını açamayacağın anlamına gelir. Ancak eski kurtarma ifadeni girerek bunları daha sonra her zaman kurtarabilirsin. Yeni sırlar yeni anahtarı kullanacak.",
        /** "Create New Key" - confirm button in the new key modal */
        newKeyModalConfirm: "Yeni Anahtar Oluştur",
        /** "Encryption initialization failed. Please try again." - crypto system error */
        cryptoError: "Şifreleme başlatılamadı. Lütfen tekrar deneyin.",
        /** "Leave Key Setup?" - exit confirmation dialog title */
        exitTitle: "Anahtar Kurulumundan Çıkılsın mı?",
        /** "Your recovery key won't be saved and you'll need to start over." - exit confirmation message */
        exitMessage: "Kurtarma anahtarınız kaydedilmeyecek ve baştan başlamanız gerekecek.",
        /** "Leave" - exit confirmation button */
        exitConfirm: "Çık",
    },
    forgotPassword: {
        /** "Forgot Password" - screen title and header for forgot password flow */
        title: "Şifremi Unuttum",
        /** "Enter your email and we'll send you a code to reset your password." - subtitle */
        subtitle: "E-postanızı girin, şifrenizi sıfırlamanız için size bir kod gönderelim.",
        /** "Send Reset Code" - submit button to request reset code */
        sendCode: "Sıfırlama Kodu Gönder",
        /** "Check your email for the reset code." - success message after code is sent */
        codeSent: "Sıfırlama kodu için e-postanızı kontrol edin."
    },
    resetPassword: {
        /** "Reset Password" - screen title and header for password reset */
        title: "Şifreyi Sıfırla",
        /** "Enter the code from your email and your new password." - subtitle */
        subtitle: "E-postanızdaki kodu ve yeni şifrenizi girin.",
        /** "6-Digit Code" - label for the reset code input field */
        code: "6 Haneli Kod",
        /** "New Password" - label for the new password input field */
        newPassword: "Yeni Şifre",
        /** "Reset Password" - submit button to reset the password */
        submit: "Şifreyi Sıfırla",
        error: {
            /** "Please enter the 6-digit code" - validation error for missing/short code */
            codeLength: "Lütfen 6 haneli kodu girin",
            /** "Reset failed" - generic error when password reset fails */
            failed: "Sıfırlama başarısız"
        },
        placeholder: {
            /** "At least 8 characters" - placeholder for new password input (also used on register) */
            newPassword: "En az 8 karakter",
            /** "Re-enter new password" - placeholder for confirm password input */
            confirmPassword: "Yeni şifreyi tekrar girin"
        },
        /** "Didn't receive code?" - text before resend link on reset password screen */
        didntReceiveCode: "Kod gelmedi mi?",
        /** "Send again" - resend code link text on reset password screen */
        sendAgain: "Tekrar gönder"
    },
    placeholder: {
        /** "Please enter your email" - email field placeholder (currently unused) */
        email: "E-postanızı girin",
        /** "Re-enter your password" - confirm password placeholder on registration screen */
        reEnterPassword: "Şifrenizi tekrar girin"
    },
    passwordStrength: {
        /** "Weak" - password strength indicator label */
        weak: "Zayıf",
        /** "Fair" - password strength indicator label */
        fair: "Orta",
        /** "Good" - password strength indicator label */
        good: "İyi",
        /** "Strong" - password strength indicator label */
        strong: "Güçlü"
    },
    errors: {
        /** "Something went wrong" - fallback error message for unknown errors */
        UNKNOWN: "Bir hata oluştu",
        /** "Email already registered" - API error when email is taken */
        EMAIL_ALREADY_REGISTERED: "Bu e-posta adresi zaten kayıtlı",
        /** "Too many attempts. Try again in {{seconds}}s" - rate limit error from API */
        RATE_LIMITED: "Çok fazla deneme. {{seconds}}sn sonra tekrar deneyin",
        /** "User not found" - API error when user doesn't exist */
        USER_NOT_FOUND: "Kullanıcı bulunamadı",
        /** "Invalid email or password" - API error for wrong credentials */
        INVALID_CREDENTIALS: "Geçersiz e-posta veya şifre",
        /** "Email not verified. Check your inbox." - API error for unverified email */
        EMAIL_NOT_VERIFIED: "E-posta doğrulanmadı. Gelen kutunuzu kontrol edin.",
        /** "Email already verified" - API error when trying to re-verify */
        EMAIL_ALREADY_VERIFIED: "E-posta zaten doğrulanmış",
        /** "Please sign in" - API error for unauthenticated requests */
        UNAUTHORIZED: "Lütfen giriş yapın",
        /** "Session expired. Please sign in again." - API error for expired JWT token */
        INVALID_TOKEN: "Oturum süresi doldu. Lütfen tekrar giriş yapın.",
        /** "Session expired. Please sign in again." - API error for revoked JWT token */
        TOKEN_REVOKED: "Oturum süresi doldu. Lütfen tekrar giriş yapın.",
        /** "Verification required. Check your email." - API error when login OTP is needed */
        LOGIN_VERIFICATION_REQUIRED: "Doğrulama gerekli. E-postanızı kontrol edin.",
        /** "Invalid verification code" - API error for wrong verification code */
        INVALID_CODE: "Geçersiz doğrulama kodu",
        /** "Code expired. Request a new one." - API error for expired verification code */
        CODE_EXPIRED: "Kod süresi doldu. Yeni bir kod isteyin.",
        /** "Invalid recovery key" - API error for wrong recovery key */
        INVALID_RECOVERY_KEY: "Geçersiz kurtarma anahtarı",
        /** "Please check your input" - API error for validation failures */
        VALIDATION_ERROR: "Lütfen girişinizi kontrol edin",
        /** "You cannot add yourself as a recipient" - API error when self-sharing */
        CANNOT_ADD_SELF: "Kendinizi alıcı olarak ekleyemezsiniz",
        /** "Request failed" - generic error for failed HTTP requests */
        requestFailed: "İstek başarısız",
        /** "Too many attempts. Try again in {{seconds}}s" - client-side rate limit message (legacy) */
        tooManyAttempts: "Çok fazla deneme. {{seconds}}sn sonra tekrar deneyin",
        /** "Please fill in all fields" - client-side validation for empty fields */
        fillAllFields: "Lütfen tüm alanları doldurun",
        /** "Login failed" - generic login error (legacy, UNKNOWN is used instead) */
        loginFailed: "Giriş başarısız",
        /** "Password must be at least 8 characters" - client-side password validation (legacy) */
        passwordLength: "Şifre en az 8 karakter olmalı",
        /** "Please agree to the Terms of Service" - validation for unchecked terms checkbox */
        terms: "Lütfen Hizmet Şartlarını kabul edin",
        /** "Registration failed" - generic registration error (legacy) */
        registrationFailed: "Kayıt başarısız",
        /** "Verification failed" - error when email verification fails */
        verificationFailed: "Doğrulama başarısız",
        /** "Failed to resend" - error when resending verification code fails */
        resendFailed: "Gönderim başarısız",
        /** "Invalid email format" - client-side email format validation */
        invalidEmail: "Geçersiz e-posta formatı",
        /** "Email already registered" - client-side duplicate email message (legacy) */
        emailRegistered: "Bu e-posta adresi zaten kayıtlı",
        /** "Your keys not found. Please recover your account." - error when encryption keys are missing */
        keysNotFound: "Anahtarlarınız bulunamadı. Lütfen hesabınızı kurtarın.",
        /** "Please request access to view this secret" - API error for restricted secrets */
        ACCESS_REQUEST_REQUIRED: "Bu sırrı görüntülemek için erişim isteyin",
        /** "Your encryption keys have changed. Please ask the owner to re-share..." - API error for key mismatch */
        PUBLIC_KEY_MISMATCH: "Şifreleme anahtarlarınız değişti. Lütfen sahibinden bu sırrı sizinle tekrar paylaşmasını isteyin.",
        /** "Data integrity issue. Please contact support." - API error for escrow key corruption */
        ESCROW_KEY_INTEGRITY_ERROR: "Veri bütünlüğü hatası. Lütfen destek ile iletişime geçin.",
        /** "Access to this secret has been revoked" - API error for revoked access */
        ACCESS_REVOKED: "Bu sırra erişim iptal edildi",
        /** "Password must be at least 8 characters" - API password validation error */
        PASSWORD_TOO_SHORT: "Şifre en az 8 karakter olmalı",
        /** "Password must contain at least one uppercase letter" - API password validation */
        PASSWORD_NEEDS_UPPERCASE: "Şifre en az bir büyük harf içermeli",
        /** "Password must contain at least one lowercase letter" - API password validation */
        PASSWORD_NEEDS_LOWERCASE: "Şifre en az bir küçük harf içermeli",
        /** "Password must contain at least one number" - API password validation */
        PASSWORD_NEEDS_NUMBER: "Şifre en az bir rakam içermeli",
        /** "Password must contain at least one special character" - API password validation */
        PASSWORD_NEEDS_SPECIAL: "Şifre en az bir özel karakter içermeli",
        /** "File is too large to upload" - API error for oversized payloads */
        PAYLOAD_TOO_LARGE: "Dosya yüklemek için çok büyük",
        /** "Storage limit reached. Delete some secrets to free up space." - API error for quota exceeded */
        STORAGE_LIMIT_EXCEEDED: "Depolama limiti aşıldı. Yer açmak için bazı sırları silin.",
        /** "You can share a secret with up to 5 people." - API error when recipient limit is reached */
        RECIPIENT_LIMIT_EXCEEDED: "Bir sırrı en fazla 5 kişiyle paylaşabilirsiniz.",
        /** "An account with this email already exists. Please sign in with your password." - error when social login finds existing email account */
        ACCOUNT_EXISTS_EMAIL: "Bu e-posta ile zaten bir hesap var. Lütfen şifrenizle giriş yapın.",
        /** "This account uses {{provider}} Sign In. Please use the {{provider}} button." - error when email login finds social account */
        ACCOUNT_EXISTS_SOCIAL: "Bu hesap {{provider}} ile giriş yapıyor. Lütfen {{provider}} butonunu kullanın.",
        /** "Social sign in failed. Please try again." - error when social token validation fails */
        INVALID_SOCIAL_TOKEN: "Sosyal giriş başarısız oldu. Lütfen tekrar deneyin.",
        /** "Could not get email from your account. Please try a different sign in method." - error when social provider doesn't return email */
        SOCIAL_EMAIL_MISSING: "Hesabınızdan e-posta alınamadı. Lütfen farklı bir giriş yöntemi deneyin.",
    },
    recipients: {
        /** "Recipients" - section title in secret detail for the recipient list */
        title: "Alıcılar",
        /** "Add Recipient" - navigation header for the add-recipient screen */
        screenTitle: "Alıcı Ekle",
        /** "Add" - short button label to add a recipient */
        add: "Ekle",
        /** "No recipients yet" - empty state title in recipient list */
        empty: "Henüz alıcı yok",
        /** "Add someone to share this secret with" - empty state hint in recipient list */
        emptyHint: "Bu sırrı paylaşmak için birini ekleyin",
        /** "{{days}} day timeout" - timeout display label in recipient list */
        timeout: "{{days}} gün zaman aşımı",
        /** "Ready" - recipient status when sharing is complete */
        statusReady: "Hazır",
        /** "Complete Sharing" - recipient status when owner needs to finish escrow */
        statusOwnerPendingEscrow: "Paylaşımı Tamamla",
        /** "Awaiting Setup" - recipient status when they need to create their key */
        statusRecipientPendingKey: "Kurulum Bekliyor",
        /** "Invited" - recipient status when they haven't created an account yet */
        statusRecipientInvited: "Davet Edildi",
        /** "Awaiting Response" - recipient status when waiting for them to accept the share */
        statusRecipientPendingAccept: "Yanıt Bekleniyor",
        /** "Add Recipient" - title for the add-recipient form (currently unused, screenTitle is used) */
        addTitle: "Alıcı Ekle",
        /** "Share this secret with someone you trust..." - add-recipient description (currently unused) */
        addDescription: "Bu sırrı güvendiğiniz biriyle paylaşın. Gerektiğinde erişim talep edebilirler.",
        /** "Recipient Email" - label for email input in add-recipient wizard */
        emailLabel: "Alıcı E-postası",
        /** "email@example.com" - placeholder for email input */
        emailPlaceholder: "eposta@ornek.com",
        /** "Please enter a valid email address" - email validation error */
        invalidEmail: "Lütfen geçerli bir e-posta adresi girin",
        /** "Auto-Approve Delay" - label for timeout selector (currently unused) */
        timeoutLabel: "Otomatik Onay Süresi",
        /** "Time you have to respond to access requests..." - timeout explanation (currently unused) */
        timeoutHint: "Erişim taleplerine yanıt verme süreniz. Yanıt yok = otomatik erişim.",
        /** "Immediate" - option for zero timeout (currently unused) */
        timeoutImmediate: "Anında",
        /** "How it works" - section title explaining sharing process (currently unused) */
        howItWorks: "Nasıl çalışır",
        /** Long explanation of the sharing and access request flow (currently unused) */
        howItWorksDescription: "Paylaşım tamamlandığında, alıcı bu sırrı görmek için erişim talep edebilir. Bilgilendirilecek ve onaylayabilir ya da reddedebilirsiniz. Zaman aşımı süresi içinde yanıt vermezseniz, erişim otomatik olarak verilir. Beklemeden anında erişim vermek istiyorsanız 'Anında' seçeneğini tercih edin.",
        /** "Add Recipient" - submit button in add-recipient wizard */
        addButton: "Alıcı Ekle",
        /** "Recipient added successfully!" - success message when recipient is added and ready */
        addedReady: "Alıcı başarıyla eklendi!",
        /** "Recipient added. Waiting for them to accept the share." - success for pending-accept state */
        addedRecipientPendingAccept: "Alıcı eklendi. Paylaşımı kabul etmeleri bekleniyor.",
        /** "Recipient added. They need to complete their account setup first." - success for pending-key state */
        addedRecipientPendingKey: "Alıcı eklendi. Önce hesap kurulumunu tamamlamaları gerekiyor.",
        /** "Invite sent! They will receive an email to create an account." - success for invited state */
        addedRecipientInvited: "Davet gönderildi! Hesap oluşturmak için e-posta alacaklar.",
        /** "Complete Sharing" - navigation header for complete-sharing screen */
        completeSharingTitle: "Paylaşımı Tamamla",
        /** "{{email}} has set up their account. Tap below to finish sharing..." - complete-sharing description */
        completeSharingDescription: "{{email}} hesabını kurdu. Bu sırrı onunla paylaşmayı tamamlamak için aşağıya dokunun.",
        /** "Complete Sharing" - button to finish the sharing process */
        completeSharing: "Paylaşımı Tamamla",
        /** "Encrypting secret for recipient..." - shown during escrow encryption */
        encryptingEscrow: "Alıcı için sır şifreleniyor...",
        /** "Sharing Complete!" - success title after sharing is completed */
        sharingComplete: "Paylaşım Tamamlandı!",
        /** "{{email}} can now request access to this secret." - success description after sharing */
        sharingCompleteDescription: "{{email}} artık bu sırra erişim talep edebilir.",
        /** "End-to-End Encrypted" - encryption info label (currently unused) */
        e2eInfo: "Uçtan Uca Şifreli",
        /** "The secret key will be encrypted on your device using their public key..." - encryption explanation (currently unused) */
        e2eInfoDescription: "Sır anahtarı, cihazınızda onların açık anahtarı kullanılarak şifrelenecek. Sadece onlar çözebilir.",
        /** "Recipient has not set up their account yet" - status message for unready recipient */
        recipientNotReady: "Alıcı henüz hesabını kurmadı",
        /** "Remove" - button to remove a recipient from a secret */
        remove: "Kaldır",
        /** "Remove Recipient" - confirmation dialog title for removing a recipient */
        removeTitle: "Alıcıyı Kaldır",
        /** "Are you sure you want to remove {{email}} from this secret?..." - removal confirmation message */
        removeMessage: "{{email}} adresini bu sırdan kaldırmak istediğinize emin misiniz? Artık erişim talep edemeyecekler.",
        // Add recipient wizard - Step 1
        /** "Add a Trusted Contact" - step 1 heading in add-recipient wizard (currently unused) */
        step1Title: "Güvenilir Kişi Ekle",
        /** "This person will be able to request access to your secret when they need it." - step 1 subtitle (currently unused) */
        step1Subtitle: "Bu kişi ihtiyaç duyduğunda sırrınıza erişim talep edebilecek.",
        /** "What happens next?" - section heading explaining the next steps */
        whatHappensNext: "Sonra ne olacak?",
        /** "They'll receive an invitation to connect" - explanation bullet point */
        whatHappensInvite: "Bağlantı kurmak için bir davet alacaklar",
        /** "Your secret stays encrypted - only you can see it right now" - explanation bullet point */
        whatHappensEncrypted: "Sırrınız şifreli kalır — şu an sadece siz görebilirsiniz",
        /** "They can request access, and you decide" - explanation bullet point */
        whatHappensDecide: "Erişim talep edebilirler ve siz karar verirsiniz",
        // Add recipient wizard - Step 2
        /** "Set Your Response Window" - step 2 heading in add-recipient wizard (currently unused) */
        step2Title: "Yanıt Sürenizi Belirleyin",
        /** "How much time do you want to approve or deny access requests?" - step 2 subtitle (currently unused) */
        step2Subtitle: "Erişim taleplerini onaylamak veya reddetmek için ne kadar süre istersiniz?",
        /** "Your safety net" - label for the timeout explanation section */
        safetyNet: "Güvenlik ağınız",
        /** "When your contact requests access, you'll be notified..." - safety net explanation */
        safetyNetDescription: "Kişiniz erişim talep ettiğinde bilgilendirileceksiniz. Zamanında yanıt vermezseniz, erişim otomatik olarak verilir — böylece sevdikleriniz asla dışarıda kalmaz.",
        /** "Always available" - timeout option: no delay, immediate access */
        timeoutAlwaysAvailable: "Her zaman erişilebilir",
        /** "They can access this secret anytime without your approval" - description for always-available option (currently unused) */
        timeoutAlwaysAvailableDesc: "Bu sırra onayınız olmadan her zaman erişebilirler",
        /** "1 day to respond" - timeout option: 24 hours (currently unused) */
        timeoutOneDay: "1 gün yanıt süresi",
        /** "You have 24 hours to approve or deny" - description for 1-day option (currently unused) */
        timeoutOneDayDesc: "Onaylamak veya reddetmek için 24 saatiniz var",
        /** "1 week to respond" - timeout option: 7 days (currently unused) */
        timeoutOneWeek: "1 hafta yanıt süresi",
        /** "You have a week to approve or deny" - description for 1-week option (currently unused) */
        timeoutOneWeekDesc: "Onaylamak veya reddetmek için bir haftanız var",
        /** "1 month to respond" - timeout option: 30 days (currently unused) */
        timeoutOneMonth: "1 ay yanıt süresi",
        /** "You have a month to approve or deny" - description for 1-month option (currently unused) */
        timeoutOneMonthDesc: "Onaylamak veya reddetmek için bir ayınız var",
        /** "Custom" - timeout option: custom number of days */
        timeoutCustom: "Özel",
        /** "Set a specific number of days" - description for custom timeout option */
        timeoutCustomDesc: "Belirli bir gün sayısı belirleyin",
        /** "Number of days" - label for custom days input field */
        timeoutCustomDays: "Gün sayısı",
        /** "Recipient limit reached ({{max}} max)." - hint shown when recipient limit is reached */
        limitReached: "Alıcı sınırına ulaşıldı (en fazla {{max}})."
    },
    settings: {
        /** "Settings" - main settings screen title and navigation header */
        title: "Ayarlar",
        /** "Account" - account section label (currently unused, accountSection.title is used) */
        account: "Hesap",
        /** "Sign Out" - sign out button text */
        signOut: "Çıkış Yap",
        /** "Sign Out" - sign out confirmation dialog title */
        signOutTitle: "Çıkış Yap",
        /** "Are you sure you want to sign out?" - sign out confirmation message (currently unused) */
        signOutMessage: "Çıkış yapmak istediğinize emin misiniz?",
        /** "Signing out will delete your local encryption keys..." - sign out warning about key deletion */
        signOutWarning: "Çıkış yaptığınızda yerel şifreleme anahtarlarınız silinecektir. Sırlarınıza tekrar erişmek için 12 kelimelik kurtarma ifadenize ihtiyacınız olacak.",
        /** "Notifications" - notifications settings section header */
        notifications: "Bildirimler",
        /** "Email Notifications" - toggle label for email notification preference */
        emailNotifications: "E-posta Bildirimleri",
        /** "Receive security alerts via email" - description for email notifications toggle */
        emailNotificationsDesc: "Güvenlik uyarılarını e-posta ile alın",
        /** "Push Notifications" - toggle label for push notification preference */
        pushNotifications: "Push Bildirimleri",
        /** "Receive alerts on your device" - description for push notifications toggle */
        pushNotificationsDesc: "Cihazınızda uyarılar alın",
        /** "Marketing Emails" - toggle label for marketing email preference */
        marketingEmails: "Pazarlama E-postaları",
        /** "Product updates and announcements" - description for marketing emails toggle */
        marketingEmailsDesc: "Ürün güncellemeleri ve duyurular",
        /** "Failed to load preferences" - error when notification preferences can't be loaded */
        loadError: "Tercihler yüklenemedi",
        /** "Cannot Disable" - title for toast when trying to disable all channels (currently unused) */
        cannotDisable: "Devre Dışı Bırakılamaz",
        /** "At least one notification channel (email or push) must be enabled." - minimum channel requirement error */
        atLeastOneChannel: "En az bir bildirim kanalı (e-posta veya push) etkin olmalıdır.",
        // EN: "Language" — language row label in settings screen and language picker modal title
        /** "Language" - language row label in settings screen and language picker modal title */
        language: "Dil",
        // EN: "Choose your preferred language" — description subtitle for language row in settings
        /** "Choose your preferred language" - description subtitle for language row in settings */
        languageDesc: "Tercih ettiğiniz dili seçin",
        // EN: "System" — displayed when language is set to follow device system language
        /** "System" - displayed when language is set to follow device system language */
        languageSystem: "Sistem",
        // EN: "Preferences" — section header for the preferences card in settings (contains language row)
        /** "Preferences" - section header for the preferences card in settings (contains language row) */
        preferences: "Tercihler",
        /** "Danger Zone" - section header for destructive actions (currently unused) */
        dangerZone: "Tehlikeli Bölge",
        /** "Permanently delete your account and all data" - description for delete account option (currently unused) */
        deleteAccountDesc: "Hesabınızı ve tüm verilerinizi kalıcı olarak silin",
        // Account section
        accountSection: {
            /** "Account" - account section header in settings */
            title: "Hesap",
            /** "Subscription" - subscription row label in account section */
            subscription: "Abonelik",
            /** "Email" - email row label in account section */
            email: "E-posta",
            /** "Delete Account" - delete account row label in account section */
            deleteAccount: "Hesabı Sil",
            /** "Free" - label for free plan status */
            free: "Ücretsiz",
            /** "Upgrade to create and share secrets" - description for free plan users */
            freeDescription: "Sır oluşturmak ve paylaşmak için yükseltin",
            /** "{{days}} days left" - trial countdown label (e.g. "5 days left") */
            trialDays: "{{days}} gün kaldı",
            /** "Trial ends in {{days}} days" - trial description */
            trialDescription: "Deneme {{days}} gün içinde bitiyor",
            /** "Renews {{date}}" - active subscription renewal date */
            activeDescription: "{{date}} tarihinde yenilenir",
            /** "Payment Issue" - label for grace period / payment problem */
            paymentIssue: "Ödeme Sorunu",
            /** "Please update payment method" - description for payment issue state */
            gracePeriodDescription: "Lütfen ödeme yönteminizi güncelleyin",
            /** "Expired" - label for expired subscription */
            expired: "Süresi Doldu",
            /** "Resubscribe to share secrets" - description for expired subscription */
            expiredDescription: "Sır paylaşmak için tekrar abone olun",
            /** "Upgrade" - CTA button for free users */
            upgrade: "Yükselt",
            /** "Manage" - CTA button for active subscribers */
            manage: "Yönet",
            /** "Resubscribe" - CTA button for expired subscribers */
            resubscribe: "Tekrar Abone Ol"
        }
    },
    pendingShares: {
        /** "Pending Shares" - screen title and navigation header */
        title: "Bekleyen Paylaşımlar",
        /** "No pending shares" - empty state title */
        empty: "Bekleyen paylaşım yok",
        /** "When someone shares a secret with you, it will appear here." - empty state hint */
        emptyHint: "Biri sizinle bir sır paylaştığında burada görünür.",
        /** "From" - label for the sender of an incoming share */
        from: "Gönderen",
        /** "To" - label for the recipient of an outgoing share */
        to: "Alıcı",
        /** "Secret" - label for the secret being shared (currently unused) */
        secret: "Sır",
        /** "Access Timeout" - label for the timeout display on pending shares */
        timeout: "Erişim Zaman Aşımı",
        /** "Accept" - button to accept a pending share */
        accept: "Kabul Et",
        /** "Decline" - button to start declining a share */
        decline: "Reddet",
        /** "Decline" - confirm button in decline dialog */
        declineConfirm: "Reddet",
        /** "Accepting..." - shown during share acceptance (currently unused) */
        accepting: "Kabul ediliyor...",
        /** "Declining..." - shown during share declination (currently unused) */
        declining: "Reddediliyor...",
        /** "Share Accepted" - success modal title after accepting a share */
        accepted: "Paylaşım Kabul Edildi",
        /** "You can now request access to this secret when needed." - success modal description */
        acceptedDescription: "Artık gerektiğinde bu sırra erişim talep edebilirsiniz.",
        /** "Waiting for Owner" - status when owner needs to complete escrow */
        acceptedPendingEscrow: "Sahibi Bekleniyor",
        /** "You've accepted the share. The owner needs to complete the sharing process..." - pending escrow description */
        acceptedPendingEscrowDescription: "Paylaşımı kabul ettiniz. Sırra erişebilmeniz için sahibinin paylaşım işlemini tamamlaması gerekiyor.",
        /** "Setup Required" - status when recipient needs to create key (currently unused) */
        acceptedPendingKey: "Kurulum Gerekli",
        /** "You've accepted the share. Please create your encryption key..." - pending key description (currently unused) */
        acceptedPendingKeyDescription: "Paylaşımı kabul ettiniz. Bu sırrı alabilmek için şifreleme anahtarınızı oluşturmanız gerekiyor.",
        /** "Share Declined" - success message after declining (currently unused) */
        declined: "Paylaşım Reddedildi",
        /** "The sharing request has been removed." - declined description (currently unused) */
        declinedDescription: "Paylaşım talebi kaldırıldı.",
        /** "Pending Shares" - banner title for pending shares notification */
        bannerTitle: "Bekleyen Paylaşımlar",
        /** "You have {{count}} pending share request(s)" - banner message with count */
        bannerMessage: "{{count}} bekleyen paylaşım talebiniz var",
        /** "Leave Secret" - button to leave a shared secret */
        leave: "Sırdan Ayrıl",
        /** "Leave Secret" - confirmation dialog title */
        leaveTitle: "Sırdan Ayrıl",
        /** "Are you sure you want to leave this secret?..." - leave confirmation message */
        leaveMessage: "Bu sırdan ayrılmak istediğinize emin misiniz? Artık erişim talep edemeyeceksiniz.",
        /** "Leave" - confirm button in leave dialog */
        leaveConfirm: "Ayrıl",
        /** "You have left the secret" - success message after leaving (currently unused) */
        leftSecret: "Sırdan ayrıldınız",
        /** "Complete Sharing" - button/link to complete sharing process */
        completeSharing: "Paylaşımı Tamamla",
        /** "Incoming Shares" - section header for incoming shares in pending-shares screen */
        incomingShares: "Gelen Paylaşımlar",
        /** "Tap to complete sharing. The recipient is ready to receive the secret." - hint for escrow-ready items */
        escrowHint: "Paylaşımı tamamlamak için dokunun. Alıcı sırrı almaya hazır.",
        /** "You need to recover your account to complete sharing." - hint when account recovery is needed */
        escrowLockedHint: "Paylaşımı tamamlamak için hesabınızı kurtarmanız gerekiyor."
    },
    requests: {
        /** "Access Requests" - screen title and navigation header */
        title: "Erişim Talepleri",
        /** "Incoming" - tab label for incoming requests (currently unused) */
        incoming: "Gelen",
        /** "Outgoing" - tab/section label for outgoing requests */
        outgoing: "Giden",
        /** "No incoming requests" - empty state for incoming tab (currently unused) */
        noIncoming: "Gelen talep yok",
        /** "No outgoing requests" - empty state for outgoing tab (currently unused) */
        noOutgoing: "Giden talep yok",
        /** "When someone requests access to your secrets, it will appear here." - incoming empty hint (currently unused) */
        noIncomingHint: "Biri sırlarınıza erişim talep ettiğinde burada görünür.",
        /** "Your access requests will appear here." - outgoing empty hint (currently unused) */
        noOutgoingHint: "Erişim talepleriniz burada görünür.",
        /** "Request Access" - button to request access to a secret */
        requestAccess: "Erişim Talep Et",
        /** "Reason (optional)" - label for optional reason field (currently unused) */
        reasonLabel: "Neden (isteğe bağlı)",
        /** "Why do you need access?" - placeholder for reason field (currently unused) */
        reasonPlaceholder: "Neden erişim gerekiyor?",
        /** "Submit Request" - submit button for access request (currently unused) */
        submit: "Talep Gönder",
        /** "Cancel Request" - button to cancel an outgoing access request */
        cancel: "Talebi İptal Et",
        /** "Approve" - button to approve an incoming access request */
        approve: "Onayla",
        /** "Deny" - button to deny an incoming access request */
        deny: "Reddet",
        /** "Pending" - status label for pending requests (currently unused) */
        pending: "Bekliyor",
        /** "Approved" - status label for approved requests */
        approved: "Onaylandı",
        /** "Denied" - status label for denied requests (currently unused) */
        denied: "Reddedildi",
        /** "Cancelled" - status label for cancelled requests (currently unused) */
        cancelled: "İptal Edildi",
        /** "{{time}} remaining" - countdown display for request timeout (currently unused) */
        timeRemaining: "{{time}} kaldı",
        /** "Auto-approves in {{time}}" - auto-approval countdown display */
        autoApproveIn: "{{time}} sonunda otomatik onaylanacak",
        /** "Auto-approved" - status when request was auto-approved by timeout (currently unused) */
        autoApproved: "Otomatik onaylandı",
        /** "Immediate access" - label for zero-timeout requests (currently unused) */
        immediate: "Anında erişim",
        /** "Approve Access" - confirmation dialog title for approving */
        approveTitle: "Erişimi Onayla",
        /** "This will grant immediate access to the secret..." - approve confirmation message */
        approveMessage: "Bu, sırra anında erişim verecektir. Alıcı içeriği görebilecek ve şifresini çözebilecektir.",
        /** "Approve" - confirm button in approve dialog */
        approveConfirm: "Onayla",
        /** "Deny Access" - confirmation dialog title for denying */
        denyTitle: "Erişimi Reddet",
        /** "The recipient will not receive access to this secret..." - deny confirmation message */
        denyMessage: "Alıcı bu sırra erişemeyecektir. Bilgilendirilmeyecektir.",
        /** "Deny" - confirm button in deny dialog */
        denyConfirm: "Reddet",
        /** "Cancel Request" - confirmation dialog title for cancelling */
        cancelTitle: "Talebi İptal Et",
        /** "Are you sure you want to cancel this access request?" - cancel confirmation message */
        cancelMessage: "Bu erişim talebini iptal etmek istediğinize emin misiniz?",
        /** "Cancel Request" - confirm button in cancel dialog */
        cancelConfirm: "Talebi İptal Et",
        /** "View Secret" - button to view the secret after access is granted */
        viewSecret: "Sırrı Görüntüle",
        /** "Request sent successfully" - success message after submitting request (currently unused) */
        requestSent: "Talep başarıyla gönderildi",
        /** "You already have a pending request" - error when duplicate request is attempted */
        alreadyPending: "Zaten bekleyen bir talebiniz var",
        /** "Request approved" - flash message after approving (currently unused) */
        requestApproved: "Talep onaylandı",
        /** "Request denied" - flash message after denying (currently unused) */
        requestDenied: "Talep reddedildi",
        /** "Request cancelled" - flash message after cancelling (currently unused) */
        requestCancelled: "Talep iptal edildi",
        /** "Requested by {{email}}" - label showing who made the request */
        requestedBy: "{{email}} tarafından talep edildi",
        /** "Request for {{subject}}" - label showing which secret is requested (currently unused) */
        requestedFor: "{{subject}} için talep",
        /** "By owner" - resolution method label (currently unused) */
        resolvedByOwner: "Sahibi tarafından",
        /** "Auto-approved" - resolution method label for timeout (currently unused) */
        resolvedByTimeout: "Otomatik onaylandı",
        /** "By you" - resolution method label for self (currently unused) */
        resolvedByRecipient: "Sizin tarafınızdan",
        /** "Immediate" - resolution method label for zero-timeout (currently unused) */
        resolvedByImmediate: "Anında",
        /** "Revoked by owner" - resolution label when owner revokes recipient access */
        resolvedByOwner_revoked: "Sahibi tarafından iptal edildi",
        /** "Declined by recipient" - resolution label when recipient declines the share */
        resolvedByRecipient_declined: "Alıcı tarafından reddedildi",
        /** "Recipient left" - resolution label when recipient deletes their account */
        resolvedByRecipient_left: "Alıcı ayrıldı",
        /** "Secret" - label for the secret field in request detail (currently unused) */
        secretSubject: "Sır",
        /** "Recipient" - label for the recipient field in request detail */
        recipientEmail: "Alıcı",
        /** "Owner" - label for the owner field in request detail */
        ownerEmail: "Sahibi",
        /** "Reason" - label for the reason field in request detail */
        reason: "Neden",
        /** "Access Requests" - alternative title used in pending-shares screen section */
        accessRequestsTitle: "Erişim Talepleri",
        /** "Access Requests" - banner title for access requests notification (currently unused) */
        bannerTitle: "Erişim Talepleri",
        /** "You have {{count}} pending access request(s)" - banner message (currently unused) */
        bannerMessage: "{{count}} bekleyen erişim talebiniz var",
        /** "Request not found" - error when request ID is invalid */
        notFound: "Talep bulunamadı",
        /** "If you do not respond, access will be granted automatically..." - timeout warning for owners */
        timeoutWarningOwner: "Yanıt vermezseniz, zamanlayıcı sona erdiğinde erişim otomatik olarak verilecektir.",
        /** "If the owner does not respond, access will be granted automatically." - timeout warning for recipients */
        timeoutWarningRecipient: "Sahip yanıt vermezse, erişim otomatik olarak verilecektir.",
        /** "Secret Content" - heading for the decrypted secret content section */
        secretContent: "Sır İçeriği",
        /** "wants access to" - connecting phrase in request detail header between email and secret name */
        requestsAccessTo: "erişmek istiyor:",
        /** "You requested access to" - header for outgoing request detail */
        youRequestedAccessTo: "Erişim talep ettiniz:",
        /** "auto-approves in" - label below the countdown timer */
        autoApproveLabel: "otomatik onay:"
    },
    secrets: {
        /** "Secrets" - main tab/screen title for the secrets list */
        title: "Sırlar",
        /** "Create Secret" - navigation header for create screen (currently unused) */
        createTitle: "Sır Oluştur",
        /** "Secret" - navigation header for secret detail screen */
        detailTitle: "Sır",
        /** "No Secrets Yet" - empty state title on secrets list */
        noSecrets: "Henüz Sır Yok",
        /** "Create your first encrypted secret to get started." - empty state description */
        noSecretsDesc: "Başlamak için ilk şifreli sırrınızı oluşturun.",
        /** "Create Secret" - button to create a new secret */
        createButton: "Sır Oluştur",
        /** "Search secrets..." - placeholder for secrets search bar */
        searchPlaceholder: "Sırları ara...",
        /** "No results found" - shown when search returns no matches */
        noResults: "Sonuç bulunamadı",
        /** "Subject" - label for secret subject/title field */
        subject: "Konu",
        /** "e.g., Bank Password" - placeholder for subject input field */
        subjectPlaceholder: "Örn: Banka Şifresi",
        /** "optional" - label indicating subject field is optional */
        subjectOptional: "opsiyonel",
        /** "This is NOT encrypted. Do not put sensitive data here." - warning about unencrypted subject */
        subjectWarning: "Bu alan şifrelenmez. Hassas bilgi girmeyin.",
        /** "Secret Content" - label for the encrypted content section */
        content: "Sır İçeriği",
        /** "End-to-End Encrypted" - title for the encryption info section */
        contentEncryptionTitle: "Uçtan Uca Şifreli",
        /** Long explanation about end-to-end encryption - shown in encryption info modal */
        contentEncryptionInfo: "Bu içerik gönderilmeden önce cihazınızda şifrelenir. Sadece sizde olan anahtarlarla açılabilir. Biz (AbsentKey) sırlarınızı okuyamayız. Şifrenizi veya kurtarma anahtarınızı kaybederseniz, bu veri kurtarılamaz.",
        /** "Enter your secret..." - placeholder for the secret content text area */
        contentPlaceholder: "Sırrınızı girin...",
        /** "Save Secret" - submit button on create secret screen */
        save: "Sırrı Kaydet",
        /** "Continue" - button to proceed in create wizard (currently unused, uses common.continue) */
        continue: "Devam Et",
        /** "Encrypting and saving..." - shown during encryption and save operation */
        encrypting: "Şifrelenip kaydediliyor...",
        /** "Delete Secret" - delete action label in secret detail */
        delete: "Sırrı Sil",
        /** "Delete Secret" - title for delete confirmation dialog */
        deleteConfirmTitle: "Sırrı Sil",
        /** "Are you sure you want to delete this secret? This cannot be undone." - delete confirmation message */
        deleteConfirmMessage: "Bu sırrı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.",
        /** "Cancel" - cancel button in delete confirmation (currently unused, uses common.cancel) */
        cancel: "İptal",
        /** "Tap to reveal" - hint text for hidden content (currently unused, tapToDecrypt is used) */
        tapToReveal: "Görmek için dokun",
        /** "Tap to decrypt" - button to start decryption of secret content */
        tapToDecrypt: "Şifreyi çözmek için dokun",
        /** "Decrypting..." - shown during content decryption */
        decrypting: "Şifre çözülüyor...",
        /** "Hide content" - button to hide decrypted content */
        hideContent: "İçeriği gizle",
        /** "Untitled Secret" - fallback title for secrets without a subject */
        untitled: "Başlıksız Sır",
        /** "Created {{date}}" - creation date display (currently unused, modified is used) */
        created: "{{date}} tarihinde oluşturuldu",
        /** "{{current}}/{{max}}" - character count display in content editor */
        characterCount: "{{current}}/{{max}}",
        /** "Delete" - short delete button text in secret detail */
        deleteButton: "Sil",
        /** "You" - owner label when the secret belongs to the current user */
        ownerYou: "Sen",
        /** "By {{email}}" - owner label when the secret belongs to another user (currently unused) */
        ownerBy: "{{email}} tarafından",
        /** "Key Required" - badge/status for secrets that need a recovery key */
        locked: "Anahtar Gerekli",
        /** "Shared" - badge/status for shared secrets */
        shared: "Paylaşılan",
        /** "Secret Locked" - title in locked secret modal and detail view */
        lockedTitle: "Sır Kilitli",
        /** "This secret was created with a different recovery key..." - locked secret explanation */
        lockedMessage: "Bu sır farklı bir kurtarma anahtarı ile oluşturuldu. Erişmek için orijinal kurtarma anahtarınız gerekiyor. O olmadan sır asla açılamaz.",
        /** "Edit" - edit button in secret detail view */
        edit: "Düzenle",
        /** "Edit Secret" - navigation header for edit secret screen */
        editTitle: "Sırrı Düzenle",
        /** "Update Secret" - submit button on edit secret screen */
        update: "Sırrı Güncelle",
        /** "Updating..." - shown during secret update operation */
        updating: "Güncelleniyor...",
        /** "Failed to decrypt. The recovery key may not match." - decryption error message */
        decryptError: "Şifre çözülemedi. Kurtarma anahtarı uyuşmuyor olabilir.",
        /** "Access Required" - status label for secrets requiring access request */
        accessRequired: "Erişim Gerekli",
        /** "Request access to view this secret" - hint text for access-required secrets */
        accessRequiredHint: "Bu sırrı görüntülemek için erişim isteyin",
        /** "Waiting for Approval" - status when access request is pending */
        waitingApproval: "Onay Bekleniyor",
        /** "Access Denied" - status when access request was denied */
        accessDenied: "Erişim Reddedildi",
        /** "The owner denied your request" - hint text for denied access */
        accessDeniedHint: "Sahip isteğinizi reddetti",
        /** "Locked Secret" - label for secrets locked due to key mismatch */
        lockedSecret: "Kilitli Sır",
        /** "Created with a different recovery key." - short description for locked secrets */
        lockedDescription: "Farklı bir kurtarma anahtarı ile oluşturuldu.",
        /** "Locked Share" - label for shared secrets that are locked */
        lockedShare: "Kilitli Paylaşım",
        /** "This secret is locked. Please recover your account first." - error when operating on locked secret */
        lockedError: "Bu sır kilitli. Lütfen önce hesabınızı kurtarın.",
        /** "Secret content exceeds the maximum size of {{maxSize}}." - size validation error */
        secretTooLarge: "Sır içeriği maksimum {{maxSize}} boyutunu aşıyor.",
        // Create wizard - Step 1 (Subject)
        /** "Name Your Secret" - step 1 title in create wizard (currently unused) */
        createStep1Title: "Sırrınıza İsim Verin",
        /** "Give it a label so you can find it later easily." - step 1 subtitle (currently unused) */
        createStep1Subtitle: "Daha sonra kolayca bulabilmeniz için bir etiket verin.",
        /** "Optional . Not encrypted . visible to you for easy searching" - step 1 warning (currently unused) */
        createStep1Warning: "İsteğe bağlı · Şifrelenmemiş · Kolay arama için görünür",
        /** "Skip, I'll add one later" - skip button in step 1 (currently unused) */
        createStep1Skip: "Atla, sonra eklerim",
        /** "Step {{current}} of {{total}}" - step progress indicator in create/add-recipient wizards */
        stepOf: "Adım {{current}} / {{total}}",
        // Create wizard - Step 2 (Content)
        /** "Enter Your Secret" - step 2 title in create wizard (currently unused) */
        createStep2Title: "Sırrınızı Girin",
        /** "This is the protected content only you can access." - step 2 subtitle (currently unused) */
        createStep2Subtitle: "Bu, yalnızca sizin erişebileceğiniz korunan içeriktir.",
        /** "Encrypted on your device" - encryption badge text (currently unused) */
        createStep2EncryptedOnDevice: "Cihazınızda şifrelenir",
        /** "We cannot read your secrets" - encryption badge text (currently unused) */
        createStep2WeCannotRead: "Sırlarınızı okuyamayız",
        /** "Only your recovery key unlocks" - encryption badge text (currently unused) */
        createStep2OnlyYourKey: "Sadece kurtarma anahtarınız açar",
        // Discard dialog
        /** "Discard Secret?" - title for discard confirmation dialog (currently unused) */
        discardTitle: "Sırdan Vazgeç?",
        /** "You have unsaved content that will be lost." - discard dialog message (currently unused) */
        discardMessage: "Kaydedilmemiş içeriğiniz kaybolacak.",
        /** "Keep Editing" - button to cancel discard and keep editing (currently unused) */
        discardKeepEditing: "Düzenlemeye Devam Et",
        /** "Discard" - button to confirm discarding changes (currently unused) */
        discardDiscard: "Vazgeç",
        // File upload
        /** "What type of secret?" - title for secret type selection (text vs file) */
        typeSelectTitle: 'Ne tür bir sır?',
        /** "Text" - option label for text secret type */
        typeSelectText: 'Metin',
        /** "Passwords, notes, codes" - description for text secret type */
        typeSelectTextDescription: 'Şifreler, notlar, kodlar',
        /** "File" - option label for file secret type */
        typeSelectFile: 'Dosya',
        /** "Documents, images, backups" - description for file secret type */
        typeSelectFileDescription: 'Belgeler, resimler, yedekler',
        /** "Choose File" - button to open file picker */
        filePickerChoose: 'Dosya Seç',
        /** "Change File" - button to replace selected file */
        filePickerChange: 'Dosyayı Değiştir',
        /** "File selected" - confirmation text after file is selected */
        filePickerSelected: 'Dosya seçildi',
        /** "Photo Gallery" - action sheet option to pick from photo gallery */
        pickFromGallery: 'Fotoğraf Galerisi',
        /** "Browse Files" - action sheet option to pick from file system */
        pickFromFiles: 'Dosyalara Göz At',
        /** "File too large" - error title for oversized files (currently unused, fileTooLargeMessage is used) */
        fileTooLarge: 'Dosya çok büyük',
        /** "Maximum file size is {{maxSize}}" - error message with size limit */
        fileTooLargeMessage: 'Maksimum dosya boyutu {{maxSize}}',
        /** "Current File" - label showing the currently attached file on edit screen */
        currentFile: 'Mevcut Dosya',
        /** "Replace File" - button to pick a new file to replace the current one */
        replaceFile: 'Dosyayı Değiştir',
        /** "New file selected" - confirmation after picking a replacement file */
        newFileSelected: 'Yeni dosya seçildi',
        /** "Photo access denied. Enable it in Settings." - error when photo library permission is denied */
        photoPermissionDenied: 'Fotoğraf erişimi reddedildi. Ayarlar\'dan etkinleştirin.',
        /** "{{ext}} File" - auto-generated subject based on file extension (e.g. "PDF File") */
        fileTypeGeneric: '{{ext}} Dosyası',
        /** "Modified {{date}}" - last modified date display in secret detail */
        modified: 'Düzenlendi {{date}}',
        /** "File" - label for file type indicator in detail view */
        fileLabel: 'Dosya',
        /** "Export" - button to export/download a file secret */
        export: 'Dışa Aktar',
        /** "Welcome back" - greeting in share extension (currently unused) */
        shareExtensionWelcome: 'Tekrar hoş geldiniz',
        /** "File truncated. Share to view full content." - shown when text preview is cut off */
        filePreviewTruncated: 'Dosya kısaltıldı. Tam içeriği görmek için paylaşın.',
        /** "Page {{current}} of {{total}}" - pagination label in PDF viewer */
        pdfPage: 'Sayfa {{current}} / {{total}}',
        /** "Shared file" - fallback name for shared files without a filename */
        shareFileFallbackName: 'Paylaşılan dosya',
    },
    notifications: {
        /** "Notifications" - screen title (currently not rendered in UI) */
        title: "Bildirimler",
        /** "Stay Informed" - notification prompt title (currently not rendered in UI) */
        enableTitle: "Bilgilendirilmeye Devam Et",
        /** "Get notified when someone requests access to your secrets..." - prompt description (currently not rendered in UI) */
        enableDescription: "Biri sırlarınıza erişim istediğinde veya erişim istekleriniz onaylandığında bildirim alın.",
        /** "Enable Notifications" - button to enable push notifications (currently not rendered in UI) */
        enableButton: "Bildirimleri Etkinleştir",
        /** "Maybe Later" - button to dismiss notification prompt (currently not rendered in UI) */
        later: "Daha Sonra",
        /** "Notification permission denied. You can enable it in Settings." - permission denied message (currently not rendered in UI) */
        permissionDenied: "Bildirim izni reddedildi. Ayarlardan etkinleştirebilirsiniz.",
        /** "Push notifications are not supported on this device." - unsupported device message (currently not rendered in UI) */
        notSupported: "Bu cihazda push bildirimleri desteklenmiyor."
    },
    biometric: {
        /** "Security" - section header for biometric settings */
        security: "Güvenlik",
        /** "App Lock" - toggle label for app lock feature (currently unused) */
        appLock: "Uygulama Kilidi",
        /** "Require authentication to open app" - app lock toggle description (currently unused) */
        appLockDesc: "Uygulamayı açmak için kimlik doğrulama gerekli",
        /** "Always" - app lock frequency option (currently unused) */
        appLockAlways: "Her Zaman",
        /** "Use Biometric" - toggle label for biometric unlock in settings */
        useBiometric: "Biyometrik Kullan",
        /** "Unlock with Face ID or fingerprint" - biometric toggle description */
        useBiometricDesc: "Yüz tanıma veya parmak izi ile aç",
        /** "Unlock AbsentKey" - biometric prompt title (currently unused) */
        unlockTitle: "AbsentKey'in Kilidini Aç",
        /** "Unlock with Biometric" - biometric prompt label (currently unused) */
        unlockWithBiometric: "Biyometrik ile Aç",
        /** "Unlock" - unlock button text (currently unused) */
        unlockButton: "Kilidi Aç",
        /** "Use Password Instead" - fallback option on biometric screen (currently unused) */
        usePassword: "Şifre Kullan",
        /** "Try Again" - retry button after biometric failure (currently unused) */
        tryAgain: "Tekrar Dene",
        /** "Authentication failed" - error message after biometric auth fails */
        authFailed: "Kimlik doğrulama başarısız",
        /** "Biometric not available" - error when device doesn't support biometrics (currently unused) */
        notAvailable: "Biyometrik kullanılamıyor",
        /** "Face ID" - biometric type label for iOS Face ID */
        faceId: "Face ID",
        /** "Touch ID" - biometric type label for iOS Touch ID (currently unused) */
        touchId: "Touch ID",
        /** "Fingerprint" - biometric type label for Android fingerprint */
        fingerprint: "Parmak İzi",
        /** "Iris" - biometric type label for iris scanner */
        iris: "İris",
        /** "Biometric" - generic biometric type label fallback */
        biometric: "Biyometrik",
        /** "Secure Your App" - title for biometric setup prompt after key creation */
        setupTitle: "Uygulamanızı Koruyun",
        /** "Use {{type}} to quickly unlock AbsentKey and protect your secrets" - setup prompt description */
        setupDesc: "AbsentKey'i hızlıca açmak ve sırlarınızı korumak için {{type}} kullanın",
        /** "Enable {{type}}" - button to enable biometric (e.g. "Enable Face ID") */
        enableButton: "{{type}} Etkinleştir",
        /** "Verify to enable biometric" - system biometric prompt text during setup */
        enablePrompt: "Biyometriyi etkinleştirmek için doğrulayın",
        /** "Skip for now" - button to skip biometric setup */
        skipSetup: "Şimdilik atla"
    },
    welcomeBack: {
        /** "Welcome Back" - screen title on welcome-back/biometric unlock screen */
        title: "Tekrar Hoş Geldiniz",
        /** "Unlock AbsentKey" - prompt text on welcome-back screen */
        unlockPrompt: "AbsentKey'in Kilidini Açın",
        /** "Tap for biometric authentication" - biometric hint text (currently unused) */
        tapToBiometric: "Biyometrik doğrulama için dokunun",
        /** "Use password instead" - fallback option text (currently unused, useBiometricInstead is used) */
        usePassword: "Bunun yerine şifre kullanın",
        /** "Use biometric instead" - switch to biometric from password mode */
        useBiometricInstead: "Biyometrik kullan",
        /** "Unlock" - unlock button text */
        unlock: "Kilidi Aç",
        /** "Not you?" - link text to switch accounts */
        notYou: "Siz değil misiniz?",
        /** "Sign out" - button to sign out from welcome-back screen */
        switchAccount: "Çıkış yap",
        /** "Sign in with {{provider}}" - social provider sign in prompt on welcome-back screen */
        signInWith: "{{provider}} ile giriş yap",
        /** "Enable Biometric Unlock?" - biometric setup prompt title after social login */
        enableBiometricTitle: "Biyometrik Kilit Açma Etkinleştirilsin mi?",
        /** "Use biometric authentication for faster access next time." - biometric setup prompt message */
        enableBiometricMessage: "Bir sonraki girişte daha hızlı erişim için biyometrik kimlik doğrulama kullanın.",
        /** "Enable" - confirm button for biometric setup prompt */
        enableBiometricConfirm: "Etkinleştir",
        /** "Not now" - skip button for biometric setup prompt */
        enableBiometricSkip: "Şimdi değil"
    },
    deleteAccount: {
        /** "Delete Account" - button label in settings (currently unused, screenTitle is used) */
        title: "Hesabı Sil",
        /** "Delete Account" - screen title and navigation header */
        screenTitle: "Hesabı Sil",
        /** "This action will permanently delete your account and all associated data." - warning text */
        warning: "Bu işlem hesabınızı ve tüm ilişkili verileri kalıcı olarak silecektir.",
        /** "All your secrets will be permanently deleted..." - bullet point warning items */
        warningItems: "Tüm sırlarınız kalıcı olarak silinecektir. Alıcılar paylaşılan sırlarınıza erişimi hemen kaybedecektir. Hesap verileriniz 30 gün sonra temizlenecektir.",
        /** "30-Day Recovery Period" - grace period section heading */
        gracePeriod: "30 Günlük Kurtarma Süresi",
        /** "After confirmation, you have 30 days to change your mind..." - grace period explanation */
        gracePeriodInfo: "Onaydan sonra fikrinizi değiştirmek için 30 gününüz var. Silme işlemini iptal etmek için giriş yapmanız yeterli. 30 gün sonra verileriniz kalıcı olarak silinecektir.",
        /** "Verify Your Identity" - verification step heading */
        verifyTitle: "Kimliğinizi Doğrulayın",
        /** "We'll send a verification code to your email to confirm this action." - verification subtitle */
        verifySubtitle: "Bu işlemi onaylamak için e-postanıza bir doğrulama kodu göndereceğiz.",
        /** "Send Verification Code" - button to send verification code */
        sendCode: "Doğrulama Kodu Gönder",
        /** "Verification code sent to your email." - success message after code sent (currently unused) */
        codeSent: "Doğrulama kodu e-postanıza gönderildi.",
        /** "Confirm Deletion" - confirmation step heading */
        confirmTitle: "Silme İşlemini Onayla",
        /** "Enter the 6-digit code from your email to confirm account deletion." - confirmation subtitle */
        confirmSubtitle: "Hesap silme işlemini onaylamak için e-postanızdaki 6 haneli kodu girin.",
        /** "Verification Code" - label for verification code input */
        codeLabel: "Doğrulama Kodu",
        /** "000000" - placeholder for verification code input (currently unused) */
        codePlaceholder: "000000",
        /** "Delete My Account" - final confirmation button */
        confirmButton: "Hesabımı Sil",
        /** "Confirming..." - shown during deletion request (currently unused) */
        confirming: "Onaylanıyor...",
        /** "Account Deletion Scheduled" - success title (currently unused) */
        scheduled: "Hesap Silme Planlandı",
        /** "Your account will be deleted on {{date}}. You can cancel this anytime..." - scheduled message */
        scheduledMessage: "Hesabınız {{date}} tarihinde silinecek. O zamana kadar istediğiniz zaman giriş yaparak iptal edebilirsiniz.",
        /** "Cancel Deletion" - cancellation dialog title */
        cancelTitle: "Silme İşlemini İptal Et",
        /** "Are you sure you want to cancel the account deletion?" - cancellation confirmation message */
        cancelMessage: "Hesap silme işlemini iptal etmek istediğinizden emin misiniz?",
        /** "Keep My Account" - button to cancel the deletion and keep account */
        cancelButton: "Hesabımı Koru",
        /** "Cancelling..." - shown during cancellation request (currently unused) */
        cancelling: "İptal ediliyor...",
        /** "Deletion Cancelled" - success title after cancellation (currently unused) */
        cancelled: "Silme İptal Edildi",
        /** "Your account deletion has been cancelled. Your data is safe." - cancellation success message (currently unused) */
        cancelledMessage: "Hesap silme işleminiz iptal edildi. Verileriniz güvende.",
        /** "Account Scheduled for Deletion" - banner title for pending deletion */
        bannerTitle: "Hesap Silinmek Üzere Planlandı",
        /** "Your account will be permanently deleted on {{date}}." - banner message */
        bannerMessage: "Hesabınız {{date}} tarihinde kalıcı olarak silinecek.",
        /** "{{days}} days remaining" - countdown in deletion warning banner */
        bannerDaysRemaining: "{{days}} gün kaldı",
        /** "Cancel Deletion" - button in banner to cancel deletion (currently unused) */
        bannerCancelButton: "Silme İşlemini İptal Et",
        /** "Account is already scheduled for deletion." - error when trying to schedule twice */
        alreadyScheduled: "Hesap zaten silinmek üzere planlanmış.",
        /** "No deletion scheduled for this account." - error when trying to cancel non-existent deletion */
        notScheduled: "Bu hesap için silme planlanmamış."
    },
    subscription: {
        // Status labels
        status: {
            /** "Free" - free tier status label (currently unused, settings.accountSection.free is used) */
            free: "Ücretsiz",
            /** "Upgrade to unlock all features" - free tier description (currently unused) */
            freeDescription: "Tüm özelliklerin kilidini açmak için yükseltin",
            /** "Trial" - trial status label in subscription hook */
            trial: "Deneme",
            /** "{{days}} days remaining in your trial" - trial description (currently unused) */
            trialDescription: "Deneme sürenizde {{days}} gün kaldı",
            /** "Pro" - active subscription status label */
            active: "Pro",
            /** "{{plan}} plan renews on {{date}}" - active subscription description (currently unused) */
            activeDescription: "{{plan}} planı {{date}} tarihinde yenilenir",
            /** "Payment Issue" - grace period status label */
            gracePeriod: "Ödeme Sorunu",
            /** "Please update your payment method" - grace period description (currently unused) */
            gracePeriodDescription: "Lütfen ödeme yönteminizi güncelleyin",
            /** "Expired" - expired subscription status label (currently unused) */
            expired: "Süresi Doldu",
            /** "Your subscription has ended" - expired description (currently unused) */
            expiredDescription: "Aboneliğiniz sona erdi"
        },
        /** "Monthly" - monthly plan name in subscription management */
        monthly: "Aylık",
        /** "Yearly" - yearly plan name in subscription management */
        yearly: "Yıllık",
        /** "Upgrade" - upgrade CTA (currently unused, upgradeNow is used) */
        upgrade: "Yükselt",
        /** "Manage" - manage CTA (currently unused, manageSubscription is used) */
        manage: "Yönet",
        /** "Resubscribe" - resubscribe CTA for expired users */
        resubscribe: "Yeniden Abone Ol",
        /** "Current Plan" - heading for current plan section */
        currentPlan: "Mevcut Plan",
        /** "Plan" - label for plan name field */
        plan: "Plan",
        /** "Renews on" - label for renewal date */
        renewsOn: "Yenilenme tarihi",
        /** "Trial ends" - label for trial end date */
        trialEnds: "Deneme bitiş tarihi",
        /** "Free" - free plan label on subscription screen */
        free: "Ücretsiz",
        /** "Trial" - trial label on subscription screen */
        trial: "Deneme",
        /** "Active" - active subscription label on subscription screen */
        active: "Aktif",
        /** "Grace Period" - grace period label on subscription screen */
        gracePeriod: "Ek Süre",
        /** "Expired" - expired label on subscription screen */
        expired: "Süresi Doldu",
        /** "You're on the free plan. Upgrade to create and share secrets." - message for free users */
        freeMessage: "Ücretsiz plandasınız. Sır oluşturmak ve paylaşmak için yükseltin.",
        /** "Your subscription has expired. Resubscribe to share secrets again." - message for expired users */
        expiredMessage: "Aboneliğiniz sona erdi. Tekrar sır paylaşmak için abone olun.",
        /** "There's an issue with your payment..." - warning for grace period users */
        gracePeriodWarning: "Ödemenizde bir sorun var. Erişiminizi kaybetmemek için lütfen ödeme yönteminizi güncelleyin.",
        /** "Manage Subscription" - button to manage subscription in app store */
        manageSubscription: "Aboneliği Yönet",
        /** "Cancel or change your plan" - description for manage button */
        manageDescription: "İptal edin veya planınızı değiştirin",
        /** "Upgrade Now" - primary CTA for free/expired users */
        upgradeNow: "Şimdi Yükselt",
        /** "Get Pro" - alternative upgrade CTA */
        getPro: "Pro'yu Al",
        /** "Subscriptions are managed through the App Store or Google Play..." - info text about subscription management */
        subscriptionInfo: "Abonelikler App Store veya Google Play üzerinden yönetilir. İstediğiniz zaman cihaz ayarlarınızdan iptal edebilirsiniz."
    },
    paywall: {
        /** "Upgrade" - navigation header title for paywall screen */
        headerTitle: "Yükselt",
        /** "Share Your Secrets" - main heading on the paywall screen */
        title: "Sırlarını Paylaş",
        features: {
            /** "Create unlimited secrets" - feature bullet point */
            createSecrets: "Sınırsız sır oluştur",
            /** "Share with trusted contacts" - feature bullet point */
            shareContacts: "Güvendiğin kişilerle paylaş",
            /** "Automatic emergency access" - feature bullet point */
            emergencyAccess: "Otomatik acil durum erişimi"
        },
        /** "Monthly" - monthly plan tab label */
        monthly: "Aylık",
        /** "Yearly" - yearly plan tab label */
        yearly: "Yıllık",
        /** "/month" - price suffix for monthly plan */
        perMonth: "/ay",
        /** "/year" - price suffix for yearly plan */
        perYear: "/yıl",
        /** "Save 15%" - savings badge on yearly plan (currently unused) */
        save15: "%15 Tasarruf",
        /** "Start 7-Day Free Trial" - primary CTA button when trial is available */
        startTrial: "7 Günlük Denemeyi Başlat",
        /** "Subscribe" - primary CTA button when no trial */
        subscribe: "Abone Ol",
        /** "Free for 7 days, then automatically renews. Cancel anytime." - trial info text */
        trialInfo: "7 gün ücretsiz, sonra otomatik yenilenir. İstediğin zaman iptal edebilirsin.",
        /** "Restore Purchases" - button to restore previous purchases */
        restorePurchases: "Satın Alımları Geri Yükle",
        /** "Terms of Service" - legal link text */
        terms: "Kullanım Koşulları",
        /** "Privacy Policy" - legal link text */
        privacy: "Gizlilik Politikası",
        /** "Try Again" - retry button on paywall error state */
        retry: "Tekrar Dene",
        /** "Tap to complete your purchase" - hint text for purchase button */
        purchaseHint: "Satın almayı tamamlamak için dokunun",
        /** "Restore previously purchased subscriptions" - hint text for restore button */
        restoreHint: "Daha önce satın alınan abonelikleri geri yükleyin",
        success: {
            /** "Welcome to Pro!" - success screen title after purchase */
            title: "Pro'ya Hoş Geldiniz!",
            /** "You now have access to all premium features." - success screen message */
            message: "Artık tüm premium özelliklere erişebilirsiniz.",
            /** "Go to Your Secrets" - button to navigate to secrets after purchase (currently unused) */
            goToSecrets: "Sırlarına Git",
            /** "Continue" - button to continue after purchase */
            continue: "Devam Et"
        },
        error: {
            /** "Purchase failed. Please try again." - generic purchase error */
            purchase: "Satın alma başarısız. Lütfen tekrar deneyin.",
            /** "Could not restore purchases. Please try again." - restore error */
            restore: "Satın alımlar geri yüklenemedi. Lütfen tekrar deneyin.",
            /** "No previous purchases found." - error when restore finds nothing */
            noPurchases: "Önceki satın alım bulunamadı.",
            /** "Unable to Load Plans" - error title when plans can't load */
            loadFailed: "Planlar Yüklenemedi",
            /** "Error" - generic error dialog title */
            loadFailedTitle: "Hata",
            /** "Please check your connection and try again." - error message for failed plan loading */
            loadFailedMessage: "Lütfen bağlantınızı kontrol edip tekrar deneyin.",
            /** "Network connection failed. Please check your internet." - network-specific error */
            network: "Ağ bağlantısı başarısız. İnternet bağlantınızı kontrol edin.",
            /** "There was a problem with the store. Please try again." - app store error */
            storeProblem: "Mağazada bir sorun oluştu. Lütfen tekrar deneyin.",
            /** "Purchase is pending approval." - message for pending purchases */
            purchasePending: "Satın alma onay bekliyor.",
            /** "Purchase could not be completed." - invalid purchase error */
            purchaseInvalid: "Satın alma tamamlanamadı.",
            /** "Subscription service unavailable." - configuration/service error */
            configuration: "Abonelik servisi kullanılamıyor.",
            /** "Products Not Available" - title when no packages are returned */
            noPackages: "Ürünler Mevcut Değil",
            /** "Subscription products are temporarily unavailable. Please try again later." - no packages description */
            noPackagesMessage: "Abonelik ürünleri geçici olarak kullanılamıyor. Lütfen daha sonra tekrar deneyin."
        }
    }
};

export default tr;
