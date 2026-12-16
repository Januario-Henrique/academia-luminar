package com.academialuminar.api.controller;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.service.EnrollmentRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class EnrollmentRequestController {

    private final EnrollmentRequestService requestService;

    public EnrollmentRequestController(EnrollmentRequestService requestService) {
        this.requestService = requestService;
    }

    @GetMapping
    public List<EnrollmentDto> list(
            @RequestParam(required = false) Long parentId,
            @RequestParam(required = false) Long tutorId
    ) {
        return requestService.list(parentId, tutorId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnrollmentDto create(@Valid @RequestBody EnrollmentReq req) {
        return requestService.create(req);
    }

    @PutMapping("/{id}")
    public EnrollmentDto update(@PathVariable Long id, @Valid @RequestBody EnrollmentUpdateReq req) {
        return requestService.update(id, req);
    }

    @PatchMapping("/{id}/approve")
    public EnrollmentDto approve(@PathVariable Long id, @Valid @RequestBody ApproveReq req) {
        return requestService.approve(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        requestService.delete(id);
    }
}
