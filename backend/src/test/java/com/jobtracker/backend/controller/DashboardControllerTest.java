package com.jobtracker.backend.controller;

import com.jobtracker.backend.config.SecurityConfig;
import com.jobtracker.backend.dto.DashboardSummaryDto;
import com.jobtracker.backend.security.JwtAuthenticationFilter;
import com.jobtracker.backend.security.JwtUtil;
import com.jobtracker.backend.security.UserDetailsServiceImpl;
import com.jobtracker.backend.service.DashboardService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DashboardController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class DashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DashboardService dashboardService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void getSummary_unauthenticated_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void getSummary_authenticated_returnsSummaryDto() throws Exception {
        DashboardSummaryDto summary = DashboardSummaryDto.builder()
                .totalApplications(4L)
                .statusCounts(Map.of(
                        "APPLIED", 2L,
                        "INTERVIEW", 1L,
                        "REJECTED", 1L,
                        "OFFER", 0L
                ))
                .build();

        when(dashboardService.getSummary()).thenReturn(summary);

        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(4))
                .andExpect(jsonPath("$.statusCounts.APPLIED").value(2))
                .andExpect(jsonPath("$.statusCounts.INTERVIEW").value(1))
                .andExpect(jsonPath("$.statusCounts.REJECTED").value(1))
                .andExpect(jsonPath("$.statusCounts.OFFER").value(0));
    }
}
