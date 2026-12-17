package kz.space.service.impl;

import jakarta.servlet.http.HttpServletRequest;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipInputStream;

import static kz.space.Validation.require;

public final class ResumeValidator {
    private ResumeValidator() {}

    public static String field(HttpServletRequest request, String key) {
        String[] values = request.getParameterValues(key);
        if (values == null) return "";
        require(values.length==1,422,"input");
        return values[0].strip();
    }

    public static boolean phone(String value) {
        int n = value.replaceAll("\\D","").length();
        return n>=7 && n<=15 && value.length()<=24 && value.matches("\\+?[0-9() .-]+");
    }

    public static boolean valid(String ext, byte[] bytes) {
        if (bytes.length==0 || bytes.length>5*1024*1024) return false;
        if (ext.equals(".pdf")) {
            String data = new String(bytes, StandardCharsets.ISO_8859_1);
            return data.startsWith("%PDF-") && data.contains("%%EOF");
        }
        if (!ext.equals(".docx")) return false;
        boolean document=false, types=false;
        try (var zip = new ZipInputStream(new ByteArrayInputStream(bytes))) {
            int count=0,total=0;
            byte[] buffer=new byte[8192];
            for (var entry=zip.getNextEntry(); entry!=null; entry=zip.getNextEntry()) {
                if (++count>1000 || entry.getName().equalsIgnoreCase("word/vbaProject.bin")) return false;
                for (int n;(n=zip.read(buffer))!=-1;) if ((total+=n)>50*1024*1024) return false;
                document |= entry.getName().equals("word/document.xml");
                types |= entry.getName().equals("[Content_Types].xml");
            }
            return document && types;
        } catch (IOException | IllegalArgumentException ex) { return false; }
    }
}
