package com.skillbridge.backend.opportunity;

import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse;
import com.skillbridge.backend.opportunity.service.EligibilityEngineService;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class EligibilityEngineServiceTest {

    private final EligibilityEngineService engine = new EligibilityEngineService();

    @Test
    void resolvesAliasSkillNamesAndMarksEligibleWhenAllThresholdsMet() {
        Map<String, Integer> studentSkills = Map.of(
                "Java Development", 780,
                "SQL", 650,
                "Spring Boot", 600,
                "Git", 720
        );
        Map<String, Integer> requiredSkills = Map.of(
                "Java", 700,
                "SQL", 500,
                "Spring Boot", 600,
                "Git", 500
        );

        EligibilityResponse res = engine.evaluate(studentSkills, requiredSkills);

        assertThat(res.eligible()).isTrue();
        assertThat(res.matchPercentage()).isEqualTo(100);
        assertThat(res.gaps()).isEmpty();
        assertThat(res.matchedSkills()).isEqualTo(4);
    }

    @Test
    void computesExactSkillGapsAndMatchPercentageWhenBelowThreshold() {
        Map<String, Integer> studentSkills = Map.of(
                "Java Development", 680,
                "SQL", 500
        );
        Map<String, Integer> requiredSkills = Map.of(
                "Java", 750,
                "SQL", 500,
                "React", 600
        );

        EligibilityResponse res = engine.evaluate(studentSkills, requiredSkills);

        assertThat(res.eligible()).isFalse();
        assertThat(res.matchedSkills()).isEqualTo(1);
        assertThat(res.totalSkills()).isEqualTo(3);
        // attained = 680 + 500 + 0 = 1180; required = 750 + 500 + 600 = 1850; round(1180/1850*100) = 64
        assertThat(res.matchPercentage()).isEqualTo(64);
        assertThat(res.gaps()).hasSize(2);
        assertThat(res.gaps())
                .anySatisfy(g -> {
                    assertThat(g.skill()).isEqualTo("Java");
                    assertThat(g.gap()).isEqualTo(70);
                })
                .anySatisfy(g -> {
                    assertThat(g.skill()).isEqualTo("React");
                    assertThat(g.gap()).isEqualTo(600);
                });
    }
}
