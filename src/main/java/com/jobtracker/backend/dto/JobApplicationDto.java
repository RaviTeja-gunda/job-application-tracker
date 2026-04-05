package com.jobtracker.backend.dto;

import com.jobtracker.backend.entity.JobApplication;
import com.jobtracker.backend.entity.JobApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationDto {
    private Long id;

    @NotBlank(message = "Company Name is required")
    private String companyName;

    @NotBlank(message = "Role is required")
    private String role;

    private String location;

    @NotNull(message = "Status is required")
    private JobApplicationStatus status;

    @NotNull(message = "Applied Date is required")
    private LocalDate appliedDate;

    private String notes;

    public static JobApplicationDto fromEntity(JobApplication entity) {
        return JobApplicationDto.builder()
                .id(entity.getId())
                .companyName(entity.getCompanyName())
                .role(entity.getRole())
                .location(entity.getLocation())
                .status(entity.getStatus())
                .appliedDate(entity.getAppliedDate())
                .notes(entity.getNotes())
                .build();
    }
}
