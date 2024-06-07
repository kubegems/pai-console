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

import { Base } from './base';
import { Job } from './job';

export class JobTemplate extends Base {
  constructor(temp?: { [key: string]: any }) {
    super();
    Object.assign(this, temp);
  }

  displayName: string;
  annotations: { [key: string]: string } = {};
  labels: { [key: string]: string } = {};
  config: {
    schema: { [key: string]: any };
    template: string;
    evaluationTemplate: string;
    [others: string]: any;
  } = { image: '', schema: {}, template: '', evaluationTemplate: '' };
  kind: string;
  region: string;
  tenant: string;
  [others: string]: any;

  public async getTemplateList(params: KubePaginationResponse): Promise<KubePaginationResponse<JobTemplate[]>> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}`, {
      params: params,
    });
    return data as KubePaginationResponse<JobTemplate[]>;
  }

  public async getTemplate(params: KubeRequest = {}): Promise<JobTemplate> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}/${this.name}`, {
      params: params,
    });
    return data as JobTemplate;
  }

  public async addTemplate(): Promise<JobTemplate> {
    const data: { [key: string]: any } = await axios.post(`pai/${this.kind}`, this);
    return data as JobTemplate;
  }

  public async priviewTemplate(body = {}): Promise<JobTemplate> {
    const data: { [key: string]: any } = await axios.post(`pai/${this.kind}/${this.name}:preview`, body);
    return data as JobTemplate;
  }

  public async updateTemplate(): Promise<JobTemplate> {
    const data: { [key: string]: any } = await axios.put(`pai/${this.kind}/${this.name}`, this);
    return data as JobTemplate;
  }

  public async deleteTemplate(): Promise<void> {
    await axios.delete(`pai/${this.kind}/${this.name}`);
  }
}

export class JobByTemplate extends Base {
  constructor(temp?: { [key: string]: any }) {
    super();
    Object.assign(this, temp);
  }

  displayName: string;
  annotations: { [key: string]: string } = {};
  labels: { [key: string]: string } = {};
  region: string;
  tenant: string;
  kind: string;
  templateName: string;
  values: { [key: string]: any } = {};
  [others: string]: any;

  public async getJobList(params: KubePaginationResponse): Promise<KubePaginationResponse<JobByTemplate[]>> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs`,
      {
        params: params,
      },
    );
    return data as KubePaginationResponse<JobByTemplate[]>;
  }

  public async getJob(params: KubeRequest = {}): Promise<JobByTemplate> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}`,
      {
        params: params,
      },
    );
    return data as JobByTemplate;
  }

  public async addJob(): Promise<JobByTemplate> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs`,
      this,
    );
    return data as JobByTemplate;
  }

  public async updateJob(): Promise<JobByTemplate> {
    const data: { [key: string]: any } = await axios.put(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}`,
      this,
    );
    return data as JobByTemplate;
  }

  public async deleteJob(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}`);
  }

  public async startEvaluationJob(): Promise<Job> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}/evaluation`,
      this,
    );
    return data as Job;
  }

  public async getEvaluationJob(params: KubeRequest = {}): Promise<Job> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}/evaluation`,
      {
        params: params,
      },
    );
    return data as Job;
  }

  public async deleteEvaluationJob(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/${this.kind}-jobs/${this.name}/evaluation`);
  }
}
