package com.skillbridge.backend.security;

import com.skillbridge.backend.auth.entity.User;
import com.skillbridge.backend.auth.repository.UserRepository;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.institute.entity.Institution;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final InstitutionRepository institutionRepository;

    public CustomUserDetailsService(UserRepository userRepository,
                                    StudentRepository studentRepository,
                                    CompanyRepository companyRepository,
                                    InstitutionRepository institutionRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.institutionRepository = institutionRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        String actorId = switch (user.getRole()) {
            case STUDENT -> studentRepository.findByUserId(user.getId()).map(Student::getId).orElse(user.getId());
            case COMPANY -> companyRepository.findByUserId(user.getId()).map(Company::getId).orElse(user.getId());
            case INSTITUTE -> institutionRepository.findByUserId(user.getId()).map(Institution::getId).orElse(user.getId());
        };

        return new UserPrincipal(
                user.getId(),
                actorId,
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.getFullName(),
                user.isEnabled()
        );
    }
}
