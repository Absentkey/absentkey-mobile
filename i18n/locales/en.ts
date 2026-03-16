import type { Translations } from '../types';

const en: Translations = {
    common: {
        /** App name "AbsentKey" - brand name, do NOT translate */
        appName: "AbsentKey",
        /** "Back" - navigation back button label */
        back: "Back",
        /** "Loading..." - shown during async operations */
        loading: "Loading...",
        /** "Something went wrong" - generic error flash message */
        error: "Something went wrong",
        /** "Success" - generic success flash message (currently unused in UI) */
        success: "Success",
        /** "Continue" - button label to proceed to the next step */
        continue: "Continue",
        /** "Go back and view words again" - recovery key confirmation retry (currently unused) */
        goBackAndRetry: "Go back and view words again",
        /** "Create one" - link text on login screen to create an account */
        createOne: "Create one",
        /** "Welcome back" - greeting shown on login screen */
        welcomeBack: "Welcome back",
        /** "Your Password" - password field label on login/welcome-back screens */
        yourPassword: "Your Password",
        /** "Yesterday" - relative date label for secrets list and detail view */
        yesterday: "Yesterday",
        /** "Cancel" - cancel button in modals and dialogs */
        cancel: "Cancel",
        /** "OK" - acknowledgment button in success modals */
        ok: "OK",
        /** "Close" - close button in modals */
        close: "Close",
        /** "Go Back" - go back button in various screens */
        goBack: "Go Back",
        /** "day" - singular unit label for timeout display */
        day: "day",
        /** "days" - plural unit label for timeout display */
        days: "days",
        /** "hour" - singular unit label for time remaining display */
        hour: "hour",
        /** "hours" - plural unit label for time remaining display */
        hours: "hours",
        /** "minute" - singular unit label for time remaining display */
        minute: "minute",
        /** "minutes" - plural unit label for time remaining display */
        minutes: "minutes",
        /** "Saving" - shown during save operations */
        saving: "Saving",
        /** "Expired" - status label for expired requests/shares */
        expired: "Expired",
        /** "Retry" - retry button on error states */
        retry: "Retry"
    },
    welcome: {
        /** "AbsentKey" - app title on the welcome/landing screen */
        title: "AbsentKey",
        /** "Your secrets, delivered even when you can't." - main tagline on welcome screen */
        tagline: "Your secrets, delivered even when you can't.",
        /** "Create Account" - CTA button on welcome screen */
        createAccount: "Create Account",
        /** "Sign In" - sign in button on welcome screen, auth layout, and register page */
        signIn: "Sign In"
    },
    auth: {
        /** "Email Address" - email input label on login, register, forgot-password screens */
        email: "Email Address",
        /** "Password" - password input label on login, register, welcome-back screens */
        password: "Password",
        /** "Confirm Password" - confirm password input label on register and reset-password screens */
        confirmPassword: "Confirm Password",
        /** "Account Creation" - header title for the registration screen */
        registerTitle: "Account Creation",
        /** "Register" - submit button on registration form */
        register: "Register",
        /** "Sign In" - submit button on login form */
        login: "Sign In",
        /** "Forgot Password?" - link text on login and welcome-back screens */
        forgotPassword: "Forgot Password?",
        /** "Already has an account?" - link text on register screen to go to login */
        alreadyHaveAccount: "Already has an account?",
        /** "Don't have an account?" - link text on login screen to go to register */
        dontHaveAccount: "Don't have an account?",
        /** "Passwords do not match." - validation error when passwords don't match */
        passwordMismatch: "Passwords do not match.",
        /** "I agree to the " - prefix text before legal links in registration terms checkbox */
        termsPrefix: "I agree to the ",
        /** "Terms of Service" - clickable legal link text */
        termsOfService: "Terms of Service",
        /** ", " - comma separator between legal links */
        termsComma: ", ",
        /** "Privacy Policy" - clickable legal link text */
        privacyPolicy: "Privacy Policy",
        /** " and " - conjunction between legal links */
        termsAnd: " and ",
        /** "Cookie Policy" - clickable legal link text */
        cookiePolicy: "Cookie Policy",
        /** "." - period after legal links */
        termsSuffix: ".",
        /** "Back to Sign In" - link on forgot-password screen to return to login */
        backToLogin: "Back to Sign In",
        /** "Create Your Secure Vault" - heading on registration screen */
        createYourVault: "Create Your Secure Vault",
        /** "Your secrets are encrypted on your device. Only you hold the keys." - subtitle on registration screen */
        createYourVaultSubtitle: "Your secrets are encrypted on your device. Only you hold the keys.",
        /** "Sign in to access your secure vault." - subtitle on login screen */
        loginSubtitle: "Sign in to access your secure vault.",
        /** "Continue" - email continue button on auth screen */
        continueWithEmail: "Continue",
        /** "Continue with Google" - Google sign in button label */
        continueWithGoogle: "Continue with Google",
        /** "Continue with Apple" - Apple sign in button label */
        continueWithApple: "Continue with Apple",
        /** "or" - divider text between social and email auth options */
        orDivider: "or",
        /** "Enter your password" - password input placeholder on login screen */
        enterYourPassword: "Enter your password",
        /** "Email" - short email label for auth input */
        emailLabel: "Email"
    },
    verify: {
        /** "Verify Email" - screen title and header for email verification */
        title: "Verify Email",
        /** "We sent a 6-digit code to {{email}}." - subtitle with user's email interpolated */
        subtitle: "We sent a 6-digit code to {{email}}.",
        /** "Verify Device" - screen title for login OTP verification */
        loginTitle: "Verify Device",
        /** "We sent a verification code to {{email}} to confirm this device." - login OTP subtitle */
        loginSubtitle: "We sent a verification code to {{email}} to confirm this device.",
        /** "000000" - input placeholder for the 6-digit verification code */
        placeholder: "000000",
        /** "Verify Email" - submit button on verification screen (currently unused) */
        verify: "Verify Email",
        /** "Resend Code" - button to resend verification code */
        resend: "Resend Code",
        /** "Resend in {{seconds}}s" - countdown text before resend is available */
        resendIn: "Resend in {{seconds}}s",
        /** "Email verified successfully." - success message after verification (currently unused) */
        success: "Email verified successfully.",
        /** "Wrong email?" - link button to go back and correct the email address */
        wrongEmail: "Wrong email?"
    },
    recovery: {
        /** "Your Recovery Key" - screen title when showing the 12-word recovery key */
        title: "Your Recovery Key",
        /** "This is the ONLY way to recover your account..." - explanation subtitle (currently unused) */
        subtitle: "This is the ONLY way to recover your account if you lose your password. We do not store it.",
        /** "Write these 12 words down and store them safely." - instruction on key creation screen */
        saveWarning: "Write these 12 words down and store them safely.",
        /** "I have saved these words safely." - checkbox/button label to confirm saving words */
        iHaveSaved: "I have saved these words safely.",
        /** "Important" - title of the important notice modal */
        importantTitle: "Important",
        /** "Store these words safely. If you lose them..." - important notice modal message */
        importantMessage: "Store these words safely. If you lose them, you won't be able to recover your secrets.",
        /** "Confirm Recovery Key" - screen title for word confirmation step */
        confirmTitle: "Confirm Recovery Key",
        /** "Enter word #{{number}} from your recovery key." - subtitle for single-word confirmation (currently unused) */
        confirmSubtitle: "Enter word #{{number}} from your recovery key.",
        /** "Enter the following words from your recovery key:" - subtitle for multi-word confirmation */
        confirmSubtitleCreate: "Enter the following words from your recovery key:",
        /** "Word #{{number}}" - label for a specific word input field */
        wordNumber: "Word #{{number}}",
        /** "Enter word #{{number}}" - placeholder for word input field */
        enterWordPlaceholder: "Enter word #{{number}}",
        /** "Confirm & Continue" - submit button after entering confirmation words */
        confirm: "Confirm & Continue",
        /** "Incorrect word. Please try again." - validation error when wrong word is entered */
        invalidWord: "Incorrect word. Please try again.",
        /** "Recovery Key Required" - banner title when user needs to enter recovery key */
        bannerTitle: "Recovery Key Required",
        /** "Enter your 12-word recovery key to access your secrets." - banner message */
        bannerMessage: "Enter your 12-word recovery key to access your secrets.",
        /** "Recover Now" - banner button and locked-secret modal button to start recovery */
        bannerButton: "Recover Now",
        /** "Setup Required" - banner title when user needs to create encryption key */
        createKeyBannerTitle: "Setup Required",
        /** "Create your encryption key to access shared secrets." - key creation banner message */
        createKeyBannerMessage: "Create your encryption key to access shared secrets.",
        /** "Create Key" - button to start key creation (currently unused) */
        createKeyButton: "Create Key",
        /** "Recover Your Key" - screen title for the key recovery flow */
        recoverTitle: "Recover Your Key",
        /** "Enter your 12-word recovery key to restore access..." - description on recovery screen */
        description: "Enter your 12-word recovery key to restore access to your encrypted secrets.",
        /** "Your recovery key is the 12 words you saved..." - informational text on recovery screen */
        infoText: "Your recovery key is the 12 words you saved when you first created a secret. Without it, your secrets cannot be decrypted.",
        /** "Enter your 12 words" - label for the recovery key input field */
        inputLabel: "Enter your 12 words",
        /** "word1 word2 word3 ..." - placeholder for recovery key input (currently unused) */
        inputPlaceholder: "word1 word2 word3 ...",
        /** "Please enter exactly 12 words." - validation error for wrong word count */
        invalidWordCount: "Please enter exactly 12 words.",
        /** "Invalid recovery key. Please check and try again." - validation error for invalid mnemonic */
        invalidMnemonic: "Invalid recovery key. Please check and try again.",
        /** "Recover Access" - submit button on recovery screen */
        recoverButton: "Recover Access",
        /** "Recovery Successful" - success modal title after recovery */
        successTitle: "Recovery Successful",
        /** "Your encryption key has been restored..." - success modal message */
        successMessage: "Your encryption key has been restored. You can now access your secrets.",
        /** "Please sign in first." - error when trying to recover without authentication */
        notAuthenticated: "Please sign in first.",
        /** "Forgot your recovery key?" - message shown before create-new-key option (currently unused) */
        forgotKeyMessage: "Forgot your recovery key?",
        /** "Forgot your key?" - shorter link text to trigger new key creation flow */
        forgotKeyQuestion: "Forgot your key?",
        /** "Create New Key" - button to start new key creation */
        createNewKey: "Create New Key",
        /** "Old secrets will not be opened by the new key" - warning about new key (currently unused) */
        createNewKeyWarning: "Old secrets will not be opened by the new key",
        /** "Create New Key?" - confirmation modal title for creating a new key */
        newKeyModalTitle: "Create New Key?",
        /** "Creating a new key means you won't be able to decrypt..." - confirmation modal explanation */
        newKeyModalMessage: "Creating a new key means you won't be able to decrypt your existing secrets. However, you can always recover them later by entering your old recovery phrase. New secrets will use the new key.",
        /** "Create New Key" - confirm button in the new key modal */
        newKeyModalConfirm: "Create New Key",
        /** "Encryption initialization failed. Please try again." - crypto system error */
        cryptoError: "Encryption initialization failed. Please try again.",
        /** "Leave Key Setup?" - exit confirmation dialog title */
        exitTitle: "Leave Key Setup?",
        /** "Your recovery key won't be saved and you'll need to start over." - exit confirmation message */
        exitMessage: "Your recovery key won't be saved and you'll need to start over.",
        /** "Leave" - exit confirmation button */
        exitConfirm: "Leave",
    },
    forgotPassword: {
        /** "Forgot Password" - screen title and header for forgot password flow */
        title: "Forgot Password",
        /** "Enter your email and we'll send you a code to reset your password." - subtitle */
        subtitle: "Enter your email and we'll send you a code to reset your password.",
        /** "Send Reset Code" - submit button to request reset code */
        sendCode: "Send Reset Code",
        /** "Check your email for the reset code." - success message after code is sent */
        codeSent: "Check your email for the reset code."
    },
    resetPassword: {
        /** "Reset Password" - screen title and header for password reset */
        title: "Reset Password",
        /** "Enter the code from your email and your new password." - subtitle */
        subtitle: "Enter the code from your email and your new password.",
        /** "6-Digit Code" - label for the reset code input field */
        code: "6-Digit Code",
        /** "New Password" - label for the new password input field */
        newPassword: "New Password",
        /** "Reset Password" - submit button to reset the password */
        submit: "Reset Password",
        error: {
            /** "Please enter the 6-digit code" - validation error for missing/short code */
            codeLength: "Please enter the 6-digit code",
            /** "Reset failed" - generic error when password reset fails */
            failed: "Reset failed"
        },
        placeholder: {
            /** "At least 8 characters" - placeholder for new password input (also used on register) */
            newPassword: "At least 8 characters",
            /** "Re-enter new password" - placeholder for confirm password input */
            confirmPassword: "Re-enter new password"
        },
        /** "Didn't receive code?" - text before resend link on reset password screen */
        didntReceiveCode: "Didn't receive code?",
        /** "Send again" - resend code link text on reset password screen */
        sendAgain: "Send again"
    },
    placeholder: {
        /** "Please enter your email" - email field placeholder (currently unused) */
        email: "Please enter your email",
        /** "Re-enter your password" - confirm password placeholder on registration screen */
        reEnterPassword: "Re-enter your password"
    },
    passwordStrength: {
        /** "Weak" - password strength indicator label */
        weak: "Weak",
        /** "Fair" - password strength indicator label */
        fair: "Fair",
        /** "Good" - password strength indicator label */
        good: "Good",
        /** "Strong" - password strength indicator label */
        strong: "Strong"
    },
    errors: {
        /** "Something went wrong" - fallback error message for unknown errors */
        UNKNOWN: "Something went wrong",
        /** "Email already registered" - API error when email is taken */
        EMAIL_ALREADY_REGISTERED: "Email already registered",
        /** "Too many attempts. Try again in {{seconds}}s" - rate limit error from API */
        RATE_LIMITED: "Too many attempts. Try again in {{seconds}}s",
        /** "User not found" - API error when user doesn't exist */
        USER_NOT_FOUND: "User not found",
        /** "Invalid email or password" - API error for wrong credentials */
        INVALID_CREDENTIALS: "Invalid email or password",
        /** "Email not verified. Check your inbox." - API error for unverified email */
        EMAIL_NOT_VERIFIED: "Email not verified. Check your inbox.",
        /** "Email already verified" - API error when trying to re-verify */
        EMAIL_ALREADY_VERIFIED: "Email already verified",
        /** "Please sign in" - API error for unauthenticated requests */
        UNAUTHORIZED: "Please sign in",
        /** "Session expired. Please sign in again." - API error for expired JWT token */
        INVALID_TOKEN: "Session expired. Please sign in again.",
        /** "Session expired. Please sign in again." - API error for revoked JWT token */
        TOKEN_REVOKED: "Session expired. Please sign in again.",
        /** "Verification required. Check your email." - API error when login OTP is needed */
        LOGIN_VERIFICATION_REQUIRED: "Verification required. Check your email.",
        /** "Invalid verification code" - API error for wrong verification code */
        INVALID_CODE: "Invalid verification code",
        /** "Code expired. Request a new one." - API error for expired verification code */
        CODE_EXPIRED: "Code expired. Request a new one.",
        /** "Invalid recovery key" - API error for wrong recovery key */
        INVALID_RECOVERY_KEY: "Invalid recovery key",
        /** "Please check your input" - API error for validation failures */
        VALIDATION_ERROR: "Please check your input",
        /** "You cannot add yourself as a recipient" - API error when self-sharing */
        CANNOT_ADD_SELF: "You cannot add yourself as a recipient",
        /** "Request failed" - generic error for failed HTTP requests */
        requestFailed: "Request failed",
        /** "Too many attempts. Try again in {{seconds}}s" - client-side rate limit message (legacy) */
        tooManyAttempts: "Too many attempts. Try again in {{seconds}}s",
        /** "Please fill in all fields" - client-side validation for empty fields */
        fillAllFields: "Please fill in all fields",
        /** "Login failed" - generic login error (legacy, UNKNOWN is used instead) */
        loginFailed: "Login failed",
        /** "Password must be at least 8 characters" - client-side password validation (legacy) */
        passwordLength: "Password must be at least 8 characters",
        /** "Please agree to the Terms of Service" - validation for unchecked terms checkbox */
        terms: "Please agree to the Terms of Service",
        /** "Registration failed" - generic registration error (legacy) */
        registrationFailed: "Registration failed",
        /** "Verification failed" - error when email verification fails */
        verificationFailed: "Verification failed",
        /** "Failed to resend" - error when resending verification code fails */
        resendFailed: "Failed to resend",
        /** "Invalid email format" - client-side email format validation */
        invalidEmail: "Invalid email format",
        /** "Email already registered" - client-side duplicate email message (legacy) */
        emailRegistered: "Email already registered",
        /** "Your keys not found. Please recover your account." - error when encryption keys are missing */
        keysNotFound: "Your keys not found. Please recover your account.",
        /** "Please request access to view this secret" - API error for restricted secrets */
        ACCESS_REQUEST_REQUIRED: "Please request access to view this secret",
        /** "Your encryption keys have changed. Please ask the owner to re-share..." - API error for key mismatch */
        PUBLIC_KEY_MISMATCH: "Your encryption keys have changed. Please ask the owner to re-share this secret with you.",
        /** "Data integrity issue. Please contact support." - API error for escrow key corruption */
        ESCROW_KEY_INTEGRITY_ERROR: "Data integrity issue. Please contact support.",
        /** "Access to this secret has been revoked" - API error for revoked access */
        ACCESS_REVOKED: "Access to this secret has been revoked",
        /** "Password must be at least 8 characters" - API password validation error */
        PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
        /** "Password must contain at least one uppercase letter" - API password validation */
        PASSWORD_NEEDS_UPPERCASE: "Password must contain at least one uppercase letter",
        /** "Password must contain at least one lowercase letter" - API password validation */
        PASSWORD_NEEDS_LOWERCASE: "Password must contain at least one lowercase letter",
        /** "Password must contain at least one number" - API password validation */
        PASSWORD_NEEDS_NUMBER: "Password must contain at least one number",
        /** "Password must contain at least one special character" - API password validation */
        PASSWORD_NEEDS_SPECIAL: "Password must contain at least one special character",
        /** "File is too large to upload" - API error for oversized payloads */
        PAYLOAD_TOO_LARGE: "File is too large to upload",
        /** "Storage limit reached. Delete some secrets to free up space." - API error for quota exceeded */
        STORAGE_LIMIT_EXCEEDED: "Storage limit reached. Delete some secrets to free up space.",
        /** "You can share a secret with up to 5 people." - API error when recipient limit is reached */
        RECIPIENT_LIMIT_EXCEEDED: "You can share a secret with up to 5 people.",
        /** "An account with this email already exists. Please sign in with your password." - error when social login finds existing email account */
        ACCOUNT_EXISTS_EMAIL: "An account with this email already exists. Please sign in with your password.",
        /** "This account uses {{provider}} Sign In. Please use the {{provider}} button." - error when email login finds social account */
        ACCOUNT_EXISTS_SOCIAL: "This account uses {{provider}} Sign In. Please use the {{provider}} button.",
        /** "Social sign in failed. Please try again." - error when social token validation fails */
        INVALID_SOCIAL_TOKEN: "Social sign in failed. Please try again.",
        /** "Could not get email from your account. Please try a different sign in method." - error when social provider doesn't return email */
        SOCIAL_EMAIL_MISSING: "Could not get email from your account. Please try a different sign in method.",
    },
    secrets: {
        /** "Secrets" - main tab/screen title for the secrets list */
        title: "Secrets",
        /** "Create Secret" - navigation header for create screen (currently unused) */
        createTitle: "Create Secret",
        /** "Secret" - navigation header for secret detail screen */
        detailTitle: "Secret",
        /** "No Secrets Yet" - empty state title on secrets list */
        noSecrets: "No Secrets Yet",
        /** "Create your first encrypted secret to get started." - empty state description */
        noSecretsDesc: "Create your first encrypted secret to get started.",
        /** "Create Secret" - button to create a new secret */
        createButton: "Create Secret",
        /** "Search secrets..." - placeholder for secrets search bar */
        searchPlaceholder: "Search secrets...",
        /** "No results found" - shown when search returns no matches */
        noResults: "No results found",
        /** "Subject" - label for secret subject/title field */
        subject: "Subject",
        /** "e.g., Bank Password" - placeholder for subject input field */
        subjectPlaceholder: "e.g., Bank Password",
        /** "optional" - label indicating subject field is optional */
        subjectOptional: "optional",
        /** "This is NOT encrypted. Do not put sensitive data here." - warning about unencrypted subject */
        subjectWarning: "This is NOT encrypted. Do not put sensitive data here.",
        /** "Secret Content" - label for the encrypted content section */
        content: "Secret Content",
        /** "End-to-End Encrypted" - title for the encryption info section */
        contentEncryptionTitle: "End-to-End Encrypted",
        /** Long explanation about end-to-end encryption - shown in encryption info modal */
        contentEncryptionInfo: "This content is encrypted on your device before being sent. Only you have the keys to decrypt it. We (AbsentKey) cannot read your secrets. Without your password or recovery key, this data is unrecoverable.",
        /** "Enter your secret..." - placeholder for the secret content text area */
        contentPlaceholder: "Enter your secret...",
        /** "Save Secret" - submit button on create secret screen */
        save: "Save Secret",
        /** "Continue" - button to proceed in create wizard (currently unused, uses common.continue) */
        continue: "Continue",
        /** "Encrypting and saving..." - shown during encryption and save operation */
        encrypting: "Encrypting and saving...",
        /** "Delete Secret" - delete action label in secret detail */
        delete: "Delete Secret",
        /** "Delete Secret" - title for delete confirmation dialog */
        deleteConfirmTitle: "Delete Secret",
        /** "Are you sure you want to delete this secret? This cannot be undone." - delete confirmation message */
        deleteConfirmMessage: "Are you sure you want to delete this secret? This cannot be undone.",
        /** "Cancel" - cancel button in delete confirmation (currently unused, uses common.cancel) */
        cancel: "Cancel",
        /** "Tap to reveal" - hint text for hidden content (currently unused, tapToDecrypt is used) */
        tapToReveal: "Tap to reveal",
        /** "Tap to decrypt" - button to start decryption of secret content */
        tapToDecrypt: "Tap to decrypt",
        /** "Decrypting..." - shown during content decryption */
        decrypting: "Decrypting...",
        /** "Hide content" - button to hide decrypted content */
        hideContent: "Hide content",
        /** "Untitled Secret" - fallback title for secrets without a subject */
        untitled: "Untitled Secret",
        /** "Created {{date}}" - creation date display (currently unused, modified is used) */
        created: "Created {{date}}",
        /** "{{current}}/{{max}}" - character count display in content editor */
        characterCount: "{{current}}/{{max}}",
        /** "Delete" - short delete button text in secret detail */
        deleteButton: "Delete",
        /** "You" - owner label when the secret belongs to the current user */
        ownerYou: "You",
        /** "By {{email}}" - owner label when the secret belongs to another user (currently unused) */
        ownerBy: "By {{email}}",
        /** "Key Required" - badge/status for secrets that need a recovery key */
        locked: "Key Required",
        /** "Shared" - badge/status for shared secrets */
        shared: "Shared",
        /** "Secret Locked" - title in locked secret modal and detail view */
        lockedTitle: "Secret Locked",
        /** "This secret was created with a different recovery key..." - locked secret explanation */
        lockedMessage: "This secret was created with a different recovery key. To access it, you need your original recovery key. It is impossible to open without.",
        /** "Edit" - edit button in secret detail view */
        edit: "Edit",
        /** "Edit Secret" - navigation header for edit secret screen */
        editTitle: "Edit Secret",
        /** "Update Secret" - submit button on edit secret screen */
        update: "Update Secret",
        /** "Updating..." - shown during secret update operation */
        updating: "Updating...",
        /** "Failed to decrypt. The recovery key may not match." - decryption error message */
        decryptError: "Failed to decrypt. The recovery key may not match.",
        /** "Access Required" - status label for secrets requiring access request */
        accessRequired: "Access Required",
        /** "Request access to view this secret" - hint text for access-required secrets */
        accessRequiredHint: "Request access to view this secret",
        /** "Waiting for Approval" - status when access request is pending */
        waitingApproval: "Waiting for Approval",
        /** "Access Denied" - status when access request was denied */
        accessDenied: "Access Denied",
        /** "The owner denied your request" - hint text for denied access */
        accessDeniedHint: "The owner denied your request",
        /** "Locked Secret" - label for secrets locked due to key mismatch */
        lockedSecret: "Locked Secret",
        /** "Created with a different recovery key." - short description for locked secrets */
        lockedDescription: "Created with a different recovery key.",
        /** "Locked Share" - label for shared secrets that are locked */
        lockedShare: "Locked Share",
        /** "This secret is locked. Please recover your account first." - error when operating on locked secret */
        lockedError: "This secret is locked. Please recover your account first.",
        /** "Secret content exceeds the maximum size of {{maxSize}}." - size validation error */
        secretTooLarge: "Secret content exceeds the maximum size of {{maxSize}}.",
        // Create wizard - Step 1 (Subject)
        /** "Name Your Secret" - step 1 title in create wizard (currently unused) */
        createStep1Title: "Name Your Secret",
        /** "Give it a label so you can find it later easily." - step 1 subtitle (currently unused) */
        createStep1Subtitle: "Give it a label so you can find it later easily.",
        /** "Optional . Not encrypted . visible to you for easy searching" - step 1 warning (currently unused) */
        createStep1Warning: "Optional · Not encrypted · visible to you for easy searching",
        /** "Skip, I'll add one later" - skip button in step 1 (currently unused) */
        createStep1Skip: "Skip, I'll add one later",
        /** "Step {{current}} of {{total}}" - step progress indicator in create/add-recipient wizards */
        stepOf: "Step {{current}} of {{total}}",
        // Create wizard - Step 2 (Content)
        /** "Enter Your Secret" - step 2 title in create wizard (currently unused) */
        createStep2Title: "Enter Your Secret",
        /** "This is the protected content only you can access." - step 2 subtitle (currently unused) */
        createStep2Subtitle: "This is the protected content only you can access.",
        /** "Encrypted on your device" - encryption badge text (currently unused) */
        createStep2EncryptedOnDevice: "Encrypted on your device",
        /** "We cannot read your secrets" - encryption badge text (currently unused) */
        createStep2WeCannotRead: "We cannot read your secrets",
        /** "Only your recovery key unlocks" - encryption badge text (currently unused) */
        createStep2OnlyYourKey: "Only your recovery key unlocks",
        // Discard dialog
        /** "Discard Secret?" - title for discard confirmation dialog (currently unused) */
        discardTitle: "Discard Secret?",
        /** "You have unsaved content that will be lost." - discard dialog message (currently unused) */
        discardMessage: "You have unsaved content that will be lost.",
        /** "Keep Editing" - button to cancel discard and keep editing (currently unused) */
        discardKeepEditing: "Keep Editing",
        /** "Discard" - button to confirm discarding changes (currently unused) */
        discardDiscard: "Discard",
        // File upload
        /** "What type of secret?" - title for secret type selection (text vs file) */
        typeSelectTitle: 'What type of secret?',
        /** "Text" - option label for text secret type */
        typeSelectText: 'Text',
        /** "Passwords, notes, codes" - description for text secret type */
        typeSelectTextDescription: 'Passwords, notes, codes',
        /** "File" - option label for file secret type */
        typeSelectFile: 'File',
        /** "Documents, images, backups" - description for file secret type */
        typeSelectFileDescription: 'Documents, images, backups',
        /** "Choose File" - button to open file picker */
        filePickerChoose: 'Choose File',
        /** "Change File" - button to replace selected file */
        filePickerChange: 'Change File',
        /** "File selected" - confirmation text after file is selected */
        filePickerSelected: 'File selected',
        /** "Photo Gallery" - action sheet option to pick from photo gallery */
        pickFromGallery: 'Photo Gallery',
        /** "Browse Files" - action sheet option to pick from file system */
        pickFromFiles: 'Browse Files',
        /** "File too large" - error title for oversized files (currently unused, fileTooLargeMessage is used) */
        fileTooLarge: 'File too large',
        /** "Maximum file size is {{maxSize}}" - error message with size limit */
        fileTooLargeMessage: 'Maximum file size is {{maxSize}}',
        /** "Current File" - label showing the currently attached file on edit screen */
        currentFile: 'Current File',
        /** "Replace File" - button to pick a new file to replace the current one */
        replaceFile: 'Replace File',
        /** "New file selected" - confirmation after picking a replacement file */
        newFileSelected: 'New file selected',
        /** "Photo access denied. Enable it in Settings." - error when photo library permission is denied */
        photoPermissionDenied: 'Photo access denied. Enable it in Settings.',
        /** "{{ext}} File" - auto-generated subject based on file extension (e.g. "PDF File") */
        fileTypeGeneric: '{{ext}} File',
        /** "Modified {{date}}" - last modified date display in secret detail */
        modified: 'Modified {{date}}',
        /** "File" - label for file type indicator in detail view */
        fileLabel: 'File',
        /** "Export" - button to export/download a file secret */
        export: 'Export',
        /** "Welcome back" - greeting in share extension (currently unused) */
        shareExtensionWelcome: 'Welcome back',
        /** "File truncated. Share to view full content." - shown when text preview is cut off */
        filePreviewTruncated: 'File truncated. Share to view full content.',
        /** "Page {{current}} of {{total}}" - pagination label in PDF viewer */
        pdfPage: 'Page {{current}} of {{total}}',
        // Share intent
        /** "Shared file" - fallback name for shared files without a filename */
        shareFileFallbackName: 'Shared file',
    },
    recipients: {
        /** "Recipients" - section title in secret detail for the recipient list */
        title: "Recipients",
        /** "Add Recipient" - navigation header for the add-recipient screen */
        screenTitle: "Add Recipient",
        /** "Add" - short button label to add a recipient */
        add: "Add",
        /** "No recipients yet" - empty state title in recipient list */
        empty: "No recipients yet",
        /** "Add someone to share this secret with" - empty state hint in recipient list */
        emptyHint: "Add someone to share this secret with",
        /** "{{days}} day timeout" - timeout display label in recipient list */
        timeout: "{{days}} day timeout",
        /** "Ready" - recipient status when sharing is complete */
        statusReady: "Ready",
        /** "Complete Sharing" - recipient status when owner needs to finish escrow */
        statusOwnerPendingEscrow: "Complete Sharing",
        /** "Awaiting Setup" - recipient status when they need to create their key */
        statusRecipientPendingKey: "Awaiting Setup",
        /** "Invited" - recipient status when they haven't created an account yet */
        statusRecipientInvited: "Invited",
        /** "Awaiting Response" - recipient status when waiting for them to accept the share */
        statusRecipientPendingAccept: "Awaiting Response",
        /** "Add Recipient" - title for the add-recipient form (currently unused, screenTitle is used) */
        addTitle: "Add Recipient",
        /** "Share this secret with someone you trust..." - add-recipient description (currently unused) */
        addDescription: "Share this secret with someone you trust. They can request access when needed.",
        /** "Recipient Email" - label for email input in add-recipient wizard */
        emailLabel: "Recipient Email",
        /** "email@example.com" - placeholder for email input */
        emailPlaceholder: "email@example.com",
        /** "Please enter a valid email address" - email validation error */
        invalidEmail: "Please enter a valid email address",
        /** "Auto-Approve Delay" - label for timeout selector (currently unused) */
        timeoutLabel: "Auto-Approve Delay",
        /** "Time you have to respond to access requests..." - timeout explanation (currently unused) */
        timeoutHint: "Time you have to respond to access requests. No response = automatic access.",
        /** "Immediate" - option for zero timeout (currently unused) */
        timeoutImmediate: "Immediate",
        /** "How it works" - section title explaining sharing process (currently unused) */
        howItWorks: "How it works",
        /** Long explanation of the sharing and access request flow (currently unused) */
        howItWorksDescription: "Once sharing is complete, the recipient can request access to view this secret. You will be notified and can approve or deny. If you don't respond within the timeout period, access is granted automatically. Choose 'Immediate' if you want them to have instant access without waiting.",
        /** "Add Recipient" - submit button in add-recipient wizard */
        addButton: "Add Recipient",
        /** "Recipient added successfully!" - success message when recipient is added and ready */
        addedReady: "Recipient added successfully!",
        /** "Recipient added. Waiting for them to accept the share." - success for pending-accept state */
        addedRecipientPendingAccept: "Recipient added. Waiting for them to accept the share.",
        /** "Recipient added. They need to complete their account setup first." - success for pending-key state */
        addedRecipientPendingKey: "Recipient added. They need to complete their account setup first.",
        /** "Invite sent! They will receive an email to create an account." - success for invited state */
        addedRecipientInvited: "Invite sent! They will receive an email to create an account.",
        /** "Complete Sharing" - navigation header for complete-sharing screen */
        completeSharingTitle: "Complete Sharing",
        /** "{{email}} has set up their account. Tap below to finish sharing..." - complete-sharing description */
        completeSharingDescription: "{{email}} has set up their account. Tap below to finish sharing this secret with them.",
        /** "Complete Sharing" - button to finish the sharing process */
        completeSharing: "Complete Sharing",
        /** "Encrypting secret for recipient..." - shown during escrow encryption */
        encryptingEscrow: "Encrypting secret for recipient...",
        /** "Sharing Complete!" - success title after sharing is completed */
        sharingComplete: "Sharing Complete!",
        /** "{{email}} can now request access to this secret." - success description after sharing */
        sharingCompleteDescription: "{{email}} can now request access to this secret.",
        /** "End-to-End Encrypted" - encryption info label (currently unused) */
        e2eInfo: "End-to-End Encrypted",
        /** "The secret key will be encrypted on your device using their public key..." - encryption explanation (currently unused) */
        e2eInfoDescription: "The secret key will be encrypted on your device using their public key. Only they can decrypt it.",
        /** "Recipient has not set up their account yet" - status message for unready recipient */
        recipientNotReady: "Recipient has not set up their account yet",
        /** "Remove" - button to remove a recipient from a secret */
        remove: "Remove",
        /** "Remove Recipient" - confirmation dialog title for removing a recipient */
        removeTitle: "Remove Recipient",
        /** "Are you sure you want to remove {{email}} from this secret?..." - removal confirmation message */
        removeMessage: "Are you sure you want to remove {{email}} from this secret? They will no longer be able to request access.",
        // Add recipient wizard - Step 1
        /** "Add a Trusted Contact" - step 1 heading in add-recipient wizard (currently unused) */
        step1Title: "Add a Trusted Contact",
        /** "This person will be able to request access to your secret when they need it." - step 1 subtitle (currently unused) */
        step1Subtitle: "This person will be able to request access to your secret when they need it.",
        /** "What happens next?" - section heading explaining the next steps */
        whatHappensNext: "What happens next?",
        /** "They'll receive an invitation to connect" - explanation bullet point */
        whatHappensInvite: "They'll receive an invitation to connect",
        /** "Your secret stays encrypted - only you can see it right now" - explanation bullet point */
        whatHappensEncrypted: "Your secret stays encrypted — only you can see it right now",
        /** "They can request access, and you decide" - explanation bullet point */
        whatHappensDecide: "They can request access, and you decide",
        // Add recipient wizard - Step 2
        /** "Set Your Response Window" - step 2 heading in add-recipient wizard (currently unused) */
        step2Title: "Set Your Response Window",
        /** "How much time do you want to approve or deny access requests?" - step 2 subtitle (currently unused) */
        step2Subtitle: "How much time do you want to approve or deny access requests?",
        /** "Your safety net" - label for the timeout explanation section */
        safetyNet: "Your safety net",
        /** "When your contact requests access, you'll be notified..." - safety net explanation */
        safetyNetDescription: "When your contact requests access, you'll be notified. If you don't respond in time, access is granted automatically — so your loved ones are never locked out.",
        /** "Always available" - timeout option: no delay, immediate access */
        timeoutAlwaysAvailable: "Always available",
        /** "They can access this secret anytime without your approval" - description for always-available option (currently unused) */
        timeoutAlwaysAvailableDesc: "They can access this secret anytime without your approval",
        /** "1 day to respond" - timeout option: 24 hours (currently unused) */
        timeoutOneDay: "1 day to respond",
        /** "You have 24 hours to approve or deny" - description for 1-day option (currently unused) */
        timeoutOneDayDesc: "You have 24 hours to approve or deny",
        /** "1 week to respond" - timeout option: 7 days (currently unused) */
        timeoutOneWeek: "1 week to respond",
        /** "You have a week to approve or deny" - description for 1-week option (currently unused) */
        timeoutOneWeekDesc: "You have a week to approve or deny",
        /** "1 month to respond" - timeout option: 30 days (currently unused) */
        timeoutOneMonth: "1 month to respond",
        /** "You have a month to approve or deny" - description for 1-month option (currently unused) */
        timeoutOneMonthDesc: "You have a month to approve or deny",
        /** "Custom" - timeout option: custom number of days */
        timeoutCustom: "Custom",
        /** "Set a specific number of days" - description for custom timeout option */
        timeoutCustomDesc: "Set a specific number of days",
        /** "Number of days" - label for custom days input field */
        timeoutCustomDays: "Number of days",
        /** "Recipient limit reached ({{max}} max)." - hint shown when recipient limit is reached */
        limitReached: "Recipient limit reached ({{max}} max)."
    },
    settings: {
        /** "Settings" - main settings screen title and navigation header */
        title: "Settings",
        /** "Account" - account section label (currently unused, accountSection.title is used) */
        account: "Account",
        /** "Sign Out" - sign out button text */
        signOut: "Sign Out",
        /** "Sign Out" - sign out confirmation dialog title */
        signOutTitle: "Sign Out",
        /** "Are you sure you want to sign out?" - sign out confirmation message (currently unused) */
        signOutMessage: "Are you sure you want to sign out?",
        /** "Signing out will delete your local encryption keys..." - sign out warning about key deletion */
        signOutWarning: "Signing out will delete your local encryption keys. You will need your 12-word recovery phrase to access your secrets again.",
        /** "Notifications" - notifications settings section header */
        notifications: "Notifications",
        /** "Email Notifications" - toggle label for email notification preference */
        emailNotifications: "Email Notifications",
        /** "Receive security alerts via email" - description for email notifications toggle */
        emailNotificationsDesc: "Receive security alerts via email",
        /** "Push Notifications" - toggle label for push notification preference */
        pushNotifications: "Push Notifications",
        /** "Receive alerts on your device" - description for push notifications toggle */
        pushNotificationsDesc: "Receive alerts on your device",
        /** "Marketing Emails" - toggle label for marketing email preference */
        marketingEmails: "Marketing Emails",
        /** "Product updates and announcements" - description for marketing emails toggle */
        marketingEmailsDesc: "Product updates and announcements",
        /** "Failed to load preferences" - error when notification preferences can't be loaded */
        loadError: "Failed to load preferences",
        /** "Cannot Disable" - title for toast when trying to disable all channels (currently unused) */
        cannotDisable: "Cannot Disable",
        /** "At least one notification channel (email or push) must be enabled." - minimum channel requirement error */
        atLeastOneChannel: "At least one notification channel (email or push) must be enabled.",
        /** "Language" - language row label in settings screen and language picker modal title */
        language: "Language",
        /** "Choose your preferred language" - description subtitle for language row in settings */
        languageDesc: "Choose your preferred language",
        /** "System" - displayed when language is set to follow device system language */
        languageSystem: "System",
        /** "Preferences" - section header for the preferences card in settings (contains language row) */
        preferences: "Preferences",
        /** "Danger Zone" - section header for destructive actions (currently unused) */
        dangerZone: "Danger Zone",
        /** "Permanently delete your account and all data" - description for delete account option (currently unused) */
        deleteAccountDesc: "Permanently delete your account and all data",
        // Account section
        accountSection: {
            /** "Account" - account section header in settings */
            title: "Account",
            /** "Subscription" - subscription row label in account section */
            subscription: "Subscription",
            /** "Email" - email row label in account section */
            email: "Email",
            /** "Delete Account" - delete account row label in account section */
            deleteAccount: "Delete Account",
            /** "Free" - label for free plan status */
            free: "Free",
            /** "Upgrade to create and share secrets" - description for free plan users */
            freeDescription: "Upgrade to create and share secrets",
            /** "{{days}} days left" - trial countdown label (e.g. "5 days left") */
            trialDays: "{{days}} days left",
            /** "Trial ends in {{days}} days" - trial description */
            trialDescription: "Trial ends in {{days}} days",
            /** "Renews {{date}}" - active subscription renewal date */
            activeDescription: "Renews {{date}}",
            /** "Payment Issue" - label for grace period / payment problem */
            paymentIssue: "Payment Issue",
            /** "Please update payment method" - description for payment issue state */
            gracePeriodDescription: "Please update payment method",
            /** "Expired" - label for expired subscription */
            expired: "Expired",
            /** "Resubscribe to share secrets" - description for expired subscription */
            expiredDescription: "Resubscribe to share secrets",
            /** "Upgrade" - CTA button for free users */
            upgrade: "Upgrade",
            /** "Manage" - CTA button for active subscribers */
            manage: "Manage",
            /** "Resubscribe" - CTA button for expired subscribers */
            resubscribe: "Resubscribe"
        }
    },
    pendingShares: {
        /** "Pending Shares" - screen title and navigation header */
        title: "Pending Shares",
        /** "No pending shares" - empty state title */
        empty: "No pending shares",
        /** "When someone shares a secret with you, it will appear here." - empty state hint */
        emptyHint: "When someone shares a secret with you, it will appear here.",
        /** "From" - label for the sender of an incoming share */
        from: "From",
        /** "To" - label for the recipient of an outgoing share */
        to: "To",
        /** "Secret" - label for the secret being shared (currently unused) */
        secret: "Secret",
        /** "Access Timeout" - label for the timeout display on pending shares */
        timeout: "Access Timeout",
        /** "Accept" - button to accept a pending share */
        accept: "Accept",
        /** "Decline" - button to start declining a share */
        decline: "Decline",
        /** "Decline" - confirm button in decline dialog */
        declineConfirm: "Decline",
        /** "Accepting..." - shown during share acceptance (currently unused) */
        accepting: "Accepting...",
        /** "Declining..." - shown during share declination (currently unused) */
        declining: "Declining...",
        /** "Share Accepted" - success modal title after accepting a share */
        accepted: "Share Accepted",
        /** "You can now request access to this secret when needed." - success modal description */
        acceptedDescription: "You can now request access to this secret when needed.",
        /** "Waiting for Owner" - status when owner needs to complete escrow */
        acceptedPendingEscrow: "Waiting for Owner",
        /** "You've accepted the share. The owner needs to complete the sharing process..." - pending escrow description */
        acceptedPendingEscrowDescription: "You've accepted the share. The owner needs to complete the sharing process before you can access this secret.",
        /** "Setup Required" - status when recipient needs to create key (currently unused) */
        acceptedPendingKey: "Setup Required",
        /** "You've accepted the share. Please create your encryption key..." - pending key description (currently unused) */
        acceptedPendingKeyDescription: "You've accepted the share. Please create your encryption key to receive this secret.",
        /** "Share Declined" - success message after declining (currently unused) */
        declined: "Share Declined",
        /** "The sharing request has been removed." - declined description (currently unused) */
        declinedDescription: "The sharing request has been removed.",
        /** "Pending Shares" - banner title for pending shares notification */
        bannerTitle: "Pending Shares",
        /** "You have {{count}} pending share request(s)" - banner message with count */
        bannerMessage: "You have {{count}} pending share request(s)",
        /** "Leave Secret" - button to leave a shared secret */
        leave: "Leave Secret",
        /** "Leave Secret" - confirmation dialog title */
        leaveTitle: "Leave Secret",
        /** "Are you sure you want to leave this secret?..." - leave confirmation message */
        leaveMessage: "Are you sure you want to leave this secret? You will no longer be able to request access.",
        /** "Leave" - confirm button in leave dialog */
        leaveConfirm: "Leave",
        /** "You have left the secret" - success message after leaving (currently unused) */
        leftSecret: "You have left the secret",
        /** "Complete Sharing" - button/link to complete sharing process */
        completeSharing: "Complete Sharing",
        /** "Incoming Shares" - section header for incoming shares in pending-shares screen */
        incomingShares: "Incoming Shares",
        /** "Tap to complete sharing. The recipient is ready to receive the secret." - hint for escrow-ready items */
        escrowHint: "Tap to complete sharing. The recipient is ready to receive the secret.",
        /** "You need to recover your account to complete sharing." - hint when account recovery is needed */
        escrowLockedHint: "You need to recover your account to complete sharing."
    },
    requests: {
        /** "Access Requests" - screen title and navigation header */
        title: "Access Requests",
        /** "Incoming" - tab label for incoming requests (currently unused) */
        incoming: "Incoming",
        /** "Outgoing" - tab/section label for outgoing requests */
        outgoing: "Outgoing",
        /** "No incoming requests" - empty state for incoming tab (currently unused) */
        noIncoming: "No incoming requests",
        /** "No outgoing requests" - empty state for outgoing tab (currently unused) */
        noOutgoing: "No outgoing requests",
        /** "When someone requests access to your secrets, it will appear here." - incoming empty hint (currently unused) */
        noIncomingHint: "When someone requests access to your secrets, it will appear here.",
        /** "Your access requests will appear here." - outgoing empty hint (currently unused) */
        noOutgoingHint: "Your access requests will appear here.",
        /** "Request Access" - button to request access to a secret */
        requestAccess: "Request Access",
        /** "Reason (optional)" - label for optional reason field (currently unused) */
        reasonLabel: "Reason (optional)",
        /** "Why do you need access?" - placeholder for reason field (currently unused) */
        reasonPlaceholder: "Why do you need access?",
        /** "Submit Request" - submit button for access request (currently unused) */
        submit: "Submit Request",
        /** "Cancel Request" - button to cancel an outgoing access request */
        cancel: "Cancel Request",
        /** "Approve" - button to approve an incoming access request */
        approve: "Approve",
        /** "Deny" - button to deny an incoming access request */
        deny: "Deny",
        /** "Pending" - status label for pending requests (currently unused) */
        pending: "Pending",
        /** "Approved" - status label for approved requests */
        approved: "Approved",
        /** "Denied" - status label for denied requests (currently unused) */
        denied: "Denied",
        /** "Cancelled" - status label for cancelled requests (currently unused) */
        cancelled: "Cancelled",
        /** "{{time}} remaining" - countdown display for request timeout (currently unused) */
        timeRemaining: "{{time}} remaining",
        /** "Auto-approves in {{time}}" - auto-approval countdown display */
        autoApproveIn: "Auto-approves in {{time}}",
        /** "Auto-approved" - status when request was auto-approved by timeout (currently unused) */
        autoApproved: "Auto-approved",
        /** "Immediate access" - label for zero-timeout requests (currently unused) */
        immediate: "Immediate access",
        /** "Approve Access" - confirmation dialog title for approving */
        approveTitle: "Approve Access",
        /** "This will grant immediate access to the secret..." - approve confirmation message */
        approveMessage: "This will grant immediate access to the secret. The recipient will be able to decrypt and view the content.",
        /** "Approve" - confirm button in approve dialog */
        approveConfirm: "Approve",
        /** "Deny Access" - confirmation dialog title for denying */
        denyTitle: "Deny Access",
        /** "The recipient will not receive access to this secret..." - deny confirmation message */
        denyMessage: "The recipient will not receive access to this secret. They will not be notified.",
        /** "Deny" - confirm button in deny dialog */
        denyConfirm: "Deny",
        /** "Cancel Request" - confirmation dialog title for cancelling */
        cancelTitle: "Cancel Request",
        /** "Are you sure you want to cancel this access request?" - cancel confirmation message */
        cancelMessage: "Are you sure you want to cancel this access request?",
        /** "Cancel Request" - confirm button in cancel dialog */
        cancelConfirm: "Cancel Request",
        /** "View Secret" - button to view the secret after access is granted */
        viewSecret: "View Secret",
        /** "Request sent successfully" - success message after submitting request (currently unused) */
        requestSent: "Request sent successfully",
        /** "You already have a pending request" - error when duplicate request is attempted */
        alreadyPending: "You already have a pending request",
        /** "Request approved" - flash message after approving (currently unused) */
        requestApproved: "Request approved",
        /** "Request denied" - flash message after denying (currently unused) */
        requestDenied: "Request denied",
        /** "Request cancelled" - flash message after cancelling (currently unused) */
        requestCancelled: "Request cancelled",
        /** "Requested by {{email}}" - label showing who made the request */
        requestedBy: "Requested by {{email}}",
        /** "Request for {{subject}}" - label showing which secret is requested (currently unused) */
        requestedFor: "Request for {{subject}}",
        /** "By owner" - resolution method label (currently unused) */
        resolvedByOwner: "By owner",
        /** "Auto-approved" - resolution method label for timeout (currently unused) */
        resolvedByTimeout: "Auto-approved",
        /** "By you" - resolution method label for self (currently unused) */
        resolvedByRecipient: "By you",
        /** "Immediate" - resolution method label for zero-timeout (currently unused) */
        resolvedByImmediate: "Immediate",
        /** "Revoked by owner" - resolution label when owner revokes recipient access */
        resolvedByOwner_revoked: "Revoked by owner",
        /** "Declined by recipient" - resolution label when recipient declines the share */
        resolvedByRecipient_declined: "Declined by recipient",
        /** "Recipient left" - resolution label when recipient deletes their account */
        resolvedByRecipient_left: "Recipient left",
        /** "Secret" - label for the secret field in request detail (currently unused) */
        secretSubject: "Secret",
        /** "Recipient" - label for the recipient field in request detail */
        recipientEmail: "Recipient",
        /** "Owner" - label for the owner field in request detail */
        ownerEmail: "Owner",
        /** "Reason" - label for the reason field in request detail */
        reason: "Reason",
        /** "Access Requests" - alternative title used in pending-shares screen section */
        accessRequestsTitle: "Access Requests",
        /** "Access Requests" - banner title for access requests notification (currently unused) */
        bannerTitle: "Access Requests",
        /** "You have {{count}} pending access request(s)" - banner message (currently unused) */
        bannerMessage: "You have {{count}} pending access request(s)",
        /** "Request not found" - error when request ID is invalid */
        notFound: "Request not found",
        /** "If you do not respond, access will be granted automatically..." - timeout warning for owners */
        timeoutWarningOwner: "If you do not respond, access will be granted automatically when the timer expires.",
        /** "If the owner does not respond, access will be granted automatically." - timeout warning for recipients */
        timeoutWarningRecipient: "If the owner does not respond, access will be granted automatically.",
        /** "Secret Content" - heading for the decrypted secret content section */
        secretContent: "Secret Content",
        /** "wants access to" - connecting phrase in request detail header between email and secret name */
        requestsAccessTo: "wants access to your secret:",
        /** "You requested access to" - header for outgoing request detail */
        youRequestedAccessTo: "You requested access to",
        /** "auto-approves in" - label below the countdown timer */
        autoApproveLabel: "auto-approves in"
    },
    notifications: {
        /** "Notifications" - screen title (currently not rendered in UI) */
        title: "Notifications",
        /** "Stay Informed" - notification prompt title (currently not rendered in UI) */
        enableTitle: "Stay Informed",
        /** "Get notified when someone requests access to your secrets..." - prompt description (currently not rendered in UI) */
        enableDescription: "Get notified when someone requests access to your secrets or when your access requests are approved.",
        /** "Enable Notifications" - button to enable push notifications (currently not rendered in UI) */
        enableButton: "Enable Notifications",
        /** "Maybe Later" - button to dismiss notification prompt (currently not rendered in UI) */
        later: "Maybe Later",
        /** "Notification permission denied. You can enable it in Settings." - permission denied message (currently not rendered in UI) */
        permissionDenied: "Notification permission denied. You can enable it in Settings.",
        /** "Push notifications are not supported on this device." - unsupported device message (currently not rendered in UI) */
        notSupported: "Push notifications are not supported on this device."
    },
    biometric: {
        /** "Security" - section header for biometric settings */
        security: "Security",
        /** "App Lock" - toggle label for app lock feature (currently unused) */
        appLock: "App Lock",
        /** "Require authentication to open app" - app lock toggle description (currently unused) */
        appLockDesc: "Require authentication to open app",
        /** "Always" - app lock frequency option (currently unused) */
        appLockAlways: "Always",
        /** "Use Biometric" - toggle label for biometric unlock in settings */
        useBiometric: "Use Biometric",
        /** "Unlock with Face ID or fingerprint" - biometric toggle description */
        useBiometricDesc: "Unlock with Face ID or fingerprint",
        /** "Unlock AbsentKey" - biometric prompt title (currently unused) */
        unlockTitle: "Unlock AbsentKey",
        /** "Unlock with Biometric" - biometric prompt label (currently unused) */
        unlockWithBiometric: "Unlock with Biometric",
        /** "Unlock" - unlock button text (currently unused) */
        unlockButton: "Unlock",
        /** "Use Password Instead" - fallback option on biometric screen (currently unused) */
        usePassword: "Use Password Instead",
        /** "Try Again" - retry button after biometric failure (currently unused) */
        tryAgain: "Try Again",
        /** "Authentication failed" - error message after biometric auth fails */
        authFailed: "Authentication failed",
        /** "Biometric not available" - error when device doesn't support biometrics (currently unused) */
        notAvailable: "Biometric not available",
        /** "Face ID" - biometric type label for iOS Face ID */
        faceId: "Face ID",
        /** "Touch ID" - biometric type label for iOS Touch ID (currently unused) */
        touchId: "Touch ID",
        /** "Fingerprint" - biometric type label for Android fingerprint */
        fingerprint: "Fingerprint",
        /** "Iris" - biometric type label for iris scanner */
        iris: "Iris",
        /** "Biometric" - generic biometric type label fallback */
        biometric: "Biometric",
        /** "Secure Your App" - title for biometric setup prompt after key creation */
        setupTitle: "Secure Your App",
        /** "Use {{type}} to quickly unlock AbsentKey and protect your secrets" - setup prompt description */
        setupDesc: "Use {{type}} to quickly unlock AbsentKey and protect your secrets",
        /** "Enable {{type}}" - button to enable biometric (e.g. "Enable Face ID") */
        enableButton: "Enable {{type}}",
        /** "Verify to enable biometric" - system biometric prompt text during setup */
        enablePrompt: "Verify to enable biometric",
        /** "Skip for now" - button to skip biometric setup */
        skipSetup: "Skip for now"
    },
    welcomeBack: {
        /** "Welcome Back" - screen title on welcome-back/biometric unlock screen */
        title: "Welcome Back",
        /** "Unlock AbsentKey" - prompt text on welcome-back screen */
        unlockPrompt: "Unlock AbsentKey",
        /** "Tap for biometric authentication" - biometric hint text (currently unused) */
        tapToBiometric: "Tap for biometric authentication",
        /** "Use password instead" - fallback option text (currently unused, useBiometricInstead is used) */
        usePassword: "Use password instead",
        /** "Use biometric instead" - switch to biometric from password mode */
        useBiometricInstead: "Use biometric instead",
        /** "Unlock" - unlock button text */
        unlock: "Unlock",
        /** "Not you?" - link text to switch accounts */
        notYou: "Not you?",
        /** "Sign out" - button to sign out from welcome-back screen */
        switchAccount: "Sign out",
        /** "Sign in with {{provider}}" - social provider sign in prompt on welcome-back screen */
        signInWith: "Sign in with {{provider}}",
        /** "Enable Biometric Unlock?" - biometric setup prompt title after social login */
        enableBiometricTitle: "Enable Biometric Unlock?",
        /** "Use biometric authentication for faster access next time." - biometric setup prompt message */
        enableBiometricMessage: "Use biometric authentication for faster access next time.",
        /** "Enable" - confirm button for biometric setup prompt */
        enableBiometricConfirm: "Enable",
        /** "Not now" - skip button for biometric setup prompt */
        enableBiometricSkip: "Not now"
    },
    deleteAccount: {
        /** "Delete Account" - button label in settings (currently unused, screenTitle is used) */
        title: "Delete Account",
        /** "Delete Account" - screen title and navigation header */
        screenTitle: "Delete Account",
        /** "This action will permanently delete your account and all associated data." - warning text */
        warning: "This action will permanently delete your account and all associated data.",
        /** "All your secrets will be permanently deleted..." - bullet point warning items */
        warningItems: "All your secrets will be permanently deleted. Recipients will lose access to your shared secrets immediately. Your account data will be purged after 30 days.",
        /** "30-Day Recovery Period" - grace period section heading */
        gracePeriod: "30-Day Recovery Period",
        /** "After confirmation, you have 30 days to change your mind..." - grace period explanation */
        gracePeriodInfo: "After confirmation, you have 30 days to change your mind. Simply log in to cancel the deletion. After 30 days, your data will be permanently deleted.",
        /** "Verify Your Identity" - verification step heading */
        verifyTitle: "Verify Your Identity",
        /** "We'll send a verification code to your email to confirm this action." - verification subtitle */
        verifySubtitle: "We'll send a verification code to your email to confirm this action.",
        /** "Send Verification Code" - button to send verification code */
        sendCode: "Send Verification Code",
        /** "Verification code sent to your email." - success message after code sent (currently unused) */
        codeSent: "Verification code sent to your email.",
        /** "Confirm Deletion" - confirmation step heading */
        confirmTitle: "Confirm Deletion",
        /** "Enter the 6-digit code from your email to confirm account deletion." - confirmation subtitle */
        confirmSubtitle: "Enter the 6-digit code from your email to confirm account deletion.",
        /** "Verification Code" - label for verification code input */
        codeLabel: "Verification Code",
        /** "000000" - placeholder for verification code input (currently unused) */
        codePlaceholder: "000000",
        /** "Delete My Account" - final confirmation button */
        confirmButton: "Delete My Account",
        /** "Confirming..." - shown during deletion request (currently unused) */
        confirming: "Confirming...",
        /** "Account Deletion Scheduled" - success title (currently unused) */
        scheduled: "Account Deletion Scheduled",
        /** "Your account will be deleted on {{date}}. You can cancel this anytime..." - scheduled message */
        scheduledMessage: "Your account will be deleted on {{date}}. You can cancel this anytime before then by logging in.",
        /** "Cancel Deletion" - cancellation dialog title */
        cancelTitle: "Cancel Deletion",
        /** "Are you sure you want to cancel the account deletion?" - cancellation confirmation message */
        cancelMessage: "Are you sure you want to cancel the account deletion?",
        /** "Keep My Account" - button to cancel the deletion and keep account */
        cancelButton: "Keep My Account",
        /** "Cancelling..." - shown during cancellation request (currently unused) */
        cancelling: "Cancelling...",
        /** "Deletion Cancelled" - success title after cancellation (currently unused) */
        cancelled: "Deletion Cancelled",
        /** "Your account deletion has been cancelled. Your data is safe." - cancellation success message (currently unused) */
        cancelledMessage: "Your account deletion has been cancelled. Your data is safe.",
        /** "Account Scheduled for Deletion" - banner title for pending deletion */
        bannerTitle: "Account Scheduled for Deletion",
        /** "Your account will be permanently deleted on {{date}}." - banner message */
        bannerMessage: "Your account will be permanently deleted on {{date}}.",
        /** "{{days}} days remaining" - countdown in deletion warning banner */
        bannerDaysRemaining: "{{days}} days remaining",
        /** "Cancel Deletion" - button in banner to cancel deletion (currently unused) */
        bannerCancelButton: "Cancel Deletion",
        /** "Account is already scheduled for deletion." - error when trying to schedule twice */
        alreadyScheduled: "Account is already scheduled for deletion.",
        /** "No deletion scheduled for this account." - error when trying to cancel non-existent deletion */
        notScheduled: "No deletion scheduled for this account."
    },
    subscription: {
        // Status labels
        status: {
            /** "Free" - free tier status label (currently unused, settings.accountSection.free is used) */
            free: "Free",
            /** "Upgrade to unlock all features" - free tier description (currently unused) */
            freeDescription: "Upgrade to unlock all features",
            /** "Trial" - trial status label in subscription hook */
            trial: "Trial",
            /** "{{days}} days remaining in your trial" - trial description (currently unused) */
            trialDescription: "{{days}} days remaining in your trial",
            /** "Pro" - active subscription status label */
            active: "Pro",
            /** "{{plan}} plan renews on {{date}}" - active subscription description (currently unused) */
            activeDescription: "{{plan}} plan renews on {{date}}",
            /** "Payment Issue" - grace period status label */
            gracePeriod: "Payment Issue",
            /** "Please update your payment method" - grace period description (currently unused) */
            gracePeriodDescription: "Please update your payment method",
            /** "Expired" - expired subscription status label (currently unused) */
            expired: "Expired",
            /** "Your subscription has ended" - expired description (currently unused) */
            expiredDescription: "Your subscription has ended"
        },
        /** "Monthly" - monthly plan name in subscription management */
        monthly: "Monthly",
        /** "Yearly" - yearly plan name in subscription management */
        yearly: "Yearly",
        /** "Upgrade" - upgrade CTA (currently unused, upgradeNow is used) */
        upgrade: "Upgrade",
        /** "Manage" - manage CTA (currently unused, manageSubscription is used) */
        manage: "Manage",
        /** "Resubscribe" - resubscribe CTA for expired users */
        resubscribe: "Resubscribe",
        /** "Current Plan" - heading for current plan section */
        currentPlan: "Current Plan",
        /** "Plan" - label for plan name field */
        plan: "Plan",
        /** "Renews on" - label for renewal date */
        renewsOn: "Renews on",
        /** "Trial ends" - label for trial end date */
        trialEnds: "Trial ends",
        /** "Free" - free plan label on subscription screen */
        free: "Free",
        /** "Trial" - trial label on subscription screen */
        trial: "Trial",
        /** "Active" - active subscription label on subscription screen */
        active: "Active",
        /** "Grace Period" - grace period label on subscription screen */
        gracePeriod: "Grace Period",
        /** "Expired" - expired label on subscription screen */
        expired: "Expired",
        /** "You're on the free plan. Upgrade to create and share secrets." - message for free users */
        freeMessage: "You're on the free plan. Upgrade to create and share secrets.",
        /** "Your subscription has expired. Resubscribe to share secrets again." - message for expired users */
        expiredMessage: "Your subscription has expired. Resubscribe to share secrets again.",
        /** "There's an issue with your payment..." - warning for grace period users */
        gracePeriodWarning: "There's an issue with your payment. Please update your payment method to avoid losing access.",
        /** "Manage Subscription" - button to manage subscription in app store */
        manageSubscription: "Manage Subscription",
        /** "Cancel or change your plan" - description for manage button */
        manageDescription: "Cancel or change your plan",
        /** "Upgrade Now" - primary CTA for free/expired users */
        upgradeNow: "Upgrade Now",
        /** "Get Pro" - alternative upgrade CTA */
        getPro: "Get Pro",
        /** "Subscriptions are managed through the App Store or Google Play..." - info text about subscription management */
        subscriptionInfo: "Subscriptions are managed through the App Store or Google Play. You can cancel anytime from your device settings."
    },
    paywall: {
        /** "Upgrade" - navigation header title for paywall screen */
        headerTitle: "Upgrade",
        /** "Share Your Secrets" - main heading on the paywall screen */
        title: "Share Your Secrets",
        features: {
            /** "Create unlimited secrets" - feature bullet point */
            createSecrets: "Create unlimited secrets",
            /** "Share with trusted contacts" - feature bullet point */
            shareContacts: "Share with trusted contacts",
            /** "Automatic emergency access" - feature bullet point */
            emergencyAccess: "Automatic emergency access"
        },
        /** "Monthly" - monthly plan tab label */
        monthly: "Monthly",
        /** "Yearly" - yearly plan tab label */
        yearly: "Yearly",
        /** "/month" - price suffix for monthly plan */
        perMonth: "/month",
        /** "/year" - price suffix for yearly plan */
        perYear: "/year",
        /** "Save 15%" - savings badge on yearly plan (currently unused) */
        save15: "Save 15%",
        /** "Start 7-Day Free Trial" - primary CTA button when trial is available */
        startTrial: "Start 7-Day Free Trial",
        /** "Subscribe" - primary CTA button when no trial */
        subscribe: "Subscribe",
        /** "Free for 7 days, then automatically renews. Cancel anytime." - trial info text */
        trialInfo: "Free for 7 days, then automatically renews. Cancel anytime.",
        /** "Restore Purchases" - button to restore previous purchases */
        restorePurchases: "Restore Purchases",
        /** "Terms of Service" - legal link text */
        terms: "Terms of Service",
        /** "Privacy Policy" - legal link text */
        privacy: "Privacy Policy",
        /** "Try Again" - retry button on paywall error state */
        retry: "Try Again",
        /** "Tap to complete your purchase" - hint text for purchase button */
        purchaseHint: "Tap to complete your purchase",
        /** "Restore previously purchased subscriptions" - hint text for restore button */
        restoreHint: "Restore previously purchased subscriptions",
        success: {
            /** "Welcome to Pro!" - success screen title after purchase */
            title: "Welcome to Pro!",
            /** "You now have access to all premium features." - success screen message */
            message: "You now have access to all premium features.",
            /** "Go to Your Secrets" - button to navigate to secrets after purchase (currently unused) */
            goToSecrets: "Go to Your Secrets",
            /** "Continue" - button to continue after purchase */
            continue: "Continue"
        },
        error: {
            /** "Purchase failed. Please try again." - generic purchase error */
            purchase: "Purchase failed. Please try again.",
            /** "Could not restore purchases. Please try again." - restore error */
            restore: "Could not restore purchases. Please try again.",
            /** "No previous purchases found." - error when restore finds nothing */
            noPurchases: "No previous purchases found.",
            /** "Unable to Load Plans" - error title when plans can't load */
            loadFailed: "Unable to Load Plans",
            /** "Error" - generic error dialog title */
            loadFailedTitle: "Error",
            /** "Please check your connection and try again." - error message for failed plan loading */
            loadFailedMessage: "Please check your connection and try again.",
            /** "Network connection failed. Please check your internet." - network-specific error */
            network: "Network connection failed. Please check your internet.",
            /** "There was a problem with the store. Please try again." - app store error */
            storeProblem: "There was a problem with the store. Please try again.",
            /** "Purchase is pending approval." - message for pending purchases */
            purchasePending: "Purchase is pending approval.",
            /** "Purchase could not be completed." - invalid purchase error */
            purchaseInvalid: "Purchase could not be completed.",
            /** "Subscription service unavailable." - configuration/service error */
            configuration: "Subscription service unavailable.",
            /** "Products Not Available" - title when no packages are returned */
            noPackages: "Products Not Available",
            /** "Subscription products are temporarily unavailable. Please try again later." - no packages description */
            noPackagesMessage: "Subscription products are temporarily unavailable. Please try again later."
        }
    }
};

export default en;
