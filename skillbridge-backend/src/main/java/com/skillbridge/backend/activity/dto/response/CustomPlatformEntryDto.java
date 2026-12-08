package com.skillbridge.backend.activity.dto.response;

import java.util.List;

public record CustomPlatformEntryDto(
        String id,
        String name,
        String url,
        String username,
        int score,
        List<DetailItem> details
) {
    public record DetailItem(String label, String value) {
    }
}
