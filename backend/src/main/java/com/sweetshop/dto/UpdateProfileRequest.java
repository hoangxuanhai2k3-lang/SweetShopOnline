package com.sweetshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileRequest {
    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên không được vượt quá 100 ký tự")
    private String fullName;
    @Pattern(regexp = "^$|^[0-9]{9,11}$", message = "Số điện thoại phải gồm từ 9 đến 11 chữ số")
    private String phone;
    @Size(max = 500, message = "Địa chỉ không được vượt quá 500 ký tự")
    private String address;
}