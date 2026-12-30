package com.mydailyprogress.security;

import com.mydailyprogress.model.Role;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Ensures that if ADMIN_EMAIL is configured and already exists in MySQL,
 * that account is automatically promoted to ROLE_ADMIN on startup.
 * Never creates an account with a hardcoded password.
 */
@Component
public class AdminRoleSync implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminRoleSync.class);

    private final UserRepository userRepository;

    @Value("${app.admin.email:}")
    private String adminEmail;

    public AdminRoleSync(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (adminEmail == null || adminEmail.isBlank()) {
            log.info("No ADMIN_EMAIL configured. Set ADMIN_EMAIL env var to promote an account to ADMIN.");
            return;
        }
        String normalized = adminEmail.trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(normalized);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getRole() != Role.ADMIN) {
                user.setRole(Role.ADMIN);
                user.setEnabled(true);
                userRepository.save(user);
                log.info("Promoted configured admin account '{}' to ROLE_ADMIN.", normalized);
            }
        } else {
            log.info("ADMIN_EMAIL '{}' not yet registered. Register with this email to get ROLE_ADMIN.", normalized);
        }
    }
}
