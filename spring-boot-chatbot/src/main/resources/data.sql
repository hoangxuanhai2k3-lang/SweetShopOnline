INSERT INTO product (id, name, description, price) VALUES
(1, 'Product A', 'Description for Product A', 19.99),
(2, 'Product B', 'Description for Product B', 29.99),
(3, 'Product C', 'Description for Product C', 39.99);

INSERT INTO conversation (id, userId, messages) VALUES
(1, 'user1', 'Hello, I have a question about Product A.'),
(2, 'user2', 'Can you tell me more about Product B?');

INSERT INTO message (id, conversationId, content, timestamp) VALUES
(1, 1, 'Hello, I have a question about Product A.', '2023-10-01 10:00:00'),
(2, 1, 'Sure! What would you like to know?', '2023-10-01 10:01:00'),
(3, 2, 'Can you tell me more about Product B?', '2023-10-01 10:05:00'),
(4, 2, 'Product B is a great choice! It has many features.', '2023-10-01 10:06:00');