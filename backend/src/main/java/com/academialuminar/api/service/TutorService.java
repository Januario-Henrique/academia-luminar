package com.academialuminar.api.service;

import com.academialuminar.api.dto.ApiDtos.*;
import com.academialuminar.api.model.Plan;
import com.academialuminar.api.model.Role;
import com.academialuminar.api.model.TutorProfile;
import com.academialuminar.api.model.User;
import com.academialuminar.api.repository.PlanRepository;
import com.academialuminar.api.repository.TutorProfileRepository;
import com.academialuminar.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class TutorService {

    private final UserRepository users;
    private final TutorProfileRepository tutorProfiles;
    private final PlanRepository plans;

    public TutorService(UserRepository users, TutorProfileRepository tutorProfiles, PlanRepository plans) {
        this.users = users;
        this.tutorProfiles = tutorProfiles;
        this.plans = plans;
    }

    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return users.findByRole(Role.TUTOR).stream().map(UserDto::from).toList();
    }

    @Transactional
    public UserDto create(TutorCreateReq req) {
        String email = req.email().trim();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "reg.exists");
        }
        Set<Plan> chosenPlans = new HashSet<>(plans.findAllById(req.plans()));
        if (chosenPlans.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "err.plans");
        }

        User u = new User();
        u.setName(req.name().trim());
        u.setEmail(email);
        u.setPhone(req.phone().trim());
        u.setPasswordHash(req.password());
        u.setRole(Role.TUTOR);
        User savedUser = users.save(u);

        TutorProfile profile = new TutorProfile();
        profile.setUser(savedUser);
        profile.setActive(true);
        profile.setPlans(chosenPlans);
        tutorProfiles.save(profile);
        savedUser.setTutorProfile(profile);

        return UserDto.from(savedUser);
    }

    @Transactional
    public UserDto toggle(Long userId) {
        TutorProfile tp = tutorProfiles.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tutor not found"));
        tp.setActive(!tp.isActive());
        tutorProfiles.save(tp);
        return UserDto.from(tp.getUser());
    }
}
