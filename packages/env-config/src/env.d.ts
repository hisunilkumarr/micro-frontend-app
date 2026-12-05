/** Augment process.env with values injected by webpack DefinePlugin */
declare namespace NodeJS {
  interface ProcessEnv {
    APP_ENV?: string;
    API_URL?: string;
    NODE_ENV?: string;
  }
}

declare var process: {
  env: NodeJS.ProcessEnv;
};
