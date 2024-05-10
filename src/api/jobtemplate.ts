import axios from 'axios';
import { Base64 } from 'js-base64';

import { Base } from './base';

export class JobTemplate extends Base {
  constructor(temp?: { [key: string]: any }) {
    super();
    Object.assign(this, temp);
  }

  displayName: string;
  annotations: { [key: string]: string } = {};
  labels: { [key: string]: string } = {};
  config: {
    image: string;
    schema: { [key: string]: any };
    [others: string]: any;
  } = { image: '', schema: {} };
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
