package kz.space;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.regex.Pattern;

public final class Validation {
    private static final int MAX_EMAIL_LENGTH = 180;
    private static final Pattern EMAIL =
            Pattern.compile("[^\\p{Cntrl}\\s@<>;,]+@[^\\p{Cntrl}\\s@<>;,]+\\.[\\p{L}0-9-]+");

    private Validation() {
    }

    public static void require(boolean condition, int status, String reason) {
        if (!condition) {
            throw error(status, reason);
        }
    }

    public static ResponseStatusException error(int status, String reason) {
        return new ResponseStatusException(HttpStatus.valueOf(status), reason);
    }

    public static String email(String email, boolean consent) {
        String address = email.strip().toLowerCase(Locale.ROOT);
        require(consent && address.length() <= MAX_EMAIL_LENGTH && EMAIL.matcher(address).matches(), 422, "invalid");
        return address;
    }
}
