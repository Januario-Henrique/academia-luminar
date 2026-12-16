package com.academialuminar.api.repository;

import com.academialuminar.api.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByParentIdOrderByIdDesc(Long parentId);
    List<Payment> findAllByOrderByIdDesc();
}
