import EmailStep from "@/components/onboarding/auth-steps/EmailStep";
import NameStep from "@/components/onboarding/auth-steps/NameStep";
import OtpStep from "@/components/onboarding/auth-steps/OtpStep";
import PasswordStep from "@/components/onboarding/auth-steps/PasswordStep";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { BrandMark } from "@/components/ui/BrandMark";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { setPendingPaywall } from "@/lib/paywall-intent";
import { SocialAuthCancelled } from "@/lib/social-auth";
import { sanitize, validate } from "@/lib/validation";
import { Ionicons } from "@expo/vector-icons";
import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, Text } from "react-native";
type StepId = "intro" | "email" | "password" | "name" | "otp";
type RegisterEntryPoint = "final_page" | "paywall";
export type RegisterWizardProps = {
  entryPoint: RegisterEntryPoint;
  resumeEmail?: string | null;
};
export function RegisterWizard({
  entryPoint,
  resumeEmail,
}: RegisterWizardProps) {
  const { t } = useTranslation();
  const {
    checkEmail,
    signUp,
    signIn,
    signInWithSocial,
    verifyEmail,
    verifyLogin,
    resendCode,
    resendLoginCode,
    cancelPendingVerification,
    queueBiometricNudge,
  } = useAuth();
  const posthog = usePostHog();
  const captureError = useCaptureError("register");
  const hasIntro = entryPoint === "paywall";
  const [mode, setMode] = useState<"register" | "login">("register");
  const [currentIndex, setCurrentIndex] = useState(() =>
    resumeEmail ? (hasIntro ? 4 : 3) : 0,
  );
  const [email, setEmail] = useState(resumeEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);
  useEffect(() => {
    if (Platform.OS === "ios")
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
  }, []);
  const passwordRegisterValid = !validate.password(password);
  const steps = useMemo<WizardStepDescriptor[]>(() => {
    const introStep: WizardStepDescriptor = {
      id: "intro",
      render: () => (
        <WizardStep
          question={t("onboarding.introTitle")}
          subtitle={t("onboarding.introBody")}
          ctaLabel={t("onboarding.introCta")}
          onCtaPress={() => goTo("email")}
        >
          <Text
            style={{
              color: COLORS.textSecondary,
              fontSize: 15,
              lineHeight: 22,
            }}
          >
            {t("onboarding.introReassurance")}
          </Text>
        </WizardStep>
      ),
    };
    const emailStep: WizardStepDescriptor = {
      id: "email",
      blocksForward: true,
      render: () => (
        <EmailStep
          email={email}
          onChangeEmail={(v) => {
            setEmail(v);
            if (error) setError("");
          }}
          error={error}
          isLoading={isLoading}
          appleAvailable={appleAvailable}
          onSubmit={handleEmailSubmit}
          onSocial={handleSocial}
        />
      ),
    };
    const passwordStep: WizardStepDescriptor = {
      id: "password",
      blocksForward: mode === "register" ? !passwordRegisterValid : true,
      render: () => (
        <PasswordStep
          mode={mode}
          password={password}
          onChangePassword={setPassword}
          showPassword={showPassword}
          onToggleShow={() => setShowPassword((s) => !s)}
          error={error}
          isLoading={isLoading}
          onCtaPress={
            mode === "login"
              ? handleLoginSubmit
              : () => {
                  setError("");
                  goTo("name");
                }
          }
        />
      ),
    };
    const nameStep: WizardStepDescriptor = {
      id: "name",
      blocksForward: true,
      render: () => (
        <NameStep
          name={name}
          onChangeName={setName}
          agreedToTerms={agreedToTerms}
          onToggleTerms={() => setAgreedToTerms((v) => !v)}
          error={error}
          isLoading={isLoading}
          onSubmit={handleNameSubmit}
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
    const coreSteps =
      mode === "register"
        ? [emailStep, passwordStep, nameStep, otpStep]
        : [emailStep, passwordStep, otpStep];
    return hasIntro ? [introStep, ...coreSteps] : coreSteps;
  }, [
    hasIntro,
    mode,
    email,
    password,
    name,
    otp,
    agreedToTerms,
    showPassword,
    isLoading,
    error,
    appleAvailable,
    passwordRegisterValid,
  ]);
  function goTo(id: StepId) {
    setCurrentIndex(steps.findIndex((s) => s.id === id));
  }
  async function handleEmailSubmit() {
    setError("");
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
      if (result.exists && !result.unverified) {
        if (hasIntro) {
          setMode("login");
          goTo("password");
          return;
        }
        router.replace(
          `/(auth)/login?email=${encodeURIComponent(trimmed)}&verified=1`,
        );
        return;
      }
      setMode("register");
      goTo("password");
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleNameSubmit() {
    setError("");
    setIsLoading(true);
    try {
      await signUp(email, password, name.trim());
      posthog.capture("otp_requested", {
        context: "register",
      });
      goTo("otp");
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
      if (mode === "login") {
        await verifyLogin(email, otp);
        posthog.capture("user_logged_in", {
          method: "email",
        });
      } else {
        await verifyEmail(email, otp);
        posthog.capture("user_registered", {
          method: "email",
        });
        posthog.capture("account_bound_from_local", {
          entryPoint,
        });
        queueBiometricNudge();
      }
      if (entryPoint === "paywall") setPendingPaywall();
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
    setName("");
    setAgreedToTerms(false);
    setMode("register");
    try {
      await cancelPendingVerification();
    } catch {}
    goTo("email");
  }
  async function handleResend() {
    setError("");
    try {
      if (mode === "login") {
        await resendLoginCode(email);
      } else {
        await resendCode(email);
      }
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
      if (isNewUser) {
        posthog.capture("account_bound_from_local", {
          entryPoint,
        });
      }
      if (entryPoint === "paywall") {
        setPendingPaywall();
      }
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
      onExit={() => {
        if (hasIntro) router.back();
      }}
      totalForProgress={steps.length}
      renderChrome={({ onExit }) => ({
        leftSlot: <BrandMark />,
        rightSlot: hasIntro ? (
          <Pressable
            testID="register-close"
            onPress={onExit}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          >
            <Ionicons name="close" size={26} color={COLORS.textMuted} />
          </Pressable>
        ) : null,
      })}
    />
  );
}
