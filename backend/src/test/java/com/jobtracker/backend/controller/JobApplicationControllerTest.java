package com.jobtracker.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobtracker.backend.config.SecurityConfig;
import com.jobtracker.backend.dto.JobApplicationDto;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.security.JwtAuthenticationFilter;
import com.jobtracker.backend.security.JwtUtil;
import com.jobtracker.backend.security.UserDetailsServiceImpl;
import com.jobtracker.backend.service.JobApplicationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(JobApplicationController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class JobApplicationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private JobApplicationService service;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void getApplications_unauthenticated_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/applications"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void getApplications_authenticated_returnsPage() throws Exception {
        JobApplicationDto dto = JobApplicationDto.builder()
                .id(1L)
                .companyName("Acme Corp")
                .role("Backend Engineer")
                .location("Remote")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 1))
                .build();

        Page<JobApplicationDto> page = new PageImpl<>(List.of(dto), PageRequest.of(0, 10), 1);
        when(service.getApplications(eq(JobApplicationStatus.APPLIED), eq("Acme"), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/applications")
                        .param("status", "APPLIED")
                        .param("company", "Acme")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].companyName").value("Acme Corp"))
                .andExpect(jsonPath("$.content[0].status").value("APPLIED"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void getApplicationById_found_returnsDto() throws Exception {
        JobApplicationDto dto = JobApplicationDto.builder()
                .id(5L)
                .companyName("Globex")
                .role("Developer")
                .status(JobApplicationStatus.INTERVIEW)
                .appliedDate(LocalDate.of(2026, 11, 20))
                .build();

        when(service.getApplicationById(5L)).thenReturn(dto);

        mockMvc.perform(get("/api/applications/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.companyName").value("Globex"));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void getApplicationById_notFound_returnsBadRequest() throws Exception {
        when(service.getApplicationById(99L))
                .thenThrow(new RuntimeException("Job Application not found or access denied"));

        mockMvc.perform(get("/api/applications/99"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Job Application not found or access denied"));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void createApplication_validPayload_returnsCreated() throws Exception {
        JobApplicationDto input = JobApplicationDto.builder()
                .companyName("Initech")
                .role("Java Developer")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 5))
                .build();

        JobApplicationDto created = JobApplicationDto.builder()
                .id(10L)
                .companyName("Initech")
                .role("Java Developer")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 5))
                .build();

        when(service.createApplication(any(JobApplicationDto.class))).thenReturn(created);

        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.companyName").value("Initech"));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void createApplication_missingRequiredFields_returnsBadRequest() throws Exception {
        JobApplicationDto invalid = new JobApplicationDto();

        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.companyName").value("Company Name is required"))
                .andExpect(jsonPath("$.role").value("Role is required"))
                .andExpect(jsonPath("$.status").value("Status is required"))
                .andExpect(jsonPath("$.appliedDate").value("Applied Date is required"));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void updateApplication_validPayload_returnsOk() throws Exception {
        JobApplicationDto updateDto = JobApplicationDto.builder()
                .companyName("Initech")
                .role("Senior Developer")
                .status(JobApplicationStatus.OFFER)
                .appliedDate(LocalDate.of(2026, 12, 5))
                .build();

        when(service.updateApplication(eq(10L), any(JobApplicationDto.class))).thenReturn(updateDto);

        mockMvc.perform(put("/api/applications/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("Senior Developer"))
                .andExpect(jsonPath("$.status").value("OFFER"));
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void deleteApplication_returnsNoContent() throws Exception {
        doNothing().when(service).deleteApplication(10L);

        mockMvc.perform(delete("/api/applications/10"))
                .andExpect(status().isNoContent());
    }
}
