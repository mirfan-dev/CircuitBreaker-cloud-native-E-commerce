package com.axlero.order_service.exception;

public class ServiceUnAvailableException extends RuntimeException{

    public ServiceUnAvailableException() {
    }

    public ServiceUnAvailableException(String message) {
        super(message);
    }
}
