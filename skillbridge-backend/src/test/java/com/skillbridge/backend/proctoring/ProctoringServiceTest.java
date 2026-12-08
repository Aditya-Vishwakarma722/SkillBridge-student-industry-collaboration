package com.skillbridge.backend.proctoring;

import com.skillbridge.backend.assessment.entity.AssessmentSession;
import com.skillbridge.backend.assessment.repository.AssessmentSessionRepository;
import com.skillbridge.backend.common.exception.AccountBannedException;
import com.skillbridge.backend.proctoring.dto.request.ProctorEventRequest;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse;
import com.skillbridge.backend.proctoring.entity.ViolationLog;
import com.skillbridge.backend.proctoring.repository.ViolationLogRepository;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProctoringServiceTest {

    @Mock
    private StudentRepository studentRepository;
    @Mock
    private ViolationLogRepository violationLogRepository;
    @Mock
    private AssessmentSessionRepository sessionRepository;

    private ProctoringService proctoringService;
    private Student student;
    private AssessmentSession session;

    @BeforeEach
    void setUp() {
        proctoringService = new ProctoringService(studentRepository, violationLogRepository, sessionRepository, 5, 10);
        student = new Student();
        student.setId("std_test");
        student.setViolationsCount(0);
        student.setBanned(false);

        session = new AssessmentSession();
        session.setId("sess_1");
        session.setStudentId("std_test");
        session.setDomainName("Java Development");
        session.setStatus("ACTIVE");
        session.setWarningsCount(0);
    }

    @Test
    void fiveWarningsTerminateSessionAndAddOneCheatPoint() {
        when(studentRepository.findById("std_test")).thenReturn(Optional.of(student));
        when(sessionRepository.findById("sess_1")).thenReturn(Optional.of(session));
        when(violationLogRepository.save(any(ViolationLog.class))).thenAnswer(inv -> inv.getArgument(0));

        ProctorEventRequest event = new ProctorEventRequest("sess_1", "TAB_SWITCH", "Java Development", null);

        for (int i = 1; i <= 4; i++) {
            ViolationStatusResponse res = proctoringService.recordEvent("std_test", event);
            assertThat(res.sessionWarnings()).isEqualTo(i);
            assertThat(res.sessionTerminated()).isFalse();
            assertThat(res.violations()).isEqualTo(0);
        }

        ViolationStatusResponse fifth = proctoringService.recordEvent("std_test", event);
        assertThat(fifth.sessionWarnings()).isEqualTo(5);
        assertThat(fifth.sessionTerminated()).isTrue();
        assertThat(fifth.violations()).isEqualTo(1);
        assertThat(fifth.isBanned()).isFalse();
        assertThat(session.getStatus()).isEqualTo("TERMINATED_CHEAT");
    }

    @Test
    void tenCheatPointsBanStudentAndBlockAssessments() {
        student.setViolationsCount(9);
        when(studentRepository.findById("std_test")).thenReturn(Optional.of(student));
        when(violationLogRepository.save(any(ViolationLog.class))).thenAnswer(inv -> inv.getArgument(0));

        ViolationStatusResponse res = proctoringService.recordEvent(
                "std_test",
                new ProctorEventRequest(null, "WARNINGS_EXHAUSTED", "SQL", "Exhausted 5 warnings")
        );

        assertThat(res.violations()).isEqualTo(10);
        assertThat(res.isBanned()).isTrue();
        assertThat(student.isBanned()).isTrue();

        assertThatThrownBy(() -> proctoringService.ensureStudentNotBanned("std_test"))
                .isInstanceOf(AccountBannedException.class);
    }
}
