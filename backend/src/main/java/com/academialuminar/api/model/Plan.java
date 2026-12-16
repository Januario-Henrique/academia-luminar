package com.academialuminar.api.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "plans")
public class Plan {

    @Id
    @Column(length = 30)
    private String id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "monthly_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyFee;

    @Column(name = "enrollment_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal enrollmentFee;

    @Column(name = "min_subjects", nullable = false)
    private int minSubjects;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getMonthlyFee() { return monthlyFee; }
    public void setMonthlyFee(BigDecimal monthlyFee) { this.monthlyFee = monthlyFee; }
    public BigDecimal getEnrollmentFee() { return enrollmentFee; }
    public void setEnrollmentFee(BigDecimal enrollmentFee) { this.enrollmentFee = enrollmentFee; }
    public int getMinSubjects() { return minSubjects; }
    public void setMinSubjects(int minSubjects) { this.minSubjects = minSubjects; }
}
