FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /build
COPY gradlew .
COPY gradle gradle
COPY settings.gradle build.gradle .
COPY src src
RUN ./gradlew build
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /build/build/libs/space.jar /app/space.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/space.jar"]
