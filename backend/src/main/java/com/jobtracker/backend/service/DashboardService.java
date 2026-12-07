package com.jobtracker.backend.service;

import com.jobtracker.backend.dto.DashboardSummaryDto;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.entity.User;
import com.jobtracker.backend.repository.JobApplicationRepository;
import com.jobtracker.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public DashboardSummaryDto getSummary() {
        User user = getCurrentUser();
        long total = applicationRepository.countByUser(user);
        
        List<Map<String, Object>> counts = applicationRepository.countByStatusAndUser(user);
        Map<String, Long> statusMap = new HashMap<>();
        
        for (JobApplicationStatus status : JobApplicationStatus.values()) {
            statusMap.put(status.name(), 0L);
        }

        for (Map<String, Object> map : counts) {
            JobApplicationStatus status = (JobApplicationStatus) map.get("status");
            Long count = ((Number) map.get("count")).longValue();
            statusMap.put(status.name(), count);
        }

        return DashboardSummaryDto.builder()
                .totalApplications(total)
                .statusCounts(statusMap)
                .build();
    }
}
