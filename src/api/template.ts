import axios from 'axios';

import { Base, SetBase, SetConfig } from './base';

export class Template extends Base {
  constructor(temp?: { [key: string]: any }) {
    super();
    Object.assign(this, temp);
  }

  instance: SetBase;
  config: SetConfig = new SetConfig();
  kind: string;
  labels: { [key: string]: string } = {};
  annotations: { [key: string]: string } = {};
  displayName = '';
  [others: string]: any;

  public async getTemplateList(params: KubePaginationRequest): Promise<KubePaginationResponse<Template[]>> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}s`, {
      params: params,
    });
    return data as KubePaginationResponse<Template[]>;
  }

  public async getTemplate(params: KubeRequest = {}): Promise<Template> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}s/${this.name}`, {
      params: params,
    });
    return data as Template;
  }

  public async addTemplate(): Promise<Template> {
    const data: { [key: string]: any } = await axios.post(`pai/${this.kind}s`, this);
    return data as Template;
  }

  public async updateTemplate(): Promise<Template> {
    const data: { [key: string]: any } = await axios.put(`pai/${this.kind}s/${this.name}`, this);
    return data as Template;
  }

  public async deleteTemplate(): Promise<void> {
    await axios.delete(`pai/${this.kind}s/${this.name}`);
  }
}
