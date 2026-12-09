package com.learnify_backend.service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private static final String BREVO_URL = "https://api.brevo.com/v3/smtp/email";
    private static final String RESEND_URL = "https://api.resend.com/emails";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.mail.brevo-api-key:}")
    private String brevoApiKey;

    @Value("${app.mail.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.mail.from:}")
    private String fromEmail;

    @Value("${app.mail.resend-from:onboarding@resend.dev}")
    private String resendFromEmail;

    public void sendOtp(String toEmail, String otp) {
        String subject = "EduHub - OTP Verification";
        String body = "Your EduHub verification OTP is: " + otp;

        if (brevoApiKey != null && !brevoApiKey.isBlank()) {
            sendViaBrevo(toEmail, subject, body);
            return;
        }
        if (resendApiKey != null && !resendApiKey.isBlank()) {
            sendViaResend(toEmail, subject, body);
            return;
        }
        sendViaSmtp(toEmail, subject, body);
    }

    private void sendViaBrevo(String toEmail, String subject, String text) {
        String sender = (fromEmail != null && !fromEmail.isBlank()) ? fromEmail : toEmail;
        String payload = String.format(
                "{\"sender\":{\"name\":\"EduHub\",\"email\":\"%s\"},\"to\":[{\"email\":\"%s\"}],\"subject\":\"%s\",\"textContent\":\"%s\"}",
                escapeJson(sender), escapeJson(toEmail), escapeJson(subject), escapeJson(text));
        postJson(BREVO_URL, "api-key", brevoApiKey.trim(), payload, "Brevo");
    }

    private void sendViaResend(String toEmail, String subject, String text) {
        String sender = (resendFromEmail != null && !resendFromEmail.isBlank())
                ? resendFromEmail
                : "onboarding@resend.dev";
        String payload = String.format(
                "{\"from\":\"%s\",\"to\":[\"%s\"],\"subject\":\"%s\",\"text\":\"%s\"}",
                escapeJson(sender), escapeJson(toEmail), escapeJson(subject), escapeJson(text));
        postJson(RESEND_URL, "Authorization", "Bearer " + resendApiKey.trim(), payload, "Resend");
    }

    private void postJson(String url, String authHeader, String authValue, String payload, String provider) {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(15))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .header(authHeader, authValue)
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("{} email API failed: status={} body={}", provider, response.statusCode(), response.body());
                throw new IllegalStateException(provider + " email delivery failed with status " + response.statusCode());
            }
            log.info("OTP email sent via {}", provider);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while sending email via " + provider, ex);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to call " + provider + " email API", ex);
        }
    }

    private void sendViaSmtp(String toEmail, String subject, String text) {
        if (mailSender == null) {
            throw new IllegalStateException("No email provider configured (set BREVO_API_KEY, RESEND_API_KEY, or SMTP credentials)");
        }
        SimpleMailMessage message = new SimpleMailMessage();
        if (fromEmail != null && !fromEmail.isBlank()) {
            message.setFrom(fromEmail);
        }
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }

    private static String escapeJson(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }
}
