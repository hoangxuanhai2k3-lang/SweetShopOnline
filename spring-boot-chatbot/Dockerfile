FROM openjdk:11-jre-slim
VOLUME /tmp
COPY target/chatbot-0.0.1-SNAPSHOT.jar chatbot.jar
ENTRYPOINT ["java","-jar","/chatbot.jar"]