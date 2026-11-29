
package com.axlero.config;

import com.axlero.entity.Customer;
import com.axlero.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {

        String adminEmail = "admin@axlero.com";

        if (customerRepository.existsByEmail(adminEmail)) {
            log.info("Admin already exists. Skipping initialization.");
            return;
        }

        Customer admin = new Customer();

        admin.setId(UUID.randomUUID().toString());
        admin.setName("Axlero Admin");
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setPhone("8493489449");
        admin.setRoles("ADMIN");

        customerRepository.save(admin);

        log.info("Default ADMIN account created successfully.");
    }
}
