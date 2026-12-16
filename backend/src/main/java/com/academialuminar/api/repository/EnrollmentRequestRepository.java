package com.academialuminar.api.repository;

import com.academialuminar.api.model.EnrollmentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnrollmentRequestRepository extends JpaRepository<EnrollmentRequest, Long> {
    List<EnrollmentRequest> findByParentId(Long parentId);
    List<EnrollmentRequest> findByTutorUserId(Long tutorUserId);
    boolean existsByChildIdAndPlanId(Long childId, String planId);
}
