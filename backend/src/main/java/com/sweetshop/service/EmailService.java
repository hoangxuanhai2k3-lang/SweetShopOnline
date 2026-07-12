package com.sweetshop.service;

import com.sweetshop.entity.Order;
import com.sweetshop.entity.OrderDetail;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOrderConfirmationEmail(
            String customerEmail,
            Order order,
            List<OrderDetail> orderDetails) {

        if (customerEmail == null || customerEmail.isBlank()) {
            return;
        }

        NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(
                new Locale("vi", "VN"));

        DateTimeFormatter dateTimeFormatter = DateTimeFormatter
                .ofPattern("HH:mm:ss dd/MM/yyyy");

        String orderCreatedTime = order.getCreatedAt() != null
                ? order.getCreatedAt().format(dateTimeFormatter)
                : "Đang cập nhật";

        StringBuilder productContent = new StringBuilder();

        for (OrderDetail detail : orderDetails) {
            String productName = detail.getProduct() != null
                    ? detail.getProduct().getName()
                    : "Sản phẩm";

            productContent
                    .append("- ")
                    .append(productName)
                    .append(" x ")
                    .append(detail.getQuantity())
                    .append(" | ")
                    .append(currencyFormat.format(detail.getPrice()))
                    .append("\n");
        }

        String totalAmount = order.getTotalAmount() != null
                ? currencyFormat.format(order.getTotalAmount())
                : "Đang cập nhật";

        String content = ""
                + "Xin chào " + order.getCustomerName() + ",\n\n"
                + "Cảm ơn bạn đã đặt hàng tại SweetShop.\n"
                + "Đơn hàng của bạn đã được tạo thành công.\n\n"
                + "THÔNG TIN ĐƠN HÀNG\n"
                + "Mã đơn hàng: #" + order.getId() + "\n"
                + "Ngày giờ đặt hàng: " + orderCreatedTime + "\n"
                + "Người nhận: " + order.getCustomerName() + "\n"
                + "Số điện thoại: " + order.getPhone() + "\n"
                + "Địa chỉ nhận hàng: " + order.getAddress() + "\n"
                + "Trạng thái: " + getVietnameseStatus(order.getStatus()) + "\n\n"
                + "SẢN PHẨM ĐÃ ĐẶT\n"
                + productContent
                + "\n"
                + "Tổng thanh toán: " + totalAmount + "\n\n"
                + "SweetShop sẽ xử lý đơn hàng của bạn trong thời gian sớm nhất.\n"
                + "Cảm ơn bạn đã mua sắm tại SweetShop Online.";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(customerEmail);
        message.setSubject("SweetShop - Xác nhận đơn hàng #" + order.getId());
        message.setText(content);

        mailSender.send(message);
    }

    public void sendOrderCancelledEmail(
            String customerEmail,
            Order order,
            List<OrderDetail> orderDetails,
            String cancelReason,
            LocalDateTime cancelledAt) {

        if (customerEmail == null || customerEmail.isBlank()) {
            return;
        }

        NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(
                new Locale("vi", "VN"));

        DateTimeFormatter dateTimeFormatter = DateTimeFormatter
                .ofPattern("HH:mm:ss dd/MM/yyyy");

        String orderCreatedTime = order.getCreatedAt() != null
                ? order.getCreatedAt().format(dateTimeFormatter)
                : "Đang cập nhật";

        String cancelledTime = cancelledAt != null
                ? cancelledAt.format(dateTimeFormatter)
                : LocalDateTime.now().format(dateTimeFormatter);

        StringBuilder productContent = new StringBuilder();

        for (OrderDetail detail : orderDetails) {
            String productName = detail.getProduct() != null
                    ? detail.getProduct().getName()
                    : "Sản phẩm";

            productContent
                    .append("- ")
                    .append(productName)
                    .append(" x ")
                    .append(detail.getQuantity())
                    .append(" | ")
                    .append(currencyFormat.format(detail.getPrice()))
                    .append("\n");
        }

        String totalAmount = order.getTotalAmount() != null
                ? currencyFormat.format(order.getTotalAmount())
                : "Đang cập nhật";

        String content = ""
                + "Xin chào " + order.getCustomerName() + ",\n\n"
                + "SweetShop thông báo đơn hàng của bạn đã được hủy.\n\n"
                + "THÔNG TIN ĐƠN HÀNG ĐÃ HỦY\n"
                + "Mã đơn hàng: #" + order.getId() + "\n"
                + "Ngày giờ đặt hàng: " + orderCreatedTime + "\n"
                + "Ngày giờ hủy đơn: " + cancelledTime + "\n"
                + "Người nhận: " + order.getCustomerName() + "\n"
                + "Số điện thoại: " + order.getPhone() + "\n"
                + "Địa chỉ nhận hàng: " + order.getAddress() + "\n"
                + "Trạng thái: Đã hủy\n"
                + "Lý do: " + cancelReason + "\n\n"
                + "SẢN PHẨM TRONG ĐƠN HÀNG\n"
                + productContent
                + "\n"
                + "Tổng thanh toán: " + totalAmount + "\n\n"
                + "Nếu cần hỗ trợ thêm, vui lòng liên hệ SweetShop.\n"
                + "Cảm ơn bạn đã sử dụng dịch vụ của SweetShop Online.";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(customerEmail);
        message.setSubject("SweetShop - Thông báo hủy đơn hàng #" + order.getId());
        message.setText(content);

        mailSender.send(message);
    }

    public void sendPasswordResetOtpEmail(
            String customerEmail,
            String otp) {

        if (customerEmail == null || customerEmail.isBlank()) {
            return;
        }

        String content = ""
                + "Xin chào,\n\n"
                + "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản SweetShop.\n\n"
                + "Mã xác nhận đặt lại mật khẩu của bạn là:\n\n"
                + otp + "\n\n"
                + "Mã này chỉ có hiệu lực trong 10 phút.\n\n"
                + "Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.\n\n"
                + "Trân trọng,\n"
                + "SweetShop Online";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(customerEmail);
        message.setSubject("SweetShop - Mã đặt lại mật khẩu");
        message.setText(content);

        mailSender.send(message);
    }

    private String getVietnameseStatus(String status) {
        if (status == null) {
            return "Đang cập nhật";
        }

        return switch (status.trim().toUpperCase()) {
            case "PENDING" -> "Chờ xác nhận";
            case "CONFIRMED" -> "Đã xác nhận";
            case "SHIPPING" -> "Đang giao hàng";
            case "COMPLETED" -> "Đã hoàn thành";
            case "CANCELLED" -> "Đã hủy";
            default -> status;
        };
    }

}