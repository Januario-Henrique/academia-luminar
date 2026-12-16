package com.academialuminar.api.controller;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.service.TutorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tutors")
public class TutorController {

    private final TutorService tutorService;

    public TutorController(TutorService tutorService) {
        this.tutorService = tutorService;
    }

    @GetMapping
    public List<UserDto> list() {
        return tutorService.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto create(@Valid @RequestBody TutorCreateReq req) {
        return tutorService.create(req);
    }

    @PatchMapping("/{userId}/toggle")
    public UserDto toggle(@PathVariable Long userId) {
        return tutorService.toggle(userId);
    }
}
