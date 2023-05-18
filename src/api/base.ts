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

  Status?: string;
  bucket: string;
  host: string;
  password: string;
  username: string;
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

  [others: string]: any;
}
