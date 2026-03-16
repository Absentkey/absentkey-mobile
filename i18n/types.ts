/**
 * Mobile app translation types
 *
 * This file defines the structure that ALL language files must follow.
 * If you add a new key to en.json, TypeScript will error until you add it to all other languages.
 *
 * Usage: Each language file should be typed as `const xx: Translations = { ... }`
 */

export interface Translations {
    common: {
        /** App name "AbsentKey" - brand name, do NOT translate */
        appName: string;
        /** "Back" - navigation back button label */
        back: string;
        /** "Loading..." - shown during async operations */
        loading: string;
        /** "Something went wrong" - generic error flash message */
        error: string;
        /** "Success" - generic success flash message (currently unused in UI) */
        success: string;
        /** "Continue" - button label to proceed to the next step */
        continue: string;
        /** "Go back and view words again" - recovery key confirmation retry (currently unused) */
        goBackAndRetry: string;
        /** "Create one" - link text on login screen to create an account */
        createOne: string;
        /** "Welcome back" - greeting shown on login screen */
        welcomeBack: string;
        /** "Your Password" - password field label on login/welcome-back screens */
        yourPassword: string;
        /** "Yesterday" - relative date label for secrets list and detail view */
        yesterday: string;
        /** "Cancel" - cancel button in modals and dialogs */
        cancel: string;
        /** "OK" - acknowledgment button in success modals */
        ok: string;
        /** "Close" - close button in modals */
        close: string;
        /** "Go Back" - go back button in various screens */
        goBack: string;
        /** "day" - singular unit label for timeout display */
        day: string;
        /** "days" - plural unit label for timeout display */
        days: string;
        /** "hour" - singular unit label for time remaining display */
        hour: string;
        /** "hours" - plural unit label for time remaining display */
        hours: string;
        /** "minute" - singular unit label for time remaining display */
        minute: string;
        /** "minutes" - plural unit label for time remaining display */
        minutes: string;
        /** "Saving" - shown during save operations */
        saving: string;
        /** "Expired" - status label for expired requests/shares */
        expired: string;
        /** "Retry" - retry button on error states */
        retry: string;
    };
    welcome: {
        /** "AbsentKey" - app title on the welcome/landing screen */
        title: string;
        /** "Your secrets, delivered even when you can't." - main tagline on welcome screen */
        tagline: string;
        /** "Create Account" - CTA button on welcome screen */
        createAccount: string;
        /** "Sign In" - sign in button on welcome screen, auth layout, and register page */
        signIn: string;
    };
    auth: {
        /** "Email Address" - email input label on login, register, forgot-password screens */
        email: string;
        /** "Password" - password input label on login, register, welcome-back screens */
        password: string;
        /** "Confirm Password" - confirm password input label on register and reset-password screens */
        confirmPassword: string;
        /** "Account Creation" - header title for the registration screen */
        registerTitle: string;
        /** "Register" - submit button on registration form */
        register: string;
        /** "Sign In" - submit button on login form */
        login: string;
        /** "Forgot Password?" - link text on login and welcome-back screens */
        forgotPassword: string;
        /** "Already has an account?" - link text on register screen to go to login */
        alreadyHaveAccount: string;
        /** "Don't have an account?" - link text on login screen to go to register */
        dontHaveAccount: string;
        /** "Passwords do not match." - validation error when passwords don't match */
        passwordMismatch: string;
        /** "I agree to the " - prefix text before legal links in registration terms checkbox */
        termsPrefix: string;
        /** "Terms of Service" - clickable legal link text */
        termsOfService: string;
        /** ", " - comma separator between legal links */
        termsComma: string;
        /** "Privacy Policy" - clickable legal link text */
        privacyPolicy: string;
        /** " and " - conjunction between legal links */
        termsAnd: string;
        /** "Cookie Policy" - clickable legal link text */
        cookiePolicy: string;
        /** "." - period after legal links */
        termsSuffix: string;
        /** "Back to Sign In" - link on forgot-password screen to return to login */
        backToLogin: string;
        /** "Create Your Secure Vault" - heading on registration screen */
        createYourVault: string;
        /** "Your secrets are encrypted on your device. Only you hold the keys." - subtitle on registration screen */
        createYourVaultSubtitle: string;
        /** "Sign in to access your secure vault." - subtitle on login screen */
        loginSubtitle: string;
        /** "Continue" - email continue button on auth screen */
        continueWithEmail: string;
        /** "Continue with Google" - Google sign in button label */
        continueWithGoogle: string;
        /** "Continue with Apple" - Apple sign in button label */
        continueWithApple: string;
        /** "or" - divider text between social and email auth options */
        orDivider: string;
        /** "Enter your password" - password input placeholder on login screen */
        enterYourPassword: string;
        /** "Email" - short email label for auth input */
        emailLabel: string;
    };
    verify: {
        /** "Verify Email" - screen title and header for email verification */
        title: string;
        /** "We sent a 6-digit code to {{email}}." - subtitle with user's email interpolated */
        subtitle: string;
        /** "Verify Device" - screen title for login OTP verification */
        loginTitle: string;
        /** "We sent a verification code to {{email}} to confirm this device." - login OTP subtitle */
        loginSubtitle: string;
        /** "000000" - input placeholder for the 6-digit verification code */
        placeholder: string;
        /** "Verify Email" - submit button on verification screen (currently unused) */
        verify: string;
        /** "Resend Code" - button to resend verification code */
        resend: string;
        /** "Resend in {{seconds}}s" - countdown text before resend is available */
        resendIn: string;
        /** "Email verified successfully." - success message after verification (currently unused) */
        success: string;
        /** "Wrong email?" - link button to go back and correct the email address */
        wrongEmail: string;
    };
    recovery: {
        /** "Your Recovery Key" - screen title when showing the 12-word recovery key */
        title: string;
        /** "This is the ONLY way to recover your account..." - explanation subtitle (currently unused) */
        subtitle: string;
        /** "Write these 12 words down and store them safely." - instruction on key creation screen */
        saveWarning: string;
        /** "I have saved these words safely." - checkbox/button label to confirm saving words */
        iHaveSaved: string;
        /** "Important" - title of the important notice modal */
        importantTitle: string;
        /** "Store these words safely. If you lose them..." - important notice modal message */
        importantMessage: string;
        /** "Confirm Recovery Key" - screen title for word confirmation step */
        confirmTitle: string;
        /** "Enter word #{{number}} from your recovery key." - subtitle for single-word confirmation (currently unused) */
        confirmSubtitle: string;
        /** "Enter the following words from your recovery key:" - subtitle for multi-word confirmation */
        confirmSubtitleCreate: string;
        /** "Word #{{number}}" - label for a specific word input field */
        wordNumber: string;
        /** "Enter word #{{number}}" - placeholder for word input field */
        enterWordPlaceholder: string;
        /** "Confirm & Continue" - submit button after entering confirmation words */
        confirm: string;
        /** "Incorrect word. Please try again." - validation error when wrong word is entered */
        invalidWord: string;
        /** "Recovery Key Required" - banner title when user needs to enter recovery key */
        bannerTitle: string;
        /** "Enter your 12-word recovery key to access your secrets." - banner message */
        bannerMessage: string;
        /** "Recover Now" - banner button and locked-secret modal button to start recovery */
        bannerButton: string;
        /** "Setup Required" - banner title when user needs to create encryption key */
        createKeyBannerTitle: string;
        /** "Create your encryption key to access shared secrets." - key creation banner message */
        createKeyBannerMessage: string;
        /** "Create Key" - button to start key creation (currently unused) */
        createKeyButton: string;
        /** "Recover Your Key" - screen title for the key recovery flow */
        recoverTitle: string;
        /** "Enter your 12-word recovery key to restore access..." - description on recovery screen */
        description: string;
        /** "Your recovery key is the 12 words you saved..." - informational text on recovery screen */
        infoText: string;
        /** "Enter your 12 words" - label for the recovery key input field */
        inputLabel: string;
        /** "word1 word2 word3 ..." - placeholder for recovery key input (currently unused) */
        inputPlaceholder: string;
        /** "Please enter exactly 12 words." - validation error for wrong word count */
        invalidWordCount: string;
        /** "Invalid recovery key. Please check and try again." - validation error for invalid mnemonic */
        invalidMnemonic: string;
        /** "Recover Access" - submit button on recovery screen */
        recoverButton: string;
        /** "Recovery Successful" - success modal title after recovery */
        successTitle: string;
        /** "Your encryption key has been restored..." - success modal message */
        successMessage: string;
        /** "Please sign in first." - error when trying to recover without authentication */
        notAuthenticated: string;
        /** "Forgot your recovery key?" - message shown before create-new-key option (currently unused) */
        forgotKeyMessage: string;
        /** "Forgot your key?" - shorter link text to trigger new key creation flow */
        forgotKeyQuestion: string;
        /** "Create New Key" - button to start new key creation */
        createNewKey: string;
        /** "Old secrets will not be opened by the new key" - warning about new key (currently unused) */
        createNewKeyWarning: string;
        /** "Create New Key?" - confirmation modal title for creating a new key */
        newKeyModalTitle: string;
        /** "Creating a new key means you won't be able to decrypt..." - confirmation modal explanation */
        newKeyModalMessage: string;
        /** "Create New Key" - confirm button in the new key modal */
        newKeyModalConfirm: string;
        /** "Encryption initialization failed. Please try again." - crypto system error */
        cryptoError: string;
        /** "Leave Key Setup?" - exit confirmation dialog title */
        exitTitle: string;
        /** "Your recovery key won't be saved and you'll need to start over." - exit confirmation message */
        exitMessage: string;
        /** "Leave" - exit confirmation button */
        exitConfirm: string;
    };
    forgotPassword: {
        /** "Forgot Password" - screen title and header for forgot password flow */
        title: string;
        /** "Enter your email and we'll send you a code to reset your password." - subtitle */
        subtitle: string;
        /** "Send Reset Code" - submit button to request reset code */
        sendCode: string;
        /** "Check your email for the reset code." - success message after code is sent */
        codeSent: string;
    };
    resetPassword: {
        /** "Reset Password" - screen title and header for password reset */
        title: string;
        /** "Enter the code from your email and your new password." - subtitle */
        subtitle: string;
        /** "6-Digit Code" - label for the reset code input field */
        code: string;
        /** "New Password" - label for the new password input field */
        newPassword: string;
        /** "Reset Password" - submit button to reset the password */
        submit: string;
        error: {
            /** "Please enter the 6-digit code" - validation error for missing/short code */
            codeLength: string;
            /** "Reset failed" - generic error when password reset fails */
            failed: string;
        };
        placeholder: {
            /** "At least 8 characters" - placeholder for new password input (also used on register) */
            newPassword: string;
            /** "Re-enter new password" - placeholder for confirm password input */
            confirmPassword: string;
        };
        /** "Didn't receive code?" - text before resend link on reset password screen */
        didntReceiveCode: string;
        /** "Send again" - resend code link text on reset password screen */
        sendAgain: string;
    };
    placeholder: {
        /** "Please enter your email" - email field placeholder (currently unused) */
        email: string;
        /** "Re-enter your password" - confirm password placeholder on registration screen */
        reEnterPassword: string;
    };
    passwordStrength: {
        /** "Weak" - password strength indicator label */
        weak: string;
        /** "Fair" - password strength indicator label */
        fair: string;
        /** "Good" - password strength indicator label */
        good: string;
        /** "Strong" - password strength indicator label */
        strong: string;
    };
    errors: {
        /** "Something went wrong" - fallback error message for unknown errors */
        UNKNOWN: string;
        /** "Email already registered" - API error when email is taken */
        EMAIL_ALREADY_REGISTERED: string;
        /** "Too many attempts. Try again in {{seconds}}s" - rate limit error from API */
        RATE_LIMITED: string;
        /** "User not found" - API error when user doesn't exist */
        USER_NOT_FOUND: string;
        /** "Invalid email or password" - API error for wrong credentials */
        INVALID_CREDENTIALS: string;
        /** "Email not verified. Check your inbox." - API error for unverified email */
        EMAIL_NOT_VERIFIED: string;
        /** "Email already verified" - API error when trying to re-verify */
        EMAIL_ALREADY_VERIFIED: string;
        /** "Please sign in" - API error for unauthenticated requests */
        UNAUTHORIZED: string;
        /** "Session expired. Please sign in again." - API error for expired JWT token */
        INVALID_TOKEN: string;
        /** "Session expired. Please sign in again." - API error for revoked JWT token */
        TOKEN_REVOKED: string;
        /** "Verification required. Check your email." - API error when login OTP is needed */
        LOGIN_VERIFICATION_REQUIRED: string;
        /** "Invalid verification code" - API error for wrong verification code */
        INVALID_CODE: string;
        /** "Code expired. Request a new one." - API error for expired verification code */
        CODE_EXPIRED: string;
        /** "Invalid recovery key" - API error for wrong recovery key */
        INVALID_RECOVERY_KEY: string;
        /** "Please check your input" - API error for validation failures */
        VALIDATION_ERROR: string;
        /** "You cannot add yourself as a recipient" - API error when self-sharing */
        CANNOT_ADD_SELF: string;
        /** "Request failed" - generic error for failed HTTP requests */
        requestFailed: string;
        /** "Too many attempts. Try again in {{seconds}}s" - client-side rate limit message (legacy) */
        tooManyAttempts: string;
        /** "Please fill in all fields" - client-side validation for empty fields */
        fillAllFields: string;
        /** "Login failed" - generic login error (legacy, UNKNOWN is used instead) */
        loginFailed: string;
        /** "Password must be at least 8 characters" - client-side password validation (legacy) */
        passwordLength: string;
        /** "Please agree to the Terms of Service" - validation for unchecked terms checkbox */
        terms: string;
        /** "Registration failed" - generic registration error (legacy) */
        registrationFailed: string;
        /** "Verification failed" - error when email verification fails */
        verificationFailed: string;
        /** "Failed to resend" - error when resending verification code fails */
        resendFailed: string;
        /** "Invalid email format" - client-side email format validation */
        invalidEmail: string;
        /** "Email already registered" - client-side duplicate email message (legacy) */
        emailRegistered: string;
        /** "Your keys not found. Please recover your account." - error when encryption keys are missing */
        keysNotFound: string;
        /** "Please request access to view this secret" - API error for restricted secrets */
        ACCESS_REQUEST_REQUIRED: string;
        /** "Your encryption keys have changed. Please ask the owner to re-share..." - API error for key mismatch */
        PUBLIC_KEY_MISMATCH: string;
        /** "Data integrity issue. Please contact support." - API error for escrow key corruption */
        ESCROW_KEY_INTEGRITY_ERROR: string;
        /** "Access to this secret has been revoked" - API error for revoked access */
        ACCESS_REVOKED: string;
        /** "Password must be at least 8 characters" - API password validation error */
        PASSWORD_TOO_SHORT: string;
        /** "Password must contain at least one uppercase letter" - API password validation */
        PASSWORD_NEEDS_UPPERCASE: string;
        /** "Password must contain at least one lowercase letter" - API password validation */
        PASSWORD_NEEDS_LOWERCASE: string;
        /** "Password must contain at least one number" - API password validation */
        PASSWORD_NEEDS_NUMBER: string;
        /** "Password must contain at least one special character" - API password validation */
        PASSWORD_NEEDS_SPECIAL: string;
        /** "File is too large to upload" - API error for oversized payloads */
        PAYLOAD_TOO_LARGE: string;
        /** "Storage limit reached. Delete some secrets to free up space." - API error for quota exceeded */
        STORAGE_LIMIT_EXCEEDED: string;
        /** "You can share a secret with up to 5 people." - API error when recipient limit is reached */
        RECIPIENT_LIMIT_EXCEEDED: string;
        /** "An account with this email already exists. Please sign in with your password." - error when social login finds existing email account */
        ACCOUNT_EXISTS_EMAIL: string;
        /** "This account uses {{provider}} Sign In. Please use the {{provider}} button." - error when email login finds social account */
        ACCOUNT_EXISTS_SOCIAL: string;
        /** "Social sign in failed. Please try again." - error when social token validation fails */
        INVALID_SOCIAL_TOKEN: string;
        /** "Could not get email from your account. Please try a different sign in method." - error when social provider doesn't return email */
        SOCIAL_EMAIL_MISSING: string;
    };
    secrets: {
        /** "Secrets" - main tab/screen title for the secrets list */
        title: string;
        /** "Create Secret" - navigation header for create screen (currently unused) */
        createTitle: string;
        /** "Secret" - navigation header for secret detail screen */
        detailTitle: string;
        /** "No Secrets Yet" - empty state title on secrets list */
        noSecrets: string;
        /** "Create your first encrypted secret to get started." - empty state description */
        noSecretsDesc: string;
        /** "Create Secret" - button to create a new secret */
        createButton: string;
        /** "Search secrets..." - placeholder for secrets search bar */
        searchPlaceholder: string;
        /** "No results found" - shown when search returns no matches */
        noResults: string;
        /** "Subject" - label for secret subject/title field */
        subject: string;
        /** "e.g., Bank Password" - placeholder for subject input field */
        subjectPlaceholder: string;
        /** "optional" - label indicating subject field is optional */
        subjectOptional: string;
        /** "This is NOT encrypted. Do not put sensitive data here." - warning about unencrypted subject */
        subjectWarning: string;
        /** "Secret Content" - label for the encrypted content section */
        content: string;
        /** "End-to-End Encrypted" - title for the encryption info section */
        contentEncryptionTitle: string;
        /** Long explanation about end-to-end encryption - shown in encryption info modal */
        contentEncryptionInfo: string;
        /** "Enter your secret..." - placeholder for the secret content text area */
        contentPlaceholder: string;
        /** "Save Secret" - submit button on create secret screen */
        save: string;
        /** "Continue" - button to proceed in create wizard (currently unused, uses common.continue) */
        continue: string;
        /** "Encrypting and saving..." - shown during encryption and save operation */
        encrypting: string;
        // Create wizard - Step 1 (Subject)
        /** "Name Your Secret" - step 1 title in create wizard (currently unused) */
        createStep1Title: string;
        /** "Give it a label so you can find it later easily." - step 1 subtitle (currently unused) */
        createStep1Subtitle: string;
        /** "Optional . Not encrypted . visible to you for easy searching" - step 1 warning (currently unused) */
        createStep1Warning: string;
        /** "Skip, I'll add one later" - skip button in step 1 (currently unused) */
        createStep1Skip: string;
        /** "Step {{current}} of {{total}}" - step progress indicator in create/add-recipient wizards */
        stepOf: string;
        // Create wizard - Step 2 (Content)
        /** "Enter Your Secret" - step 2 title in create wizard (currently unused) */
        createStep2Title: string;
        /** "This is the protected content only you can access." - step 2 subtitle (currently unused) */
        createStep2Subtitle: string;
        /** "Encrypted on your device" - encryption badge text (currently unused) */
        createStep2EncryptedOnDevice: string;
        /** "We cannot read your secrets" - encryption badge text (currently unused) */
        createStep2WeCannotRead: string;
        /** "Only your recovery key unlocks" - encryption badge text (currently unused) */
        createStep2OnlyYourKey: string;
        // Discard dialog
        /** "Discard Secret?" - title for discard confirmation dialog (currently unused) */
        discardTitle: string;
        /** "You have unsaved content that will be lost." - discard dialog message (currently unused) */
        discardMessage: string;
        /** "Keep Editing" - button to cancel discard and keep editing (currently unused) */
        discardKeepEditing: string;
        /** "Discard" - button to confirm discarding changes (currently unused) */
        discardDiscard: string;
        /** "Delete Secret" - delete action label in secret detail */
        delete: string;
        /** "Delete Secret" - title for delete confirmation dialog */
        deleteConfirmTitle: string;
        /** "Are you sure you want to delete this secret? This cannot be undone." - delete confirmation message */
        deleteConfirmMessage: string;
        /** "Cancel" - cancel button in delete confirmation (currently unused, uses common.cancel) */
        cancel: string;
        /** "Tap to reveal" - hint text for hidden content (currently unused, tapToDecrypt is used) */
        tapToReveal: string;
        /** "Tap to decrypt" - button to start decryption of secret content */
        tapToDecrypt: string;
        /** "Decrypting..." - shown during content decryption */
        decrypting: string;
        /** "Hide content" - button to hide decrypted content */
        hideContent: string;
        /** "Untitled Secret" - fallback title for secrets without a subject */
        untitled: string;
        /** "Created {{date}}" - creation date display (currently unused, modified is used) */
        created: string;
        /** "{{current}}/{{max}}" - character count display in content editor */
        characterCount: string;
        /** "Delete" - short delete button text in secret detail */
        deleteButton: string;
        /** "You" - owner label when the secret belongs to the current user */
        ownerYou: string;
        /** "By {{email}}" - owner label when the secret belongs to another user (currently unused) */
        ownerBy: string;
        /** "Key Required" - badge/status for secrets that need a recovery key */
        locked: string;
        /** "Shared" - badge/status for shared secrets */
        shared: string;
        /** "Secret Locked" - title in locked secret modal and detail view */
        lockedTitle: string;
        /** "This secret was created with a different recovery key..." - locked secret explanation */
        lockedMessage: string;
        /** "Edit" - edit button in secret detail view */
        edit: string;
        /** "Edit Secret" - navigation header for edit secret screen */
        editTitle: string;
        /** "Update Secret" - submit button on edit secret screen */
        update: string;
        /** "Updating..." - shown during secret update operation */
        updating: string;
        /** "Failed to decrypt. The recovery key may not match." - decryption error message */
        decryptError: string;
        /** "Access Required" - status label for secrets requiring access request */
        accessRequired: string;
        /** "Request access to view this secret" - hint text for access-required secrets */
        accessRequiredHint: string;
        /** "Waiting for Approval" - status when access request is pending */
        waitingApproval: string;
        /** "Access Denied" - status when access request was denied */
        accessDenied: string;
        /** "The owner denied your request" - hint text for denied access */
        accessDeniedHint: string;
        /** "Locked Secret" - label for secrets locked due to key mismatch */
        lockedSecret: string;
        /** "Created with a different recovery key." - short description for locked secrets */
        lockedDescription: string;
        /** "Locked Share" - label for shared secrets that are locked */
        lockedShare: string;
        /** "This secret is locked. Please recover your account first." - error when operating on locked secret */
        lockedError: string;
        /** "Secret content exceeds the maximum size of {{maxSize}}." - size validation error */
        secretTooLarge: string;

        // File upload - type selector
        /** "What type of secret?" - title for secret type selection (text vs file) */
        typeSelectTitle: string;
        /** "Text" - option label for text secret type */
        typeSelectText: string;
        /** "Passwords, notes, codes" - description for text secret type */
        typeSelectTextDescription: string;
        /** "File" - option label for file secret type */
        typeSelectFile: string;
        /** "Documents, images, backups" - description for file secret type */
        typeSelectFileDescription: string;

        // File upload - file picker
        /** "Choose File" - button to open file picker */
        filePickerChoose: string;
        /** "Change File" - button to replace selected file */
        filePickerChange: string;
        /** "File selected" - confirmation text after file is selected */
        filePickerSelected: string;
        /** "Photo Gallery" - action sheet option to pick from photo gallery */
        pickFromGallery: string;
        /** "Browse Files" - action sheet option to pick from file system */
        pickFromFiles: string;
        /** "File too large" - error title for oversized files (currently unused, fileTooLargeMessage is used) */
        fileTooLarge: string;
        /** "Maximum file size is {{maxSize}}" - error message with size limit */
        fileTooLargeMessage: string;

        // File edit - replacing files on edit screen
        /** "Current File" - label showing the currently attached file on edit screen */
        currentFile: string;
        /** "Replace File" - button to pick a new file to replace the current one */
        replaceFile: string;
        /** "New file selected" - confirmation after picking a replacement file */
        newFileSelected: string;
        /** "Photo access denied. Enable it in Settings." - error when photo library permission is denied */
        photoPermissionDenied: string;

        // File upload - auto-generated subjects
        /** "{{ext}} File" - auto-generated subject based on file extension (e.g. "PDF File") */
        fileTypeGeneric: string;

        // Detail view
        /** "Modified {{date}}" - last modified date display in secret detail */
        modified: string;

        // Detail view
        /** "File" - label for file type indicator in detail view */
        fileLabel: string;
        /** "Export" - button to export/download a file secret */
        export: string;

        // File upload - share extension
        /** "Welcome back" - greeting in share extension (currently unused) */
        shareExtensionWelcome: string;

        // Text file preview
        /** "File truncated. Share to view full content." - shown when text preview is cut off */
        filePreviewTruncated: string;

        // PDF viewer
        /** "Page {{current}} of {{total}}" - pagination label in PDF viewer */
        pdfPage: string;
        // Share intent
        /** "Shared file" - fallback name for shared files without a filename */
        shareFileFallbackName: string;
    };
    recipients: {
        /** "Recipients" - section title in secret detail for the recipient list */
        title: string;
        /** "Add Recipient" - navigation header for the add-recipient screen */
        screenTitle: string;
        /** "Add" - short button label to add a recipient */
        add: string;
        /** "No recipients yet" - empty state title in recipient list */
        empty: string;
        /** "Add someone to share this secret with" - empty state hint in recipient list */
        emptyHint: string;
        /** "{{days}} day timeout" - timeout display label in recipient list */
        timeout: string;
        /** "Ready" - recipient status when sharing is complete */
        statusReady: string;
        /** "Complete Sharing" - recipient status when owner needs to finish escrow */
        statusOwnerPendingEscrow: string;
        /** "Awaiting Setup" - recipient status when they need to create their key */
        statusRecipientPendingKey: string;
        /** "Invited" - recipient status when they haven't created an account yet */
        statusRecipientInvited: string;
        /** "Awaiting Response" - recipient status when waiting for them to accept the share */
        statusRecipientPendingAccept: string;
        /** "Add Recipient" - title for the add-recipient form (currently unused, screenTitle is used) */
        addTitle: string;
        /** "Share this secret with someone you trust..." - add-recipient description (currently unused) */
        addDescription: string;
        /** "Recipient Email" - label for email input in add-recipient wizard */
        emailLabel: string;
        /** "email@example.com" - placeholder for email input */
        emailPlaceholder: string;
        /** "Please enter a valid email address" - email validation error */
        invalidEmail: string;
        /** "Auto-Approve Delay" - label for timeout selector (currently unused) */
        timeoutLabel: string;
        /** "Time you have to respond to access requests..." - timeout explanation (currently unused) */
        timeoutHint: string;
        /** "Immediate" - option for zero timeout (currently unused) */
        timeoutImmediate: string;
        /** "How it works" - section title explaining sharing process (currently unused) */
        howItWorks: string;
        /** Long explanation of the sharing and access request flow (currently unused) */
        howItWorksDescription: string;
        /** "Add Recipient" - submit button in add-recipient wizard */
        addButton: string;
        /** "Recipient added successfully!" - success message when recipient is added and ready */
        addedReady: string;
        /** "Recipient added. Waiting for them to accept the share." - success for pending-accept state */
        addedRecipientPendingAccept: string;
        /** "Recipient added. They need to complete their account setup first." - success for pending-key state */
        addedRecipientPendingKey: string;
        /** "Invite sent! They will receive an email to create an account." - success for invited state */
        addedRecipientInvited: string;
        /** "Complete Sharing" - navigation header for complete-sharing screen */
        completeSharingTitle: string;
        /** "{{email}} has set up their account. Tap below to finish sharing..." - complete-sharing description */
        completeSharingDescription: string;
        /** "Complete Sharing" - button to finish the sharing process */
        completeSharing: string;
        /** "Encrypting secret for recipient..." - shown during escrow encryption */
        encryptingEscrow: string;
        /** "Sharing Complete!" - success title after sharing is completed */
        sharingComplete: string;
        /** "{{email}} can now request access to this secret." - success description after sharing */
        sharingCompleteDescription: string;
        /** "End-to-End Encrypted" - encryption info label (currently unused) */
        e2eInfo: string;
        /** "The secret key will be encrypted on your device using their public key..." - encryption explanation (currently unused) */
        e2eInfoDescription: string;
        /** "Recipient has not set up their account yet" - status message for unready recipient */
        recipientNotReady: string;
        /** "Remove" - button to remove a recipient from a secret */
        remove: string;
        /** "Remove Recipient" - confirmation dialog title for removing a recipient */
        removeTitle: string;
        /** "Are you sure you want to remove {{email}} from this secret?..." - removal confirmation message */
        removeMessage: string;
        // Add recipient wizard - Step 1
        /** "Add a Trusted Contact" - step 1 heading in add-recipient wizard (currently unused) */
        step1Title: string;
        /** "This person will be able to request access to your secret when they need it." - step 1 subtitle (currently unused) */
        step1Subtitle: string;
        /** "What happens next?" - section heading explaining the next steps */
        whatHappensNext: string;
        /** "They'll receive an invitation to connect" - explanation bullet point */
        whatHappensInvite: string;
        /** "Your secret stays encrypted - only you can see it right now" - explanation bullet point */
        whatHappensEncrypted: string;
        /** "They can request access, and you decide" - explanation bullet point */
        whatHappensDecide: string;
        // Add recipient wizard - Step 2
        /** "Set Your Response Window" - step 2 heading in add-recipient wizard (currently unused) */
        step2Title: string;
        /** "How much time do you want to approve or deny access requests?" - step 2 subtitle (currently unused) */
        step2Subtitle: string;
        /** "Your safety net" - label for the timeout explanation section */
        safetyNet: string;
        /** "When your contact requests access, you'll be notified..." - safety net explanation */
        safetyNetDescription: string;
        /** "Always available" - timeout option: no delay, immediate access */
        timeoutAlwaysAvailable: string;
        /** "They can access this secret anytime without your approval" - description for always-available option (currently unused) */
        timeoutAlwaysAvailableDesc: string;
        /** "1 day to respond" - timeout option: 24 hours (currently unused) */
        timeoutOneDay: string;
        /** "You have 24 hours to approve or deny" - description for 1-day option (currently unused) */
        timeoutOneDayDesc: string;
        /** "1 week to respond" - timeout option: 7 days (currently unused) */
        timeoutOneWeek: string;
        /** "You have a week to approve or deny" - description for 1-week option (currently unused) */
        timeoutOneWeekDesc: string;
        /** "1 month to respond" - timeout option: 30 days (currently unused) */
        timeoutOneMonth: string;
        /** "You have a month to approve or deny" - description for 1-month option (currently unused) */
        timeoutOneMonthDesc: string;
        /** "Custom" - timeout option: custom number of days */
        timeoutCustom: string;
        /** "Set a specific number of days" - description for custom timeout option */
        timeoutCustomDesc: string;
        /** "Number of days" - label for custom days input field */
        timeoutCustomDays: string;
        /** "Recipient limit reached ({{max}} max)." - hint shown when recipient limit is reached */
        limitReached: string;
    };
    settings: {
        /** "Settings" - main settings screen title and navigation header */
        title: string;
        /** "Account" - account section label (currently unused, accountSection.title is used) */
        account: string;
        /** "Sign Out" - sign out button text */
        signOut: string;
        /** "Sign Out" - sign out confirmation dialog title */
        signOutTitle: string;
        /** "Are you sure you want to sign out?" - sign out confirmation message (currently unused) */
        signOutMessage: string;
        /** "Signing out will delete your local encryption keys..." - sign out warning about key deletion */
        signOutWarning: string;
        /** "Notifications" - notifications settings section header */
        notifications: string;
        /** "Email Notifications" - toggle label for email notification preference */
        emailNotifications: string;
        /** "Receive security alerts via email" - description for email notifications toggle */
        emailNotificationsDesc: string;
        /** "Push Notifications" - toggle label for push notification preference */
        pushNotifications: string;
        /** "Receive alerts on your device" - description for push notifications toggle */
        pushNotificationsDesc: string;
        /** "Marketing Emails" - toggle label for marketing email preference */
        marketingEmails: string;
        /** "Product updates and announcements" - description for marketing emails toggle */
        marketingEmailsDesc: string;
        /** "Failed to load preferences" - error when notification preferences can't be loaded */
        loadError: string;
        /** "Cannot Disable" - title for toast when trying to disable all channels (currently unused) */
        cannotDisable: string;
        /** "At least one notification channel (email or push) must be enabled." - minimum channel requirement error */
        atLeastOneChannel: string;
        /** "Danger Zone" - section header for destructive actions (currently unused) */
        dangerZone: string;
        /** "Permanently delete your account and all data" - description for delete account option (currently unused) */
        deleteAccountDesc: string;
        /** "Language" - language row label in settings screen and language picker modal title */
        language: string;
        /** "Choose your preferred language" - description subtitle for language row in settings */
        languageDesc: string;
        /** "System" - displayed when language is set to follow device system language */
        languageSystem: string;
        /** "Preferences" - section header for the preferences card in settings (contains language row) */
        preferences: string;
        // Account section
        accountSection: {
            /** "Account" - account section header in settings */
            title: string;
            /** "Subscription" - subscription row label in account section */
            subscription: string;
            /** "Email" - email row label in account section */
            email: string;
            /** "Delete Account" - delete account row label in account section */
            deleteAccount: string;
            /** "Free" - label for free plan status */
            free: string;
            /** "Upgrade to create and share secrets" - description for free plan users */
            freeDescription: string;
            /** "{{days}} days left" - trial countdown label (e.g. "5 days left") */
            trialDays: string;
            /** "Trial ends in {{days}} days" - trial description */
            trialDescription: string;
            /** "Renews {{date}}" - active subscription renewal date */
            activeDescription: string;
            /** "Payment Issue" - label for grace period / payment problem */
            paymentIssue: string;
            /** "Please update payment method" - description for payment issue state */
            gracePeriodDescription: string;
            /** "Expired" - label for expired subscription */
            expired: string;
            /** "Resubscribe to share secrets" - description for expired subscription */
            expiredDescription: string;
            /** "Upgrade" - CTA button for free users */
            upgrade: string;
            /** "Manage" - CTA button for active subscribers */
            manage: string;
            /** "Resubscribe" - CTA button for expired subscribers */
            resubscribe: string;
        };
    };
    pendingShares: {
        /** "Pending Shares" - screen title and navigation header */
        title: string;
        /** "No pending shares" - empty state title */
        empty: string;
        /** "When someone shares a secret with you, it will appear here." - empty state hint */
        emptyHint: string;
        /** "From" - label for the sender of an incoming share */
        from: string;
        /** "To" - label for the recipient of an outgoing share */
        to: string;
        /** "Secret" - label for the secret being shared (currently unused) */
        secret: string;
        /** "Access Timeout" - label for the timeout display on pending shares */
        timeout: string;
        /** "Accept" - button to accept a pending share */
        accept: string;
        /** "Decline" - button to start declining a share */
        decline: string;
        /** "Decline" - confirm button in decline dialog */
        declineConfirm: string;
        /** "Accepting..." - shown during share acceptance (currently unused) */
        accepting: string;
        /** "Declining..." - shown during share declination (currently unused) */
        declining: string;
        /** "Share Accepted" - success modal title after accepting a share */
        accepted: string;
        /** "You can now request access to this secret when needed." - success modal description */
        acceptedDescription: string;
        /** "Waiting for Owner" - status when owner needs to complete escrow */
        acceptedPendingEscrow: string;
        /** "You've accepted the share. The owner needs to complete the sharing process..." - pending escrow description */
        acceptedPendingEscrowDescription: string;
        /** "Setup Required" - status when recipient needs to create key (currently unused) */
        acceptedPendingKey: string;
        /** "You've accepted the share. Please create your encryption key..." - pending key description (currently unused) */
        acceptedPendingKeyDescription: string;
        /** "Share Declined" - success message after declining (currently unused) */
        declined: string;
        /** "The sharing request has been removed." - declined description (currently unused) */
        declinedDescription: string;
        /** "Pending Shares" - banner title for pending shares notification */
        bannerTitle: string;
        /** "You have {{count}} pending share request(s)" - banner message with count */
        bannerMessage: string;
        /** "Leave Secret" - button to leave a shared secret */
        leave: string;
        /** "Leave Secret" - confirmation dialog title */
        leaveTitle: string;
        /** "Are you sure you want to leave this secret?..." - leave confirmation message */
        leaveMessage: string;
        /** "Leave" - confirm button in leave dialog */
        leaveConfirm: string;
        /** "You have left the secret" - success message after leaving (currently unused) */
        leftSecret: string;
        /** "Complete Sharing" - button/link to complete sharing process */
        completeSharing: string;
        /** "Incoming Shares" - section header for incoming shares in pending-shares screen */
        incomingShares: string;
        /** "Tap to complete sharing. The recipient is ready to receive the secret." - hint for escrow-ready items */
        escrowHint: string;
        /** "You need to recover your account to complete sharing." - hint when account recovery is needed */
        escrowLockedHint: string;
    };
    requests: {
        /** "Access Requests" - screen title and navigation header */
        title: string;
        /** "Incoming" - tab label for incoming requests (currently unused) */
        incoming: string;
        /** "Outgoing" - tab/section label for outgoing requests */
        outgoing: string;
        /** "No incoming requests" - empty state for incoming tab (currently unused) */
        noIncoming: string;
        /** "No outgoing requests" - empty state for outgoing tab (currently unused) */
        noOutgoing: string;
        /** "When someone requests access to your secrets, it will appear here." - incoming empty hint (currently unused) */
        noIncomingHint: string;
        /** "Your access requests will appear here." - outgoing empty hint (currently unused) */
        noOutgoingHint: string;
        /** "Request Access" - button to request access to a secret */
        requestAccess: string;
        /** "Reason (optional)" - label for optional reason field (currently unused) */
        reasonLabel: string;
        /** "Why do you need access?" - placeholder for reason field (currently unused) */
        reasonPlaceholder: string;
        /** "Submit Request" - submit button for access request (currently unused) */
        submit: string;
        /** "Cancel Request" - button to cancel an outgoing access request */
        cancel: string;
        /** "Approve" - button to approve an incoming access request */
        approve: string;
        /** "Deny" - button to deny an incoming access request */
        deny: string;
        /** "Pending" - status label for pending requests (currently unused) */
        pending: string;
        /** "Approved" - status label for approved requests */
        approved: string;
        /** "Denied" - status label for denied requests (currently unused) */
        denied: string;
        /** "Cancelled" - status label for cancelled requests (currently unused) */
        cancelled: string;
        /** "{{time}} remaining" - countdown display for request timeout (currently unused) */
        timeRemaining: string;
        /** "Auto-approves in {{time}}" - auto-approval countdown display */
        autoApproveIn: string;
        /** "Auto-approved" - status when request was auto-approved by timeout (currently unused) */
        autoApproved: string;
        /** "Immediate access" - label for zero-timeout requests (currently unused) */
        immediate: string;
        /** "Approve Access" - confirmation dialog title for approving */
        approveTitle: string;
        /** "This will grant immediate access to the secret..." - approve confirmation message */
        approveMessage: string;
        /** "Approve" - confirm button in approve dialog */
        approveConfirm: string;
        /** "Deny Access" - confirmation dialog title for denying */
        denyTitle: string;
        /** "The recipient will not receive access to this secret..." - deny confirmation message */
        denyMessage: string;
        /** "Deny" - confirm button in deny dialog */
        denyConfirm: string;
        /** "Cancel Request" - confirmation dialog title for cancelling */
        cancelTitle: string;
        /** "Are you sure you want to cancel this access request?" - cancel confirmation message */
        cancelMessage: string;
        /** "Cancel Request" - confirm button in cancel dialog */
        cancelConfirm: string;
        /** "View Secret" - button to view the secret after access is granted */
        viewSecret: string;
        /** "Request sent successfully" - success message after submitting request (currently unused) */
        requestSent: string;
        /** "You already have a pending request" - error when duplicate request is attempted */
        alreadyPending: string;
        /** "Request approved" - flash message after approving (currently unused) */
        requestApproved: string;
        /** "Request denied" - flash message after denying (currently unused) */
        requestDenied: string;
        /** "Request cancelled" - flash message after cancelling (currently unused) */
        requestCancelled: string;
        /** "Requested by {{email}}" - label showing who made the request */
        requestedBy: string;
        /** "Request for {{subject}}" - label showing which secret is requested (currently unused) */
        requestedFor: string;
        /** "By owner" - resolution method label (currently unused) */
        resolvedByOwner: string;
        /** "Auto-approved" - resolution method label for timeout (currently unused) */
        resolvedByTimeout: string;
        /** "By you" - resolution method label for self (currently unused) */
        resolvedByRecipient: string;
        /** "Immediate" - resolution method label for zero-timeout (currently unused) */
        resolvedByImmediate: string;
        /** "Revoked by owner" - resolution label when owner revokes recipient access */
        resolvedByOwner_revoked: string;
        /** "Declined by recipient" - resolution label when recipient declines the share */
        resolvedByRecipient_declined: string;
        /** "Recipient left" - resolution label when recipient deletes their account */
        resolvedByRecipient_left: string;
        /** "Secret" - label for the secret field in request detail (currently unused) */
        secretSubject: string;
        /** "Recipient" - label for the recipient field in request detail */
        recipientEmail: string;
        /** "Owner" - label for the owner field in request detail */
        ownerEmail: string;
        /** "Reason" - label for the reason field in request detail */
        reason: string;
        /** "Access Requests" - alternative title used in pending-shares screen section */
        accessRequestsTitle: string;
        /** "Access Requests" - banner title for access requests notification (currently unused) */
        bannerTitle: string;
        /** "You have {{count}} pending access request(s)" - banner message (currently unused) */
        bannerMessage: string;
        /** "Request not found" - error when request ID is invalid */
        notFound: string;
        /** "If you do not respond, access will be granted automatically..." - timeout warning for owners */
        timeoutWarningOwner: string;
        /** "If the owner does not respond, access will be granted automatically." - timeout warning for recipients */
        timeoutWarningRecipient: string;
        /** "Secret Content" - heading for the decrypted secret content section */
        secretContent: string;
        /** "requests access to" - connecting phrase in request detail header between email and secret name */
        requestsAccessTo: string;
        /** "You requested access to" - header for outgoing request detail */
        youRequestedAccessTo: string;
        /** "auto-approves in" - label below the countdown timer */
        autoApproveLabel: string;
    };
    notifications: {
        /** "Notifications" - screen title (currently not rendered in UI) */
        title: string;
        /** "Stay Informed" - notification prompt title (currently not rendered in UI) */
        enableTitle: string;
        /** "Get notified when someone requests access to your secrets..." - prompt description (currently not rendered in UI) */
        enableDescription: string;
        /** "Enable Notifications" - button to enable push notifications (currently not rendered in UI) */
        enableButton: string;
        /** "Maybe Later" - button to dismiss notification prompt (currently not rendered in UI) */
        later: string;
        /** "Notification permission denied. You can enable it in Settings." - permission denied message (currently not rendered in UI) */
        permissionDenied: string;
        /** "Push notifications are not supported on this device." - unsupported device message (currently not rendered in UI) */
        notSupported: string;
    };
    biometric: {
        /** "Security" - section header for biometric settings */
        security: string;
        /** "App Lock" - toggle label for app lock feature (currently unused) */
        appLock: string;
        /** "Require authentication to open app" - app lock toggle description (currently unused) */
        appLockDesc: string;
        /** "Always" - app lock frequency option (currently unused) */
        appLockAlways: string;
        /** "Use Biometric" - toggle label for biometric unlock in settings */
        useBiometric: string;
        /** "Unlock with Face ID or fingerprint" - biometric toggle description */
        useBiometricDesc: string;
        /** "Unlock AbsentKey" - biometric prompt title (currently unused) */
        unlockTitle: string;
        /** "Unlock with Biometric" - biometric prompt label (currently unused) */
        unlockWithBiometric: string;
        /** "Unlock" - unlock button text (currently unused) */
        unlockButton: string;
        /** "Use Password Instead" - fallback option on biometric screen (currently unused) */
        usePassword: string;
        /** "Try Again" - retry button after biometric failure (currently unused) */
        tryAgain: string;
        /** "Authentication failed" - error message after biometric auth fails */
        authFailed: string;
        /** "Biometric not available" - error when device doesn't support biometrics (currently unused) */
        notAvailable: string;
        /** "Face ID" - biometric type label for iOS Face ID */
        faceId: string;
        /** "Touch ID" - biometric type label for iOS Touch ID (currently unused) */
        touchId: string;
        /** "Fingerprint" - biometric type label for Android fingerprint */
        fingerprint: string;
        /** "Iris" - biometric type label for iris scanner */
        iris: string;
        /** "Biometric" - generic biometric type label fallback */
        biometric: string;
        // Setup prompt (after key creation)
        /** "Secure Your App" - title for biometric setup prompt after key creation */
        setupTitle: string;
        /** "Use {{type}} to quickly unlock AbsentKey and protect your secrets" - setup prompt description */
        setupDesc: string;
        /** "Enable {{type}}" - button to enable biometric (e.g. "Enable Face ID") */
        enableButton: string;
        /** "Verify to enable biometric" - system biometric prompt text during setup */
        enablePrompt: string;
        /** "Skip for now" - button to skip biometric setup */
        skipSetup: string;
    };
    welcomeBack: {
        /** "Welcome Back" - screen title on welcome-back/biometric unlock screen */
        title: string;
        /** "Unlock AbsentKey" - prompt text on welcome-back screen */
        unlockPrompt: string;
        /** "Tap for biometric authentication" - biometric hint text (currently unused) */
        tapToBiometric: string;
        /** "Use password instead" - fallback option text (currently unused, useBiometricInstead is used) */
        usePassword: string;
        /** "Use biometric instead" - switch to biometric from password mode */
        useBiometricInstead: string;
        /** "Unlock" - unlock button text */
        unlock: string;
        /** "Not you?" - link text to switch accounts */
        notYou: string;
        /** "Sign out" - button to sign out from welcome-back screen */
        switchAccount: string;
        /** "Sign in with {{provider}}" - social provider sign in prompt on welcome-back screen */
        signInWith: string;
        /** "Enable Biometric Unlock?" - biometric setup prompt title after social login */
        enableBiometricTitle: string;
        /** "Use biometric authentication for faster access next time." - biometric setup prompt message */
        enableBiometricMessage: string;
        /** "Enable" - confirm button for biometric setup prompt */
        enableBiometricConfirm: string;
        /** "Not now" - skip button for biometric setup prompt */
        enableBiometricSkip: string;
    };
    deleteAccount: {
        // Settings button
        /** "Delete Account" - button label in settings (currently unused, screenTitle is used) */
        title: string;
        // Screen
        /** "Delete Account" - screen title and navigation header */
        screenTitle: string;
        /** "This action will permanently delete your account and all associated data." - warning text */
        warning: string;
        /** "All your secrets will be permanently deleted..." - bullet point warning items */
        warningItems: string;
        /** "30-Day Recovery Period" - grace period section heading */
        gracePeriod: string;
        /** "After confirmation, you have 30 days to change your mind..." - grace period explanation */
        gracePeriodInfo: string;
        // Verification
        /** "Verify Your Identity" - verification step heading */
        verifyTitle: string;
        /** "We'll send a verification code to your email to confirm this action." - verification subtitle */
        verifySubtitle: string;
        /** "Send Verification Code" - button to send verification code */
        sendCode: string;
        /** "Verification code sent to your email." - success message after code sent (currently unused) */
        codeSent: string;
        // Confirmation
        /** "Confirm Deletion" - confirmation step heading */
        confirmTitle: string;
        /** "Enter the 6-digit code from your email to confirm account deletion." - confirmation subtitle */
        confirmSubtitle: string;
        /** "Verification Code" - label for verification code input */
        codeLabel: string;
        /** "000000" - placeholder for verification code input (currently unused) */
        codePlaceholder: string;
        /** "Delete My Account" - final confirmation button */
        confirmButton: string;
        /** "Confirming..." - shown during deletion request (currently unused) */
        confirming: string;
        // Success
        /** "Account Deletion Scheduled" - success title (currently unused) */
        scheduled: string;
        /** "Your account will be deleted on {{date}}. You can cancel this anytime..." - scheduled message */
        scheduledMessage: string;
        // Cancel
        /** "Cancel Deletion" - cancellation dialog title */
        cancelTitle: string;
        /** "Are you sure you want to cancel the account deletion?" - cancellation confirmation message */
        cancelMessage: string;
        /** "Keep My Account" - button to cancel the deletion and keep account */
        cancelButton: string;
        /** "Cancelling..." - shown during cancellation request (currently unused) */
        cancelling: string;
        /** "Deletion Cancelled" - success title after cancellation (currently unused) */
        cancelled: string;
        /** "Your account deletion has been cancelled. Your data is safe." - cancellation success message (currently unused) */
        cancelledMessage: string;
        // Warning banner
        /** "Account Scheduled for Deletion" - banner title for pending deletion */
        bannerTitle: string;
        /** "Your account will be permanently deleted on {{date}}." - banner message */
        bannerMessage: string;
        /** "{{days}} days remaining" - countdown in deletion warning banner */
        bannerDaysRemaining: string;
        /** "Cancel Deletion" - button in banner to cancel deletion (currently unused) */
        bannerCancelButton: string;
        // Errors
        /** "Account is already scheduled for deletion." - error when trying to schedule twice */
        alreadyScheduled: string;
        /** "No deletion scheduled for this account." - error when trying to cancel non-existent deletion */
        notScheduled: string;
    };
    subscription: {
        // Status labels
        status: {
            /** "Free" - free tier status label (currently unused, settings.accountSection.free is used) */
            free: string;
            /** "Upgrade to unlock all features" - free tier description (currently unused) */
            freeDescription: string;
            /** "Trial" - trial status label in subscription hook */
            trial: string;
            /** "{{days}} days remaining in your trial" - trial description (currently unused) */
            trialDescription: string;
            /** "Pro" - active subscription status label */
            active: string;
            /** "{{plan}} plan renews on {{date}}" - active subscription description (currently unused) */
            activeDescription: string;
            /** "Payment Issue" - grace period status label */
            gracePeriod: string;
            /** "Please update your payment method" - grace period description (currently unused) */
            gracePeriodDescription: string;
            /** "Expired" - expired subscription status label (currently unused) */
            expired: string;
            /** "Your subscription has ended" - expired description (currently unused) */
            expiredDescription: string;
        };
        // Plan names
        /** "Monthly" - monthly plan name in subscription management */
        monthly: string;
        /** "Yearly" - yearly plan name in subscription management */
        yearly: string;
        // Actions
        /** "Upgrade" - upgrade CTA (currently unused, upgradeNow is used) */
        upgrade: string;
        /** "Manage" - manage CTA (currently unused, manageSubscription is used) */
        manage: string;
        /** "Resubscribe" - resubscribe CTA for expired users */
        resubscribe: string;
        // Subscription management screen
        /** "Current Plan" - heading for current plan section */
        currentPlan: string;
        /** "Plan" - label for plan name field */
        plan: string;
        /** "Renews on" - label for renewal date */
        renewsOn: string;
        /** "Trial ends" - label for trial end date */
        trialEnds: string;
        /** "Free" - free plan label on subscription screen */
        free: string;
        /** "Trial" - trial label on subscription screen */
        trial: string;
        /** "Active" - active subscription label on subscription screen */
        active: string;
        /** "Grace Period" - grace period label on subscription screen */
        gracePeriod: string;
        /** "Expired" - expired label on subscription screen */
        expired: string;
        /** "You're on the free plan. Upgrade to create and share secrets." - message for free users */
        freeMessage: string;
        /** "Your subscription has expired. Resubscribe to share secrets again." - message for expired users */
        expiredMessage: string;
        /** "There's an issue with your payment..." - warning for grace period users */
        gracePeriodWarning: string;
        /** "Manage Subscription" - button to manage subscription in app store */
        manageSubscription: string;
        /** "Cancel or change your plan" - description for manage button */
        manageDescription: string;
        /** "Upgrade Now" - primary CTA for free/expired users */
        upgradeNow: string;
        /** "Get Pro" - alternative upgrade CTA */
        getPro: string;
        /** "Subscriptions are managed through the App Store or Google Play..." - info text about subscription management */
        subscriptionInfo: string;
    };
    paywall: {
        /** "Upgrade" - navigation header title for paywall screen */
        headerTitle: string;
        /** "Share Your Secrets" - main heading on the paywall screen */
        title: string;
        features: {
            /** "Create unlimited secrets" - feature bullet point */
            createSecrets: string;
            /** "Share with trusted contacts" - feature bullet point */
            shareContacts: string;
            /** "Automatic emergency access" - feature bullet point */
            emergencyAccess: string;
        };
        /** "Monthly" - monthly plan tab label */
        monthly: string;
        /** "Yearly" - yearly plan tab label */
        yearly: string;
        /** "/month" - price suffix for monthly plan */
        perMonth: string;
        /** "/year" - price suffix for yearly plan */
        perYear: string;
        /** "Save 15%" - savings badge on yearly plan (currently unused) */
        save15: string;
        /** "Start 7-Day Free Trial" - primary CTA button when trial is available */
        startTrial: string;
        /** "Subscribe" - primary CTA button when no trial */
        subscribe: string;
        /** "Free for 7 days, then automatically renews. Cancel anytime." - trial info text */
        trialInfo: string;
        /** "Restore Purchases" - button to restore previous purchases */
        restorePurchases: string;
        /** "Terms of Service" - legal link text */
        terms: string;
        /** "Privacy Policy" - legal link text */
        privacy: string;
        /** "Try Again" - retry button on paywall error state */
        retry: string;
        /** "Tap to complete your purchase" - hint text for purchase button */
        purchaseHint: string;
        /** "Restore previously purchased subscriptions" - hint text for restore button */
        restoreHint: string;
        success: {
            /** "Welcome to Pro!" - success screen title after purchase */
            title: string;
            /** "You now have access to all premium features." - success screen message */
            message: string;
            /** "Go to Your Secrets" - button to navigate to secrets after purchase (currently unused) */
            goToSecrets: string;
            /** "Continue" - button to continue after purchase */
            continue: string;
        };
        error: {
            /** "Purchase failed. Please try again." - generic purchase error */
            purchase: string;
            /** "Could not restore purchases. Please try again." - restore error */
            restore: string;
            /** "No previous purchases found." - error when restore finds nothing */
            noPurchases: string;
            /** "Unable to Load Plans" - error title when plans can't load */
            loadFailed: string;
            /** "Error" - generic error dialog title */
            loadFailedTitle: string;
            /** "Please check your connection and try again." - error message for failed plan loading */
            loadFailedMessage: string;
            /** "Network connection failed. Please check your internet." - network-specific error */
            network: string;
            /** "There was a problem with the store. Please try again." - app store error */
            storeProblem: string;
            /** "Purchase is pending approval." - message for pending purchases */
            purchasePending: string;
            /** "Purchase could not be completed." - invalid purchase error */
            purchaseInvalid: string;
            /** "Subscription service unavailable." - configuration/service error */
            configuration: string;
            /** "Products Not Available" - title when no packages are returned */
            noPackages: string;
            /** "Subscription products are temporarily unavailable. Please try again later." - no packages description */
            noPackagesMessage: string;
        };
    };
}
