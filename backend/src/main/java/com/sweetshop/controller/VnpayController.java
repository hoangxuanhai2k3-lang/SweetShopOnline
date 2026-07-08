package com.sweetshop.controller;

import com.sweetshop.dto.VnpayCreateResponse;
import com.sweetshop.service.VnpayService;
import com.sweetshop.service.VnpayService.PaymentResult;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payments/vnpay")
public class VnpayController {

    private final VnpayService vnpayService;

    public VnpayController(
            VnpayService vnpayService) {

        this.vnpayService = vnpayService;
    }

    /*
     * Tạo URL thanh toán.
     *
     * Endpoint:
     * POST /api/payments/vnpay/create/{orderId}
     */
    @PostMapping("/create/{orderId}")
    public ResponseEntity<VnpayCreateResponse> createPaymentUrl(
            Authentication authentication,
            @PathVariable Long orderId,
            HttpServletRequest request) {

        VnpayCreateResponse response = vnpayService
                .createPaymentUrl(
                        authentication
                                .getName(),
                        orderId,
                        request);

        return ResponseEntity.ok(
                response);
    }

    /*
     * Return URL:
     * VNPAY chuyển trình duyệt khách hàng
     * về endpoint này.
     */
    @GetMapping("/return")
    public ResponseEntity<Void> paymentReturn(
            @RequestParam Map<String, String> params) {

        PaymentResult result = vnpayService
                .processCallback(
                        params);

        String redirectUrl = vnpayService
                .buildFrontendRedirectUrl(
                        result);

        return ResponseEntity
                .status(302)
                .header(
                        HttpHeaders.LOCATION,
                        redirectUrl)
                .build();
    }

    /*
     * IPN:
     * VNPAY gọi trực tiếp từ server VNPAY
     * đến server SweetShop.
     */
    @GetMapping("/ipn")
    public ResponseEntity<Map<String, String>> paymentIpn(
            @RequestParam Map<String, String> params) {

        PaymentResult result = vnpayService
                .processCallback(
                        params);

        Map<String, String> response = new LinkedHashMap<>();

        if (!result.valid()) {
            response.put(
                    "RspCode",
                    "97");

            response.put(
                    "Message",
                    result.message());

            return ResponseEntity.ok(
                    response);
        }

        response.put(
                "RspCode",
                "00");

        response.put(
                "Message",
                "Confirm Success");

        return ResponseEntity.ok(
                response);
    }
}