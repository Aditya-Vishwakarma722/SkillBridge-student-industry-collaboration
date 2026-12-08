package com.skillbridge.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final SecretKey key;
    private final JwtProperties props;

    public JwtTokenProvider(JwtProperties props) {
        this.props = props;
        String paddedSecret = props.secret();
        if (paddedSecret == null || paddedSecret.length() < 32) {
            paddedSecret = "SkillBridgeDefaultDevelopmentJwtSecretKeyMustBe256BitsMinimum2026";
        }
        this.key = Keys.hmacShaKeyFor(paddedSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(UserPrincipal principal) {
        return buildToken(principal, props.accessExpirationMs(), "access");
    }

    public String generateRefreshToken(UserPrincipal principal) {
        return buildToken(principal, props.refreshExpirationMs(), "refresh");
    }

    private String buildToken(UserPrincipal principal, long ttlMs, String tokenType) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + ttlMs);
        return Jwts.builder()
                .subject(principal.getEmail())
                .claim("userId", principal.getUserId())
                .claim("actorId", principal.getActorId())
                .claim("role", principal.getRole().name())
                .claim("type", tokenType)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }

    public String getEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public String getTokenType(String token) {
        Object type = parseClaims(token).get("type");
        return type != null ? type.toString() : "access";
    }
}
