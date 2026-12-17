FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY backend/pom.xml backend/pom.xml
COPY content content
COPY backend/src backend/src
RUN --mount=type=cache,target=/root/.m2 mvn -U -f backend/pom.xml package -DskipTests --batch-mode -q
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S portfolio && adduser -S portfolio -G portfolio
WORKDIR /app
COPY --from=build /build/backend/target/portfolio-1.0.0.jar app.jar
COPY --from=build /build/content/profile/Parth-Dhote-FDE-Backend-2026-12-03.pdf /app/resume/Parth-Dhote-Resume.pdf
USER portfolio
ENV SERVER_ADDRESS=0.0.0.0
ENV RESUME_PATH=/app/resume/Parth-Dhote-Resume.pdf
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=70","-jar","app.jar"]
