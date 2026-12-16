package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.*;
import com.academialuminar.api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository payments;
    private final EnrollmentRequestRepository requests;
    private final ChildRepository children;
    private final UserRepository users;

    public PaymentService(
            PaymentRepository payments,
            EnrollmentRequestRepository requests,
            ChildRepository children,
            UserRepository users
    ) {
        this.payments = payments;
        this.requests = requests;
        this.children = children;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<PaymentDto> list(Long parentId, String status, String month) {
        List<Payment> base = parentId != null
                ? payments.findByParentIdOrderByIdDesc(parentId)
                : payments.findAllByOrderByIdDesc();
        return base.stream()
                .filter(p -> status == null || status.isBlank() || status.equals("all") || status.equals(p.getStatus()))
                .filter(p -> month == null || month.isBlank() || month.equals(p.getPaymentMonth()))
                .map(PaymentDto::from)
                .toList();
    }

    @Transactional
    public PaymentDto submit(PaymentSubmitReq req) {
        User parent = users.findById(req.parentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parent not found"));
        EnrollmentRequest enrollment = req.requestId() != null
                ? requests.findById(req.requestId()).orElse(null)
                : null;
        Child child = req.childId() != null
                ? children.findById(req.childId()).orElse(null)
                : (enrollment != null ? enrollment.getChild() : null);

        BigDecimal expected = req.paidAmount();
        if (enrollment != null) {
            Plan plan = enrollment.getPlan();
            expected = "enrollment".equals(req.type()) ? plan.getEnrollmentFee() : plan.getMonthlyFee();
        }

        Payment p = new Payment();
        p.setRequest(enrollment);
        p.setChild(child);
        p.setParent(parent);
        p.setType(req.type());
        p.setExpectedAmount(expected);
        p.setPaidAmount(req.paidAmount());
        p.setPaymentMonth(req.month());
        p.setRefCode(req.ref() != null ? req.ref().trim() : "");
        p.setProofName(req.proof().name());
        p.setProofType(req.proof().type());
        p.setProofData(req.proof().dataUrl());
        p.setStatus("submitted");
        p.setSubmittedAt(Instant.now());

        return PaymentDto.from(payments.save(p));
    }

    @Transactional
    public PaymentDto updateSubmission(Long id, PaymentSubmitReq req) {
        Payment p = payments.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        p.setPaidAmount(req.paidAmount());
        p.setPaymentMonth(req.month());
        p.setRefCode(req.ref() != null ? req.ref().trim() : "");
        p.setProofName(req.proof().name());
        p.setProofType(req.proof().type());
        p.setProofData(req.proof().dataUrl());
        p.setStatus("submitted");
        p.setRejectionReason("");
        p.setSubmittedAt(Instant.now());
        return PaymentDto.from(payments.save(p));
    }

    @Transactional
    public PaymentDto approve(Long id) {
        Payment p = payments.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        p.setStatus("paid");
        p.setRejectionReason("");
        p.setReviewedAt(Instant.now());
        if ("enrollment".equals(p.getType()) && p.getRequest() != null) {
            EnrollmentRequest req = p.getRequest();
            req.setStatus("active");
            requests.save(req);
        }
        return PaymentDto.from(payments.save(p));
    }

    @Transactional
    public PaymentDto reject(Long id, PaymentRejectReq body) {
        Payment p = payments.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        p.setStatus("rejected");
        p.setRejectionReason(body.reason().trim());
        p.setReviewedAt(Instant.now());
        return PaymentDto.from(payments.save(p));
    }

    @Transactional
    public void delete(Long id) {
        if (!payments.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found");
        }
        payments.deleteById(id);
    }
}
