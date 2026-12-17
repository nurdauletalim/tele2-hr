package kz.space;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public final class Validation {
    private Validation() {}

    public static void require(boolean ok, int code, String reason) {
        if (!ok) throw new ResponseStatusException(HttpStatus.valueOf(code), reason);
    }

    public static String email(String email, boolean consent) {
        String address = email.strip().toLowerCase(Locale.ROOT);
        require(consent && address.length()<=180 && address.matches("[^\\p{Cntrl}\\s@<>;,]+@[^\\p{Cntrl}\\s@<>;,]+\\.[\\p{L}0-9-]+"),422,"invalid");
        return address;
    }
}
