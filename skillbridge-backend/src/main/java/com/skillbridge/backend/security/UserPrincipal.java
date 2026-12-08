package com.skillbridge.backend.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class UserPrincipal implements UserDetails {

    private final String userId;
    private final String actorId;
    private final String email;
    private final String passwordHash;
    private final UserRole role;
    private final String fullName;
    private final boolean enabled;

    public UserPrincipal(String userId, String actorId, String email, String passwordHash, UserRole role, String fullName, boolean enabled) {
        this.userId = userId;
        this.actorId = actorId;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.fullName = fullName;
        this.enabled = enabled;
    }

    public String getUserId() { return userId; }
    public String getActorId() { return actorId; }
    public String getEmail() { return email; }
    public UserRole getRole() { return role; }
    public String getFullName() { return fullName; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return email; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return enabled; }
}
