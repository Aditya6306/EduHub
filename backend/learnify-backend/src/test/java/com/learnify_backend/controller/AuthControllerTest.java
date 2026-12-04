package com.learnify_backend.controller;

import com.learnify_backend.dto.JwtAuthResponse;
import com.learnify_backend.dto.LoginDto;
import com.learnify_backend.dto.UserDto;
import com.learnify_backend.exception.GlobalExceptionHandler;
import com.learnify_backend.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/auth/login returns 200 and JWT token on valid credentials")
    void loginSuccess_returnsTokenAndUser() throws Exception {
        UserDto userDto = new UserDto(1L, "Aarav", "Sharma", "student@example.com", null, "STUDENT", null);
        JwtAuthResponse authResponse = new JwtAuthResponse();
        authResponse.setAccessToken("sample-jwt-token");
        authResponse.setUser(userDto);

        when(authService.login(any(LoginDto.class))).thenReturn(authResponse);

        String requestBody = """
                {
                  "email": "student@example.com",
                  "password": "Password123"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("sample-jwt-token"))
                .andExpect(jsonPath("$.user.email").value("student@example.com"))
                .andExpect(jsonPath("$.user.role").value("STUDENT"));
    }

    @Test
    @DisplayName("POST /api/auth/login returns 401 when credentials are invalid")
    void loginFailure_invalidCredentials_returnsUnauthorized() throws Exception {
        when(authService.login(any(LoginDto.class)))
                .thenThrow(new BadCredentialsException("Invalid email or password"));

        String requestBody = """
                {
                  "email": "student@example.com",
                  "password": "WrongPassword"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    @DisplayName("POST /api/auth/login returns 400 with field errors when email/password fail validation")
    void loginValidationFailure_returnsBadRequest() throws Exception {
        String invalidBody = """
                {
                  "email": "not-an-email",
                  "password": ""
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());

        verifyNoInteractions(authService);
    }

    @Test
    @DisplayName("POST /api/auth/register returns 400 when role, password, or OTP fails validation")
    void registerValidationFailure_returnsBadRequest() throws Exception {
        String invalidRegisterBody = """
                {
                  "firstName": "A",
                  "lastName": "Sharma",
                  "email": "student@example.com",
                  "password": "short",
                  "confirmPassword": "short",
                  "role": "SUPERADMIN",
                  "otp": "12ab"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidRegisterBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors.firstName").exists())
                .andExpect(jsonPath("$.errors.password").exists())
                .andExpect(jsonPath("$.errors.role").exists())
                .andExpect(jsonPath("$.errors.otp").exists());

        verifyNoInteractions(authService);
    }
}
