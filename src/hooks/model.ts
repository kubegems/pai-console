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
import { convertResponse2Pagination } from '@kubegems/api/utils';

import { AIModel, AIModelComment, AIModelRegistry } from '../api/model';

export const useAiModelPagination = async (
  model: AIModel,
  page = 1,
  size = 10,
  search = '',
  request: KubeRequest = {},
): Promise<Pagination<AIModel>> => {
  const _data: KubePaginationResponse<AIModel[]> = await model.getModelList(model.source, {
    page: page,
    size: size,
    search: search,
    ...request,
  });

  return convertResponse2Pagination<AIModel>(_data);
};

export const useAdminAiModelPagination = async (
  model: AIModel,
  page = 1,
  size = 10,
  search = '',
  request: KubeRequest = {},
): Promise<Pagination<AIModel>> => {
  const _data: KubePaginationResponse<AIModel[]> = await model.getModelListByAdmin(model.source, {
    page: page,
    size: size,
    search: search,
    ...request,
  });

  return convertResponse2Pagination<AIModel>(_data);
};

export const useRegistryUserList = async (registry: AIModelRegistry): Promise<string[]> => {
  const _data: string[] = await registry.getUserList({
    noprocessing: true,
  });
  return _data;
};

export const useAiModelCommentPagination = async (
  model: AIModelComment,
  source: string,
  name: string,
  page = 1,
  size = 10,
  request: KubeRequest = {},
): Promise<Pagination<AIModelComment>> => {
  const _data: KubePaginationResponse<AIModelComment[]> = await model.getCommentList(source, name, {
    page: page,
    size: size,
    ...request,
  });

  return convertResponse2Pagination<AIModelComment>(_data);
};
