package com.jobtracker.backend.service;

import com.jobtracker.backend.dto.JobApplicationDto;
import com.jobtracker.backend.entity.JobApplication;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.entity.User;
import com.jobtracker.backend.repository.JobApplicationRepository;
import com.jobtracker.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JobApplicationService {

    private final JobApplicationRepository repository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public Page<JobApplicationDto> getApplications(JobApplicationStatus status, String companyName, Pageable pageable) {
        User user = getCurrentUser();
        return repository.findByFilters(user, status, companyName, pageable)
                .map(JobApplicationDto::fromEntity);
    }

    public JobApplicationDto getApplicationById(Long id) {
        User user = getCurrentUser();
        JobApplication application = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job Application not found or access denied"));
        return JobApplicationDto.fromEntity(application);
    }

    public JobApplicationDto createApplication(JobApplicationDto dto) {
        User user = getCurrentUser();
        JobApplication application = JobApplication.builder()
                .companyName(dto.getCompanyName())
                .role(dto.getRole())
                .location(dto.getLocation())
                .status(dto.getStatus())
                .appliedDate(dto.getAppliedDate())
                .notes(dto.getNotes())
                .user(user)
                .build();

        return JobApplicationDto.fromEntity(repository.save(application));
    }

    public JobApplicationDto updateApplication(Long id, JobApplicationDto dto) {
        User user = getCurrentUser();
        JobApplication application = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job Application not found or access denied"));

        application.setCompanyName(dto.getCompanyName());
        application.setRole(dto.getRole());
        application.setLocation(dto.getLocation());
        application.setStatus(dto.getStatus());
        application.setAppliedDate(dto.getAppliedDate());
        application.setNotes(dto.getNotes());

        return JobApplicationDto.fromEntity(repository.save(application));
    }

    public void deleteApplication(Long id) {
        User user = getCurrentUser();
        JobApplication application = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job Application not found or access denied"));
        repository.delete(application);
    }
}
