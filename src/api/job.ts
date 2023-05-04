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

class Config {
  constructor(conf?: { [key: string]: any }) {
    Object.assign(this, conf);
  }

  roles: Role[] = [];
}

class MountSet {
  constructor(set?: { [key: string]: any }) {
    Object.assign(this, set);
  }

  kind: string;
  name: string;
  targetPath: string;
}

class Role {
  constructor(role?: { [key: string]: any }) {
    Object.assign(this, role);
  }

  command: string[];
  image: string;
  name: string;
  nodeSelector: { [key: string]: string };
  replicas = 1;
  sku: { [key: string]: string };
  volumeMountSets: MountSet[];
}

export class Job {
  constructor(job?: { [key: string]: any }) {
    Object.assign(this, job);
  }

  config: Config;
  priority: string;
  queue: string;
  region: string;
  tenant: string;
  type: string;
  createdAt: Date;
  creator: string;
  description: string;
  name: string;
  updatedAt: Date;
  [others: string]: any;

  public async getJobList(params: KubePaginationRequest): Promise<KubePaginationResponse<Job[]>> {
    const data: { [key: string]: any } = await axios(`pai/tenants/${this.tenant}/regions/${this.region}/jobs`, {
      params: params,
    });
    return data as KubePaginationResponse<Job[]>;
  }

  public async getJob(params: KubeRequest = {}): Promise<Job> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/jobs/${this.name}`,
      {
        params: params,
      },
    );
    return data as Job;
  }

  public async addJob(): Promise<Job> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/jobs`,
      this,
    );
    return data as Job;
  }

  public async updateJob(): Promise<Job> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/jobs/${this.name}`,
      this,
    );
    return data as Job;
  }

  public async deleteJob(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/jobs/${this.name}`);
  }
}
