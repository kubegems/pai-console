import { useGlobalI18n } from '@kubegems/extension/i18n';
import { useRouter } from '@kubegems/extension/router';
import { PLATFORM } from '@kubegems/libs/constants/platform';

const router = useRouter();
const i18n = useGlobalI18n();

const originalRoutes = [];

const rs = router.getRoutes();
originalRoutes.forEach((r) => {
  if (
    !rs.find((rr) => {
      return rr.name === r.name;
    })
  )
    router.addRoute(r);
});

router.beforeResolve((to, from, next): void => {
  if (window) {
    window.document.title = `${i18n.t(to.meta.title)} - ${PLATFORM}`;
  }
  next();
});

export const useRoutes = () => {
  return originalRoutes;
};

export default router;
