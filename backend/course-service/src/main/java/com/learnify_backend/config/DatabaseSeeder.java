package com.learnify_backend.config;

import com.learnify_backend.entity.Category;
import com.learnify_backend.entity.Role;
import com.learnify_backend.repository.CategoryRepository;
import com.learnify_backend.repository.RoleRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Idempotently seeds required roles and initial categories after Hibernate creates the schema.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;

    @Override
    public void run(String... args) {
        for (String roleName : List.of("STUDENT", "INSTRUCTOR", "ADMIN")) {
            if (roleRepository.findByRoleName(roleName) == null) {
                Role role = new Role();
                role.setRoleName(roleName);
                roleRepository.save(role);
            }
        }

        if (categoryRepository.count() == 0) {
            List<Category> defaults = List.of(
                    Category.builder()
                            .name("Web Development")
                            .description("Frontend and full-stack web application development courses")
                            .build(),
                    Category.builder()
                            .name("Java & Spring Boot")
                            .description("Backend development using Java, Spring Boot, and REST APIs")
                            .build(),
                    Category.builder()
                            .name("Database & SQL")
                            .description("Relational database design and query optimization with MySQL")
                            .build(),
                    Category.builder()
                            .name("Cloud & DevOps")
                            .description("Application deployment, containers, and cloud fundamentals")
                            .build()
            );
            categoryRepository.saveAll(defaults);
            log.info("Seeded {} default categories", defaults.size());
        }
        log.info("DatabaseSeeder check complete (roles={}, categories={})", roleRepository.count(), categoryRepository.count());
    }
}
