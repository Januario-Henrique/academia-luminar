package com.academialuminar.api.dto;

import com.academialuminar.api.model.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

public final class ApiDtos {

    private ApiDtos() {}

    public record LoginReq(@NotBlank @Email String email, @NotBlank String password) {}

    public record RegisterReq(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank String phone,
            @NotBlank @Size(min = 6) String password
    ) {}

    public record ForgotPasswordReq(@NotBlank @Email String email) {}

    public record ForgotPasswordRes(String message, String resetCode) {}

    public record ResetPasswordReq(
            @NotBlank @Email String email,
            @NotBlank String code,
            @NotBlank @Size(min = 6) String newPassword
    ) {}

    public record TutorCreateReq(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank String phone,
            @NotBlank @Size(min = 6) String password,
            @NotEmpty List<String> plans
    ) {}

    public record UserDto(
            Long id,
            Role role,
            String name,
            String email,
            String phone,
            List<String> plans,
            Boolean active
    ) {
        public static UserDto from(User u) {
            TutorProfile tp = u.getTutorProfile();
            List<String> planIds = tp == null ? List.of() : tp.getPlans().stream().map(Plan::getId).sorted().toList();
            Boolean isActive = tp == null ? Boolean.TRUE : tp.isActive();
            return new UserDto(u.getId(), u.getRole(), u.getName(), u.getEmail(), u.getPhone(), planIds, isActive);
        }
    }

    public record ChildReq(
            @NotNull Long parentId,
            @NotBlank String name,
            @Min(3) @Max(19) int age,
            @NotBlank String year
    ) {}

    public record ChildUpdateReq(
            @NotBlank String name,
            @Min(3) @Max(19) int age,
            @NotBlank String year
    ) {}

    public record ChildDto(Long id, Long parentId, String name, int age, String year) {
        public static ChildDto from(Child c) {
            return new ChildDto(c.getId(), c.getParent().getId(), c.getName(), c.getAge(), c.getSchoolYear());
        }
    }

    public record EnrollmentReq(
            @NotNull Long childId,
            @NotNull Long parentId,
            @NotBlank String planId,
            List<String> subjects,
            @NotEmpty @Size(min = 3, max = 3) List<String> days,
            @NotBlank String time,
            @NotBlank String address
    ) {}

    public record EnrollmentUpdateReq(
            List<String> subjects,
            @NotEmpty @Size(min = 3, max = 3) List<String> days,
            @NotBlank String time,
            @NotBlank String address
    ) {}

    public record ApproveReq(@NotNull Long tutorId) {}

    public record EnrollmentDto(
            Long id,
            Long childId,
            Long parentId,
            String planId,
            List<String> subjects,
            List<String> days,
            String time,
            String address,
            String status,
            Long tutorId,
            String createdAt
    ) {
        public static EnrollmentDto from(EnrollmentRequest r) {
            List<String> subj = r.getSubjects().stream().map(Subject::getId).sorted().toList();
            List<String> days = Arrays.stream(r.getDaysCsv().split(",")).filter(s -> !s.isBlank()).toList();
            Long tutorUserId = r.getTutor() != null ? r.getTutor().getUser().getId() : null;
            return new EnrollmentDto(
                    r.getId(),
                    r.getChild().getId(),
                    r.getParent().getId(),
                    r.getPlan().getId(),
                    subj,
                    days,
                    r.getStartTime(),
                    r.getAddress(),
                    r.getStatus(),
                    tutorUserId,
                    r.getCreatedAt().toString()
            );
        }
    }

    public record ProofDto(@NotBlank String name, String type, @NotBlank String dataUrl) {}

    public record PaymentSubmitReq(
            Long requestId,
            Long childId,
            @NotNull Long parentId,
            @NotBlank String type,
            @NotNull @Positive BigDecimal paidAmount,
            @NotBlank String month,
            String ref,
            @NotNull ProofDto proof
    ) {}

    public record PaymentRejectReq(@NotBlank String reason) {}

    public record PaymentDto(
            Long id,
            Long requestId,
            Long childId,
            Long parentId,
            String type,
            BigDecimal amount,
            BigDecimal paidAmount,
            String month,
            String status,
            String ref,
            ProofDto proof,
            String rejectionReason,
            String submittedAt,
            String reviewedAt
    ) {
        public static PaymentDto from(Payment p) {
            ProofDto proof = p.getProofData() == null ? null : new ProofDto(p.getProofName(), p.getProofType(), p.getProofData());
            return new PaymentDto(
                    p.getId(),
                    p.getRequest() != null ? p.getRequest().getId() : null,
                    p.getChild() != null ? p.getChild().getId() : null,
                    p.getParent().getId(),
                    p.getType(),
                    p.getExpectedAmount(),
                    p.getPaidAmount(),
                    p.getPaymentMonth(),
                    p.getStatus(),
                    p.getRefCode(),
                    proof,
                    p.getRejectionReason(),
                    p.getSubmittedAt() != null ? p.getSubmittedAt().toString() : null,
                    p.getReviewedAt() != null ? p.getReviewedAt().toString() : null
            );
        }
    }

    public record SessionReq(
            @NotNull Long requestId,
            @NotNull Long tutorId,
            @NotBlank String date,
            @NotBlank String note
    ) {}

    public record SessionDto(Long id, Long requestId, Long tutorId, String date, String note) {
        public static SessionDto from(LessonSession s) {
            return new SessionDto(s.getId(), s.getRequest().getId(), s.getTutor().getUser().getId(), s.getLessonDate().toString(), s.getNote());
        }
    }

    public record CancellationReq(
            @NotNull Long requestId,
            @NotNull Long tutorId,
            @NotBlank String date,
            @NotBlank String reason
    ) {}

    public record CancellationDto(
            Long id,
            Long requestId,
            Long tutorId,
            Long parentId,
            Long childId,
            String date,
            String time,
            String address,
            String reason,
            String createdAt
    ) {
        public static CancellationDto from(LessonCancellation c) {
            return new CancellationDto(
                    c.getId(),
                    c.getRequest().getId(),
                    c.getTutor().getUser().getId(),
                    c.getParent().getId(),
                    c.getChild().getId(),
                    c.getLessonDate().toString(),
                    c.getLessonTime(),
                    c.getAddress(),
                    c.getReason(),
                    c.getCreatedAt().toString()
            );
        }
    }
}
