package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.repository.PageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PageService {
    private final PageRepository pageRepository;
}
