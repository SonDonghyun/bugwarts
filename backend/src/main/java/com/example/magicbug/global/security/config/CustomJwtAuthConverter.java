package com.example.magicbug.global.security.config;

import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import java.util.Collection;

public class CustomJwtAuthConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private final JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Collection<GrantedAuthority> authorities = authoritiesConverter.convert(jwt);

        Long id = Long.valueOf(jwt.getSubject());   // sub = memberId = StringType
        String email = jwt.getClaim("email");
        String nickname = jwt.getClaim("nickname");

        CustomUserDetail principal = new CustomUserDetail(id, email, nickname);

        return new UsernamePasswordAuthenticationToken(principal, "N/A", authorities);
    }
}
