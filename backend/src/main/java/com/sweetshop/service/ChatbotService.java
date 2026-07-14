package com.sweetshop.service;

import com.sweetshop.dto.ChatbotProductResponse;
import com.sweetshop.dto.ChatbotRequest;
import com.sweetshop.dto.ChatbotResponse;
import com.sweetshop.entity.Product;
import com.sweetshop.entity.Category;
import com.sweetshop.repository.ProductRepository;
import com.sweetshop.repository.CategoryRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ChatbotService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public ChatbotResponse ask(ChatbotRequest request) {
        // Phòng hờ request hoặc message bị null
        if (request == null || request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return new ChatbotResponse(
                    "Xin chào! SweetShop có thể giúp gì cho bạn? Bạn có thể hỏi về sản phẩm, giá bán hoặc danh mục bánh ngọt nhé.",
                    new ArrayList<>(),
                    getDefaultSuggestions(false));
        }

        String message = request.getMessage().trim().toLowerCase();
        String answer = "Xin chào! SweetShop có thể giúp gì cho bạn? Bạn có thể hỏi về sản phẩm, giá bán hoặc danh mục bánh ngọt nhé.";
        List<ChatbotProductResponse> products = new ArrayList<>();

        // Kiểm tra quyền ADMIN từ Security Context an toàn
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = false;
        if (auth != null && auth.getAuthorities() != null) {
            isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));
        }

        List<String> suggestions = getDefaultSuggestions(isAdmin);

        // Lấy tất cả sản phẩm để tránh lỗi truy vấn lúc database trống
        List<Product> allProducts = productRepository.findAll();
        if (allProducts == null) {
            allProducts = new ArrayList<>();
        }

        // 1. XỬ LÝ CHO ADMIN
        if (isAdmin && (message.contains("hết hàng") || message.contains("out of stock"))) {
            List<Product> outOfStock = allProducts.stream()
                    .filter(p -> p != null && (p.getStockQuantity() == null ? 0 : p.getStockQuantity()) <= 0)
                    .collect(Collectors.toList());

            if (outOfStock.isEmpty()) {
                answer = "Tuyệt vời! Hiện tại không có sản phẩm nào bị hết hàng.";
            } else {
                answer = "Dưới đây là danh sách các sản phẩm đã hết hàng trong kho:";
                products = outOfStock.stream().map(this::toProductResponse).collect(Collectors.toList());
            }
        } else if (isAdmin
                && (message.contains("sắp hết") || message.contains("tồn kho thấp") || message.contains("dưới 5"))) {
            List<Product> lowStock = allProducts.stream()
                    .filter(p -> p != null && p.getStockQuantity() != null && p.getStockQuantity() > 0
                            && p.getStockQuantity() <= 5)
                    .collect(Collectors.toList());

            if (lowStock.isEmpty()) {
                answer = "Kho hàng ổn định, không có sản phẩm nào sắp hết hàng (dưới 5 cái).";
            } else {
                answer = "Cảnh báo! Các sản phẩm sau đây sắp hết hàng trong kho:";
                products = lowStock.stream().map(this::toProductResponse).collect(Collectors.toList());
            }
        } else if (isAdmin && (message.contains("bao nhiêu sản phẩm") || message.contains("thống kê")
                || message.contains("tổng số"))) {
            long total = allProducts.size();
            long active = allProducts.stream().filter(p -> p != null && p.getStatus() != null && p.getStatus()).count();
            long hidden = total - active;
            answer = String.format(
                    "Báo cáo hệ thống: Hiện đang có tổng cộng %d sản phẩm trong Database. Trong đó: %d sản phẩm đang hoạt động và %d sản phẩm đang bị ẩn.",
                    total, active, hidden);
        } else if (isAdmin && message.contains("đang ẩn")) {
            List<Product> hiddenProducts = allProducts.stream()
                    .filter(p -> p != null && p.getStatus() != null && !p.getStatus())
                    .collect(Collectors.toList());
            if (hiddenProducts.isEmpty()) {
                answer = "Hiện không có sản phẩm nào đang ẩn.";
            } else {
                answer = "Đây là danh sách sản phẩm đang ẩn đối với khách hàng:";
                products = hiddenProducts.stream().map(this::toProductResponse).collect(Collectors.toList());
            }
        }

        // 2. XỬ LÝ CHUNG (CẢ CUSTOMER & ADMIN)
        else if (message.contains("danh mục") || message.contains("loại bánh")) {
            List<Category> categories = categoryRepository.findAll();
            if (categories == null || categories.isEmpty()) {
                answer = "Hiện tại cửa hàng chưa có danh mục sản phẩm nào.";
            } else {
                String catList = categories.stream().map(Category::getName).collect(Collectors.joining(", "));
                answer = "SweetShop hiện đang bán các dòng sản phẩm thuộc danh mục: " + catList
                        + ". Bạn muốn tìm bánh thuộc loại nào?";
            }
        } else if (message.contains("nổi bật") || message.contains("bán chạy")) {
            List<Product> featured = allProducts.stream()
                    .filter(p -> p != null && (p.getStatus() == null || p.getStatus()) && p.getFeatured() != null
                            && p.getFeatured())
                    .limit(5)
                    .collect(Collectors.toList());

            answer = "Gợi ý cho bạn các sản phẩm nổi bật và được yêu thích nhất tại SweetShop:";
            products = featured.stream().map(this::toProductResponse).collect(Collectors.toList());
        } else if (message.contains("mới nhất") || message.contains("mới ra")) {
            List<Product> newest = allProducts.stream()
                    .filter(p -> p != null && (p.getStatus() == null || p.getStatus()))
                    .sorted((p1, p2) -> {
                        Long id1 = p1.getId() != null ? p1.getId() : 0L;
                        Long id2 = p2.getId() != null ? p2.getId() : 0L;
                        return id2.compareTo(id1);
                    })
                    .limit(5)
                    .collect(Collectors.toList());

            answer = "Dưới đây là những món bánh mới ra lò nóng hổi tại cửa hàng:";
            products = newest.stream().map(this::toProductResponse).collect(Collectors.toList());
        } else if (message.contains("còn hàng")) {
            List<Product> inStock = allProducts.stream()
                    .filter(p -> p != null && (p.getStatus() == null || p.getStatus()) && p.getStockQuantity() != null
                            && p.getStockQuantity() > 0)
                    .limit(5)
                    .collect(Collectors.toList());
            answer = "SweetShop có rất nhiều bánh ngon sẵn sàng phục vụ. Đây là một vài sản phẩm đang còn hàng:";
            products = inStock.stream().map(this::toProductResponse).collect(Collectors.toList());
        } else {
            String productKeyword = extractProductKeyword(message);
            final String finalKeyword = productKeyword.isBlank() ? message : productKeyword;
            final boolean adminRole = isAdmin;

            boolean askingPrice = message.contains("giá")
                    || message.contains("bao nhiêu")
                    || message.contains("nhiêu tiền");

            List<Product> searchResults = allProducts.stream()
                    .filter(p -> p != null && p.getName() != null)
                    .filter(p -> p.getName().toLowerCase().contains(finalKeyword))
                    .filter(p -> adminRole || (p.getStatus() == null || p.getStatus()))
                    .collect(Collectors.toList());

            if (!searchResults.isEmpty()) {
                if (askingPrice) {
                    answer = "SweetShop tìm thấy các sản phẩm phù hợp kèm giá bán:";
                } else {
                    answer = "SweetShop tìm thấy " + searchResults.size()
                            + " sản phẩm phù hợp với yêu cầu của bạn:";
                }

                products = searchResults.stream()
                        .map(this::toProductResponse)
                        .collect(Collectors.toList());
            } else {
                answer = "Xin lỗi, SweetShop chưa tìm thấy sản phẩm nào khớp với từ khóa \""
                        + finalKeyword
                        + "\". Bạn thử nhập tên bánh khác xem sao nhé!";
            }
        }
        return new ChatbotResponse(answer, products, suggestions);
    }

    private String extractProductKeyword(String message) {
        if (message == null) {
            return "";
        }

        String keyword = message.toLowerCase().trim();

        keyword = keyword.replace("giá bao nhiêu", "");
        keyword = keyword.replace("bao nhiêu tiền", "");
        keyword = keyword.replace("nhiêu tiền", "");
        keyword = keyword.replace("bao nhiêu", "");
        keyword = keyword.replace("giá", "");
        keyword = keyword.replace("còn hàng không", "");
        keyword = keyword.replace("còn không", "");
        keyword = keyword.replace("có không", "");
        keyword = keyword.replace("có", "");
        keyword = keyword.replace("không", "");
        keyword = keyword.replace("tìm", "");
        keyword = keyword.replace("sản phẩm", "");
        keyword = keyword.replace("mua", "");
        keyword = keyword.replace("bán", "");
        keyword = keyword.replace("shop", "");
        keyword = keyword.replace("sweetshop", "");

        return keyword.replaceAll("\\s+", " ").trim();
    }

    private List<String> getDefaultSuggestions(boolean isAdmin) {
        List<String> suggestions = new ArrayList<>();
        suggestions.add("Có danh mục bánh nào?");
        suggestions.add("Sản phẩm nổi bật");
        suggestions.add("Sản phẩm mới nhất");
        if (isAdmin) {
            suggestions.add("Sản phẩm nào hết hàng?");
            suggestions.add("Sản phẩm nào sắp hết hàng?");
            suggestions.add("Thống kê sản phẩm");
        }
        return suggestions;
    }

    private ChatbotProductResponse toProductResponse(Product product) {
        if (product == null)
            return new ChatbotProductResponse();
        return new ChatbotProductResponse(
                product.getId(),
                product.getName() != null ? product.getName() : "Sản phẩm không tên",
                product.getPrice() != null ? product.getPrice() : BigDecimal.ZERO,
                product.getStockQuantity() != null ? product.getStockQuantity() : 0,
                product.getImageUrl(),
                product.getCategory() != null ? product.getCategory().getName() : "Chưa phân loại",
                product.getStatus() != null ? product.getStatus() : true,
                product.getFeatured() != null ? product.getFeatured() : false);
    }
}