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

import { SetBase } from './base';
export class Output extends SetBase {
  constructor(Output?: { [key: string]: any }) {
    super();
    Object.assign(this, Output);
  }

  [others: string]: any;

  public static toClassName(): string {
    return 'Output';
  }

  public async getOutputList(params: KubePaginationRequest): Promise<KubePaginationResponse<Output[]>> {
    const data: { [key: string]: any } = await axios(`pai/tenants/${this.tenant}/regions/${this.region}/outputs`, {
      params: params,
    });
    return data as KubePaginationResponse<Output[]>;
  }

  public async getOutput(params: KubeRequest = {}): Promise<Output> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/outputs/${this.name}`,
      {
        params: params,
      },
    );
    return data as Output;
  }

  public async addOutput(): Promise<Output> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/outputs`,
      this,
    );
    return data as Output;
  }

  public async updateOutput(): Promise<Output> {
    const data: { [key: string]: any } = await axios.put(
      `pai/tenants/${this.tenant}/regions/${this.region}/outputs/${this.name}`,
      this,
    );
    return data as Output;
  }

  public async deleteOutput(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/outputs/${this.name}`);
  }
}
