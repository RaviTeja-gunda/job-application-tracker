package com.jobtracker.backend.repository;

import com.jobtracker.backend.entity.JobApplication;
import com.jobtracker.backend.entity.JobApplicationStatus;
import com.jobtracker.backend.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    Optional<JobApplication> findByIdAndUser(Long id, User user);

    @Query("SELECT j FROM JobApplication j WHERE j.user = :user " +
           "AND (:status IS NULL OR j.status = :status) " +
           "AND (:company IS NULL OR LOWER(j.companyName) LIKE LOWER(CONCAT('%', :company, '%')))")
    Page<JobApplication> findByFilters(@Param("user") User user, 
                                       @Param("status") JobApplicationStatus status, 
                                       @Param("company") String company, 
                                       Pageable pageable);

    long countByUser(User user);

    @Query("SELECT j.status as status, COUNT(j) as count FROM JobApplication j WHERE j.user = :user GROUP BY j.status")
    List<Map<String, Object>> countByStatusAndUser(@Param("user") User user);
}
