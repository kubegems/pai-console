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
import axios from 'axios';

import { HuggingfaceSet, UrlSet } from './set';

export class Modelset {
  constructor(modelset?: { [key: string]: any }) {
    Object.assign(this, modelset);
  }

  capacity: string;
  status: string;
  createdAt: Date;
  creator: string;
  description: string;
  name: string;
  updatedAt: Date;
  region: string;
  tenant: string;
  extra: {
    fromHuggingface?: HuggingfaceSet;
    fromURL?: UrlSet;
  };
  [others: string]: any;

  public async getModelsetList(params: KubePaginationRequest): Promise<KubePaginationResponse<Modelset[]>> {
    const data: { [key: string]: any } = await axios(`pai/modelsets`, {
      params: params,
    });
    return data as KubePaginationResponse<Modelset[]>;
  }

  public async getModelset(params: KubeRequest = {}): Promise<Modelset> {
    const data: { [key: string]: any } = await axios(`pai/modelsets/${this.name}`, {
      params: params,
    });
    return data as Modelset;
  }

  public async addModelset(): Promise<Modelset> {
    const data: { [key: string]: any } = await axios.post(`pai/modelsets`, this);
    return data as Modelset;
  }

  public async updateModelset(): Promise<Modelset> {
    const data: { [key: string]: any } = await axios.put(`pai/modelsets/${this.name}`, this);
    return data as Modelset;
  }

  public async deleteModelset(): Promise<void> {
    await axios.delete(`pai/modelsets/${this.name}`);
  }
}
