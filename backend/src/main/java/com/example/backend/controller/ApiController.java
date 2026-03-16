package com.example.backend.controller;

import com.example.backend.service.PlayStoreService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/apps")
@CrossOrigin(origins = "*")
public class ApiController {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    @Autowired
    private PlayStoreService playStoreService;

    @GetMapping(value = "/search", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> searchApps(@RequestParam String term, @RequestParam(defaultValue = "50") int num) {
        String result = playStoreService.searchApps(term, num);
        return jsonResponse(result);
    }

    @GetMapping(value = "/top", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getTopApps(@RequestParam(defaultValue = "50") int num) {
        String result = playStoreService.getTopApps(num);
        return jsonResponse(result);
    }

    @GetMapping(value = "/{appId}/reviews", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getAppReviews(@PathVariable String appId, @RequestParam(defaultValue = "100") int num) {
        String result = playStoreService.getAppReviews(appId, num);
        return jsonResponse(result);
    }

    @GetMapping(value = "/{appId}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getAppDetails(@PathVariable String appId) {
        String result = playStoreService.getAppDetails(appId);
        return jsonResponse(result);
    }

    private ResponseEntity<String> jsonResponse(String body) {
        return ResponseEntity
            .status(isSuccess(body) ? HttpStatus.OK : HttpStatus.BAD_GATEWAY)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body);
    }

    private boolean isSuccess(String body) {
        try {
            JsonNode jsonNode = OBJECT_MAPPER.readTree(body);
            return jsonNode.path("success").asBoolean(false);
        } catch (Exception ignored) {
            return false;
        }
    }
}
