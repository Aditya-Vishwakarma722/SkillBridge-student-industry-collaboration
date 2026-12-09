package com.skillbridge.backend.auth.service;

import com.skillbridge.backend.auth.dto.request.DemoSwitchRequest;
import com.skillbridge.backend.auth.dto.request.LoginRequest;
import com.skillbridge.backend.auth.dto.request.RefreshTokenRequest;
import com.skillbridge.backend.auth.dto.request.RegisterCompanyRequest;
import com.skillbridge.backend.auth.dto.request.RegisterInstituteRequest;
import com.skillbridge.backend.auth.dto.request.RegisterStudentRequest;
import com.skillbridge.backend.auth.dto.response.AuthResponse;
import com.skillbridge.backend.auth.dto.response.UserSummaryResponse;
import com.skillbridge.backend.auth.entity.User;
import com.skillbridge.backend.auth.repository.UserRepository;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.entity.CompanyAssessmentConfig;
import com.skillbridge.backend.company.entity.CompanyAtsSettings;
import com.skillbridge.backend.company.repository.CompanyAssessmentConfigRepository;
import com.skillbridge.backend.company.repository.CompanyAtsSettingsRepository;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.institute.entity.Institution;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.security.CustomUserDetailsService;
import com.skillbridge.backend.security.JwtTokenProvider;
import com.skillbridge.backend.security.UserPrincipal;
import com.skillbridge.backend.security.UserRole;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final InstitutionRepository institutionRepository;
    private final CompanyAssessmentConfigRepository assessmentConfigRepository;
    private final CompanyAtsSettingsRepository atsSettingsRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtTokenProvider jwtTokenProvider;
    private final StudentVerificationService studentVerificationService;

    @Value("${skillbridge.demo-mode:false}")
    private boolean demoMode;

    public AuthService(UserRepository userRepository,
                       StudentRepository studentRepository,
                       CompanyRepository companyRepository,
                       InstitutionRepository institutionRepository,
                       CompanyAssessmentConfigRepository assessmentConfigRepository,
                       CompanyAtsSettingsRepository atsSettingsRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       CustomUserDetailsService userDetailsService,
                       JwtTokenProvider jwtTokenProvider,
                       StudentVerificationService studentVerificationService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.institutionRepository = institutionRepository;
        this.assessmentConfigRepository = assessmentConfigRepository;
        this.atsSettingsRepository = atsSettingsRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.studentVerificationService = studentVerificationService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password()));

        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(req.email().trim().toLowerCase());
        if (req.role() != null && req.role() != principal.getRole()) {
            throw new UnauthorizedActionException("Account exists under role " + principal.getRole() + ", not " + req.role());
        }
        return buildAuthResponse(principal);
    }

    @Transactional
    public AuthResponse registerStudent(RegisterStudentRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("Email is already registered: " + email);
        }

        var verifiedReq = studentVerificationService.verifyAndConsumeCode(
                email, req.rollNumber(), req.collegeEmail(), req.college(), req.verificationCode());

        User user = createUser(email, req.password(), UserRole.STUDENT, req.name().trim());
        Student student = new Student();
        student.setId("std_" + UUID.randomUUID().toString().substring(0, 8));
        student.setUser(user);
        student.setCollegeName(verifiedReq.getCollegeName());
        student.setDepartment(req.department() != null && !req.department().isBlank()
                ? req.department().trim()
                : verifiedReq.getBranch());
        student.setRollNumber(req.rollNumber().trim());
        student.setAcademicYear(req.year() != null && !req.year().isBlank() ? req.year().trim() : "3rd Year");
        if (verifiedReq.getInstitutionId() != null) {
            student.setInstitutionId(verifiedReq.getInstitutionId());
        } else {
            institutionRepository.findByNameIgnoreCase(student.getCollegeName())
                    .ifPresent(inst -> student.setInstitutionId(inst.getId()));
        }
        studentRepository.save(student);

        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(email);
        return buildAuthResponse(principal);
    }

    @Transactional
    public AuthResponse registerCompany(RegisterCompanyRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("Email is already registered: " + email);
        }

        User user = createUser(email, req.password(), UserRole.COMPANY, req.name().trim());
        String compId = "comp_" + UUID.randomUUID().toString().substring(0, 8);
        Company company = new Company();
        company.setId(compId);
        company.setUser(user);
        company.setName(req.name().trim());
        company.setIndustry(req.industry() != null ? req.industry().trim() : "Technology");
        company.setLocation(req.location() != null ? req.location().trim() : "Remote");
        company.setRecruiterEmail(email);
        companyRepository.save(company);

        CompanyAssessmentConfig cfg = new CompanyAssessmentConfig();
        cfg.setCompanyId(compId);
        assessmentConfigRepository.save(cfg);

        CompanyAtsSettings ats = new CompanyAtsSettings();
        ats.setCompanyId(compId);
        atsSettingsRepository.save(ats);

        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(email);
        return buildAuthResponse(principal);
    }

    @Transactional
    public AuthResponse registerInstitute(RegisterInstituteRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("Email is already registered: " + email);
        }

        User user = createUser(email, req.password(), UserRole.INSTITUTE, req.name().trim());
        Institution inst = new Institution();
        inst.setId("inst_" + UUID.randomUUID().toString().substring(0, 8));
        inst.setUser(user);
        inst.setName(req.name().trim());
        inst.setLocation(req.location() != null ? req.location().trim() : "India");
        inst.setWebsite(req.website());
        institutionRepository.save(inst);

        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(email);
        return buildAuthResponse(principal);
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(RefreshTokenRequest req) {
        String token = req.refreshToken();
        if (!jwtTokenProvider.isValid(token) || !"refresh".equals(jwtTokenProvider.getTokenType(token))) {
            throw new UnauthorizedActionException("Invalid or expired refresh token.");
        }
        String email = jwtTokenProvider.getEmail(token);
        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(email);
        return buildAuthResponse(principal);
    }

    @Transactional(readOnly = true)
    public AuthResponse demoSwitch(DemoSwitchRequest req) {
        if (!demoMode) {
            throw new UnauthorizedActionException("Demo role switcher is disabled in production mode.");
        }
        String email = switch (req.role()) {
            case STUDENT -> {
                String id = (req.specificId() != null && !req.specificId().isBlank()) ? req.specificId() : "std_rahul";
                yield studentRepository.findByIdWithUser(id)
                        .map(s -> s.getUser().getEmail())
                        .orElseThrow(() -> new ResourceNotFoundException("Demo student not found: " + id));
            }
            case COMPANY -> {
                String id = (req.specificId() != null && !req.specificId().isBlank()) ? req.specificId() : "comp_abc";
                yield companyRepository.findById(id)
                        .map(c -> c.getUser().getEmail())
                        .orElseThrow(() -> new ResourceNotFoundException("Demo company not found: " + id));
            }
            case INSTITUTE -> {
                String id = (req.specificId() != null && !req.specificId().isBlank()) ? req.specificId() : "inst_apex";
                yield institutionRepository.findById(id)
                        .map(i -> i.getUser().getEmail())
                        .orElseThrow(() -> new ResourceNotFoundException("Demo institution not found: " + id));
            }
        };
        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserByUsername(email);
        return buildAuthResponse(principal);
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getSummary(UserPrincipal principal) {
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String contextLabel = switch (principal.getRole()) {
            case STUDENT -> studentRepository.findById(principal.getActorId()).map(Student::getCollegeName).orElse("");
            case COMPANY -> companyRepository.findById(principal.getActorId()).map(Company::getIndustry).orElse("");
            case INSTITUTE -> institutionRepository.findById(principal.getActorId()).map(Institution::getLocation).orElse("");
        };

        return new UserSummaryResponse(
                user.getId(),
                principal.getActorId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                contextLabel,
                user.getAvatarUrl()
        );
    }

    private User createUser(String email, String rawPassword, UserRole role, String fullName) {
        User user = new User();
        user.setId("usr_" + UUID.randomUUID().toString().substring(0, 8));
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setFullName(fullName);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    private AuthResponse buildAuthResponse(UserPrincipal principal) {
        String accessToken = jwtTokenProvider.generateAccessToken(principal);
        String refreshToken = jwtTokenProvider.generateRefreshToken(principal);
        return new AuthResponse(accessToken, refreshToken, getSummary(principal));
    }
}
