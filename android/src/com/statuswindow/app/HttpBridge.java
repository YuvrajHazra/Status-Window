package com.statuswindow.app;

import android.webkit.JavascriptInterface;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.util.Iterator;
import java.util.zip.GZIPInputStream;

/**
 * Native HTTP bridge exposed to the WebView as window.AndroidHttp.
 * addJavascriptInterface methods run on the JavaBridge thread, so the blocking
 * network call here does not stall the UI thread, and the JS call returns the
 * response synchronously.
 */
public class HttpBridge {

    private static String readStream(InputStream is) throws Exception {
        if (is == null) return "";
        StringBuilder sb = new StringBuilder();
        BufferedReader br = new BufferedReader(new InputStreamReader(is, Charset.forName("UTF-8")));
        char[] buf = new char[4096];
        int n;
        while ((n = br.read(buf)) != -1) sb.append(buf, 0, n);
        br.close();
        return sb.toString();
    }

    @JavascriptInterface
    public String post(String urlStr, String headersJson, String bodyJson) {
        JSONObject result = new JSONObject();
        try {
            URL url = new URL(urlStr);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setConnectTimeout(20000);
            conn.setReadTimeout(45000);
            conn.setRequestProperty("Accept", "application/json");

            JSONObject headers = new JSONObject(headersJson);
            Iterator<String> it = headers.keys();
            while (it.hasNext()) {
                String k = it.next();
                conn.setRequestProperty(k, headers.getString(k));
            }

            byte[] payload = bodyJson.getBytes(Charset.forName("UTF-8"));
            OutputStream os = conn.getOutputStream();
            os.write(payload);
            os.flush();
            os.close();

            int status = conn.getResponseCode();
            InputStream stream = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
            String enc = conn.getContentEncoding();
            if (stream != null && "gzip".equalsIgnoreCase(enc)) stream = new GZIPInputStream(stream);
            String body = readStream(stream);

            result.put("status", status);
            result.put("body", body);
            conn.disconnect();
        } catch (Exception e) {
            try {
                result.put("status", 0);
                result.put("error", e.getClass().getSimpleName() + ": " + e.getMessage());
                result.put("body", "");
            } catch (Exception ignore) {
            }
        }
        return result.toString();
    }
}
