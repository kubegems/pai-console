import { convertResponse2Pagination } from '@kubegems/api/utils';
import { useRouter } from '@kubegems/extension/router';
import { useStore } from '@kubegems/extension/store';
import { ActionContext } from 'vuex';

import { Region } from './api/region';

const store = useStore();
const router = useRouter();
const RegionStore = 'regionStore';

const useRegion = async (): Promise<Region[]> => {
  const data = await new Region().getRegionList({ page: 1, size: 1000, noprocessing: true });
  return convertResponse2Pagination<Region>(data).items;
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
      const store: { [key: string]: string | number }[] = state.RegionStore;
      let region: string = window.location.pathname.split('/')[2];
      if (router) {
        region = router.currentRoute.params.region;
      }
      if (region) {
        const pro = store.find((v) => {
          return v.name === region;
        });
        if (pro) {
          return pro;
        }
        return {
          RegionName: '',
        };
      }
      return {
        RegionName: '',
      };
    },
  },
});
