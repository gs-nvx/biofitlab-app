package com.biofitlab.app.auth;

import com.biofitlab.app.auth.service.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService userDetailsService;

    private static final String CLIENTE = "CLIENTE";
    private static final String ADMIN = "ADMIN";
    private static final String ALLENAMENTI_ENDPOINT = "/api/v1/allenamenti/**";
    private static final String DIETE_ENDPOINT = "/api/v1/diete/**";

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          CustomUserDetailsService userDetailsService) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, CorsConfigurationSource corsConfigurationSource) {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/v1/auth/**").permitAll()
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers("/api/v1/gestionale/**").hasRole(ADMIN)

                        .requestMatchers("/api/v1/allenamenti/schede/me/**").hasRole(CLIENTE)
                        .requestMatchers(HttpMethod.POST, "/api/v1/allenamenti/feedback").hasRole(CLIENTE)
                        .requestMatchers("/api/v1/allenamenti/esecuzioni/me").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/allenamenti/esecuzioni").authenticated()
                        .requestMatchers(HttpMethod.GET, ALLENAMENTI_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.POST, ALLENAMENTI_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.PUT, ALLENAMENTI_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.DELETE, ALLENAMENTI_ENDPOINT).hasRole(ADMIN)

                        .requestMatchers("/api/v1/diete/piani/me/**").hasRole(CLIENTE)
                        .requestMatchers(HttpMethod.GET, "/api/v1/diete/pasto-alimenti/*/alternative").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/diete/selezioni").hasRole(CLIENTE)
                        .requestMatchers(HttpMethod.POST, "/api/v1/diete/feedback").hasRole(CLIENTE)
                        .requestMatchers(HttpMethod.GET, DIETE_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.POST, DIETE_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.PUT, DIETE_ENDPOINT).hasRole(ADMIN)
                        .requestMatchers(HttpMethod.DELETE, DIETE_ENDPOINT).hasRole(ADMIN)

                        .requestMatchers("/api/v1/progressi/*/me").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/progressi/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/v1/progressi/obiettivi/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/progressi/**").hasRole(ADMIN)

                        .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/v1/appuntamenti/disponibilita").authenticated()
                        .requestMatchers("/api/v1/appuntamenti/disponibilita/**").hasRole(ADMIN)

                        .requestMatchers("/api/v1/appuntamenti/me").authenticated()
                        .requestMatchers("/api/v1/appuntamenti/finestre-libere").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/appuntamenti").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/v1/appuntamenti/*/annulla").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/v1/appuntamenti/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.POST, "/api/v1/appuntamenti/*/completa").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/appuntamenti").hasRole(ADMIN)

                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}