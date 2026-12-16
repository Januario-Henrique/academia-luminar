package com.academialuminar.api.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "lesson_sessions")
public class LessonSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "request_id", nullable = false)
    private EnrollmentRequest request;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tutor_id", nullable = false)
    private TutorProfile tutor;

    @Column(name = "lesson_date", nullable = false)
    private LocalDate lessonDate;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String note;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public EnrollmentRequest getRequest() { return request; }
    public void setRequest(EnrollmentRequest request) { this.request = request; }
    public TutorProfile getTutor() { return tutor; }
    public void setTutor(TutorProfile tutor) { this.tutor = tutor; }
    public LocalDate getLessonDate() { return lessonDate; }
    public void setLessonDate(LocalDate lessonDate) { this.lessonDate = lessonDate; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
