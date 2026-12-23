package com.personalos;

import com.personalos.common.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class PersonalOsApplication {

    public static void main(String[] args) {
        SpringApplication.run(PersonalOsApplication.class, args);
    }
}
