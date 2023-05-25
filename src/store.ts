import { useRouter } from '@kubegems/extension/router';
import { useStore } from '@kubegems/extension/store';
import { ActionContext } from 'vuex';

import { Region } from './api/region';
import { Tenant } from './api/tenant';

const store = useStore();
const router = useRouter();
const RegionStore = 'regionStore';

const useRegion = async (): Promise<Region[]> => {
  const data = await new Region().getRegionList({ page: 1, size: 1000, noprocessing: true });
  return data;
};

store.registerModule('pai', {
  state: {
    RegionStore: JSON.parse(window.localStorage.getItem(RegionStore) as string) || [],
  },
  mutations: {
    SET_REGION(state: { [key: string]: any }, payload: { [key: string]: string | number }[]): void {
      state.RegionStore = payload;
      window.localStorage.setItem(RegionStore, JSON.stringify(payload));
    },
  },
  actions: {
    async UPDATE_REGION_DATA({
      commit,
    }: ActionContext<
      {
        [key: string]: any;
      },
      {
        [key: string]: any;
      }
    >): Promise<void> {
      const data: { [key: string]: string | number }[] = await useRegion();
      commit('SET_REGION', data);
    },
  },
  getters: {
    Region: (state) => (): { [key: string]: string | number } => {
      const _store: { [key: string]: string | number }[] = state.RegionStore;
      let region: string = window.location.pathname.split('/')[5];
      if (router) {
        region = router.currentRoute.params.region;
      }
      if (region) {
        const reg = _store.find((v) => {
          return v.name === region;
        });
        if (reg) {
          return { RegionName: reg.name, ClusterName: reg.clusterName };
        }
        return {
          RegionName: void 0,
          ClusterName: void 0,
        };
      }
      const _region = _store.length > 0 ? _store[0] : void 0;
      if (_region) {
        new Tenant({ name: store.getters.Tenant().TenantName }).getRegionStatusInTenant(_region?.name as string);
      }
      return {
        RegionName: _region?.name,
        ClusterName: _region?.clusterName,
      };
    },
  },
});
