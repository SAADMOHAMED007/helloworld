FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
COPY src src
RUN --mount=type=cache,target=/root/.m2 mvn -ntp package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /workspace/target/eureka-server-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8761
RUN mkdir -p /app/data && chown 10001:10001 /app/data
USER 10001:10001
ENTRYPOINT ["java", "-jar", "app.jar"]
