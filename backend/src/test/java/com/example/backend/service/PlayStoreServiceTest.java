package com.example.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class PlayStoreServiceTest {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private final PlayStoreService playStoreService = new PlayStoreService();

    @Test
    void buildJsonArgsEscapesSpecialCharacters() throws Exception {
        String args = playStoreService.buildJsonArgs("search", Map.of(
            "term", "notes \"and\" tasks",
            "num", 20
        ));

        JsonNode jsonNode = OBJECT_MAPPER.readTree(args);

        assertThat(jsonNode.path("action").asText()).isEqualTo("search");
        assertThat(jsonNode.path("term").asText()).isEqualTo("notes \"and\" tasks");
        assertThat(jsonNode.path("num").asInt()).isEqualTo(20);
    }

    @Test
    void buildErrorResponseAlwaysReturnsValidJson() throws Exception {
        String response = playStoreService.buildErrorResponse("Scraper failed unexpectedly");

        JsonNode jsonNode = OBJECT_MAPPER.readTree(response);

        assertThat(jsonNode.path("success").asBoolean()).isFalse();
        assertThat(jsonNode.path("error").asText()).isEqualTo("Scraper failed unexpectedly");
    }
}
