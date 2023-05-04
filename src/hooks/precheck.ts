import { useGlobalI18n } from '@kubegems/extension/i18n';
import { useStore } from '@kubegems/extension/store';

const store = useStore();
const i18n = useGlobalI18n();

export const usePreCheck = (): boolean => {
  if (!store.getters.Tenant().TenantName) {
    store.commit('SET_SNACKBAR', {
      text: i18n.t('tip.select_tenant'),
      color: 'warning',
    });
    return false;
  }
  if (!store.getters.Region().RegionName) {
    store.commit('SET_SNACKBAR', {
      text: i18n.t('tip.select_region'),
      color: 'warning',
    });
    return false;
  }
  return true;
};

export const useTenantCheck = (): boolean => {
  if (!store.getters.Tenant().TenantName) {
    store.commit('SET_SNACKBAR', {
      text: i18n.t('tip.select_tenant'),
      color: 'warning',
    });
    return false;
  }
  return true;
};

export const useRegionCheck = (): boolean => {
  if (!store.getters.Region().RegionName) {
    store.commit('SET_SNACKBAR', {
      text: i18n.t('tip.select_region'),
      color: 'warning',
    });
    return false;
  }
  return true;
};
