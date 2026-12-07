package com.jobtracker.backend.service;

import com.jobtracker.backend.dto.DashboardSummaryDto;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.entity.User;
import com.jobtracker.backend.repository.JobApplicationRepository;
import com.jobtracker.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private JobApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private DashboardService dashboardService;

    private User currentUser;

    @BeforeEach
    void setUp() {
        currentUser = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@example.com")
                .build();

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("alice@example.com", null));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getSummary_populatesPresentStatusesAndDefaultsMissingToZero() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(applicationRepository.countByUser(currentUser)).thenReturn(5L);
        when(applicationRepository.countByStatusAndUser(currentUser)).thenReturn(List.of(
                Map.of("status", JobApplicationStatus.APPLIED, "count", 3L),
                Map.of("status", JobApplicationStatus.INTERVIEW, "count", 2L)
        ));

        DashboardSummaryDto summary = dashboardService.getSummary();

        assertThat(summary.getTotalApplications()).isEqualTo(5L);
        assertThat(summary.getStatusCounts())
                .containsEntry("APPLIED", 3L)
                .containsEntry("INTERVIEW", 2L)
                .containsEntry("REJECTED", 0L)
                .containsEntry("OFFER", 0L);
    }

    @Test
    void getSummary_noApplications_returnsAllZeroCounts() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(applicationRepository.countByUser(currentUser)).thenReturn(0L);
        when(applicationRepository.countByStatusAndUser(currentUser)).thenReturn(Collections.emptyList());

        DashboardSummaryDto summary = dashboardService.getSummary();

        assertThat(summary.getTotalApplications()).isZero();
        assertThat(summary.getStatusCounts()).hasSize(JobApplicationStatus.values().length);
        assertThat(summary.getStatusCounts().values()).containsOnly(0L);
    }

    @Test
    void getSummary_userNotFound_throwsRuntimeException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> dashboardService.getSummary())
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");
    }
}
