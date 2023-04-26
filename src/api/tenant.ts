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

import { Dataset } from './dataset';
import { Frameowrk } from './framework';
import { Modelset } from './modelset';

interface FrameowrkInTenant {
  getFrameworkListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Frameowrk[]>>;
  addFrameworkInTenant(): Promise<Frameowrk>;
  updateFrameworkInTenant(framework: Frameowrk): Promise<Frameowrk>;
  deleteFrameworkInTenant(framework: Frameowrk): Promise<void>;
}

interface DatasetInTenant {
  getDatasetListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Dataset[]>>;
  getDatasetInTenant(dataset: Dataset, params: KubeRequest): Promise<Dataset>;
  addDatasetInTenant(): Promise<Dataset>;
  updateDatasetInTenant(dataset: Dataset): Promise<Dataset>;
  deleteDatasetInTenant(dataset: Dataset): Promise<void>;
}

interface ModelsetInTenant {
  getModelsetListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Modelset[]>>;
  getModelsetInTenant(modelset: Modelset, params: KubeRequest): Promise<Modelset>;
  addModelsetInTenant(): Promise<Modelset>;
  updateModelsetInTenant(modelset: Modelset): Promise<Modelset>;
  deleteModelsetInTenant(modelset: Modelset): Promise<void>;
}

export class Tenant implements FrameowrkInTenant, DatasetInTenant, ModelsetInTenant {
  constructor(tenant?: { [key: string]: any }) {
    Object.assign(this, tenant);
  }

  createdAt: Date;
  creator: string;
  description: string;
  name: string;
  updatedAt: Date;
  [others: string]: any;

  public async getTenantList(params: KubePaginationRequest): Promise<KubePaginationResponse<Tenant[]>> {
    const data: { [key: string]: any } = await axios(`tenants`, {
      params: params,
    });
    return data as KubePaginationResponse<Tenant[]>;
  }

  public async getTenant(params: KubeRequest = {}): Promise<Tenant> {
    const data: { [key: string]: any } = await axios(`tenants/${this.name}`, {
      params: params,
    });
    return data as Tenant;
  }

  public async addTenant(): Promise<Tenant> {
    const data: { [key: string]: any } = await axios.post(`tenants`, this);
    return data as Tenant;
  }

  public async updateTenant(): Promise<Tenant> {
    const data: { [key: string]: any } = await axios.put(`pai/tenants/${this.name}`, this);
    return data as Tenant;
  }

  public async deleteTenant(): Promise<void> {
    await axios.delete(`pai/tenants/${this.name}`);
  }

  // framework
  public async getFrameworkListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Frameowrk[]>> {
    const data: { [key: string]: any } = await axios(`pai/tenants/${this.name}/frameworks`, {
      params: params,
    });
    return data as KubePaginationResponse<Frameowrk[]>;
  }

  public async addFrameworkInTenant(): Promise<Frameowrk> {
    const data: { [key: string]: any } = await axios.post(`pai/tenants/${this.name}/frameworks`, this);
    return data as Frameowrk;
  }

  public async updateFrameworkInTenant(framework: Frameowrk): Promise<Frameowrk> {
    const data: { [key: string]: any } = await axios.put(`pai/tenants/${this.name}/frameworks/${framework.name}`, this);
    return data as Frameowrk;
  }

  public async deleteFrameworkInTenant(framework: Frameowrk): Promise<void> {
    await axios.delete(`pai/tenants/${this.name}/frameworks/${framework.name}`);
  }

  // datasets
  public async getDatasetListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Dataset[]>> {
    const data: { [key: string]: any } = await axios(`pai/regions/${this.region}/tenants/${this.tenant}/datasets`, {
      params: params,
    });
    return data as KubePaginationResponse<Dataset[]>;
  }

  public async getDatasetInTenant(dataset: Dataset, params: KubeRequest = {}): Promise<Dataset> {
    const data: { [key: string]: any } = await axios(
      `pai/regions/${this.region}/tenants/${this.name}/datasets/${dataset.name}`,
      {
        params: params,
      },
    );
    return data as Dataset;
  }

  public async addDatasetInTenant(): Promise<Dataset> {
    const data: { [key: string]: any } = await axios.post(
      `pai/regions/${this.region}/tenants/${this.name}/datasets`,
      this,
    );
    return data as Dataset;
  }

  public async updateDatasetInTenant(dataset: Dataset): Promise<Dataset> {
    const data: { [key: string]: any } = await axios.put(
      `pai/regions/${this.region}/tenants/${this.name}/datasets/${dataset.name}`,
      this,
    );
    return data as Dataset;
  }

  public async deleteDatasetInTenant(dataset: Dataset): Promise<void> {
    await axios.delete(`pai/regions/${this.region}/tenants/${this.name}/datasets/${dataset.name}`);
  }

  // modelset

  public async getModelsetListInTenant(params: KubePaginationRequest): Promise<KubePaginationResponse<Modelset[]>> {
    const data: { [key: string]: any } = await axios(`pai/regions/${this.region}/tenants/${this.tenant}/modelsets`, {
      params: params,
    });
    return data as KubePaginationResponse<Modelset[]>;
  }

  public async getModelsetInTenant(modelset: Modelset, params: KubeRequest = {}): Promise<Modelset> {
    const data: { [key: string]: any } = await axios(
      `pai/regions/${this.region}/tenants/${this.name}/modelsets/${modelset.name}`,
      {
        params: params,
      },
    );
    return data as Modelset;
  }

  public async addModelsetInTenant(): Promise<Modelset> {
    const data: { [key: string]: any } = await axios.post(
      `pai/regions/${this.region}/tenants/${this.tenant}/modelsets`,
      this,
    );
    return data as Modelset;
  }

  public async updateModelsetInTenant(modelset: Modelset): Promise<Modelset> {
    const data: { [key: string]: any } = await axios.put(
      `pai/regions/${this.region}/tenants/${this.name}/modelsets/${modelset.name}`,
      this,
    );
    return data as Modelset;
  }

  public async deleteModelsetInTenant(modelset: Modelset): Promise<void> {
    await axios.delete(`pai/regions/${this.region}/tenants/${this.name}/modelsets/${modelset.name}`);
  }
}
