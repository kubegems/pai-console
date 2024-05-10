import axios from 'axios';
import { Base64 } from 'js-base64';

import { SetBase } from './base';
export class Conda extends SetBase {
  constructor(dataset?: { [key: string]: any }) {
    super();
    Object.assign(this, dataset);
    this.kind = 'conda';
  }

  [others: string]: any;

  public static toClassName(): string {
    return 'conda';
  }

  public async getPublicCondaList(params: KubePaginationRequest): Promise<KubePaginationResponse<Conda[]>> {
    const data: { [key: string]: any } = await axios(`pai/regions/${this.region}/condas`, {
      params: params,
    });
    return data as KubePaginationResponse<Conda[]>;
  }

  public async getPublicConda(params: KubeRequest = {}): Promise<Conda> {
    const data: { [key: string]: any } = await axios(`pai/regions/${this.region}/condas/${Base64.encode(this.name)}`, {
      params: params,
    });
    return data as Conda;
  }

  public async getCondaListByAdmin(params: KubePaginationRequest): Promise<KubePaginationResponse<Conda[]>> {
    const data: { [key: string]: any } = await axios(`pai/condas`, {
      params: params,
    });
    return data as KubePaginationResponse<Conda[]>;
  }

  public async getCondaByAdmin(params: KubeRequest = {}): Promise<Conda> {
    const data: { [key: string]: any } = await axios(`pai/condas/${Base64.encode(this.name)}`, {
      params: params,
    });
    return data as Conda;
  }

  public async addCondaByAdmin(): Promise<Conda> {
    const data: { [key: string]: any } = await axios.post(`pai/condas`, this);
    return data as Conda;
  }

  public async updateCondaByAdmin(): Promise<Conda> {
    const data: { [key: string]: any } = await axios.put(`pai/condas/${Base64.encode(this.name)}`, this);
    return data as Conda;
  }

  public async deleteCondaByAdmin(): Promise<void> {
    await axios.delete(`pai/condas/${Base64.encode(this.name)}`);
  }

  public async getCondaList(params: KubePaginationRequest): Promise<KubePaginationResponse<Conda[]>> {
    const data: { [key: string]: any } = await axios(`pai/tenants/${this.tenant}/regions/${this.region}/condas`, {
      params: params,
    });
    return data as KubePaginationResponse<Conda[]>;
  }

  public async getConda(params: KubeRequest = {}): Promise<Conda> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/condas/${Base64.encode(this.name)}`,
      {
        params: params,
      },
    );
    return data as Conda;
  }

  public async addConda(): Promise<Conda> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/condas`,
      this,
    );
    return data as Conda;
  }

  public async updateConda(): Promise<Conda> {
    const data: { [key: string]: any } = await axios.put(
      `pai/tenants/${this.tenant}/regions/${this.region}/condas/${Base64.encode(this.name)}`,
      this,
    );
    return data as Conda;
  }

  public async deleteConda(): Promise<void> {
    await axios.delete(`pai/tenants/${this.tenant}/regions/${this.region}/condas/${Base64.encode(this.name)}`);
  }

  public async reCacheCondaByAdmin(): Promise<Conda> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/condas/${Base64.encode(this.name)}:recache`,
      this,
    );
    return data as Conda;
  }
}
