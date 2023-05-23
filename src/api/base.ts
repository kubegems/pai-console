import { Vector } from '@kubegems/api/typed/prometheus';
import { useStore } from '@kubegems/extension/store';
import { JUICEFS_TOTAL_BYTES_PROMQL, JUICEFS_TOTAL_FILES_PROMQL } from '@kubegems/libs/constants/prometheus';

const store = useStore();

export class HuggingfaceSet {
  constructor(huggingface?: { [key: string]: any }) {
    Object.assign(this, huggingface);
  }

  accesstoken: string;
  kind: string;
  name: string;
}

export class UrlSet {
  constructor(url?: { [key: string]: any }) {
    Object.assign(this, url);
  }

  format: string;
  url: string;
}

export class Base {
  constructor(base?: { [key: string]: any }) {
    Object.assign(this, base);
  }

  createdAt: Date;
  creator: string;
  description: string;
  name: string;
  updatedAt: Date;
}

export class SetConfig {
  constructor(config?: { [key: string]: any }) {
    Object.assign(this, config);
  }

  capacity = '10Gi';
  username?: string;
  revision?: string;
  password?: string;
  repo?: string;
  extra?: {
    fromHuggingface?: HuggingfaceSet;
    fromURL?: UrlSet;
  };
}

export class SetStatus {
  constructor(status?: { [key: string]: any }) {
    Object.assign(this, status);
  }

  bucket: string;
  host: string;
  password: string;
  username: string;
  [others: string]: any;
}

export class Set extends Base {
  constructor(set?: { [key: string]: any }) {
    super();
    Object.assign(this, set);
  }

  config: SetConfig = new SetConfig();
  kind?: string;
  status: SetStatus = new SetStatus();
  region: string;
  tenant: string;
  labels: { [key: string]: string } = {};
  annotations: { [key: string]: string } = {};

  [others: string]: any;

  public async getSetBucketMetrics(
    bucketItems: string[],
    KubeRequest = {},
  ): Promise<{ count: { [key: string]: string }; size: { [key: string]: string } }> {
    const sizeVectorItems = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: JUICEFS_TOTAL_BYTES_PROMQL.replaceAll('$1', bucketItems.join('|')),
      ...KubeRequest,
    });
    const sizeVectorMap = {};
    sizeVectorItems.forEach((v) => {
      sizeVectorMap[v.metric.bucket] = v.value[1];
    });
    const countVectorItems: Vector[] = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: JUICEFS_TOTAL_FILES_PROMQL.replaceAll('$1', bucketItems.join('|')),
      ...KubeRequest,
    });
    const countVectorMap = {};
    countVectorItems.forEach((v) => {
      countVectorMap[v.metric.bucket] = v.value[1];
    });
    return { count: countVectorMap, size: sizeVectorMap };
  }
}
