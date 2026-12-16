package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.EnrollmentRequest;
import com.academialuminar.api.model.LessonCancellation;
import com.academialuminar.api.model.TutorProfile;
import com.academialuminar.api.repository.EnrollmentRequestRepository;
import com.academialuminar.api.repository.LessonCancellationRepository;
import com.academialuminar.api.repository.TutorProfileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class CancellationService {

    private final LessonCancellationRepository cancellations;
    private final EnrollmentRequestRepository requests;
    private final TutorProfileRepository tutors;

    public CancellationService(
            LessonCancellationRepository cancellations,
            EnrollmentRequestRepository requests,
            TutorProfileRepository tutors
    ) {
        this.cancellations = cancellations;
        this.requests = requests;
        this.tutors = tutors;
    }

    @Transactional(readOnly = true)
    public List<CancellationDto> list(Long tutorId, Long parentId) {
        List<LessonCancellation> items = tutorId != null
                ? cancellations.findByTutorUserIdOrderByCreatedAtDesc(tutorId)
                : parentId != null ? cancellations.findByParentIdOrderByCreatedAtDesc(parentId) : cancellations.findAll();
        return items.stream().map(CancellationDto::from).toList();
    }

    @Transactional
    public CancellationDto create(CancellationReq req) {
        EnrollmentRequest enrollment = requests.findById(req.requestId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        TutorProfile tutor = tutors.findByUserId(req.tutorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tutor not found"));
        LocalDate date = LocalDate.parse(req.date());

        cancellations.deleteByRequestIdAndLessonDate(enrollment.getId(), date);

        LessonCancellation c = new LessonCancellation();
        c.setRequest(enrollment);
        c.setTutor(tutor);
        c.setParent(enrollment.getParent());
        c.setChild(enrollment.getChild());
        c.setLessonDate(date);
        c.setLessonTime(enrollment.getStartTime());
        c.setAddress(enrollment.getAddress());
        c.setReason(req.reason().trim());

        return CancellationDto.from(cancellations.save(c));
    }

    @Transactional
    public void restore(Long requestId, String date) {
        cancellations.deleteByRequestIdAndLessonDate(requestId, LocalDate.parse(date));
    }

    @Transactional
    public void deleteById(Long id) {
        if (!cancellations.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cancellation not found");
        }
        cancellations.deleteById(id);
    }
}
