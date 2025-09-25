package com.example.magicbug.global.security.oauth2.handler;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

@Component
public class OIDCLoginFailureHandler implements AuthenticationFailureHandler {

    // TODO : 경로 설정
    @Value("${app.frontend.redirect-failure:http://localhost:5500/oauth/failure.html}")
    private String frontendFailUri;


    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
        AuthenticationException exception) throws IOException, ServletException {

        String target = UriComponentsBuilder.fromUriString(frontendFailUri)
            .queryParam("error", java.net.URLEncoder.encode(exception.getMessage(), StandardCharsets.UTF_8))
            .toUriString();

        response.sendRedirect(target);
    }
}
