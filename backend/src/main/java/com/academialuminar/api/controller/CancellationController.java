package com.academialuminar.api.controller;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.service.CancellationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cancellations")
public class CancellationController {

    private final CancellationService cancellationService;

    public CancellationController(CancellationService cancellationService) {
        this.cancellationService = cancellationService;
    }

    @GetMapping
    public List<CancellationDto> list(
            @RequestParam(required = false) Long tutorId,
            @RequestParam(required = false) Long parentId
    ) {
        return cancellationService.list(tutorId, parentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CancellationDto create(@Valid @RequestBody CancellationReq req) {
        return cancellationService.create(req);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void restore(@RequestParam Long requestId, @RequestParam String date) {
        cancellationService.restore(requestId, date);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteById(@PathVariable Long id) {
        cancellationService.deleteById(id);
    }
}
