package com.example.magicbug.domain.page.dto.response;

import java.io.Serializable;

public record AacRes(
    Long id,
    String name,
    String url,
    String lottie
) implements Serializable {}