package com.example.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.nio.file.Paths;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class PlayStoreService {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private String runNodeScraper(String jsonArgs) {
        try {
            String scraperPath = Paths.get("scraper", "index.js").toAbsolutePath().toString();

            ProcessBuilder builder = new ProcessBuilder("node", scraperPath, jsonArgs);
            builder.redirectErrorStream(true);
            Process process = builder.start();

            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();

            int exitCode = process.waitFor();
            if (!output.isEmpty()) {
                return output;
            }

            return buildErrorResponse(
                exitCode == 0
                    ? "Node scraper returned an empty response"
                    : "Node scraper failed with exit code " + exitCode
            );
        } catch (Exception e) {
            e.printStackTrace();
            return buildErrorResponse(e.getMessage());
        }
    }

    public String searchApps(String term, int num) {
        return runNodeScraper(buildJsonArgs("search", Map.of(
            "term", term,
            "num", num
        )));
    }

    public String getTopApps(int num) {
        return runNodeScraper(buildJsonArgs("top", Map.of("num", num)));
    }

    public String getAppReviews(String appId, int num) {
        return runNodeScraper(buildJsonArgs("reviews", Map.of(
            "appId", appId,
            "num", num
        )));
    }

    public String getAppDetails(String appId) {
        return runNodeScraper(buildJsonArgs("appDetails", Map.of("appId", appId)));
    }

    String buildJsonArgs(String action, Map<String, Object> payload) {
        Map<String, Object> request = new LinkedHashMap<>();
        request.put("action", action);
        request.putAll(payload);

        try {
            return OBJECT_MAPPER.writeValueAsString(request);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Failed to serialize scraper arguments", e);
        }
    }

    String buildErrorResponse(String message) {
        try {
            return OBJECT_MAPPER.writeValueAsString(Map.of(
                "success", false,
                "error", message == null ? "Unknown backend error" : message
            ));
        } catch (JsonProcessingException e) {
            return "{\"success\":false,\"error\":\"Unknown backend error\"}";
        }
    }
}
