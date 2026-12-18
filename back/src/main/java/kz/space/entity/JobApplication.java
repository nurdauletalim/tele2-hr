package kz.space.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@Entity
@Table(name = "applications")
public class JobApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String job;
    private String title;
    private String email;
    private Instant consentAt = Instant.now();
    private String sample;
    private String stage = "new";
    private String fullName;
    private String phone;
    private String resumeExt;
    private byte[] resume;
    @Column(columnDefinition = "text")
    private String motivation;
}
