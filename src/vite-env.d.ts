/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * 仅用于本地演示与截图：指定 mock 服务返回哪个虚构登录身份。
   * 取值 operator / delegatee / outsider / owner，缺省为 operator。
   * 真实环境由后端会话决定当前用户，本变量不参与任何权限判定。
   */
  readonly VITE_MOCK_VIEWER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

