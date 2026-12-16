package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.Role;
import com.academialuminar.api.model.User;
import com.academialuminar.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository users;

    public AuthService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public UserDto login(LoginReq req) {
        User u = users.findByEmailIgnoreCase(req.email().trim())
                .filter(x -> x.getPasswordHash().equals(req.password()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid"));
        if (u.getTutorProfile() != null && !u.getTutorProfile().isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "inactive");
        }
        return UserDto.from(u);
    }

    @Transactional
    public UserDto register(RegisterReq req) {
        String email = req.email().trim();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "reg.exists");
        }
        User u = new User();
        u.setName(req.name().trim());
        u.setEmail(email);
        u.setPhone(req.phone().trim());
        u.setPasswordHash(req.password());
        u.setRole(Role.PARENT);
        return UserDto.from(users.save(u));
    }

    @Transactional(readOnly = true)
    public List<UserDto> listUsers() {
        return users.findAll().stream().map(UserDto::from).toList();
    }
}
