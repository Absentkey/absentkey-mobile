import EmailStep from "@/components/onboarding/auth-steps/EmailStep";
import OtpStep from "@/components/onboarding/auth-steps/OtpStep";
import PasswordStep from "@/components/onboarding/auth-steps/PasswordStep";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { BrandMark } from "@/components/ui/BrandMark";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { SocialAuthCancelled } from "@/lib/social-auth";
import { sanitize, validate } from "@/lib/validation";
import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, Text, View } from "react-native";
type StepId = "email" | "password" | "otp";
export type LoginWizardProps = {
  initialEmail?: string | null;
  resumeEmail?: string | null;
  verifiedAccount?: boolean;
};
export function LoginWizard({
  initialEmail,
  resumeEmail,
  verifiedAccount,
}: LoginWizardProps) {
  const { t } = useTranslation();
  const {
    checkEmail,
    signIn,
    signInWithSocial,
    verifyLogin,
    resendLoginCode,
    cancelPendingVerification,
  } = useAuth();
  const posthog = usePostHog();
  const captureError = useCaptureError("login");
  const [currentIndex, setCurrentIndex] = useState(() =>
    resumeEmail ? 2 : verifiedAccount && initialEmail ? 1 : 0,
  );
  const [email, setEmail] = useState(resumeEmail ?? initialEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [noAccount, setNoAccount] = useState(false);
  useEffect(() => {
    if (Platform.OS === "ios")
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
  }, []);
  const steps = useMemo<WizardStepDescriptor[]>(() => {
    const emailStep: WizardStepDescriptor = {
      id: "email",
      blocksForward: true,
      render: () => (
        <View
          style={{
            flex: 1,
          }}
        >
          <EmailStep
            email={email}
            onChangeEmail={(v) => {
              setEmail(v);
              if (error) setError("");
              if (noAccount) setNoAccount(false);
            }}
            error={error}
            isLoading={isLoading}
            appleAvailable={appleAvailable}
            onSubmit={handleEmailSubmit}
            onSocial={handleSocial}
          />
          {noAccount && (
            <Pressable
              testID="login-create-vault-cta"
              onPress={() => router.replace("/(auth)/create-vault")}
              hitSlop={8}
              style={{
                paddingHorizontal: 24,
                paddingBottom: 24,
              }}
            >
              <Text
                style={{
                  color: COLORS.primary,
                  fontSize: 15,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {t("auth.createVaultCta")}
              </Text>
            </Pressable>
          )}
        </View>
      ),
    };
    const passwordStep: WizardStepDescriptor = {
      id: "password",
      blocksForward: true,
      render: () => (
        <PasswordStep
          mode="login"
          password={password}
          onChangePassword={setPassword}
          showPassword={showPassword}
          onToggleShow={() => setShowPassword((s) => !s)}
          error={error}
          isLoading={isLoading}
          onCtaPress={handleLoginSubmit}
        />
      ),
    };
    const otpStep: WizardStepDescriptor = {
      id: "otp",
      render: () => (
        <OtpStep
          key={email}
          email={email}
          otp={otp}
          onChangeOtp={(next) => {
            setOtp(next);
            if (error) setError("");
          }}
          error={error}
          isLoading={isLoading}
          onSubmit={handleOtpSubmit}
          onResend={handleResend}
          onNotYou={handleNotYou}
        />
      ),
    };
    return [emailStep, passwordStep, otpStep];
  }, [
    email,
    password,
    otp,
    showPassword,
    isLoading,
    error,
    appleAvailable,
    noAccount,
  ]);
  function goTo(id: StepId) {
    setCurrentIndex(steps.findIndex((s) => s.id === id));
  }
  async function handleEmailSubmit() {
    setError("");
    setNoAccount(false);
    setIsLoading(true);
    try {
      const trimmed = sanitize.email(email);
      if (!validate.email(trimmed)) {
        setError(t("errors.invalidEmail"));
        return;
      }
      const result = await checkEmail(trimmed);
      const emailChanged = trimmed !== email;
      if (emailChanged || otp.length > 0) {
        setOtp("");
        await cancelPendingVerification();
      }
      setEmail(trimmed);
      if (result.exists && result.provider) {
        setError(
          t("errors.ACCOUNT_EXISTS_SOCIAL", {
            provider: result.provider,
          }),
        );
        return;
      }
      if (!result.exists || result.unverified) {
        setError(t("auth.noAccountCreateVault"));
        setNoAccount(true);
        return;
      }
      goTo("password");
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleLoginSubmit() {
    setError("");
    setIsLoading(true);
    try {
      await signIn(email, password);
      posthog.capture("login_password_ok");
      goTo("otp");
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleOtpSubmit() {
    setError("");
    setIsLoading(true);
    try {
      await verifyLogin(email, otp);
      posthog.capture("user_logged_in", {
        method: "email",
      });
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleNotYou() {
    setError("");
    setOtp("");
    setPassword("");
    try {
      await cancelPendingVerification();
    } catch {}
    goTo("email");
  }
  async function handleResend() {
    setError("");
    try {
      await resendLoginCode(email);
    } catch (err) {
      captureError(err, setError);
    }
  }
  async function handleSocial(provider: "google" | "apple") {
    setError("");
    setIsLoading(true);
    try {
      const { isNewUser, userId } = await signInWithSocial(provider);
      posthog.identify(userId);
      posthog.capture(isNewUser ? "user_registered" : "user_logged_in", {
        method: provider,
      });
    } catch (err) {
      if (err instanceof SocialAuthCancelled) return;
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <Wizard
      steps={steps}
      currentIndex={currentIndex}
      onAdvance={(i) => setCurrentIndex(i)}
      onBack={(i) => setCurrentIndex(i)}
      onExit={() => {}}
      totalForProgress={steps.length}
      renderChrome={() => ({
        leftSlot: <BrandMark />,
        rightSlot: null,
      })}
    />
  );
}
