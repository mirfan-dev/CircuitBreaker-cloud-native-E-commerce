package com.axlero.filter;

import com.axlero.security.JwtToken;
import com.axlero.util.AppConstant;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.PathContainer;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.util.pattern.PathPatternParser;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class JwtGatewayFilter implements GatewayFilter, Ordered {

    private final JwtToken jwtToken;

    private static final PathPatternParser PATH_PATTERN_PARSER =
            new PathPatternParser();




    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {

        String path= exchange.getRequest().getURI().getPath();
        String method = exchange.getRequest().getMethod().name();



        if (isPublicRequest(path,method)) {
            return chain.filter(exchange);
        }

        String authHeader= exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorized(exchange);
        }
        String token = authHeader.substring(7).trim();
        if (!jwtToken.validateToken(token)){
            return unauthorized(exchange);
        }

        String role = jwtToken.getRole(token);
        String userId = jwtToken.getUserId(token);

        if (role != null && role.startsWith("ROLE_")) {
            role = role.substring(5);
        }
        if(!isAuthorized(role, path,userId, method)) {
            return forbidden(exchange);
        }

        ServerHttpRequest mutated = exchange.getRequest().mutate()
                .header("X-User-Id", userId)
                .header("X-User-Role", role)
                .build();
        return chain.filter(exchange.mutate().request(mutated).build());
    }

    @Override
    public int getOrder() {
        return -1;
    }

    private boolean isPublicRequest(String path, String method) {
        boolean matchesPublicUrls = Arrays.stream(AppConstant.PUBLIC_URLS)
                .map(PATH_PATTERN_PARSER::parse)
                .anyMatch(pattern -> pattern.matches(PathContainer.parsePath(path)));

        if (matchesPublicUrls) {
            return true;
        }
        if (HttpMethod.GET.matches(method)) {
            return path.startsWith("/api/products") || path.startsWith("/api/categories");
        }

        return false;
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange){
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }

    private Mono<Void> forbidden(ServerWebExchange exchange){
        exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
        return exchange.getResponse().setComplete();
    }

    private static final Map<String, Map<String, List<String>>> ROLE_API_PERMISSION = Map.of(
            "ADMIN", Map.of(
                    "GET", List.of("/api/products", "/api/categories", "/api/order", "/api/users", "/api/cart"),
                    "POST", List.of("/api/products", "/api/categories", "/api/cart", "/api/order"),
                    "PUT", List.of("/api/products", "/api/categories", "/api/users", "/api/cart"),
                    "PATCH", List.of("/api/order"),
                    "DELETE", List.of("/api/products", "/api/categories", "/api/users", "/api/cart")
            ),
            "USER", Map.of(
                    "GET", List.of("/api/products", "/api/categories", "/api/order", "/api/cart", "/api/users"),
                    "POST", List.of("/api/cart", "/api/order"),
                    "PUT", List.of("/api/users"),
                    "DELETE", List.of("/api/cart")
            )
    );

    private boolean isAuthorized(String role, String userId, String path, String method) {
        Map<String, List<String>> permission = ROLE_API_PERMISSION.get(role);
        if (permission == null) {
            return false;
        }
        List<String> allowedPaths = permission.get(method);
        if (allowedPaths == null || allowedPaths.stream().noneMatch(path::startsWith)) {
            return false;
        }

        if ("USER".equals(role)) {
            if (path.startsWith("/api/users")) {
                return path.equals("/api/users/" + userId);
            }
            if (path.startsWith("/api/cart")) {
                return path.equals("/api/cart/" + userId)
                        || path.startsWith("/api/cart/" + userId + "/");
            }
            if (path.startsWith("/api/order")) {
                if (path.equals("/api/order/all")) {
                    return false;
                }
                if (path.startsWith("/api/order/customer/")) {
                    return path.equals("/api/order/customer/" + userId);
                }
            }
        }

        return true;
    }
}