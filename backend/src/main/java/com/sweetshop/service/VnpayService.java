package com.sweetshop.service;

import com.sweetshop.dto.VnpayCreateResponse;
import com.sweetshop.entity.Order;
import com.sweetshop.entity.Payment;
import com.sweetshop.repository.PaymentRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@Service
public class VnpayService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private static final DateTimeFormatter VNPAY_DATE_FORMAT = DateTimeFormatter.ofPattern(
            "yyyyMMddHHmmss");

    private final PaymentRepository paymentRepository;

    @Value("${vnpay.tmn-code}")
    private String tmnCode;

    @Value("${vnpay.hash-secret}")
    private String hashSecret;

    @Value("${vnpay.payment-url}")
    private String paymentUrl;

    @Value("${vnpay.return-url}")
    private String returnUrl;

    @Value("${frontend.payment-result-url}")
    private String frontendPaymentResultUrl;

    public VnpayService(
            PaymentRepository paymentRepository) {

        this.paymentRepository = paymentRepository;
    }

    /*
     * Tạo URL thanh toán VNPAY cho đơn hàng.
     */
    @Transactional
    public VnpayCreateResponse createPaymentUrl(
            String email,
            Long orderId,
            HttpServletRequest request) {

        Payment payment = paymentRepository
                .findByOrderId(orderId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Không tìm thấy thông tin thanh toán"));

        Order order = payment.getOrder();

        /*
         * Chỉ chủ đơn hàng mới được thanh toán.
         */
        if (!order.getUser()
                .getEmail()
                .equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "Bạn không có quyền thanh toán đơn hàng này");
        }

        /*
         * Chỉ đơn chọn VNPAY mới được tạo URL.
         */
        if (!"VNPAY".equalsIgnoreCase(
                payment.getMethod())) {

            throw new RuntimeException(
                    "Đơn hàng này không sử dụng phương thức VNPAY");
        }

        if ("PAID".equalsIgnoreCase(
                payment.getStatus())) {

            throw new RuntimeException(
                    "Đơn hàng đã được thanh toán");
        }

        if ("CANCELLED".equalsIgnoreCase(
                order.getStatus())) {

            throw new RuntimeException(
                    "Đơn hàng đã bị hủy");
        }

        /*
         * Tạo mã tham chiếu giao dịch duy nhất.
         */
        if (payment.getTransactionReference() == null
                || payment
                        .getTransactionReference()
                        .isBlank()) {

            String transactionReference = "SS"
                    + order.getId()
                    + System.currentTimeMillis();

            payment.setTransactionReference(
                    transactionReference);

            paymentRepository.save(payment);
        }

        LocalDateTime now = LocalDateTime.now(
                VIETNAM_ZONE);

        LocalDateTime expireAt = now.plusMinutes(15);

        /*
         * VNPAY yêu cầu số tiền nhân 100.
         *
         * Ví dụ:
         * 250.000 đồng -> 25.000.000
         */
        long vnpAmount = payment.getAmount()
                .multiply(
                        BigDecimal.valueOf(100))
                .longValueExact();

        /*
         * TreeMap giúp sắp xếp tham số
         * theo thứ tự tăng dần của tên khóa.
         */
        Map<String, String> params = new TreeMap<>();

        params.put(
                "vnp_Version",
                "2.1.0");

        params.put(
                "vnp_Command",
                "pay");

        params.put(
                "vnp_TmnCode",
                tmnCode.trim());

        params.put(
                "vnp_Amount",
                String.valueOf(vnpAmount));

        params.put(
                "vnp_CurrCode",
                "VND");

        params.put(
                "vnp_TxnRef",
                payment.getTransactionReference());

        params.put(
                "vnp_OrderInfo",
                "Thanh toan don hang SweetShop "
                        + order.getId());

        params.put(
                "vnp_OrderType",
                "other");

        params.put(
                "vnp_Locale",
                "vn");

        params.put(
                "vnp_ReturnUrl",
                returnUrl.trim());

        params.put(
                "vnp_IpAddr",
                getClientIp(request));

        params.put(
                "vnp_CreateDate",
                now.format(
                        VNPAY_DATE_FORMAT));

        params.put(
                "vnp_ExpireDate",
                expireAt.format(
                        VNPAY_DATE_FORMAT));

        /*
         * Chuỗi dùng để ký và chuỗi query
         * phải được xây dựng đúng chuẩn VNPAY.
         */
        String hashData = buildHashData(params);

        String queryString = buildQueryString(params);

        String secureHash = hmacSha512(
                hashSecret.trim(),
                hashData);

        String fullPaymentUrl = paymentUrl.trim()
                + "?"
                + queryString
                + "&vnp_SecureHash="
                + secureHash;

        return new VnpayCreateResponse(
                order.getId(),
                fullPaymentUrl);
    }

    /*
     * Kiểm tra kết quả VNPAY trả về
     * qua Return URL hoặc IPN.
     */
    @Transactional
    public PaymentResult processCallback(
            Map<String, String> callbackParams) {

        String receivedSecureHash = callbackParams.get(
                "vnp_SecureHash");

        if (receivedSecureHash == null
                || receivedSecureHash.isBlank()) {

            return PaymentResult.invalid(
                    null,
                    "Thiếu chữ ký VNPAY");
        }

        /*
         * Copy tham số rồi loại bỏ hai trường
         * không được đưa vào chuỗi kiểm tra chữ ký.
         */
        Map<String, String> verifyParams = new TreeMap<>(
                callbackParams);

        verifyParams.remove(
                "vnp_SecureHash");

        verifyParams.remove(
                "vnp_SecureHashType");

        String hashData = buildHashData(
                verifyParams);

        String expectedSecureHash = hmacSha512(
                hashSecret.trim(),
                hashData);

        if (!constantTimeEquals(
                expectedSecureHash,
                receivedSecureHash)) {

            return PaymentResult.invalid(
                    null,
                    "Chữ ký VNPAY không hợp lệ");
        }

        String transactionReference = callbackParams.get(
                "vnp_TxnRef");

        if (transactionReference == null
                || transactionReference.isBlank()) {

            return PaymentResult.invalid(
                    null,
                    "Thiếu mã tham chiếu giao dịch");
        }

        Payment payment = paymentRepository
                .findByTransactionReference(
                        transactionReference)
                .orElse(null);

        if (payment == null) {
            return PaymentResult.invalid(
                    null,
                    "Không tìm thấy giao dịch");
        }

        Order order = payment.getOrder();

        /*
         * Kiểm tra số tiền VNPAY trả về.
         */
        String callbackAmount = callbackParams.get(
                "vnp_Amount");

        long expectedAmount = payment.getAmount()
                .multiply(
                        BigDecimal.valueOf(100))
                .longValueExact();

        if (callbackAmount == null
                || !callbackAmount.equals(
                        String.valueOf(
                                expectedAmount))) {

            return PaymentResult.invalid(
                    order.getId(),
                    "Số tiền thanh toán không hợp lệ");
        }

        String responseCode = callbackParams.get(
                "vnp_ResponseCode");

        String transactionStatus = callbackParams.get(
                "vnp_TransactionStatus");

        payment.setResponseCode(
                responseCode);

        payment.setTransactionCode(
                callbackParams.get(
                        "vnp_TransactionNo"));

        payment.setBankCode(
                callbackParams.get(
                        "vnp_BankCode"));

        /*
         * Callback có thể được gọi nhiều lần.
         * Nếu đã PAID thì không cập nhật paidAt lại.
         */
        if ("PAID".equalsIgnoreCase(
                payment.getStatus())) {

            paymentRepository.save(payment);

            return PaymentResult.success(
                    order.getId(),
                    "Thanh toán VNPAY thành công");
        }

        boolean successful = "00".equals(responseCode)
                && "00".equals(
                        transactionStatus);

        if (successful) {
            payment.setStatus("PAID");

            payment.setPaidAt(
                    LocalDateTime.now(
                            VIETNAM_ZONE));

            paymentRepository.save(payment);

            return PaymentResult.success(
                    order.getId(),
                    "Thanh toán VNPAY thành công");
        }

        /*
         * Giao dịch thất bại hoặc khách hủy.
         */
        payment.setStatus("FAILED");
        payment.setPaidAt(null);

        paymentRepository.save(payment);

        return PaymentResult.failed(
                order.getId(),
                "Thanh toán VNPAY không thành công");
    }

    /*
     * Tạo URL chuyển từ Backend về React.
     */
    public String buildFrontendRedirectUrl(
            PaymentResult result) {

        String status = result.success()
                ? "success"
                : "failed";

        String orderId = result.orderId() == null
                ? ""
                : result.orderId()
                        .toString();

        return frontendPaymentResultUrl.trim()
                + "?status="
                + encodeRedirectValue(status)
                + "&orderId="
                + encodeRedirectValue(orderId)
                + "&message="
                + encodeRedirectValue(
                        result.message());
    }

    /*
     * Tạo chuỗi dùng để tính checksum.
     *
     * Tên tham số giữ nguyên.
     * Giá trị được URL encode.
     */
    private String buildHashData(
            Map<String, String> params) {

        StringBuilder hashData = new StringBuilder();

        boolean first = true;

        for (Map.Entry<String, String> entry : params.entrySet()) {

            String key = entry.getKey();

            String value = entry.getValue();

            if (value == null
                    || value.isBlank()) {

                continue;
            }

            if (!first) {
                hashData.append("&");
            }

            hashData.append(key);
            hashData.append("=");
            hashData.append(
                    encodeVnpayValue(value));

            first = false;
        }

        return hashData.toString();
    }

    /*
     * Tạo chuỗi query gửi sang VNPAY.
     *
     * Cả tên tham số và giá trị
     * đều được URL encode.
     */
    private String buildQueryString(
            Map<String, String> params) {

        StringBuilder query = new StringBuilder();

        boolean first = true;

        for (Map.Entry<String, String> entry : params.entrySet()) {

            String key = entry.getKey();

            String value = entry.getValue();

            if (value == null
                    || value.isBlank()) {

                continue;
            }

            if (!first) {
                query.append("&");
            }

            query.append(
                    encodeVnpayValue(key));

            query.append("=");

            query.append(
                    encodeVnpayValue(value));

            first = false;
        }

        return query.toString();
    }

    /*
     * URL encode dùng khi ký và tạo query VNPAY.
     *
     * Không replace dấu + thành %20.
     */
    private String encodeVnpayValue(
            String value) {

        return URLEncoder.encode(
                value,
                StandardCharsets.US_ASCII);
    }

    /*
     * URL encode thông báo tiếng Việt
     * khi chuyển về trang React.
     */
    private String encodeRedirectValue(
            String value) {

        return URLEncoder.encode(
                value,
                StandardCharsets.UTF_8);
    }

    /*
     * Tạo chữ ký HMAC SHA-512.
     */
    private String hmacSha512(
            String secret,
            String data) {

        try {
            Mac hmac = Mac.getInstance(
                    "HmacSHA512");

            SecretKeySpec secretKey = new SecretKeySpec(
                    secret.getBytes(
                            StandardCharsets.UTF_8),
                    "HmacSHA512");

            hmac.init(secretKey);

            byte[] result = hmac.doFinal(
                    data.getBytes(
                            StandardCharsets.UTF_8));

            StringBuilder hex = new StringBuilder();

            for (byte item : result) {
                hex.append(
                        String.format(
                                "%02x",
                                item & 0xff));
            }

            return hex.toString();

        } catch (Exception exception) {
            throw new RuntimeException(
                    "Không thể tạo chữ ký VNPAY",
                    exception);
        }
    }

    /*
     * So sánh chữ ký an toàn.
     */
    private boolean constantTimeEquals(
            String expected,
            String actual) {

        if (expected == null
                || actual == null) {

            return false;
        }

        return MessageDigest.isEqual(
                expected
                        .toLowerCase(
                                Locale.ROOT)
                        .getBytes(
                                StandardCharsets.UTF_8),
                actual
                        .toLowerCase(
                                Locale.ROOT)
                        .getBytes(
                                StandardCharsets.UTF_8));
    }

    /*
     * Lấy địa chỉ IP người dùng.
     */
    private String getClientIp(
            HttpServletRequest request) {

        String forwardedFor = request.getHeader(
                "X-Forwarded-For");

        if (forwardedFor != null
                && !forwardedFor.isBlank()) {

            return forwardedFor
                    .split(",")[0]
                    .trim();
        }

        String realIp = request.getHeader(
                "X-Real-IP");

        if (realIp != null
                && !realIp.isBlank()) {

            return realIp.trim();
        }

        String remoteAddress = request.getRemoteAddr();

        if ("0:0:0:0:0:0:0:1"
                .equals(remoteAddress)
                || "::1".equals(remoteAddress)) {

            return "127.0.0.1";
        }

        return remoteAddress;
    }

    /*
     * Kết quả xử lý callback VNPAY.
     */
    public record PaymentResult(
            boolean success,
            boolean valid,
            Long orderId,
            String message) {

        public static PaymentResult success(
                Long orderId,
                String message) {

            return new PaymentResult(
                    true,
                    true,
                    orderId,
                    message);
        }

        public static PaymentResult failed(
                Long orderId,
                String message) {

            return new PaymentResult(
                    false,
                    true,
                    orderId,
                    message);
        }

        public static PaymentResult invalid(
                Long orderId,
                String message) {

            return new PaymentResult(
                    false,
                    false,
                    orderId,
                    message);
        }
    }
}