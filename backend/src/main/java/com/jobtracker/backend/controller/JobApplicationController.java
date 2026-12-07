package com.jobtracker.backend.controller;

import com.jobtracker.backend.dto.JobApplicationDto;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.service.JobApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class JobApplicationController {

    private final JobApplicationService service;

    @GetMapping
    public ResponseEntity<Page<JobApplicationDto>> getApplications(
            @RequestParam(required = false) JobApplicationStatus status,
            @RequestParam(required = false) String company,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "appliedDate,desc") String[] sort) {

        Sort.Direction direction = Sort.Direction.DESC;
        String property = "appliedDate";

        if (sort.length > 0) {
            property = sort[0];
        }
        if (sort.length > 1 && sort[1].equalsIgnoreCase("asc")) {
            direction = Sort.Direction.ASC;
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        return ResponseEntity.ok(service.getApplications(status, company, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobApplicationDto> getApplicationById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getApplicationById(id));
    }

    @PostMapping
    public ResponseEntity<JobApplicationDto> createApplication(@Valid @RequestBody JobApplicationDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createApplication(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplicationDto> updateApplication(@PathVariable Long id, @Valid @RequestBody JobApplicationDto dto) {
        return ResponseEntity.ok(service.updateApplication(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable Long id) {
        service.deleteApplication(id);
        return ResponseEntity.noContent().build();
    }
}
