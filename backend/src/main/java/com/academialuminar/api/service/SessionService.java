package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.EnrollmentRequest;
import com.academialuminar.api.model.LessonSession;
import com.academialuminar.api.model.TutorProfile;
import com.academialuminar.api.repository.EnrollmentRequestRepository;
import com.academialuminar.api.repository.LessonSessionRepository;
import com.academialuminar.api.repository.TutorProfileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class SessionService {

    private final LessonSessionRepository sessions;
    private final EnrollmentRequestRepository requests;
    private final TutorProfileRepository tutors;

    public SessionService(
            LessonSessionRepository sessions,
            EnrollmentRequestRepository requests,
            TutorProfileRepository tutors
    ) {
        this.sessions = sessions;
        this.requests = requests;
        this.tutors = tutors;
    }

    @Transactional(readOnly = true)
    public List<SessionDto> list(Long tutorId) {
        List<LessonSession> items = tutorId != null
                ? sessions.findByTutorUserIdOrderByLessonDateDesc(tutorId)
                : sessions.findAll();
        return items.stream().map(SessionDto::from).toList();
    }

    @Transactional
    public SessionDto create(SessionReq req) {
        EnrollmentRequest enrollment = requests.findById(req.requestId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        TutorProfile tutor = tutors.findByUserId(req.tutorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tutor not found"));

        LessonSession s = new LessonSession();
        s.setRequest(enrollment);
        s.setTutor(tutor);
        s.setLessonDate(LocalDate.parse(req.date()));
        s.setNote(req.note().trim());
        return SessionDto.from(sessions.save(s));
    }

    @Transactional
    public void delete(Long id) {
        if (!sessions.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found");
        }
        sessions.deleteById(id);
    }
}
