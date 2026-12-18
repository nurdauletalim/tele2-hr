package kz.space.service.impl;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public final class ResumeValidator {
    private static final int MAX_RESUME_BYTES = 5 * 1024 * 1024;
    private static final int MAX_DOCX_ENTRIES = 1000;
    private static final long MAX_DOCX_UNPACKED_BYTES = 50 * 1024 * 1024;
    private static final Pattern NON_DIGITS = Pattern.compile("\\D");
    private static final Pattern PHONE = Pattern.compile("\\+?[0-9() .-]+");

    private ResumeValidator() {
    }

    public static boolean isValidPhone(String value) {
        int digits = NON_DIGITS.matcher(value).replaceAll("").length();
        return digits >= 7 && digits <= 15 && value.length() <= 24 && PHONE.matcher(value).matches();
    }

    public static boolean isValidResume(String ext, byte[] bytes) {
        if (bytes.length == 0 || bytes.length > MAX_RESUME_BYTES) {
            return false;
        }
        return switch (ext) {
            case ".pdf" -> isPdf(bytes);
            case ".docx" -> isDocx(bytes);
            default -> false;
        };
    }

    private static boolean isPdf(byte[] bytes) {
        String data = new String(bytes, StandardCharsets.ISO_8859_1);
        return data.startsWith("%PDF-") && data.contains("%%EOF");
    }

    /**
     * Walks the whole archive with entry-count and unpacked-size limits to reject zip bombs and macro-enabled files.
     */
    private static boolean isDocx(byte[] bytes) {
        boolean hasDocument = false;
        boolean hasContentTypes = false;
        try (var zip = new ZipInputStream(new ByteArrayInputStream(bytes))) {
            int entries = 0;
            long unpacked = 0;
            byte[] buffer = new byte[8192];
            for (ZipEntry entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
                if (++entries > MAX_DOCX_ENTRIES || entry.getName().equalsIgnoreCase("word/vbaProject.bin")) {
                    return false;
                }
                int read;
                while ((read = zip.read(buffer)) != -1) {
                    unpacked += read;
                    if (unpacked > MAX_DOCX_UNPACKED_BYTES) {
                        return false;
                    }
                }
                hasDocument |= entry.getName().equals("word/document.xml");
                hasContentTypes |= entry.getName().equals("[Content_Types].xml");
            }
            return hasDocument && hasContentTypes;
        } catch (IOException | IllegalArgumentException e) {
            return false;
        }
    }
}
