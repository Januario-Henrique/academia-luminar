package com.academialuminar.api.controller;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.service.ChildService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildService childService;

    public ChildController(ChildService childService) {
        this.childService = childService;
    }

    @GetMapping
    public List<ChildDto> list(@RequestParam(required = false) Long parentId) {
        return childService.list(parentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChildDto create(@Valid @RequestBody ChildReq req) {
        return childService.create(req);
    }

    @PutMapping("/{id}")
    public ChildDto update(@PathVariable Long id, @Valid @RequestBody ChildUpdateReq req) {
        return childService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        childService.delete(id);
    }
}
