/*
 * Copyright 2022 The kubegems.io Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import axios from 'axios';
import { Base64 } from 'js-base64';

export class AIRegistry {
  constructor(registry?: { [key: string]: any }) {
    Object.assign(this, registry);
  }

  address = '';
  annotations: { [key: string]: string } = {};
  auth: { username: string; password: string; token: string } = { username: '', password: '', token: '' };
  builtIn = false;
  creationTime: Date;
  enabled = true;
  id: string;
  images: string[] = [];
  initImage = '';
  kind = '';
  modelsCount = 0;
  name = '';
  online = true;
  updationTime: Date;
  [others: string]: any;

  public async getRegistryStatusByAdmin(
    params: KubeRequest,
  ): Promise<{ finishedAt: Date; progress: string; startedAt: Date; status: string }> {
    const data: { [key: string]: any } = await axios(`pai/admin/sources/${this.name}/sync`, { params: params });
    return data as { finishedAt: Date; progress: string; startedAt: Date; status: string };
  }

  public async getRegistryListByAdmin(params: KubeRequest = {}): Promise<AIRegistry[]> {
    const data: { [key: string]: any } = await axios(`pai/admin/sources`, { params: params });
    return data as AIRegistry[];
  }

  public async getRegistryList(params: KubeRequest = {}): Promise<AIRegistry[]> {
    const data: { [key: string]: any } = await axios(`pai/sources`, { params: params });
    return data as AIRegistry[];
  }

  public async getRegistryByAdmin(params: KubeRequest = {}): Promise<AIRegistry> {
    const data: { [key: string]: any } = await axios(`pai/admin/sources/${this.name}`, { params: params });
    return data as AIRegistry;
  }

  public async getRegistry(params: KubeRequest = {}): Promise<AIRegistry> {
    const data: { [key: string]: any } = await axios(`pai/sources/${this.name}`, { params: params });
    return data as AIRegistry;
  }

  public async addRegistryByAdmin(): Promise<AIRegistry> {
    const data: { [key: string]: any } = await axios.post(`pai/admin/sources`, this);
    return data as AIRegistry;
  }

  public async updateRegistryByAdmin(): Promise<AIRegistry> {
    const data: { [key: string]: any } = await axios.put(`pai/admin/sources/${this.name}`, this);
    return data as AIRegistry;
  }

  public async deleteRegistry(): Promise<void> {
    await axios.delete(`pai/admin/sources/${this.name}`);
  }

  public async addSyncTask(): Promise<void> {
    await axios.post(`pai/sources/${this.name}/sync`);
  }

  public async deleteSyncTask(): Promise<void> {
    await axios.delete(`pai/sources/${this.name}/sync`);
  }

  public async check(): Promise<void> {
    await axios.post(`pai/admin/sourcescheck`, this);
  }

  // extend info
  public async getSelector(
    kind: string,
    params: KubeRequest = {},
  ): Promise<{ frameworks: string[]; licenses: string[]; tags: string[]; tasks: string[] }> {
    const data: { [key: string]: any } = await axios(`pai/admin/sources/${this.name}/selector/${kind}`, {
      params: params,
    });
    return data as { frameworks: string[]; licenses: string[]; tags: string[]; tasks: string[] };
  }
}

export class AIBase {
  constructor(base?: { [key: string]: any }) {
    Object.assign(this, base);
  }

  annotations: { [key: string]: string };
  author: string;
  createAt: Date;
  downloads = 0;
  enabled: boolean;
  framework: string;
  lastModified: Date;
  license: string;
  likes = 0;
  name: string;
  paper: string;
  rating: { [key: string]: any };
  recomment: number;
  recommentContent: string;
  source: string;
  tags: string[] = [];
  task: string;
  updateAt: Date;
  versions: { [key: string]: any }[] = [];
  [others: string]: any;

  public async getSetListByAdmin(
    source: string,
    kind: string,
    params: KubePaginationRequest,
  ): Promise<KubePaginationResponse<AIBase[]>> {
    const data: { [key: string]: any } = await axios(`pai/admin/sources/${source}/${kind}`, { params: params });
    return data as KubePaginationResponse<AIBase[]>;
  }

  public async getSetList(
    source: string,
    kind: string,
    params: KubePaginationRequest,
  ): Promise<KubePaginationResponse<AIBase[]>> {
    const data: { [key: string]: any } = await axios(`pai/sources/${source}/${kind}`, { params: params });
    return data as KubePaginationResponse<AIBase[]>;
  }

  public async getSet(source: string, kind: string, params: KubeRequest = {}): Promise<AIBase> {
    const data: { [key: string]: any } = await axios(`pai/sources/${source}/${kind}/${Base64.encode(this.name)}`, {
      params: params,
    });
    return data as AIBase;
  }

  public async updateSetByAdmin(kind: string): Promise<AIBase> {
    const data: { [key: string]: any } = await axios.put(
      `pai/admin/sources/${this.source}/${kind}/${Base64.encode(this.name)}`,
      this,
    );
    return data as AIBase;
  }

  public async deleteSetByAdmin(kind: string): Promise<void> {
    await axios.delete(`pai/admin/sources/${this.source}/${kind}/${Base64.encode(this.name)}`);
  }

  public async getSetRateInfo(
    kind: string,
    params: KubeRequest = {},
  ): Promise<{ count: number; rating: number; total: number }> {
    const data: { [key: string]: any } = await axios(
      `pai/sources/${this.source}/${kind}/${Base64.encode(this.name)}/rating`,
      {
        params: params,
      },
    );
    return data as { count: number; rating: number; total: number };
  }

  public async getSetContent(
    kind: string,
    version: string,
    params: KubeRequest = {},
  ): Promise<{
    creationTime: Date;
    files: { filename: string; content: string }[];
    intro: string;
    name: string;
    updationTime: Date;
  }> {
    const data: { [key: string]: any } = await axios(
      `pai/sources/${this.source}/${kind}/${Base64.encode(this.name)}/versions/${version}`,
      {
        params: params,
      },
    );
    return data as {
      creationTime: Date;
      files: { filename: string; content: string }[];
      intro: string;
      name: string;
      updationTime: Date;
    };
  }
}

export class AIBaseComment {
  constructor(model?: { [key: string]: any }) {
    Object.assign(this, model);
  }

  content: string;
  creationTime: Date;
  id: string;
  postID: string;
  rating: number;
  replyTo: any;
  updationTime: Date;
  username: string;
  [others: string]: any;

  public async getCommentList(
    source: string,
    kind: string,
    name: string,
    params: KubePaginationRequest,
  ): Promise<KubePaginationResponse<AIBaseComment[]>> {
    const data: { [key: string]: any } = await axios(`pai/sources/${source}/${kind}/${Base64.encode(name)}/comments`, {
      params: params,
    });
    return data as KubePaginationResponse<AIBaseComment[]>;
  }

  public async addComment(source: string, kind: string, name: string): Promise<AIBaseComment> {
    const data: { [key: string]: any } = await axios.post(
      `pai/sources/${source}/${kind}/${Base64.encode(name)}/comments`,
      this,
    );
    return data as AIBaseComment;
  }

  public async updateComment(source: string, kind: string, name: string): Promise<AIBaseComment> {
    const data: { [key: string]: any } = await axios.put(
      `pai/sources/${source}/${kind}/${Base64.encode(name)}/comments/${this.id}}`,
      this,
    );
    return data as AIBaseComment;
  }

  public async deleteComment(source: string, kind: string, name: string): Promise<void> {
    await axios.delete(`pai/sources/${source}/${kind}/${Base64.encode(name)}/comments/${this.id}`);
  }
}
