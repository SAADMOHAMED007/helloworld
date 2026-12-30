package tn.esprit.internshipservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@org.springframework.scheduling.annotation.EnableScheduling
@SpringBootApplication
public class InternshipServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(InternshipServiceApplication.class, args);
	}

}
