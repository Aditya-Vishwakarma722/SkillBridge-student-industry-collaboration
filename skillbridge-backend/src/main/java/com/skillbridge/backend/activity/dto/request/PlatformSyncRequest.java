package com.skillbridge.backend.activity.dto.request;

import java.util.List;

public record PlatformSyncRequest(
        String githubUrl,
        String githubRepo,
        String leetcodeUrl,
        String hackerrankUrl,
        List<PlatformEntryInput> platforms
) {
    public record PlatformEntryInput(
            String id,
            String name,
            String url
    ) {
    }
}
