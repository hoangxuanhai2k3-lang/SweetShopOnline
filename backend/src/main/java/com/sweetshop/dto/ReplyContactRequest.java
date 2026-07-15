package com.sweetshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReplyContactRequest {
    @NotBlank(message = "Nội dung phản hồi không được để trống")
    private String adminReply;
}