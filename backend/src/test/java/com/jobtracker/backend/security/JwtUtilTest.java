package com.jobtracker.backend.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private static final String TEST_SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "jwtSecret", TEST_SECRET);
        ReflectionTestUtils.setField(jwtUtil, "jwtExpirationMs", 60000);
    }

    @Test
    void generateAndValidateJwtToken_validToken_succeedsAndExtractsEmail() {
        UserDetailsImpl userDetails = new UserDetailsImpl(1L, "Alice", "alice@example.com", "password");
        Authentication auth = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());

        String token = jwtUtil.generateJwtToken(auth);

        assertThat(token).isNotBlank();
        assertThat(jwtUtil.validateJwtToken(token)).isTrue();
        assertThat(jwtUtil.getUserNameFromJwtToken(token)).isEqualTo("alice@example.com");
    }

    @Test
    void validateJwtToken_expiredToken_returnsFalse() {
        ReflectionTestUtils.setField(jwtUtil, "jwtExpirationMs", -1000);
        UserDetailsImpl userDetails = new UserDetailsImpl(1L, "Alice", "alice@example.com", "password");
        Authentication auth = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());

        String expiredToken = jwtUtil.generateJwtToken(auth);

        assertThat(jwtUtil.validateJwtToken(expiredToken)).isFalse();
    }

    @Test
    void validateJwtToken_malformedToken_returnsFalse() {
        assertThat(jwtUtil.validateJwtToken("not.a.valid.jwt")).isFalse();
    }

    @Test
    void validateJwtToken_emptyOrNullToken_returnsFalse() {
        assertThat(jwtUtil.validateJwtToken("")).isFalse();
        assertThat(jwtUtil.validateJwtToken(null)).isFalse();
    }
}
