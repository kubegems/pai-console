import { useI18n } from '../i18n';

const i18nLocal = useI18n();

export const useLogoImage = (icon: string, name: string) => {
  if (icon) return icon;
  switch (name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
    case 'llamafactory':
      return '/icon/common/llama-factory.png';
    case 'modelscope':
      return '/icon/common/modelscope.png';
    case 'colossalai':
      return '/icon/common/colossal-ai.png';
    case 'transformers':
      return '/icon/common/transformers.png';
    case 'paddlepaddle':
      return '/icon/common/paddlepaddle.png';
    case 'stablediffusion':
      return '/icon/common/stable-diffusion.png';
    case 'tensorflow':
      return '/icon/common/tensorflow.png';
    case 'pytorch':
      return '/icon/common/pytorch.png';
    case 'deepspeed':
      return '/icon/common/deepspeed.png';
    case 'jax':
      return '/icon/common/jax.png';
    case 'kerastorch':
      return '/icon/common/keras.png';
    case 'jittor':
      return '/icon/common/jittor.png';
    case 'mxnet':
      return '/icon/common/mxnet.png';
    case 'wandb':
      return '/icon/common/wandb.png';
    case 'megengine':
      return '/icon/common/megengine.png';
    default:
      return '/icon/common/conda.png';
  }
};

export const useDesc = (desc: string, name: string) => {
  if (desc) return desc;
  switch (name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
    case 'llamafactory':
      return i18nLocal.t('tip.llmfactory');
    case 'modelscope':
      return i18nLocal.t('tip.modelscope');
    case 'colossalai':
      return i18nLocal.t('tip.colossalai');
    case 'transformers':
      return i18nLocal.t('tip.transformers');
    case 'paddlepaddle':
      return i18nLocal.t('tip.paddlepaddle');
    case 'stablediffusion':
      return i18nLocal.t('tip.stable_diffusion');
    case 'tensorflow':
      return i18nLocal.t('tip.tensorflow');
    case 'pytorch':
      return i18nLocal.t('tip.pytorch');
    default:
      return '';
  }
};
