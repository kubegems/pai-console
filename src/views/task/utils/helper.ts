/*
 * kubegems-pai
 * Copyright (C) 2023  kubegems.io
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
import { gpuFilterCondition } from '@kubegems/libs/utils/gpu';

import { Role } from '../../../api/job';
import { useI18n } from '../i18n';

const i18nLocal = useI18n();

export const getGpu = (role: Role): string => {
  const match = new RegExp('.*-S(\\d+)\\..*').exec(role.sku);
  const sku = role.skuDetails?.resources?.find((res) => {
    return gpuFilterCondition(res);
  });
  if (sku)
    return sku?.resourceQuantity
      ? `${sku.name} ${
          sku.resourceName === 'volcano.sh/vgpu-memory'
            ? (parseInt(match?.[1] || '0') / 100).toFixed(1)
            : sku.resourceQuantity
        }${i18nLocal.t('tip.core')}`?.replaceAll('NVIDIA-', '')
      : '-';
  return '-';
};
