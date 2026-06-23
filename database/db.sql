CREATE DATABASE IF NOT EXISTS sweet_shop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sweet_shop_db;

INSERT INTO roles(name) VALUES ('ADMIN'), ('CUSTOMER');
INSERT INTO categories(name, description, status) VALUES
('Bánh kem', 'Các loại bánh kem sinh nhật, bánh kem mini', true),
('Bánh ngọt', 'Các loại bánh ngọt dùng hằng ngày', true),
('Cupcake', 'Cupcake nhiều hương vị', true),
('Bánh quy', 'Bánh quy đóng hộp', true);
INSERT INTO products(name, description, price, stock_quantity, image_url, featured, status, category_id) VALUES
('Bánh kem dâu tây', 'Bánh kem dâu tây mềm mịn, phù hợp sinh nhật', 250000, 20, '/images/cake-1.jpg', true, true, 1),
('Cupcake socola', 'Cupcake socola nhỏ gọn, vị ngọt vừa', 35000, 50, '/images/cake-2.jpg', true, true, 3),
('Bánh quy bơ', 'Bánh quy bơ thơm giòn đóng hộp', 120000, 30, '/images/cake-3.jpg', false, true, 4);
