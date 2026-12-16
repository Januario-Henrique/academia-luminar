package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.*;
import com.academialuminar.api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.YearMonth;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class EnrollmentRequestService {

    private final EnrollmentRequestRepository requests;
    private final ChildRepository children;
    private final UserRepository users;
    private final PlanRepository plans;
    private final SubjectRepository subjects;
    private final TutorProfileRepository tutors;
    private final PaymentRepository payments;

    public EnrollmentRequestService(
            EnrollmentRequestRepository requests,
            ChildRepository children,
            UserRepository users,
            PlanRepository plans,
            SubjectRepository subjects,
            TutorProfileRepository tutors,
            PaymentRepository payments
    ) {
        this.requests = requests;
        this.children = children;
        this.users = users;
        this.plans = plans;
        this.subjects = subjects;
        this.tutors = tutors;
        this.payments = payments;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> list(Long parentId, Long tutorId) {
        List<EnrollmentRequest> items = parentId != null
                ? requests.findByParentId(parentId)
                : tutorId != null ? requests.findByTutorUserId(tutorId) : requests.findAll();
        return items.stream().map(EnrollmentDto::from).toList();
    }

    @Transactional
    public EnrollmentDto create(EnrollmentReq req) {
        if (requests.existsByChildIdAndPlanId(req.childId(), req.planId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "err.dup");
        }
        Child child = children.findById(req.childId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Child not found"));
        User parent = users.findById(req.parentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parent not found"));
        Plan plan = plans.findById(req.planId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Plan not found"));

        List<String> subjectIds = req.subjects() == null ? List.of() : req.subjects();
        if (plan.getMinSubjects() > 0 && subjectIds.size() < plan.getMinSubjects()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "err.subjects");
        }

        Set<Subject> chosenSubjects = plan.getMinSubjects() > 0
                ? new HashSet<>(subjects.findAllById(subjectIds))
                : Set.of();

        EnrollmentRequest entity = new EnrollmentRequest();
        entity.setChild(child);
        entity.setParent(parent);
        entity.setPlan(plan);
        entity.setDaysCsv(String.join(",", req.days()));
        entity.setStartTime(req.time());
        entity.setAddress(req.address().trim());
        entity.setStatus("pending");
        entity.setSubjects(chosenSubjects);

        return EnrollmentDto.from(requests.save(entity));
    }

    @Transactional
    public EnrollmentDto update(Long id, EnrollmentUpdateReq req) {
        EnrollmentRequest entity = requests.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        if (!"pending".equals(entity.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests can be edited");
        }
        Plan plan = entity.getPlan();
        List<String> subjectIds = req.subjects() == null ? List.of() : req.subjects();
        if (plan.getMinSubjects() > 0 && subjectIds.size() < plan.getMinSubjects()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "err.subjects");
        }
        entity.setDaysCsv(String.join(",", req.days()));
        entity.setStartTime(req.time());
        entity.setAddress(req.address().trim());
        if (plan.getMinSubjects() > 0) {
            entity.setSubjects(new HashSet<>(subjects.findAllById(subjectIds)));
        }
        return EnrollmentDto.from(requests.save(entity));
    }

    @Transactional
    public EnrollmentDto approve(Long id, ApproveReq req) {
        EnrollmentRequest entity = requests.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        TutorProfile tutor = tutors.findByUserId(req.tutorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tutor not found"));

        entity.setTutor(tutor);
        entity.setStatus("approved");
        EnrollmentRequest saved = requests.save(entity);

        Plan plan = saved.getPlan();
        Payment enrollFee = new Payment();
        enrollFee.setRequest(saved);
        enrollFee.setChild(saved.getChild());
        enrollFee.setParent(saved.getParent());
        enrollFee.setType("enrollment");
        enrollFee.setExpectedAmount(plan.getEnrollmentFee());
        enrollFee.setStatus("due");

        Payment monthlyFee = new Payment();
        monthlyFee.setRequest(saved);
        monthlyFee.setChild(saved.getChild());
        monthlyFee.setParent(saved.getParent());
        monthlyFee.setType("monthly");
        monthlyFee.setExpectedAmount(plan.getMonthlyFee());
        monthlyFee.setPaymentMonth(YearMonth.now().toString());
        monthlyFee.setStatus("due");

        payments.saveAll(List.of(enrollFee, monthlyFee));
        return EnrollmentDto.from(saved);
    }

    @Transactional
    public void delete(Long id) {
        EnrollmentRequest entity = requests.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        if (!"pending".equals(entity.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests can be deleted");
        }
        requests.delete(entity);
    }
}
