package com.mydailyprogress;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import jakarta.annotation.PostConstruct;
import java.util.TimeZone;

@SpringBootApplication
public class MyDailyProgressApplication {

    @Value("${app.timezone:Asia/Kolkata}")
    private String appTimezone;

    @PostConstruct
    public void init() {
        TimeZone.setDefault(TimeZone.getTimeZone(appTimezone));
    }

    public static void main(String[] args) {
        SpringApplication.run(MyDailyProgressApplication.class, args);
    }
}
