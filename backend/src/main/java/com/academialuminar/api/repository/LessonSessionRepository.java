package com.academialuminar.api.repository;

import com.academialuminar.api.model.LessonSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonSessionRepository extends JpaRepository<LessonSession, Long> {
    List<LessonSession> findByTutorUserIdOrderByLessonDateDesc(Long tutorUserId);
}
