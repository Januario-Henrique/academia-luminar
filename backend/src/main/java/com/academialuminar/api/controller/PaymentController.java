package com.academialuminar.api.controller;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<PaymentDto> list(
            @RequestParam(required = false) Long parentId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String month
    ) {
        return paymentService.list(parentId, status, month);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentDto submit(@Valid @RequestBody PaymentSubmitReq req) {
        return paymentService.submit(req);
    }

    @PutMapping("/{id}")
    public PaymentDto updateSubmission(@PathVariable Long id, @Valid @RequestBody PaymentSubmitReq req) {
        return paymentService.updateSubmission(id, req);
    }

    @PatchMapping("/{id}/approve")
    public PaymentDto approve(@PathVariable Long id) {
        return paymentService.approve(id);
    }

    @PatchMapping("/{id}/reject")
    public PaymentDto reject(@PathVariable Long id, @Valid @RequestBody PaymentRejectReq body) {
        return paymentService.reject(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        paymentService.delete(id);
    }
}
