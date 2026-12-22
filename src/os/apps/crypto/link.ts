/** The secret text goes after the #, which a browser never sends to a server. The password is not in it. */
export const secretLink = (secret: string) => `${window.location.origin}/?app=crypto#secret=${secret.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
export const secretFrom = (hash: string) => hash.match(/^#secret=([\w-]{60,})$/)?.[1].replace(/-/g, "+").replace(/_/g, "/");
