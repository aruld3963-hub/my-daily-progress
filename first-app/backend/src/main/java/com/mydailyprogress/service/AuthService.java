package com.mydailyprogress.service;

import com.mydailyprogress.dto.AuthLoginRequest;
import com.mydailyprogress.dto.AuthRegisterRequest;
import com.mydailyprogress.dto.AuthResponse;
import com.mydailyprogress.dto.UserResponse;
import com.mydailyprogress.model.NotificationSettings;
import com.mydailyprogress.model.Role;
import com.mydailyprogress.model.Task;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.NotificationSettingsRepository;
import com.mydailyprogress.repository.TaskRepository;
import com.mydailyprogress.repository.UserRepository;
import com.mydailyprogress.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final NotificationSettingsRepository settingsRepository;
    private final TaskService taskService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.admin.email:}")
    private String adminEmail;

    public AuthService(UserRepository userRepository,
                       TaskRepository taskRepository,
                       NotificationSettingsRepository settingsRepository,
                       TaskService taskService,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.settingsRepository = settingsRepository;
        this.taskService = taskService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(AuthRegisterRequest request) {
        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email already registered.");
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new IllegalArgumentException("Username already taken.");
        }

        Role role = isConfiguredAdminEmail(email) ? Role.ADMIN : Role.USER;
        User user = new User(username, email, passwordEncoder.encode(request.getPassword()), role);
        User savedUser = userRepository.save(user);

        settingsRepository.save(new NotificationSettings(savedUser));
        seedStarterTasksForUser(savedUser);
        taskService.ensureDailyLogsForUser(savedUser, LocalDate.now());

        String token = jwtService.generateToken(savedUser);
        return new AuthResponse(token, toUserResponse(savedUser));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthLoginRequest request) {
        String identifier = request.getIdentifier().trim();
        User user = userRepository
                .findByEmailIgnoreCaseOrUsernameIgnoreCase(identifier.toLowerCase(), identifier)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email/username or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email/username or password.");
        }

        if (!user.isEnabled()) {
            throw new IllegalArgumentException("Account disabled.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toUserResponse(user));
    }

    public UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }

    private boolean isConfiguredAdminEmail(String email) {
        return adminEmail != null
                && !adminEmail.isBlank()
                && adminEmail.trim().equalsIgnoreCase(email);
    }

    private void seedStarterTasksForUser(User user) {
        List<Task> starterTasks = List.of(
                new Task(user, "English Learning", null, "Language", LocalTime.of(8, 30), true, 1),
                new Task(user, "Coding Practice", null, "Coding", LocalTime.of(10, 0), true, 2),
                new Task(user, "Java Spring Boot", null, "Backend", LocalTime.of(14, 0), true, 3),
                new Task(user, "React Learning", null, "Frontend", LocalTime.of(16, 30), true, 4),
                new Task(user, "Project Development", null, "Project", LocalTime.of(19, 0), true, 5),
                new Task(user, "Typing Practice", null, "Skill", LocalTime.of(21, 0), true, 6)
        );
        taskRepository.saveAll(starterTasks);
    }
}
