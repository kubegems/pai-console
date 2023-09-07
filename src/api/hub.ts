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

const BASE_PROXY_PATH = (import.meta as any).env.VUE_APP_BASE_PROXY_PATH || 'pai-hub/';

export type AIHunPaginationRequest = {
  limit: number;
  continue: string;
  [params: string]: any;
};

export type AIHubPaginationResponse<T> = {
  items: T[];
  continue?: string;
  [params: string]: any;
};

export class HubBase {
  name: string;
  modified: Date;
  created: Date;
  mediaType: string;
}

export class HubIndex extends HubBase {
  constructor(index?: { [key: string]: any }) {
    super();
    Object.assign(this, index);
  }

  annotations: {
    dataset: string;
    model: string;
    recomment: string;
    task: string;
    kind: string;
    [params: string]: any;
  } = {
    dataset: '',
    model: '',
    recomment: '',
    task: '',
    kind: '',
  };
  [others: string]: any;

  public async getHubIndexList(params: AIHunPaginationRequest): Promise<AIHubPaginationResponse<HubIndex>> {
    const data: { [key: string]: any } = await axios(`${BASE_PROXY_PATH}index`, { params: params });
    return data as AIHubPaginationResponse<HubIndex>;
  }

  public async getHubIndexSelector(params: KubeRequest = {}): Promise<{ [key: string]: string[] }> {
    const data: { [key: string]: any } = await axios(`${BASE_PROXY_PATH}index-selectors`, { params: params });
    return data as { [key: string]: string[] };
  }
}

export class HubProject extends HubBase {
  constructor(protect?: { [key: string]: any }) {
    super();
    Object.assign(this, protect);
  }

  annotations?: { [key: string]: string } = {
    desscription: '',
  };
  [others: string]: any;

  public async getProjectList(params: KubeRequest = {}): Promise<AIHubPaginationResponse<HubProject>> {
    const data: { [key: string]: any } = await axios(`${BASE_PROXY_PATH}projects`, { params: params });
    return data as AIHubPaginationResponse<HubProject>;
  }

  public async getProject(params: KubeRequest = {}): Promise<HubProject> {
    const data: { [key: string]: any } = await axios(`${BASE_PROXY_PATH}projects/${this.name}`, {
      params: params,
    });
    return data as HubProject;
  }

  public async addProject(): Promise<HubProject> {
    const data: { [key: string]: any } = await axios.post(`${BASE_PROXY_PATH}projects`, this);
    return data as HubProject;
  }

  public async updateProject(): Promise<HubProject> {
    const data: { [key: string]: any } = await axios.put(`${BASE_PROXY_PATH}projects/${this.name}`, this);
    return data as HubProject;
  }

  public async deleteProject(): Promise<void> {
    await axios.delete(`${BASE_PROXY_PATH}projects/${this.name}`);
  }
}

export class HubRepository extends HubBase {
  constructor(repository?: { [key: string]: any }) {
    super();
    Object.assign(this, repository);
  }

  annotations?: { [key: string]: string } = {};
  visibility?: string;
  metadata?: { kind: string[]; license: string[]; tags: string[]; task: string[]; [others: string]: any } = {
    kind: [],
    license: [],
    tags: [],
    task: [],
  };
  [others: string]: any;

  public async getRepositoryList(
    project: string,
    params: KubeRequest = {},
  ): Promise<AIHubPaginationResponse<HubRepository>> {
    const data: { [key: string]: any } = await axios(`${BASE_PROXY_PATH}projects/${project}/repositories`, {
      params: params,
    });
    return data as AIHubPaginationResponse<HubRepository>;
  }

