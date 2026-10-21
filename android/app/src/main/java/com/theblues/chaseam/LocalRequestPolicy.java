package com.theblues.chaseam;

/** The only optional local requests: browser icons, never game resources. */
final class LocalRequestPolicy {
    private LocalRequestPolicy() {}

    static boolean isOptionalIcon(boolean mainFrame, String method, String scheme,
            String host, int port, String path) {
        return !mainFrame && "GET".equals(method) && "https".equals(scheme)
            && "appassets.androidplatform.net".equals(host) && port == -1
            && ("/favicon.ico".equals(path) || "/assets/favicon.ico".equals(path));
    }
}
