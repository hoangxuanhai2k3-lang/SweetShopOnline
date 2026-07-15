# Spring Boot Chatbot

This project is a Spring Boot application that implements a chatbot feature for handling customer and admin queries related to products. It utilizes a MySQL database for data storage.

## Features

- **User Interaction**: The chatbot can handle incoming queries from users and provide responses based on product information.
- **Admin Management**: Admins can retrieve conversation history and manage product-related queries.
- **Database Integration**: The application is integrated with a MySQL database for storing product details and conversation records.

## Project Structure

```
spring-boot-chatbot
├── src
│   ├── main
│   │   ├── java
│   │   │   └── com
│   │   │       └── example
│   │   │           └── chatbot
│   │   │               ├── ChatbotApplication.java
│   │   │               ├── controller
│   │   │               │   ├── ChatController.java
│   │   │               │   └── AdminController.java
│   │   │               ├── service
│   │   │               │   ├── ChatService.java
│   │   │               │   └── ProductService.java
│   │   │               ├── repository
│   │   │               │   ├── ProductRepository.java
│   │   │               │   └── ConversationRepository.java
│   │   │               ├── model
│   │   │               │   ├── Product.java
│   │   │               │   ├── Conversation.java
│   │   │               │   └── Message.java
│   │   │               ├── dto
│   │   │               │   ├── ChatRequest.java
│   │   │               │   └── ChatResponse.java
│   │   │               └── config
│   │   │                   └── DatabaseConfig.java
│   │   └── resources
│   │       ├── application.yml
│   │       ├── schema.sql
│   │       └── data.sql
│   └── test
│       └── java
│           └── com
│               └── example
│                   └── chatbot
│                       └── ChatServiceTest.java
├── pom.xml
├── docker-compose.yml
├── Dockerfile
├── .gitignore
└── README.md
```

## Setup Instructions

1. **Clone the Repository**: 
   ```
   git clone <repository-url>
   cd spring-boot-chatbot
   ```

2. **Configure Database**: Update the `application.yml` file with your MySQL database connection details.

3. **Run the Application**: Use the following command to start the Spring Boot application:
   ```
   mvn spring-boot:run
   ```

4. **Access the Chatbot**: The chatbot can be accessed via the defined endpoints in the `ChatController`.

## Usage Guidelines

- Users can send queries to the chatbot, and it will respond based on the product information stored in the database.
- Admins can retrieve conversation history and manage products through the admin endpoints.

## Technologies Used

- Spring Boot
- MySQL
- Maven
- Docker

## License

This project is licensed under the MIT License.