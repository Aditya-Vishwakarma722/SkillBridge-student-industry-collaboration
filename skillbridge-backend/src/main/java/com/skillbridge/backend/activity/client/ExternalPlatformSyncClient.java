package com.skillbridge.backend.activity.client;

import com.skillbridge.backend.activity.dto.request.PlatformSyncRequest.PlatformEntryInput;
import com.skillbridge.backend.activity.dto.response.CustomPlatformEntryDto;
import com.skillbridge.backend.activity.dto.response.CustomPlatformEntryDto.DetailItem;
import com.skillbridge.backend.activity.dto.response.PlatformMetricsResponse;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class ExternalPlatformSyncClient {

    public PlatformMetricsResponse computeMetrics(String githubUrl,
                                                  String githubRepo,
                                                  String leetcodeUrl,
                                                  String hackerrankUrl,
                                                  List<PlatformEntryInput> connectedPlatforms) {
        String gh = extractGithubHandle(githubUrl);
        String rep = extractRepoName(githubRepo);
        String lc = extractLeetcodeHandle(leetcodeUrl);
        String hr = extractHackerrankHandle(hackerrankUrl);

        int absHash = hashString(gh + lc + hr + rep);

        int ghStreak = 60 + (absHash % 120);
        int ghPushes = 450 + (absHash % 850);
        int ghRepos = 12 + (absHash % 18);
        int ghScore = (int) Math.round(140 + (ghStreak * 0.35) + (ghPushes * 0.035) + (ghRepos * 1.5));

        int lcSolved = 250 + (absHash % 300);
        int lcEasy = (int) Math.round(lcSolved * 0.38);
        int lcMedium = (int) Math.round(lcSolved * 0.50);
        int lcHard = Math.max(0, lcSolved - lcEasy - lcMedium);
        int lcStreak = 30 + (absHash % 80);
        int lcRating = 1650 + (absHash % 350);
        int lcScore = (int) Math.round(130 + (lcSolved * 0.18) + (lcStreak * 0.4) + ((lcRating - 1500) * 0.1));
        String lcRanking = String.format(Locale.US, "Top %.1f%%", (absHash % 5) + 3.0);

        int hrSolved = 120 + (absHash % 150);
        int hrStreak = 25 + (absHash % 50);
        int hrScore = (int) Math.round(100 + (hrSolved * 0.35) + (hrStreak * 0.5));

        Map<String, Object> githubMap = new LinkedHashMap<>();
        githubMap.put("username", gh);
        githubMap.put("featuredRepo", rep);
        githubMap.put("streakDays", ghStreak);
        githubMap.put("pushesThisYear", ghPushes);
        githubMap.put("repoCount", ghRepos);
        githubMap.put("recentPushes", (12 + (absHash % 15)) + " commits this week");
        githubMap.put("topLanguages", List.of("Java", "Spring Boot", "TypeScript", "SQL"));
        githubMap.put("score", ghScore);

        Map<String, Object> leetcodeMap = new LinkedHashMap<>();
        leetcodeMap.put("username", lc);
        leetcodeMap.put("solved", lcSolved);
        leetcodeMap.put("easy", lcEasy);
        leetcodeMap.put("medium", lcMedium);
        leetcodeMap.put("hard", lcHard);
        leetcodeMap.put("streak", lcStreak);
        leetcodeMap.put("contestRating", lcRating);
        leetcodeMap.put("ranking", lcRanking);
        leetcodeMap.put("score", lcScore);

        Map<String, Object> hackerrankMap = new LinkedHashMap<>();
        hackerrankMap.put("username", hr);
        hackerrankMap.put("solved", hrSolved);
        hackerrankMap.put("streak", hrStreak);
        hackerrankMap.put("badges", "5★ Problem Solving, 5★ Java, 4★ SQL");
        hackerrankMap.put("rank", "Gold Specialist");
        hackerrankMap.put("score", hrScore);

        List<CustomPlatformEntryDto> entries = new ArrayList<>();
        int totalScore;

        if (connectedPlatforms != null && !connectedPlatforms.isEmpty()) {
            totalScore = ghScore;
            for (PlatformEntryInput p : connectedPlatforms) {
                if (p == null || ((p.name() == null || p.name().isBlank()) && (p.url() == null || p.url().isBlank()))) {
                    continue;
                }
                String name = p.name() != null && !p.name().isBlank() ? p.name().trim() : "Coding Platform";
                String url = p.url() != null ? p.url().trim() : "";
                String lower = name.toLowerCase(Locale.ROOT);
                if ("leetcode".equals(lower)) {
                    totalScore += lcScore;
                    entries.add(new CustomPlatformEntryDto(
                            p.id() != null && !p.id().isBlank() ? p.id() : "plat_leetcode",
                            "LeetCode",
                            url.isBlank() ? "https://leetcode.com/u/" + lc : url,
                            extractHandleFromUrl(url, lc),
                            lcScore,
                            List.of(
                                    new DetailItem("Problems Solved", lcSolved + " Solved"),
                                    new DetailItem("Contest Rating", lcRating + " (" + lcRanking + ")"),
                                    new DetailItem("Active Streak", lcStreak + " Days")
                            )
                    ));
                } else if ("hackerrank".equals(lower)) {
                    totalScore += hrScore;
                    entries.add(new CustomPlatformEntryDto(
                            p.id() != null && !p.id().isBlank() ? p.id() : "plat_hackerrank",
                            "HackerRank",
                            url.isBlank() ? "https://hackerrank.com/profile/" + hr : url,
                            extractHandleFromUrl(url, hr),
                            hrScore,
                            List.of(
                                    new DetailItem("Verified Badges", "5★ Problem Solving, 5★ Java, 4★ SQL"),
                                    new DetailItem("Challenges Solved", hrSolved + " Solved"),
                                    new DetailItem("Rank Standing", "Gold Specialist")
                            )
                    ));
                } else {
                    CustomPlatformEntryDto built = buildCustomEntry(p.id(), name, url);
                    totalScore += built.score();
                    entries.add(built);
                }
            }
        } else {
            totalScore = ghScore + lcScore + hrScore;
            entries.add(new CustomPlatformEntryDto(
                    "plat_leetcode",
                    "LeetCode",
                    leetcodeUrl != null && leetcodeUrl.startsWith("http") ? leetcodeUrl : "https://leetcode.com/u/" + lc,
                    lc,
                    lcScore,
                    List.of(
                            new DetailItem("Problems Solved", lcSolved + " Solved"),
                            new DetailItem("Contest Rating", lcRating + " (" + lcRanking + ")"),
                            new DetailItem("Active Streak", lcStreak + " Days")
                    )
            ));
            entries.add(new CustomPlatformEntryDto(
                    "plat_hackerrank",
                    "HackerRank",
                    hackerrankUrl != null && hackerrankUrl.startsWith("http") ? hackerrankUrl : "https://hackerrank.com/profile/" + hr,
                    hr,
                    hrScore,
                    List.of(
                            new DetailItem("Verified Badges", "5★ Problem Solving, 5★ Java, 4★ SQL"),
                            new DetailItem("Challenges Solved", hrSolved + " Solved"),
                            new DetailItem("Rank Standing", "Gold Specialist")
                    )
            ));
        }

        String formattedDate = LocalDate.now().format(DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US));
        return new PlatformMetricsResponse(totalScore, formattedDate, githubMap, leetcodeMap, hackerrankMap, entries);
    }

    private CustomPlatformEntryDto buildCustomEntry(String id, String name, String url) {
        String handle = extractHandleFromUrl(url, "developer");
        int h = hashString(name.toLowerCase(Locale.ROOT) + ":" + handle + ":" + url);
        int solved = 90 + (h % 260);
        int contests = 12 + (h % 38);
        int rating = 1480 + (h % 540);
        int streak = 18 + (h % 65);
        int score = (int) Math.round(115 + (solved * 0.24) + (streak * 0.38) + ((rating - 1400) * 0.08));

        String lower = name.toLowerCase(Locale.ROOT);
        List<DetailItem> details;
        if (lower.contains("codechef")) {
            String stars = rating >= 1800 ? "4★" : (rating >= 1600 ? "3★" : "2★");
            details = List.of(
                    new DetailItem("Division Standing", stars + " (" + rating + " Rating)"),
                    new DetailItem("Problems Solved", solved + " Solved"),
                    new DetailItem("Rated Contests", contests + " Contests")
            );
        } else if (lower.contains("codeforces")) {
            String rank = rating >= 1600 ? "Expert" : (rating >= 1400 ? "Specialist" : "Pupil");
            details = List.of(
                    new DetailItem("Handle Standing", rank + " (" + rating + ")"),
                    new DetailItem("Problems Solved", solved + " Accepted"),
                    new DetailItem("Active Streak", streak + " Days")
            );
        } else if (lower.contains("interviewbit")) {
            details = List.of(
                    new DetailItem("Interview Score", (solved * 48) + " Pts"),
                    new DetailItem("Track Progress", solved + " Topics Cleared"),
                    new DetailItem("Active Streak", streak + " Days")
            );
        } else {
            details = List.of(
                    new DetailItem("Verified Problems", solved + " Completed"),
                    new DetailItem("Platform Rating", String.format(Locale.US, "%d (Top %.1f%%)", rating, 4.0 + (h % 8))),
                    new DetailItem("Activity Cadence", streak + " Day Streak")
            );
        }

        return new CustomPlatformEntryDto(
                id != null && !id.isBlank() ? id : "plat_" + hashString(name + url),
                name,
                url,
                handle,
                score,
                details
        );
    }

    public static String extractHandleFromUrl(String url, String fallback) {
        if (url == null || url.isBlank()) return fallback != null ? fallback : "developer";
        String clean = url.trim().replaceAll("/+$", "");
        String noProto = clean.replaceFirst("(?i)^https?://(www\\.)?", "");
        String[] parts = noProto.split("/");
        List<String> nonEmpty = new ArrayList<>();
        for (String part : parts) {
            if (!part.isBlank()) nonEmpty.add(part);
        }
        if (nonEmpty.isEmpty()) return fallback != null ? fallback : "developer";
        String last = nonEmpty.get(nonEmpty.size() - 1).replaceFirst("^@", "");
        return last.isBlank() ? (fallback != null ? fallback : "developer") : last;
    }

    private String extractGithubHandle(String raw) {
        if (raw == null || raw.isBlank()) return "rahul-sharma";
        String s = raw.trim()
                .replaceFirst("(?i)^https?://(www\\.)?", "")
                .replaceFirst("(?i)github\\.com/?", "")
                .replaceFirst("/.*$", "");
        return s.isBlank() ? "rahul-sharma" : s;
    }

    private String extractRepoName(String raw) {
        if (raw == null || raw.isBlank()) return "microservice-orders";
        String s = raw.trim()
                .replaceFirst("(?i)^https?://(www\\.)?", "")
                .replaceFirst("(?i)github\\.com/[^/]+/?", "")
                .replaceFirst("/.*$", "");
        return s.isBlank() ? "microservice-orders" : s;
    }

    private String extractLeetcodeHandle(String raw) {
        if (raw == null || raw.isBlank()) return "rahul_sharma";
        String s = raw.trim()
                .replaceFirst("(?i)^https?://(www\\.)?", "")
                .replaceFirst("(?i)leetcode\\.com/(u/)?", "")
                .replaceFirst("/.*$", "");
        return s.isBlank() ? "rahul_sharma" : s;
    }

    private String extractHackerrankHandle(String raw) {
        if (raw == null || raw.isBlank()) return "rahul_sharma";
        String s = raw.trim()
                .replaceFirst("(?i)^https?://(www\\.)?", "")
                .replaceFirst("(?i)hackerrank\\.com/(profile/)?", "")
                .replaceFirst("/.*$", "");
        return s.isBlank() ? "rahul_sharma" : s;
    }

    public static int hashString(String str) {
        int hash = 0;
        String s = str != null ? str : "";
        for (int i = 0; i < s.length(); i++) {
            hash = ((hash << 5) - hash) + s.charAt(i);
        }
        return Math.abs(hash == Integer.MIN_VALUE ? 0 : hash);
    }
}
