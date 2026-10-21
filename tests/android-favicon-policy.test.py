"""Execute the production request policy without claiming an Android device test."""
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
source = root / "android/app/src/main/java/com/theblues/chaseam/LocalRequestPolicy.java"
harness = '''package com.theblues.chaseam;
public class PolicyTest {
    static int count;
    static void check(boolean expected, boolean main, String method, String scheme,
            String host, int port, String path) {
        boolean actual = LocalRequestPolicy.isOptionalIcon(main, method, scheme, host, port, path);
        if (actual != expected) throw new AssertionError("Unexpected optional status: " + path);
        count++;
    }
    public static void main(String[] args) {
        String host = "appassets.androidplatform.net";
        check(true, false, "GET", "https", host, -1, "/favicon.ico");
        check(true, false, "GET", "https", host, -1, "/assets/favicon.ico");
        for (String path : new String[]{"/assets/index.html", "/assets/styles.css",
                "/assets/startup.js", "/assets/game-3d.js", "/assets/hero.glb",
                "/assets/crowd.glb", "/assets/unity-explore.wav", "/assets/unity-chase.wav",
                "/assets/missing.glb", "/assets/favicon.ico/game-3d.js", null}) {
            check(false, false, "GET", "https", host, -1, path);
        }
        check(false, true, "GET", "https", host, -1, "/favicon.ico");
        check(false, false, "POST", "https", host, -1, "/favicon.ico");
        check(false, false, "GET", "http", host, -1, "/favicon.ico");
        check(false, false, "GET", "https", "example.com", -1, "/favicon.ico");
        check(false, false, "GET", "https", host, 444, "/favicon.ico");
        System.out.println("PASS: " + count + " production request-policy cases; required assets stay required.");
    }
}'''
with tempfile.TemporaryDirectory(prefix="chase-policy-") as temp:
    path = Path(temp)
    test = path / "PolicyTest.java"
    test.write_text(harness)
    subprocess.run(["javac", "-d", temp, str(source), str(test)], check=True)
    subprocess.run(["java", "-cp", temp, "com.theblues.chaseam.PolicyTest"], check=True)
