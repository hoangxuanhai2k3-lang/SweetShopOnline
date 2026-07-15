package com.sweetshop.config;

import com.sweetshop.entity.Product;
import com.sweetshop.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.Optional;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DatabaseSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println("=== Starting Database Seeding/Update ===");

        // 1. Update Cupcake Socola description with 17-point HTML
        Optional<Product> cupcakeOpt = productRepository.findById(2L);
        if (cupcakeOpt.isPresent()) {
            Product cupcake = cupcakeOpt.get();
            String description = "<div class='spec-container'>" +
                    "<div class='spec-intro'><p><strong>Cupcake Socola SweetShop Premium</strong> là sự kết hợp hoàn hảo giữa cốt bánh gato cacao mềm ẩm và lớp kem bơ socola sánh mịn, béo ngậy. Từng chiếc bánh được chế biến thủ công tỉ mỉ, mang lại hương vị ngọt ngào quyện chút đắng nhẹ đặc trưng của cacao Bỉ thượng hạng.</p></div>" +
                    "<h3>Hồ sơ công bố sản phẩm (17 Tiêu chí chất lượng & kỹ thuật)</h3>" +
                    "<table class='spec-table'>" +
                    "<tbody>" +
                    "<tr><td><strong>1. Tên sản phẩm</strong></td><td>Cupcake Socola SweetShop Premium</td></tr>" +
                    "<tr><td><strong>2. Nguyên liệu chính</strong></td><td>Bột mì hảo hạng, bột cacao nguyên chất 100% nhập khẩu từ Bỉ, bơ lạt tự nhiên nhập New Zealand, đường mía tinh luyện Biên Hòa, trứng gà ta hữu cơ (đạt chuẩn VietGAP), sữa tươi không đường TH True Milk, kem whipping cream Anchor.</td></tr>" +
                    "<tr><td><strong>3. Nhà cung cấp</strong></td><td>" +
                    "<ul>" +
                    "<li>Công ty TNHH Nguyên liệu bánh Tân Nhất Hương (cung cấp bột mì, whipping cream).</li>" +
                    "<li>Công ty Cổ phần Sữa TH (cung cấp sữa tươi sạch TH True Milk).</li>" +
                    "<li>Trang trại hữu cơ đạt chuẩn VietGAP Hòa Bình (cung cấp trứng tươi sạch).</li>" +
                    "<li>Công ty TNHH Puratos Grand-Place Việt Nam (cung cấp bột cacao Bỉ).</li>" +
                    "</ul></td></tr>" +
                    "<tr><td><strong>4. Bảo quản & vận chuyển nguyên liệu</strong></td><td>" +
                    "<ul>" +
                    "<li><strong>Bảo quản:</strong> Bột và cacao để nơi khô ráo thoáng mát (&lt; 25°C). Bơ, sữa, whipping cream giữ lạnh (2°C - 4°C). Trứng bảo quản mát (10°C - 15°C).</li>" +
                    "<li><strong>Vận chuyển:</strong> Xe chuyên dụng có giữ lạnh đối với nguyên liệu tươi. Xe thùng kín che chắn đối với nguyên liệu khô.</li>" +
                    "<li><strong>Tiếp nhận:</strong> Kiểm tra nghiêm ngặt xuất xứ CO/CQ, hạn sử dụng, bao bì nguyên vẹn, nhiệt độ tiếp nhận hàng lạnh dưới 5°C.</li>" +
                    "</ul></td></tr>" +
                    "<tr><td><strong>5. Quy cách thành phẩm</strong></td><td>" +
                    "<ul>" +
                    "<li><strong>Chỉ tiêu cảm quan:</strong> Màu nâu đậm đặc trưng của cacao, cốt bánh xốp mềm ẩm, kem mịn màng, mùi thơm bơ sữa quyện vị cacao đắng nhẹ.</li>" +
                    "<li><strong>Chỉ tiêu vi sinh:</strong> Đạt chuẩn an toàn vệ sinh thực phẩm (TCVN 8275-1:2010), không phát hiện Salmonella hay E.coli.</li>" +
                    "<li><strong>Quản lý chất lượng:</strong> Áp dụng nghiêm ngặt hệ thống quản lý chất lượng tiêu chuẩn HACCP và ISO 22000:2018.</li>" +
                    "</ul></td></tr>" +
                    "<tr><td><strong>6. Thành phần khác</strong></td><td>Vani tự nhiên chiết xuất từ quả vani Madagascar, muối hồng Himalaya, baking soda nhập khẩu Mỹ.</td></tr>" +
                    "<tr><td><strong>7. Quy trình công nghệ</strong></td><td>" +
                    "<ul>" +
                    "<li><strong>Quy trình sản xuất:</strong> Rây bột & trộn khô -&gt; Đánh trứng sữa đường -&gt; Trộn hỗn hợp ướt và khô -&gt; Rót khuôn -&gt; Nướng bánh (170°C trong 22 phút) -&gt; Làm nguội -&gt; Bắt kem trang trí -&gt; Kiểm tra chất lượng -&gt; Đóng gói.</li>" +
                    "<li><strong>Đặc tính kỹ thuật:</strong> Bánh dạng cupcake nhỏ gọn, đường kính đáy 5cm, cao 6.5cm, khối lượng 65g/cái.</li>" +
                    "<li><strong>Lĩnh vực áp dụng:</strong> Ẩm thực, bánh tráng miệng ngọt, phục vụ tiệc trà, tiệc hội nghị, tiệc sinh nhật.</li>" +
                    "<li><strong>Nhà xưởng & nhiên liệu:</strong> Nhà xưởng khép kín đạt chuẩn GMP, trang bị hệ thống lọc khí HEPA. Nhiên liệu sử dụng: điện năng công nghiệp 3 pha.</li>" +
                    "</ul></td></tr>" +
                    "<tr><td><strong>8. Bao bì sản phẩm</strong></td><td>Đựng trong hộp nhựa PET chuyên dụng cho thực phẩm (đạt tiêu chuẩn FDA), đế lót giấy chống dính. Hộp ngoài bằng carton kraft thân thiện môi trường có quai xách tiện lợi.</td></tr>" +
                    "<tr><td><strong>9. Điều kiện bảo quản bánh</strong></td><td>Bảo quản lạnh ở nhiệt độ ổn định 2°C - 6°C để giữ được độ mịn và kết cấu của kem sữa. Tránh ánh nắng mặt trời trực tiếp.</td></tr>" +
                    "<tr><td><strong>10. Điều kiện phân phối & vận chuyển</strong></td><td>Vận chuyển bằng xe lạnh chuyên dụng hoặc thùng giữ nhiệt có đá gel chuyên dụng, duy trì nhiệt độ dưới 8°C trong suốt quá trình giao hàng để tránh tan chảy kem.</td></tr>" +
                    "<tr><td><strong>11. Thời hạn sử dụng</strong></td><td>3 ngày kể từ ngày sản xuất khi bảo quản lạnh (2°C - 6°C); 24 giờ ở nhiệt độ phòng thoáng mát (&lt; 24°C).</td></tr>" +
                    "<tr><td><strong>12. Thời hạn lưu thông</strong></td><td>Bán trực tiếp tại cửa hàng và giao hàng nhanh trong vòng 2 giờ kể từ khi xuất kho để đảm bảo chất lượng ngon nhất.</td></tr>" +
                    "<tr><td><strong>13. Yêu cầu về dán nhãn</strong></td><td>Nhãn dán đầy đủ thông tin: Tên sản phẩm, Logo thương hiệu SweetShop, Ngày sản xuất, Hạn sử dụng, Thành phần chi tiết, Cảnh báo dị ứng (trứng, sữa, gluten), Hướng dẫn bảo quản, Thông tin liên hệ.</td></tr>" +
                    "<tr><td><strong>14. Điều kiện đặc biệt khác</strong></td><td>Không dùng cho người bị dị ứng hoặc mẫn cảm với gluten bột mì, trứng và sữa.</td></tr>" +
                    "<tr><td><strong>15. Công dụng của sản phẩm</strong></td><td>Cung cấp năng lượng nhanh chóng, bổ sung carbohydrate và chất béo tự nhiên. Cacao nguyên chất chứa nhiều flavonoid chống oxy hóa giúp giảm stress, cải thiện tâm trạng.</td></tr>" +
                    "<tr><td><strong>16. Đối tượng khách hàng</strong></td><td>Mọi lứa tuổi, đặc biệt là trẻ em, giới trẻ, nhân viên văn phòng và những người yêu thích hương vị socola nguyên bản.</td></tr>" +
                    "<tr><td><strong>17. Cách thức sử dụng</strong></td><td>Dùng ăn trực tiếp ngay sau khi mở hộp. Ngon hơn khi thưởng thức cùng trà nóng hoặc cà phê sữa. Sau khi lấy khỏi tủ lạnh, nên để ở nhiệt độ phòng khoảng 5-10 phút cho cốt bánh mềm ẩm nhất trước khi ăn.</td></tr>" +
                    "</tbody>" +
                    "</table>" +
                    "</div>";
            cupcake.setDescription(description);
            productRepository.save(cupcake);
            System.out.println("Updated Cupcake Socola (ID 2) successfully.");
        }

        // 2. Update blank image URLs with newly generated premium image assets
        updateProductImageIfNull(13L, "oreo_cake_1784110736892.png");
        updateProductImageIfNull(14L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(16L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(17L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(18L, "chocolate_chip_cookie_1784110768969.png");
        updateProductImageIfNull(19L, "chocolate_chip_cookie_1784110768969.png");
        updateProductImageIfNull(20L, "chocolate_chip_cookie_1784110768969.png");
        updateProductImageIfNull(21L, "chocolate_chip_cookie_1784110768969.png");
        updateProductImageIfNull(22L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(23L, "chocolate_chip_cookie_1784110768969.png");
        updateProductImageIfNull(24L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(25L, "strawberry_cupcake_1784110785365.png");
        updateProductImageIfNull(26L, "strawberry_cupcake_1784110785365.png");
        updateProductImageIfNull(27L, "strawberry_cupcake_1784110785365.png");
        updateProductImageIfNull(28L, "matcha_cookie_1784110752698.png");
        updateProductImageIfNull(29L, "glazed_donuts_1784110798908.png");
        updateProductImageIfNull(30L, "glazed_donuts_1784110798908.png");
        updateProductImageIfNull(31L, "chocolate_brownie_1784110814440.png");
        updateProductImageIfNull(32L, "passionfruit_cheesecake_1784110832265.png");
        updateProductImageIfNull(33L, "strawberry_cupcake_1784110785365.png");
        updateProductImageIfNull(34L, "chocolate_brownie_1784110814440.png");
        updateProductImageIfNull(35L, "salted_egg_sponge_cake_1784110848529.png");
        updateProductImageIfNull(36L, "oreo_cake_1784110736892.png");
        updateProductImageIfNull(37L, "oreo_cake_1784110736892.png");

        System.out.println("=== Finished Database Seeding/Update ===");
    }

    private void updateProductImageIfNull(Long productId, String imageName) {
        Optional<Product> opt = productRepository.findById(productId);
        if (opt.isPresent()) {
            Product p = opt.get();
            if (p.getImageUrl() == null || p.getImageUrl().trim().isEmpty() || p.getImageUrl().equals("null")) {
                p.setImageUrl(imageName);
                productRepository.save(p);
                System.out.println("Seeded image for product: " + p.getName() + " (ID " + productId + ")");
            }
        }
    }
}
