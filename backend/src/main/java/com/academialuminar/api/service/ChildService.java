package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.Child;
import com.academialuminar.api.model.User;
import com.academialuminar.api.repository.ChildRepository;
import com.academialuminar.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ChildService {

    private final ChildRepository children;
    private final UserRepository users;

    public ChildService(ChildRepository children, UserRepository users) {
        this.children = children;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ChildDto> list(Long parentId) {
        List<Child> items = parentId != null ? children.findByParentId(parentId) : children.findAll();
        return items.stream().map(ChildDto::from).toList();
    }

    @Transactional
    public ChildDto create(ChildReq req) {
        User parent = users.findById(req.parentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parent not found"));
        Child c = new Child();
        c.setParent(parent);
        c.setName(req.name().trim());
        c.setAge(req.age());
        c.setSchoolYear(req.year().trim());
        return ChildDto.from(children.save(c));
    }

    @Transactional
    public ChildDto update(Long id, ChildUpdateReq req) {
        Child c = children.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Child not found"));
        c.setName(req.name().trim());
        c.setAge(req.age());
        c.setSchoolYear(req.year().trim());
        return ChildDto.from(children.save(c));
    }

    @Transactional
    public void delete(Long id) {
        if (!children.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Child not found");
        }
        children.deleteById(id);
    }
}
