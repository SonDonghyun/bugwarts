package com.example.magicbug.global.security.config;

import com.example.magicbug.global.security.jwt.JwtAuthenticationEntryPoint;
import com.example.magicbug.global.security.oauth2.handler.OIDCLoginSuccessHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.Duration;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final OIDCLoginSuccessHandler successHandler;
    private final AuthenticationFailureHandler failureHandler;
    private final OAuth2UserService<OidcUserRequest, OidcUser> customOidcUserService;
    private final JwtDecoder jwtDecoder;
    private JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

    private static final String ACTUATOR_URLS = "/actuator/**";     // 운영, 모니터링 엔드포인트
    private static final String[] OAUTH2_URLS = {"/oauth2/**", "/login/oauth2/**"};
    private static final String[] AUTH_URLS = {"/auth/refresh", "/auth/logout"};

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(c -> c.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(ACTUATOR_URLS).permitAll()
                .requestMatchers(OAUTH2_URLS).permitAll()
                .requestMatchers(AUTH_URLS).permitAll()
                .requestMatchers("/books/today").permitAll()
                .anyRequest().authenticated()
            )
                .exceptionHandling(exception -> {exception.authenticationEntryPoint(jwtAuthenticationEntryPoint);})
            // 소셜 로그인 수행
            .oauth2Login(oauth -> oauth
                .userInfoEndpoint(u -> u.oidcUserService(customOidcUserService))
                .successHandler(successHandler)
                .failureHandler(failureHandler)
            )
            // 액세스 토큰 검증
            .oauth2ResourceServer(o -> o
                    .jwt(j -> j
                            .decoder(jwtDecoder)
                            .jwtAuthenticationConverter(new CustomJwtAuthConverter())
                    ) // JwtDecoder 빈을 사용
                    .authenticationEntryPoint(new BearerTokenAuthenticationEntryPoint())
                    .accessDeniedHandler(new BearerTokenAccessDeniedHandler())
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();

        cfg.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5500",      // VSCode Live Server
                "http://127.0.0.1:5500",
                "https://j13a206.p.ssafy.io"  // 배포 도메인
        ));

        cfg.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setAllowCredentials(true);
        cfg.setExposedHeaders(List.of("Authorization", "Set-Cookie"));
        cfg.setMaxAge(Duration.ofHours(1));

        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", cfg);
        return src;
    }
}