  public async getRepository(project: string, params: KubeRequest = {}): Promise<HubRepository> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${this.name}`,
      {
        params: params,
      },
    );
    return data as HubRepository;
  }

  public async addRepository(project: string): Promise<HubRepository> {
    const data: { [key: string]: any } = await axios.post(`${BASE_PROXY_PATH}projects/${project}/repositories`, this);
    return data as HubRepository;
  }

  public async updateRepository(project: string): Promise<HubRepository> {
    const data: { [key: string]: any } = await axios.put(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${this.name}`,
      this,
    );
    return data as HubRepository;
  }

  public async deleteRepository(project: string): Promise<void> {
    await axios.delete(`${BASE_PROXY_PATH}projects/${project}/repositories/${this.name}`);
  }

  public async getRate(
    project: string,
    params: KubeRequest = {},
  ): Promise<{ count: number; rating: number; total: number }> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${this.name}/rating`,
      {
        params: params,
      },
    );
    return data as { count: number; rating: number; total: number };
  }
}

export class HubRepositoryBlob {}

export class HubRepositoryFile extends HubBase {
  constructor(file?: { [key: string]: any }) {
    super();
    Object.assign(this, file);
  }

  [others: string]: any;

  public async getFileList(
    project: string,
    repository: string,
    manifest: string,
    params: KubeRequest = {},
  ): Promise<HubRepositoryFile[]> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/manifests/${manifest}/files`,
      { params: params },
    );
    return data as HubRepositoryFile[];
  }

  public async getFile(
    project: string,
    repository: string,
    manifest: string,
    params: KubeRequest = {},
  ): Promise<HubRepositoryFile> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/manifests/${manifest}/files/${this.name}`,
      { params: params },
    );
    return data as HubRepositoryFile;
  }
}

export class HubRepositoryDiscussion extends HubBase {
  constructor(repository?: { [key: string]: any }) {
    super();
    Object.assign(this, repository);
  }

  content: string;
  rating: number;
  repliesCount: number;
  username: string;
  annotations: { [key: string]: string };
  [others: string]: any;

  public async getDiscussionList(
    project: string,
    repository: string,
    params: KubeRequest = {},
  ): Promise<AIHubPaginationResponse<HubRepositoryDiscussion>> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion`,
      { params: params },
    );
    return data as AIHubPaginationResponse<HubRepositoryDiscussion>;
  }

  public async getDiscussion(
    project: string,
    repository: string,
    params: KubeRequest = {},
  ): Promise<HubRepositoryDiscussion> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${this.name}`,
      {
        params: params,
      },
    );
    return data as HubRepositoryDiscussion;
  }

  public async addDiscussion(project: string, repository: string): Promise<HubRepositoryDiscussion> {
    const data: { [key: string]: any } = await axios.post(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion`,
      this,
    );
    return data as HubRepositoryDiscussion;
  }

  public async updateDiscussion(project: string, repository: string): Promise<HubRepositoryDiscussion> {
    const data: { [key: string]: any } = await axios.put(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${this.name}`,
      this,
    );
    return data as HubRepositoryDiscussion;
  }

  public async deleteDiscussion(project: string, repository: string): Promise<void> {
    await axios.delete(`${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${this.name}`);
  }
}

export class HubRepositoryComment extends HubBase {
  constructor(repository?: { [key: string]: any }) {
    super();
    Object.assign(this, repository);
  }

  content: string;
  replyTo: HubRepositoryComment;
  username: string;
  annotations: { [key: string]: string };
  [others: string]: any;

  public async getCommentList(
    project: string,
    repository: string,
    discussion: string,
    params: KubeRequest = {},
  ): Promise<AIHubPaginationResponse<HubRepositoryComment>> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${discussion}/comments`,
      { params: params },
    );
    return data as AIHubPaginationResponse<HubRepositoryComment>;
  }

  public async getComment(
    project: string,
    repository: string,
    discussion: string,
    params: KubeRequest = {},
  ): Promise<HubRepositoryComment> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${discussion}/comments/${this.name}`,
      {
        params: params,
      },
    );
    return data as HubRepositoryComment;
  }

  public async addComment(project: string, repository: string, discussion: string): Promise<HubRepositoryComment> {
    const data: { [key: string]: any } = await axios.post(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${discussion}/comments`,
      this,
    );
    return data as HubRepositoryComment;
  }

  public async updateComment(project: string, repository: string, discussion: string): Promise<HubRepositoryComment> {
    const data: { [key: string]: any } = await axios.put(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${discussion}/comments/${this.name}`,
      this,
    );
    return data as HubRepositoryComment;
  }

  public async deleteComment(project: string, repository: string, discussion: string): Promise<void> {
    await axios.delete(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/discussion/${discussion}/comments/${this.name}`,
    );
  }
}

export class HubRepositoryManifest extends HubBase {
  constructor(manifest?: { [key: string]: any }) {
    super();
    Object.assign(this, manifest);
  }

  [others: string]: any;

  public async getManifestList(
    project: string,
    repository: string,
    params: KubeRequest = {},
  ): Promise<AIHubPaginationResponse<HubRepositoryManifest>> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/manifests`,
      { params: params },
    );
    return data as AIHubPaginationResponse<HubRepositoryManifest>;
  }

  public async getManifest(
    project: string,
    repository: string,
    params: KubeRequest = {},
  ): Promise<HubRepositoryManifest> {
    const data: { [key: string]: any } = await axios(
      `${BASE_PROXY_PATH}projects/${project}/repositories/${repository}/manifests/${this.name}`,
      {
        params: params,
      },
    );
    return data as HubRepositoryManifest;
  }
}
