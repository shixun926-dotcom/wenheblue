package cn.wenheblue.blog.service;

import cn.wenheblue.blog.config.BlogProperties;
import org.junit.jupiter.api.Test;

import java.net.URI;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OssSignedUrlTest {

    private OssStorageService service(String downloadBaseUrl) {
        BlogProperties properties = new BlogProperties();
        BlogProperties.Oss cfg = properties.getOss();
        cfg.setAccessKeyId("test-access-key");
        cfg.setAccessKeySecret("test-secret-key");
        cfg.setDownloadBaseUrl(downloadBaseUrl);
        return new OssStorageService(properties);
    }

    @Test
    void signedUrlUsesCustomDownloadDomainForApk() {
        String apk = "https://dl.wenheblue.cn/downloads/crossdesk/crossdesk-android-arm64-v1.7.8-1-20261201.apk";
        String signed = service("https://dl.wenheblue.cn").signedUrl(apk, 300);

        URI uri = URI.create(signed);
        assertEquals("https", uri.getScheme());
        assertEquals("dl.wenheblue.cn", uri.getHost());
        assertEquals("/downloads/crossdesk/crossdesk-android-arm64-v1.7.8-1-20261201.apk", uri.getPath());
        assertTrue(signed.contains("Expires="));
        assertTrue(signed.contains("OSSAccessKeyId="));
        assertTrue(signed.contains("Signature="));
    }

    @Test
    void signedUrlRewritesDefaultOssHostAndKeepsEncodedPath() {
        String ossUrl = "https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/ghostlink/%E5%AD%A4%E5%B1%B1.zip";
        String signed = service("https://dl.wenheblue.cn/").signedUrl(ossUrl, 300);

        URI uri = URI.create(signed);
        assertEquals("dl.wenheblue.cn", uri.getHost());
        assertEquals("/downloads/ghostlink/%E5%AD%A4%E5%B1%B1.zip", uri.getRawPath());
        assertTrue(signed.contains("Signature="));
    }

    @Test
    void signedUrlLeavesExternalUrlUntouched() {
        String external = "https://example.com/downloads/a.apk";
        assertEquals(external, service("https://dl.wenheblue.cn").signedUrl(external, 300));
    }
}
