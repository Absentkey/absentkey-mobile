import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSubscription } from '../context/subscription-context';

/**
 * Hook to get human-readable subscription status for the Account section.
 */
export function useSubscriptionStatus() {
  const { t } = useTranslation();
  const { status, expiresAt } = useSubscription();

  return useMemo(() => {
    const daysRemaining = expiresAt
      ? Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : null;

    const renewDate = expiresAt?.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    switch (status) {
      case 'free':
        return {
          label: t('settings.accountSection.free'),
          description: t('settings.accountSection.freeDescription'),
          actionLabel: t('settings.accountSection.upgrade'),
          showAction: true,
        };
      case 'trial':
        return {
          label: t('subscription.status.trial'),
          description: t('settings.accountSection.trialDescription', { days: daysRemaining }),
          actionLabel: t('settings.accountSection.upgrade'),
          showAction: true,
        };
      case 'active':
        return {
          label: t('subscription.status.active'),
          description: t('settings.accountSection.activeDescription', { date: renewDate }),
          actionLabel: t('settings.accountSection.manage'),
          showAction: true,
        };
      case 'grace_period':
        return {
          label: t('subscription.status.gracePeriod'),
          description: t('settings.accountSection.gracePeriodDescription'),
          actionLabel: t('settings.accountSection.manage'),
          showAction: true,
        };
      case 'expired':
        return {
          label: t('settings.accountSection.expired'),
          description: t('settings.accountSection.expiredDescription'),
          actionLabel: t('settings.accountSection.resubscribe'),
          showAction: true,
        };
      default:
        return {
          label: t('settings.accountSection.free'),
          description: '',
          actionLabel: t('settings.accountSection.upgrade'),
          showAction: true,
        };
    }
  }, [status, expiresAt, t]);
}
