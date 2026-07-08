package com.sweetshop.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class VnpayCreateResponse {

    private Long orderId;

    private String paymentUrl;
}