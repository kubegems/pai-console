import { useI18n } from '../i18n';

const i18nLocal = useI18n();

export const useLogoImage = (icon: string, name: string) => {
  if (icon) return icon;
  switch (name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
    case 'llamafactory':
      return '/icon/common/llama-factory.png';
    case 'megatron':
      return '/icon/common/megatron.png';
    case 'deepspeed':
      return '/icon/common/deepspeed.png';
    case 'mindspore':
      return '/icon/common/mindspore.png';
    case 'colossalai':
      return '/icon/common/colossal-ai.png';
    default:
      return '/icon/common/conda.png';
  }
};

export const useDesc = (desc: string, name: string) => {
  if (desc) return desc;
  switch (name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
    case 'llamafactory':
      return i18nLocal.t('tip.llmfactory');
    case 'megatron':
      return i18nLocal.t('tip.megatron');
    case 'deepspeed':
      return i18nLocal.t('tip.deepspeed');
    case 'mindspore':
      return i18nLocal.t('tip.mindspore');
    case 'colossalai':
      return i18nLocal.t('tip.colossalai');
    default:
      return '';
  }
};
