package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.Role;
import com.academialuminar.api.model.User;
import com.academialuminar.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class AuthService {

    private record ResetToken(String code, Instant expiresAt) {}

    private final UserRepository users;
    private final Map<String, ResetToken> resetTokens = new ConcurrentHashMap<>();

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
    public ForgotPasswordRes forgotPassword(ForgotPasswordReq req) {
        String email = req.email().trim().toLowerCase();
        User u = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "forgot.notFound"));
        String code = String.format("%06d", ThreadLocalRandom.current().nextInt(1_000_000));
        resetTokens.put(u.getEmail().toLowerCase(), new ResetToken(code, Instant.now().plus(15, ChronoUnit.MINUTES)));
        return new ForgotPasswordRes("forgot.codeSent", code);
    }

    @Transactional
    public void resetPassword(ResetPasswordReq req) {
        String email = req.email().trim().toLowerCase();
        ResetToken token = resetTokens.get(email);
        if (token == null || Instant.now().isAfter(token.expiresAt()) || !token.code().equals(req.code().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "forgot.invalidCode");
        }
        User u = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "forgot.notFound"));
        u.setPasswordHash(req.newPassword());
        users.save(u);
        resetTokens.remove(email);
    }

    @Transactional(readOnly = true)
    public List<UserDto> listUsers() {
        return users.findAll().stream().map(UserDto::from).toList();
    }
}
