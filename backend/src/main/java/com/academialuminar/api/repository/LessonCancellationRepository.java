package com.academialuminar.api.repository;

import com.academialuminar.api.model.LessonCancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface LessonCancellationRepository extends JpaRepository<LessonCancellation, Long> {
    List<LessonCancellation> findByTutorUserIdOrderByCreatedAtDesc(Long tutorUserId);
    List<LessonCancellation> findByParentIdOrderByCreatedAtDesc(Long parentId);
    void deleteByRequestIdAndLessonDate(Long requestId, LocalDate lessonDate);
}
