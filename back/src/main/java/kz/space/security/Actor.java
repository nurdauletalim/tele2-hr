package kz.space.security;

import java.util.List;

import static kz.space.Validation.require;

public record Actor(long id, List<String> roles) {
    public boolean admin() {
        return roles.contains("super-admin");
    }

    public void requireStaff() {
        require(admin() || roles.contains("recruiter"), 403, "role");
    }
}
