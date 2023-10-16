import axios from 'axios';

export class AsyncTask {
  constructor(task?: { [key: string]: any }) {
    Object.assign(this, task);
  }

  completionTimestamp: Date;
  config: { [key: string]: any };
  createTimestamp: Date;
  creator: string;
  jobName: string;
  kind: string;
  message: string;
  name: string;
  phase: string;
  startTimestamp: Date;
  storageSetName: string;
  tenant: string;
  [others: string]: any;

  public async getTaskList(params: KubePaginationRequest): Promise<KubePaginationResponse<AsyncTask[]>> {
    const data: { [key: string]: any } = await axios(
      `pai/tenants/${this.tenant}/regions/${this.region}/storageset-jobs`,
      {
        params: params,
      },
    );
    return data as KubePaginationResponse<AsyncTask[]>;
  }

  public async controlTask(action: string): Promise<AsyncTask> {
    const data: { [key: string]: any } = await axios.post(
      `pai/tenants/${this.tenant}/regions/${this.region}/storageset-jobs/${this.name}:${action}`,
      this,
    );
    return data as AsyncTask;
  }
}
