import { currentWorkspaceId } from "./local-storage";
/** Pin a request to the account that started it, including across a sign-in in another tab. */
export function workspaceFetch(
  path: string,
  init: RequestInit = {},
  accountId = currentWorkspaceId(),
) {
  const headers = new Headers(init.headers);
  headers.set("X-Sauce-Account", accountId || "");
  return fetch(path, { ...init, headers });
}
