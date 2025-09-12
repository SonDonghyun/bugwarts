package com.example.magicbug.global.security.config;

import com.example.magicbug.global.security.oauth2.handler.OIDCLoginSuccessHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final OIDCLoginSuccessHandler successHandler;
    private final AuthenticationFailureHandler failureHandler;

    private final OAuth2UserService<OidcUserRequest, OidcUser> customOidcUserService;

    private static final String[] AUTH_URLS = {"/oauth2/**", "/login/oauth2/**"};

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/**").permitAll()
                .requestMatchers(AUTH_URLS).permitAll()
                .anyRequest().authenticated()
            )
            // TODO : jwt -> decoder (찾아보셈)
            .oauth2Login(oauth -> oauth
                .userInfoEndpoint(u -> u.oidcUserService(customOidcUserService))
                .successHandler(
                    successHandler
//                    (req, res, auth) -> {
//                        // 여기서 우리 서비스의 JWT를 만들어 앱/프론트로 전달
//                        OAuth2User principal = (OAuth2User) auth.getPrincipal();
//                        // TODO: 카카오 프로필 파싱 예: principal.getAttributes()
//                        String jwt = "temp";/* TODO: 우리 JwtService로 액세스 토큰 생성 */
//                        res.sendRedirect(
//                            "https://your-frontend.example.com/login/success?token=" + jwt);
//                    }
                )
                .failureHandler(failureHandler)
            );
        return http.build();
    }
}