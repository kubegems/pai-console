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

import { HuggingfaceSet, Set, UrlSet } from './base';
export class Workspaceset extends Set {
  constructor(workspaceset?: { [key: string]: any }) {
    super();
    Object.assign(this, workspaceset);
  }

  extra: {
    fromHuggingface?: HuggingfaceSet;
    fromURL?: UrlSet;
  };
  [others: string]: any;

  public async getWorkspacesetListByAdmin(
    params: KubePaginationRequest,
  ): Promise<KubePaginationResponse<Workspaceset[]>> {
    const data: { [key: string]: any } = await axios(`pai/workspacesets`, {
      params: params,
    });
    return data as KubePaginationResponse<Workspaceset[]>;
  }

  public async getWorkspacesetByAdmin(params: KubeRequest = {}): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios(`pai/workspacesets/${this.name}`, {
      params: params,
    });
    return data as Workspaceset;
  }

  public async addWorkspacesetByAdmin(): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios.post(`pai/workspacesets`, this);
    return data as Workspaceset;
  }

  public async updateWorkspacesetByAdmin(): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios.put(`pai/workspacesets/${this.name}`, this);
    return data as Workspaceset;
  }

  public async deleteWorkspacesetByAdmin(): Promise<void> {
    await axios.delete(`pai/workspacesets/${this.name}`);
  }

  public async getWorkspacesetList(params: KubePaginationRequest): Promise<KubePaginationResponse<Workspaceset[]>> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/workspacesets`,
      {
        params: params,
      },
    );
    return data as KubePaginationResponse<Workspaceset[]>;
  }

  public async getWorkspaceset(params: KubeRequest = {}): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/workspacesets/${this.name}`,
      {
        params: params,
      },
    );
    return data as Workspaceset;
  }

  public async addWorkspaceset(): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/workspacesets`,
      this,
    );
    return data as Workspaceset;
  }

  public async updateWorkspaceset(): Promise<Workspaceset> {
    const data: { [key: string]: any } = await axios.put(
      `pai/tenants/${this.tenant}/regions/${this.region}/workspacesets/${this.name}`,
      this,
    );
    return data as Workspaceset;
  }

  public async deleteWorkspaceset(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/workspacesets/${this.name}`);
  }
}
