FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN apk add --no-cache maven && mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S skillbridge && adduser -S skillbridge -G skillbridge
COPY --from=build /app/target/skillbridge-backend-1.0.0.jar app.jar
RUN mkdir -p /app/uploads && chown -R skillbridge:skillbridge /app
USER skillbridge
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
