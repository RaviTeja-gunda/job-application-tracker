package com.jobtracker.backend.service;

import com.jobtracker.backend.dto.JobApplicationDto;
import com.jobtracker.backend.entity.JobApplication;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.entity.User;
import com.jobtracker.backend.repository.JobApplicationRepository;
import com.jobtracker.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository repository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private JobApplicationService service;

    private User currentUser;

    @BeforeEach
    void setUp() {
        currentUser = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@example.com")
                .password("encoded")
                .build();

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("alice@example.com", null));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getApplications_returnsPagedDtosForCurrentUser() {
        Pageable pageable = PageRequest.of(0, 10);
        JobApplication entity = JobApplication.builder()
                .id(10L)
                .companyName("Acme Corp")
                .role("Backend Engineer")
                .location("Remote")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 1))
                .notes("Referred by friend")
                .user(currentUser)
                .build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByFilters(currentUser, JobApplicationStatus.APPLIED, "Acme", pageable))
                .thenReturn(new PageImpl<>(List.of(entity), pageable, 1));

        Page<JobApplicationDto> result = service.getApplications(JobApplicationStatus.APPLIED, "Acme", pageable);

        assertThat(result.getTotalElements()).isEqualTo(1);
        JobApplicationDto dto = result.getContent().get(0);
        assertThat(dto.getId()).isEqualTo(10L);
        assertThat(dto.getCompanyName()).isEqualTo("Acme Corp");
        assertThat(dto.getStatus()).isEqualTo(JobApplicationStatus.APPLIED);
    }

    @Test
    void getApplications_userNotFound_throwsRuntimeException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getApplications(null, null, PageRequest.of(0, 10)))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");
    }

    @Test
    void getApplicationById_foundForUser_returnsDto() {
        JobApplication entity = JobApplication.builder()
                .id(5L)
                .companyName("Globex")
                .role("Java Developer")
                .status(JobApplicationStatus.INTERVIEW)
                .appliedDate(LocalDate.of(2026, 11, 20))
                .user(currentUser)
                .build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(5L, currentUser)).thenReturn(Optional.of(entity));

        JobApplicationDto result = service.getApplicationById(5L);

        assertThat(result.getId()).isEqualTo(5L);
        assertThat(result.getCompanyName()).isEqualTo("Globex");
        assertThat(result.getStatus()).isEqualTo(JobApplicationStatus.INTERVIEW);
    }

    @Test
    void getApplicationById_notFoundOrOtherUser_throwsRuntimeException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(99L, currentUser)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getApplicationById(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Job Application not found or access denied");
    }

    @Test
    void createApplication_savesEntityLinkedToCurrentUser() {
        JobApplicationDto input = JobApplicationDto.builder()
                .companyName("Initech")
                .role("Full Stack Engineer")
                .location("Austin")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 5))
                .notes("Applied via portal")
                .build();

        JobApplication saved = JobApplication.builder()
                .id(15L)
                .companyName("Initech")
                .role("Full Stack Engineer")
                .location("Austin")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 12, 5))
                .notes("Applied via portal")
                .user(currentUser)
                .build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.save(any(JobApplication.class))).thenReturn(saved);

        JobApplicationDto result = service.createApplication(input);

        ArgumentCaptor<JobApplication> captor = ArgumentCaptor.forClass(JobApplication.class);
        verify(repository).save(captor.capture());
        assertThat(captor.getValue().getUser()).isEqualTo(currentUser);
        assertThat(result.getId()).isEqualTo(15L);
        assertThat(result.getCompanyName()).isEqualTo("Initech");
    }

    @Test
    void updateApplication_existingRecord_updatesAllMutableFields() {
        JobApplication existing = JobApplication.builder()
                .id(7L)
                .companyName("Old Co")
                .role("Junior Dev")
                .location("NYC")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 10, 1))
                .notes("Initial")
                .user(currentUser)
                .build();

        JobApplicationDto updateDto = JobApplicationDto.builder()
                .companyName("New Co")
                .role("Senior Dev")
                .location("Remote")
                .status(JobApplicationStatus.OFFER)
                .appliedDate(LocalDate.of(2026, 10, 15))
                .notes("Got offer")
                .build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(7L, currentUser)).thenReturn(Optional.of(existing));
        when(repository.save(existing)).thenReturn(existing);

        JobApplicationDto result = service.updateApplication(7L, updateDto);

        assertThat(result.getCompanyName()).isEqualTo("New Co");
        assertThat(result.getRole()).isEqualTo("Senior Dev");
        assertThat(result.getLocation()).isEqualTo("Remote");
        assertThat(result.getStatus()).isEqualTo(JobApplicationStatus.OFFER);
        assertThat(result.getAppliedDate()).isEqualTo(LocalDate.of(2026, 10, 15));
        assertThat(result.getNotes()).isEqualTo("Got offer");
        verify(repository).save(existing);
    }

    @Test
    void updateApplication_notFound_throwsRuntimeException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(77L, currentUser)).thenReturn(Optional.empty());

        JobApplicationDto dto = JobApplicationDto.builder()
                .companyName("Co")
                .role("Dev")
                .status(JobApplicationStatus.APPLIED)
                .appliedDate(LocalDate.now())
                .build();

        assertThatThrownBy(() -> service.updateApplication(77L, dto))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Job Application not found or access denied");
        verify(repository, never()).save(any());
    }

    @Test
    void deleteApplication_existingRecord_deletesEntity() {
        JobApplication existing = JobApplication.builder().id(8L).user(currentUser).build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(8L, currentUser)).thenReturn(Optional.of(existing));

        service.deleteApplication(8L);

        verify(repository).delete(existing);
    }

    @Test
    void deleteApplication_notFound_throwsRuntimeException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(currentUser));
        when(repository.findByIdAndUser(88L, currentUser)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.deleteApplication(88L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Job Application not found or access denied");
        verify(repository, never()).delete(any());
    }
}
