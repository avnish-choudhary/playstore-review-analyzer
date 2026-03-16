package com.example.backend.controller;

import com.example.backend.service.PlayStoreService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ApiController.class)
class ApiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PlayStoreService playStoreService;

    @Test
    void returnsOkForSuccessfulScraperResponse() throws Exception {
        given(playStoreService.getTopApps(eq(50))).willReturn("{\"success\":true,\"data\":[]}");

        mockMvc.perform(get("/api/apps/top").param("num", "50"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }

    @Test
    void returnsBadGatewayForFailedScraperResponse() throws Exception {
        given(playStoreService.getTopApps(eq(50))).willReturn("{\"success\":false,\"error\":\"upstream failed\"}");

        mockMvc.perform(get("/api/apps/top").param("num", "50"))
            .andExpect(status().isBadGateway())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }
}
