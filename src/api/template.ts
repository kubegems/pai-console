/*
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
import { Base64 } from 'js-base64';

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
  displayName: string = '';
  [others: string]: any;

  public async getTemplateList(params: KubePaginationRequest): Promise<KubePaginationResponse<Template[]>> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}s`, {
      params: params,
    });
    return data as KubePaginationResponse<Template[]>;
  }

  public async getTemplate(params: KubeRequest = {}): Promise<Template> {
    const data: { [key: string]: any } = await axios(`pai/${this.kind}s/${Base64.encode(this.name)}`, {
      params: params,
    });
    return data as Template;
  }

  public async addTemplate(): Promise<Template> {
    const data: { [key: string]: any } = await axios.post(`pai/${this.kind}s`, this);
    return data as Template;
  }

  public async updateTemplate(): Promise<Template> {
    const data: { [key: string]: any } = await axios.put(`pai/${this.kind}s/${Base64.encode(this.name)}`, this);
    return data as Template;
  }

  public async deleteTemplate(): Promise<void> {
    await axios.delete(`pai/${this.kind}s/${Base64.encode(this.name)}`);
  }
}
