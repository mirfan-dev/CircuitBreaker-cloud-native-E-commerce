
package com.axlero.filter;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.stereotype.Component;

@Component
public class CustomRouteFilter
        extends AbstractGatewayFilterFactory<CustomRouteFilter.Config> {

    private final JwtGatewayFilter jwtGatewayFilter;

    public CustomRouteFilter(JwtGatewayFilter jwtGatewayFilter) {
        super(Config.class);
        this.jwtGatewayFilter = jwtGatewayFilter;
    }

    @Override
    public GatewayFilter apply(Config config) {
        return jwtGatewayFilter;
    }

    public static class Config {
    }
}
